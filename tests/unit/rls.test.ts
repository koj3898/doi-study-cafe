import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * 마이그레이션을 빈 Postgres(PGlite, 메모리 DB)에 적용하고 RLS 정책을 확인한다.
 * Supabase 고유 부분(auth.uid, anon/authenticated 역할)은 tests/db/supabase-shim.sql 로 흉내 낸다.
 */
const PARENT = "00000000-0000-0000-0000-00000000000a";
const CHILD_A = "00000000-0000-0000-0000-0000000000a1";
const CHILD_B = "00000000-0000-0000-0000-0000000000b1";
const OTHER_PARENT = "00000000-0000-0000-0000-00000000000b";

let db: PGlite;

/** 주어진 사용자로 로그인한 것처럼 쿼리를 실행한다 */
async function as<T>(userId: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ""]);
    await tx.exec(userId ? "set local role authenticated" : "set local role anon");
    return tx.query<T>(sql, params);
  });
}

const attempt = (child: string): [string, unknown[]] => [`insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, 'm.e5.frac.simplify', 'concept', 'c1', '{}', 'correct')`, [child]];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(readFileSync(join(process.cwd(), "tests/db/supabase-shim.sql"), "utf8"));
  const dir = join(process.cwd(), "supabase/migrations");
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, file), "utf8"));

  // 보호자 1명 + 아이 2명(A는 PARENT, B는 OTHER_PARENT 의 아이)
  for (const id of [PARENT, CHILD_A, CHILD_B, OTHER_PARENT]) await db.query("insert into auth.users (id) values ($1)", [id]);
  await db.query(`insert into public.profiles (id, nickname, role) values ($1, '엄마', 'parent'), ($2, '아빠', 'parent')`, [PARENT, OTHER_PARENT]);
  await db.query(`insert into public.profiles (id, nickname, role, guardian_id) values ($1, '도이', 'child', $2), ($3, '별', 'child', $4)`, [CHILD_A, PARENT, CHILD_B, OTHER_PARENT]);
  await db.query(...attempt(CHILD_A));
  await db.query(...attempt(CHILD_B));
  await db.query(`insert into public.node_progress (child_id, node_id, status) values ($1, 'n1', 'learning'), ($2, 'n1', 'learning')`, [CHILD_A, CHILD_B]);
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("마이그레이션", () => {
  it("빈 DB에 적용되어 세 테이블이 생긴다", async () => {
    const r = await db.query<{ table_name: string }>(
      `select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    expect(r.rows.map((x) => x.table_name)).toEqual(["attempts", "node_progress", "profiles"]);
  });
  it("아이 계정에 보호자가 아닌 역할 조합은 거부된다", async () => {
    await expect(
      db.query(`insert into public.profiles (id, nickname, role, guardian_id) values ($1, 'x', 'parent', $2)`, [CHILD_A, PARENT]),
    ).rejects.toThrow();
  });
  it("범위를 벗어난 값은 거부된다 (숙달도 101, 힌트 6)", async () => {
    await expect(db.query(`update public.node_progress set mastery = 101 where child_id = $1`, [CHILD_A])).rejects.toThrow();
    await expect(
      db.query(`insert into public.attempts (child_id, node_id, stage, problem_id, response, result, hint_level) values ($1, 'n', 'concept', 'c1', '{}', 'correct', 6)`, [CHILD_A]),
    ).rejects.toThrow();
  });
});

describe("RLS: 아이는 자기 행만", () => {
  it("자기 기록만 보인다", async () => {
    const r = await as<{ child_id: string }>(CHILD_A, "select child_id from public.attempts");
    expect(r.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
    const p = await as<{ child_id: string }>(CHILD_A, "select child_id from public.node_progress");
    expect(p.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
  });
  it("자기 기록은 쓸 수 있다", async () => {
    await expect(as(CHILD_A, ...attempt(CHILD_A))).resolves.toBeDefined();
  });
  it("다른 아이 이름으로 기록을 쓸 수 없다", async () => {
    await expect(as(CHILD_A, ...attempt(CHILD_B))).rejects.toThrow(/row-level security/);
  });
  it("다른 아이 진도를 바꿀 수 없다 (0행 변경)", async () => {
    const r = await as(CHILD_A, `update public.node_progress set mastery = 99 where child_id = $1`, [CHILD_B]);
    expect(r.affectedRows).toBe(0);
  });
  it("기록을 지우거나 고칠 수 없다", async () => {
    await expect(as(CHILD_A, `delete from public.attempts where child_id = $1`, [CHILD_A])).rejects.toThrow(/permission denied/);
    await expect(as(CHILD_A, `update public.attempts set result = 'correct'`)).rejects.toThrow(/permission denied/);
  });
  it("자기 기록에 자신감만 덧붙일 수 있다", async () => {
    const r = await as(CHILD_A, `update public.attempts set confidence = 4 where child_id = $1`, [CHILD_A]);
    expect(r.affectedRows).toBeGreaterThan(0);
    const other = await as(CHILD_A, `update public.attempts set confidence = 4 where child_id = $1`, [CHILD_B]);
    expect(other.affectedRows).toBe(0);
  });
  it("다른 아이 프로필은 보이지 않는다", async () => {
    const r = await as<{ id: string }>(CHILD_A, "select id from public.profiles");
    expect(r.rows.map((x) => x.id)).toEqual([CHILD_A]);
  });
  it("자기 역할·보호자는 바꿀 수 없다", async () => {
    await expect(as(CHILD_A, `update public.profiles set role = 'parent' where id = $1`, [CHILD_A])).rejects.toThrow(/permission denied/);
  });
});

describe("RLS: 보호자는 연결된 아이 행 읽기만", () => {
  it("자기 아이 기록·진도만 읽는다", async () => {
    const r = await as<{ child_id: string }>(PARENT, "select distinct child_id from public.attempts");
    expect(r.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
    const p = await as<{ child_id: string }>(PARENT, "select child_id from public.node_progress");
    expect(p.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
  });
  it("아이 진도를 고치거나 아이 이름으로 기록을 쓸 수 없다", async () => {
    const r = await as(PARENT, `update public.node_progress set mastery = 99 where child_id = $1`, [CHILD_A]);
    expect(r.affectedRows).toBe(0);
    await expect(as(PARENT, ...attempt(CHILD_A))).rejects.toThrow(/row-level security/);
  });
  it("자기 프로필과 자기 아이 프로필만 보인다", async () => {
    const r = await as<{ id: string }>(PARENT, "select id from public.profiles order by id");
    expect(r.rows.map((x) => x.id)).toEqual([PARENT, CHILD_A]);
  });
});

describe("RLS: 로그인 안 한 사용자", () => {
  it("아무것도 읽을 수 없다", async () => {
    await expect(as(null, "select * from public.attempts")).rejects.toThrow(/permission denied/);
    await expect(as(null, "select * from public.profiles")).rejects.toThrow(/permission denied/);
  });
});

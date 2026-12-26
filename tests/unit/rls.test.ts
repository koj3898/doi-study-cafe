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
  await db.query(`insert into public.point_events (child_id, key, kind, points, day) values ($1, 'daily:2027-03-10', 'daily', 10, '2027-03-10'), ($2, 'daily:2027-03-10', 'daily', 10, '2027-03-10')`, [CHILD_A, CHILD_B]);
  const rw = await db.query<{ id: string }>(`insert into public.rewards (guardian_id, title, cost) values ($1, '주말 게임 30분', 300), ($2, '다른 집 보상', 100), ($1, '숨긴 보상', 50) returning id`, [PARENT, OTHER_PARENT]);
  await db.query(`update public.rewards set active = false where id = $1`, [rw.rows[2]?.id]);
  await db.query(`insert into public.reward_requests (child_id, reward_id, cost) values ($1, $2, 300), ($3, $4, 100)`, [CHILD_A, rw.rows[0]?.id, CHILD_B, rw.rows[1]?.id]);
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
    expect(r.rows.map((x) => x.table_name)).toEqual([
      "adjustments",
      "attempts",
      "badges_earned",
      "friend_invites",
      "friendships",
      "level_snapshots",
      "node_progress",
      "point_events",
      "profiles",
      "reward_requests",
      "rewards",
      "unit_test_results",
      "unit_test_retry_results",
    ]);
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

describe("T11 영재 트랙 열", () => {
  it("attempts.stage 에 gifted1~4 를 넣을 수 있고 다른 값은 거부된다", async () => {
    await as(CHILD_A, `insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, 'm.e5.frac.simplify', 'gifted2', 'g2-1', '{}', 'correct')`, [CHILD_A]);
    await as(CHILD_A, `insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, 'm.e5.frac.simplify', 'gifted4', 'g4-1', '{}', 'correct')`, [CHILD_A]);
    await expect(
      db.query(`insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, 'n', 'gifted5', 'x', '{}', 'correct')`, [CHILD_A]),
    ).rejects.toThrow();
    // 뒤 테스트(행 개수 확인)에 영향이 없도록 지운다
    await db.query(`delete from public.attempts where stage in ('gifted2', 'gifted4')`);
  });
  it("아이는 자기 gifted_tier 를 올릴 수 있고, 범위 밖은 거부된다", async () => {
    await as(CHILD_A, `update public.node_progress set gifted_tier = 2 where child_id = $1`, [CHILD_A]);
    const r = await db.query<{ gifted_tier: number }>(`select gifted_tier from public.node_progress where child_id = $1`, [CHILD_A]);
    expect(r.rows[0]?.gifted_tier).toBe(2);
    await as(CHILD_A, `update public.node_progress set gifted_tier = 4 where child_id = $1`, [CHILD_A]);
    await expect(db.query(`update public.node_progress set gifted_tier = 5 where child_id = $1`, [CHILD_A])).rejects.toThrow();
  });
  it("다른 아이의 gifted_tier 는 바꿀 수 없다", async () => {
    await as(CHILD_A, `update public.node_progress set gifted_tier = 3 where child_id = $1`, [CHILD_B]);
    const r = await db.query<{ gifted_tier: number }>(`select gifted_tier from public.node_progress where child_id = $1`, [CHILD_B]);
    expect(r.rows[0]?.gifted_tier).toBe(0);
    await db.query(`update public.node_progress set gifted_tier = 0`);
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

describe("RLS: 포인트·보상 (T09)", () => {
  it("아이는 자기 포인트만 읽고, 직접 쓸 수 없다", async () => {
    const r = await as<{ child_id: string }>(CHILD_A, "select child_id from public.point_events");
    expect(r.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
    await expect(
      as(CHILD_A, `insert into public.point_events (child_id, key, kind, points, day) values ($1, 'hack', 'daily', 9999, '2027-03-10')`, [CHILD_A]),
    ).rejects.toThrow(/permission denied/);
    await expect(as(CHILD_A, `update public.point_events set points = 9999`)).rejects.toThrow(/permission denied/);
    await expect(
      as(CHILD_A, `insert into public.badges_earned (child_id, badge_id) values ($1, 'first-node')`, [CHILD_A]),
    ).rejects.toThrow(/permission denied/);
  });
  it("보호자는 자기 아이 포인트만 읽는다", async () => {
    const r = await as<{ child_id: string }>(PARENT, "select child_id from public.point_events");
    expect(r.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
  });
  it("아이는 자기 보호자가 켜 둔 보상만 본다", async () => {
    const r = await as<{ title: string }>(CHILD_A, "select title from public.rewards");
    expect(r.rows.map((x) => x.title)).toEqual(["주말 게임 30분"]);
  });
  it("아이는 보상을 만들거나 고칠 수 없다", async () => {
    await expect(as(CHILD_A, `insert into public.rewards (guardian_id, title, cost) values ($1, 'x', 1)`, [PARENT])).rejects.toThrow(/row-level security/);
    const r = await as(CHILD_A, `update public.rewards set cost = 1`);
    expect(r.affectedRows).toBe(0);
  });
  it("보호자는 자기 보상을 만들고 고치며, 다른 집 보상은 못 고친다", async () => {
    await expect(as(PARENT, `insert into public.rewards (guardian_id, title, cost) values ($1, '책 한 권', 500)`, [PARENT])).resolves.toBeDefined();
    await expect(as(PARENT, `insert into public.rewards (guardian_id, title, cost) values ($1, 'x', 1)`, [OTHER_PARENT])).rejects.toThrow(/row-level security/);
    const r = await as(PARENT, `update public.rewards set cost = 1 where guardian_id = $1`, [OTHER_PARENT]);
    expect(r.affectedRows).toBe(0);
  });
  it("보상 신청은 자기 것만 보이고, 브라우저에서 직접 만들거나 승인할 수 없다", async () => {
    const r = await as<{ child_id: string }>(CHILD_A, "select child_id from public.reward_requests");
    expect(r.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
    const p = await as<{ child_id: string }>(PARENT, "select child_id from public.reward_requests");
    expect(p.rows.map((x) => x.child_id)).toEqual([CHILD_A]);
    await expect(as(CHILD_A, `update public.reward_requests set status = 'approved'`)).rejects.toThrow(/permission denied/);
    await expect(as(PARENT, `update public.reward_requests set status = 'approved'`)).rejects.toThrow(/permission denied/);
  });
});

describe("service_role 권한", () => {
  it("서버 관리자 역할은 모든 표를 읽고 쓸 수 있다", async () => {
    const r = await db.query<{ table_name: string; ok: boolean }>(
      `select table_name,
              has_table_privilege('service_role', 'public.' || table_name, 'select,insert,update,delete') as ok
         from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    expect(r.rows.length).toBeGreaterThan(0);
    expect(r.rows.filter((x) => !x.ok)).toEqual([]);
  });
});

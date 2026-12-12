import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/** T13: 레벨 기록·조정 기록은 아이 본인과 그 보호자만 읽고, 쓰기는 서버만. 보호자 설정은 함수로만. */
const MOM = "00000000-0000-0000-0000-00000000000a";
const DAD = "00000000-0000-0000-0000-00000000000b";
const DOI = "00000000-0000-0000-0000-0000000000a1";
const STAR = "00000000-0000-0000-0000-0000000000b1";

let db: PGlite;

async function as<T>(userId: string, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId]);
    await tx.exec("set local role authenticated");
    return tx.query<T>(sql, params);
  });
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(readFileSync(join(process.cwd(), "tests/db/supabase-shim.sql"), "utf8"));
  const dir = join(process.cwd(), "supabase/migrations");
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, file), "utf8"));
  for (const id of [MOM, DAD, DOI, STAR]) await db.query("insert into auth.users (id) values ($1)", [id]);
  await db.query(`insert into public.profiles (id, nickname, role) values ($1, '엄마', 'parent'), ($2, '아빠', 'parent')`, [MOM, DAD]);
  await db.query(`insert into public.profiles (id, nickname, role, guardian_id) values ($1, '도이', 'child', $2), ($3, '별', 'child', $4)`, [DOI, MOM, STAR, DAD]);
  await db.query(`insert into public.level_snapshots (child_id, day, domain, level) values ($1, '2027-03-10', 'all', 'L2'), ($2, '2027-03-10', 'all', 'L3')`, [DOI, STAR]);
  await db.query(`insert into public.adjustments (child_id, node_id, kind, reason) values ($1, 'n1', 'test-out', '확인 문제 통과'), ($2, 'n1', 'test-out', '확인 문제 통과')`, [DOI, STAR]);
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("레벨 기록·조정 기록 RLS", () => {
  it("아이 본인과 그 보호자만 읽는다", async () => {
    for (const [who, child] of [[DOI, DOI], [MOM, DOI], [DAD, STAR]] as const) {
      const r = await as<{ child_id: string }>(who, "select child_id from public.level_snapshots");
      expect(r.rows.map((x) => x.child_id)).toEqual([child]);
      const a = await as<{ child_id: string }>(who, "select child_id from public.adjustments");
      expect(a.rows.map((x) => x.child_id)).toEqual([child]);
    }
  });
  it("아이·보호자는 직접 쓰거나 고칠 수 없다", async () => {
    await expect(as(DOI, `insert into public.level_snapshots (child_id, day, domain, level) values ($1, '2027-03-11', 'all', 'L5')`, [DOI])).rejects.toThrow(/permission denied/);
    await expect(as(DOI, `update public.level_snapshots set level = 'L5'`)).rejects.toThrow(/permission denied/);
    await expect(as(MOM, `update public.adjustments set reverted_at = now()`)).rejects.toThrow(/permission denied/);
    await expect(as(DOI, `update public.profiles set auto_adjust = false where id = $1`, [DOI])).rejects.toThrow(/permission denied/);
  });
  it("잘못된 영역·레벨 값은 거부된다", async () => {
    await expect(db.query(`insert into public.level_snapshots (child_id, day, domain, level) values ($1, '2027-03-12', 'art', 'L2')`, [DOI])).rejects.toThrow();
    await expect(db.query(`insert into public.level_snapshots (child_id, day, domain, level) values ($1, '2027-03-12', 'all', 'L9')`, [DOI])).rejects.toThrow();
  });
});

describe("보호자 설정 함수", () => {
  it("자동 조정 끄기는 자기 아이만", async () => {
    expect((await as<{ ok: boolean }>(DAD, "select public.set_auto_adjust($1, false) as ok", [DOI])).rows[0]?.ok).toBe(false);
    expect((await as<{ ok: boolean }>(DOI, "select public.set_auto_adjust($1, false) as ok", [DOI])).rows[0]?.ok).toBe(false);
    expect((await as<{ ok: boolean }>(MOM, "select public.set_auto_adjust($1, false) as ok", [DOI])).rows[0]?.ok).toBe(true);
    const r = await db.query<{ auto_adjust: boolean }>("select auto_adjust from public.profiles where id = $1", [DOI]);
    expect(r.rows[0]?.auto_adjust).toBe(false);
  });
  it("레벨 지정과 해제", async () => {
    expect((await as<{ ok: boolean }>(MOM, "select public.set_level_override($1, 'L4') as ok", [DOI])).rows[0]?.ok).toBe(true);
    let r = await db.query<{ level_override: unknown }>("select level_override from public.profiles where id = $1", [DOI]);
    expect(r.rows[0]?.level_override).toEqual({ all: "L4" });
    await expect(as(MOM, "select public.set_level_override($1, 'L9')", [DOI])).rejects.toThrow(/invalid_level/);
    expect((await as<{ ok: boolean }>(DAD, "select public.set_level_override($1, 'L1') as ok", [DOI])).rows[0]?.ok).toBe(false);
    await as(MOM, "select public.set_level_override($1, null)", [DOI]);
    r = await db.query<{ level_override: unknown }>("select level_override from public.profiles where id = $1", [DOI]);
    expect(r.rows[0]?.level_override).toEqual({});
  });
  it("조정 되돌리기는 그 아이 보호자만, 한 번만", async () => {
    const ids = (await db.query<{ id: number; child_id: string }>("select id, child_id from public.adjustments order by id")).rows;
    const doiAdj = ids.find((x) => x.child_id === DOI)?.id;
    expect((await as<{ ok: boolean }>(DAD, "select public.revert_adjustment($1) as ok", [doiAdj])).rows[0]?.ok).toBe(false);
    expect((await as<{ ok: boolean }>(MOM, "select public.revert_adjustment($1) as ok", [doiAdj])).rows[0]?.ok).toBe(true);
    expect((await as<{ ok: boolean }>(MOM, "select public.revert_adjustment($1) as ok", [doiAdj])).rows[0]?.ok).toBe(false);
    const r = await db.query<{ reverted_at: string | null }>("select reverted_at from public.adjustments where id = $1", [doiAdj]);
    expect(r.rows[0]?.reverted_at).not.toBeNull();
  });
});

describe("되돌리기 효과 (T13-2)", () => {
  it("확인 문제 건너뛰기를 되돌리면 개념 단계부터, 레벨 변경을 되돌리면 이전 레벨로 고정", async () => {
    await db.query(`insert into public.node_progress (child_id, node_id, status, current_stage) values ($1, 'n2', 'learning', 'reallife')`, [DOI]);
    const a = await db.query<{ id: number }>(
      `insert into public.adjustments (child_id, node_id, kind, reason) values ($1, 'n2', 'test-out', '건너뜀') returning id`,
      [DOI],
    );
    const b = await db.query<{ id: number }>(
      `insert into public.adjustments (child_id, node_id, kind, reason, undo) values ($1, null, 'level', 'L3 → L2', '{"level": "L3"}') returning id`,
      [DOI],
    );
    expect((await as<{ ok: boolean }>(MOM, "select public.revert_adjustment($1) as ok", [a.rows[0]?.id])).rows[0]?.ok).toBe(true);
    expect((await db.query<{ current_stage: string }>("select current_stage from public.node_progress where child_id = $1 and node_id = 'n2'", [DOI])).rows[0]?.current_stage).toBe("concept");
    expect((await as<{ ok: boolean }>(MOM, "select public.revert_adjustment($1) as ok", [b.rows[0]?.id])).rows[0]?.ok).toBe(true);
    expect((await db.query<{ level_override: unknown }>("select level_override from public.profiles where id = $1", [DOI])).rows[0]?.level_override).toEqual({ all: "L3" });
  });
  it("익힘 시각 열이 있다", async () => {
    const r = await db.query<{ n: number }>(`select count(*)::int as n from information_schema.columns where table_name = 'node_progress' and column_name = 'mastered_at'`);
    expect(r.rows[0]?.n).toBe(1);
  });
});

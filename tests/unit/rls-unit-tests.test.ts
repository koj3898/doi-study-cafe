import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/** T64 단원 평가 결과: 아이 본인과 그 보호자만 읽고, 아무도 직접 쓰지 못한다(서버만 저장). */
const MOM = "00000000-0000-0000-0000-00000000000a";
const DAD = "00000000-0000-0000-0000-00000000000b";
const DOI = "00000000-0000-0000-0000-0000000000a1";
const STAR = "00000000-0000-0000-0000-0000000000b1";

let db: PGlite;

async function as<T>(userId: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ""]);
    await tx.exec(userId ? "set local role authenticated" : "set local role anon");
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
  await db.query(
    `insert into public.unit_test_results (child_id, test_id, round, score, correct) values ($1, 'm.e5.ut.mixed-calc', 1, 84, 21), ($2, 'm.e5.ut.mixed-calc', 1, 60, 15)`,
    [DOI, STAR],
  );
}, 60_000);

afterAll(async () => {
  await db.close();
});

const scores = (who: string | null) =>
  as<{ score: number }>(who, "select score from public.unit_test_results order by score").then((r) => r.rows.map((x) => x.score));

describe("단원 평가 결과 RLS", () => {
  it("아이는 자기 결과만, 보호자는 자기 아이 결과만 읽는다", async () => {
    expect(await scores(DOI)).toEqual([84]);
    expect(await scores(MOM)).toEqual([84]);
    expect(await scores(DAD)).toEqual([60]);
  });

  it("로그인하지 않으면 읽을 수 없다", async () => {
    await expect(scores(null)).rejects.toThrow();
  });

  it("아이가 점수를 직접 넣거나 고칠 수 없다", async () => {
    await expect(
      as(DOI, `insert into public.unit_test_results (child_id, test_id, round, score, correct) values ($1, 'x', 1, 100, 25)`, [DOI]),
    ).rejects.toThrow();
    await expect(as(DOI, "update public.unit_test_results set score = 100")).rejects.toThrow();
    await expect(as(MOM, "delete from public.unit_test_results")).rejects.toThrow();
  });

  it("점수·회차 범위를 벗어나면 저장되지 않는다", async () => {
    await expect(db.query(`insert into public.unit_test_results (child_id, test_id, round, score, correct) values ($1, 'x', 4, 50, 10)`, [DOI])).rejects.toThrow();
    await expect(db.query(`insert into public.unit_test_results (child_id, test_id, round, score, correct) values ($1, 'x', 1, 104, 26)`, [DOI])).rejects.toThrow();
  });
});

describe("단원 평가 재도전 결과 RLS (T453)", () => {
  beforeAll(async () => {
    await db.query("insert into public.unit_test_retry_results(child_id,test_id,round,problem_id,correct) values ($1,'m.e5.ut.mixed-calc',1,'r1-01',true),($2,'m.e5.ut.mixed-calc',1,'r1-01',false)",[DOI,STAR]);
  });
  const retryResults=(who:string|null)=>as<{correct:boolean}>(who,"select correct from public.unit_test_retry_results order by id").then(r=>r.rows.map(x=>x.correct));
  it("아이·보호자는 자기 기록만 읽고 직접 쓰거나 변경할 수 없다",async()=>{
    expect(await retryResults(DOI)).toEqual([true]);expect(await retryResults(MOM)).toEqual([true]);expect(await retryResults(DAD)).toEqual([false]);
    await expect(retryResults(null)).rejects.toThrow();
    await expect(as(DOI,"insert into public.unit_test_retry_results(child_id,test_id,round,problem_id,correct) values ($1,'x',1,'p',true)",[DOI])).rejects.toThrow();
    await expect(as(DOI,"update public.unit_test_retry_results set correct=true")).rejects.toThrow();
    await expect(as(MOM,"delete from public.unit_test_retry_results")).rejects.toThrow();
  });
  it("service_role은 신규 결과를 저장하고 기존 평가 점수에는 영향이 없다",async()=>{
    await db.transaction(async tx=>{await tx.exec("set local role service_role");await tx.query("insert into public.unit_test_retry_results(child_id,test_id,round,problem_id,correct) values ($1,'m.e5.ut.mixed-calc',1,'r1-02',true)",[DOI]);});
    expect(await retryResults(DOI)).toEqual([true,true]);expect(await scores(DOI)).toEqual([84]);
  });
});

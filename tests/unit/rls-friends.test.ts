import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * T12 친구·주간 도전: 마이그레이션을 PGlite 에 적용하고 RLS·서버 함수를 확인한다.
 * 가족 셋: 엄마(도이), 아빠(별), 이모(달). 친구는 보호자끼리 초대 코드로 맺는다.
 */
const MOM = "00000000-0000-0000-0000-00000000000a";
const DAD = "00000000-0000-0000-0000-00000000000b";
const AUNT = "00000000-0000-0000-0000-00000000000c";
const DOI = "00000000-0000-0000-0000-0000000000a1";
const STAR = "00000000-0000-0000-0000-0000000000b1";
const MOON = "00000000-0000-0000-0000-0000000000c1";
let WEEK = ""; // 이번 주 월요일 (한국 시간), beforeAll 에서 DB로 계산
/** 이번 주 월요일 + n일의 한국 시간 시각 */
const kst = (n: number, hm: string) => new Date(Date.parse(`${WEEK}T${hm}+09:00`) + n * 86_400_000).toISOString();
const dayOf = (n: number) => new Date(Date.parse(`${WEEK}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

let db: PGlite;

async function as<T>(userId: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ""]);
    await tx.exec(userId ? "set local role authenticated" : "set local role anon");
    return tx.query<T>(sql, params);
  });
}

type TeamRow = { child_id: string; nickname: string; is_me: boolean; study_days: number[]; nodes_done: number; retries: number; gifted_tries: number };
const team = (who: string, week?: string) => as<TeamRow>(who, `select * from public.weekly_team($1::date)`, [week ?? WEEK]).then((r) => r.rows);
const redeem = (who: string, code: string, child: string) =>
  as<{ status: string; friend_nickname: string | null }>(who, `select * from public.redeem_friend_invite($1, $2)`, [code, child]).then((r) => r.rows[0]);

async function attempt(child: string, at: string, extra: { stage?: string; confidence?: number; result?: string; node?: string } = {}) {
  await db.query(
    `insert into public.attempts (child_id, node_id, stage, problem_id, response, result, confidence, created_at) values ($1, $2, $3, 'p1', '{}', $4, $5, $6)`,
    [child, extra.node ?? "m.e5.frac.simplify", extra.stage ?? "concept", extra.result ?? "correct", extra.confidence ?? null, at],
  );
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(readFileSync(join(process.cwd(), "tests/db/supabase-shim.sql"), "utf8"));
  const dir = join(process.cwd(), "supabase/migrations");
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, file), "utf8"));
  for (const id of [MOM, DAD, AUNT, DOI, STAR, MOON]) await db.query("insert into auth.users (id) values ($1)", [id]);
  await db.query(`insert into public.profiles (id, nickname, role) values ($1, '엄마', 'parent'), ($2, '아빠', 'parent'), ($3, '이모', 'parent')`, [MOM, DAD, AUNT]);
  await db.query(`insert into public.profiles (id, nickname, role, guardian_id) values ($1, '도이', 'child', $2), ($3, '별', 'child', $4), ($5, '달', 'child', $6)`, [
    DOI, MOM, STAR, DAD, MOON, AUNT,
  ]);

  WEEK = (await db.query<{ d: string }>("select public.current_week_start()::text as d")).rows[0]!.d;
  // 도이: 월(한국 시간 0시 직후)·수 공부, 수요일에 노드 마침. 일요일 23:59(한국)도 이번 주.
  await attempt(DOI, kst(0, "00:00:30"));
  await attempt(DOI, kst(2, "10:00:00"), { confidence: 4 });
  await attempt(DOI, kst(2, "10:05:00"), { confidence: 5 }); // 같은 날 같은 노드 → 1번
  await attempt(DOI, kst(6, "23:59:00"), { stage: "gifted1" });
  await attempt(DOI, kst(6, "23:59:30"), { stage: "gifted1" }); // 같은 층 → 1번
  await attempt(DOI, kst(-1, "23:59:00")); // 지난주 일요일 23:59 → 지난주
  await attempt(DOI, kst(-3, "10:00:00")); // 지난주 금요일
  await attempt(DOI, kst(1, "10:00:00"), { result: "invalid" }); // 무효 입력은 세지 않음
  await db.query(
    `insert into public.point_events (child_id, key, kind, points, day) values ($1, 'e1', 'effort', 6, $2), ($1, 'e2', 'effort', 6, $3)`,
    [DOI, dayOf(2), dayOf(-7)],
  );
  // 별: 화요일 하루, 지난주 월요일 하루
  await attempt(STAR, kst(1, "12:00:00"));
  await attempt(STAR, kst(-7, "12:00:00"));
  // 달: 친구 아님
  await attempt(MOON, kst(1, "12:00:00"));
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("친구 초대 코드", () => {
  it("보호자만, 자기 아이에 대해 코드를 만든다", async () => {
    await expect(as(MOM, `select public.create_friend_invite($1, 'DOIABC23')`, [DOI])).resolves.toBeDefined();
    await expect(as(MOM, `select public.create_friend_invite($1, 'STARAB23')`, [STAR])).rejects.toThrow(/not_guardian/);
    await expect(as(DOI, `select public.create_friend_invite($1, 'DOIABC24')`, [DOI])).rejects.toThrow(/not_guardian/);
    await expect(as(MOM, `select public.create_friend_invite($1, 'bad')`, [DOI])).rejects.toThrow();
  });
  it("코드는 만든 보호자만 본다. 브라우저에서 직접 쓰지 못한다", async () => {
    expect((await as(MOM, "select code from public.friend_invites")).rows).toHaveLength(1);
    expect((await as(DAD, "select code from public.friend_invites")).rows).toHaveLength(0);
    await expect(as(MOM, `insert into public.friend_invites (code, guardian_id, child_id) values ('ZZZZZZZ2', $1, $2)`, [MOM, DOI])).rejects.toThrow(/permission denied/);
    await expect(as(MOM, `update public.friend_invites set expires_at = now() + interval '1 year'`)).rejects.toThrow(/permission denied/);
  });
  it("자기 코드·없는 코드·남의 아이로는 맺을 수 없다", async () => {
    expect((await redeem(MOM, "DOIABC23", DOI))?.status).toBe("own");
    expect((await redeem(DAD, "NOPE2345", STAR))?.status).toBe("invalid");
    expect((await redeem(DAD, "DOIABC23", MOON))?.status).toBe("not_guardian");
  });
  it("친구 보호자가 코드를 넣으면 친구가 되고, 코드는 다시 못 쓴다", async () => {
    expect(await redeem(DAD, " doiabc23 ", STAR)).toEqual({ status: "ok", friend_nickname: "도이" });
    expect((await redeem(AUNT, "DOIABC23", MOON))?.status).toBe("used");
    const r = await as<{ child_a: string; child_b: string }>(DAD, "select child_a, child_b from public.friendships");
    expect(r.rows).toEqual([{ child_a: DOI, child_b: STAR }]);
  });
  it("기간이 지난 코드는 쓸 수 없다", async () => {
    await as(AUNT, `select public.create_friend_invite($1, 'MOONAB23')`, [MOON]);
    await db.query(`update public.friend_invites set expires_at = now() - interval '1 minute' where code = 'MOONAB23'`);
    expect((await redeem(MOM, "MOONAB23", DOI))?.status).toBe("expired");
  });
  it("이미 친구면 다시 맺지 않는다", async () => {
    await as(MOM, `select public.create_friend_invite($1, 'DOIABC25')`, [DOI]);
    expect((await redeem(DAD, "DOIABC25", STAR))?.status).toBe("already");
  });
});

describe("친구 목록", () => {
  it("보호자와 아이 본인은 별명만 본다. 친구 아닌 집은 못 본다", async () => {
    const mom = await as<{ friend_id: string; nickname: string }>(MOM, `select friend_id, nickname from public.friend_list($1)`, [DOI]);
    expect(mom.rows).toEqual([{ friend_id: STAR, nickname: "별" }]);
    const doi = await as<{ nickname: string }>(DOI, `select nickname from public.friend_list($1)`, [DOI]);
    expect(doi.rows.map((x) => x.nickname)).toEqual(["별"]);
    expect((await as(AUNT, `select * from public.friend_list($1)`, [DOI])).rows).toEqual([]);
    expect((await as(MOON, `select * from public.friend_list($1)`, [DOI])).rows).toEqual([]);
  });
  it("친구가 되어도 친구의 기록·진도·프로필을 직접 읽을 수 없다", async () => {
    const a = await as<{ child_id: string }>(DOI, "select distinct child_id from public.attempts");
    expect(a.rows.map((x) => x.child_id)).toEqual([DOI]);
    expect((await as(DOI, "select * from public.node_progress where child_id = $1", [STAR])).rows).toEqual([]);
    expect((await as(DOI, "select * from public.profiles where id = $1", [STAR])).rows).toEqual([]);
    expect((await as(DOI, "select * from public.point_events where child_id = $1", [STAR])).rows).toEqual([]);
    // 보호자도 친구 아이의 기록은 못 본다
    expect((await as(MOM, "select * from public.attempts where child_id = $1", [STAR])).rows).toEqual([]);
  });
  it("아이는 친구를 만들거나 지울 수 없다", async () => {
    await expect(as(MOON, `insert into public.friendships (child_a, child_b) values ($1, $2)`, [DOI, MOON])).rejects.toThrow(/permission denied/);
    expect((await as<{ remove_friend: boolean }>(DOI, `select public.remove_friend($1, $2)`, [DOI, STAR])).rows[0]?.remove_friend).toBe(false);
  });
});

describe("주간 도전 지표", () => {
  it("나와 친구의 이번 주 노력만, 별명 가나다순으로 돌려준다", async () => {
    const rows = await team(DOI);
    expect(rows.map((r) => r.nickname)).toEqual(["도이", "별"]);
    const doi = rows[0]!;
    expect(doi.is_me).toBe(true);
    expect([...doi.study_days].sort()).toEqual([0, 2, 6]); // 월·수·일 (한국 시간)
    expect(doi.nodes_done).toBe(1);
    expect(doi.retries).toBe(1);
    expect(doi.gifted_tries).toBe(1);
    expect(rows[1]).toMatchObject({ is_me: false, study_days: [1], nodes_done: 0, retries: 0, gifted_tries: 0 });
    expect(Object.keys(doi).sort()).toEqual(["child_id", "gifted_tries", "is_me", "nickname", "nodes_done", "retries", "study_days"]);
  });
  it("이번 주가 아닌 날짜로는 개인별 지표를 받을 수 없다", async () => {
    expect(await team(DOI, dayOf(-7))).toEqual([]);
    expect(await team(DOI, "2020-01-06")).toEqual([]);
    expect(await team(DOI, dayOf(1))).toEqual([]);
  });
  it("지난주는 팀 합계 한 줄만 (인원·공부한 날 합계)", async () => {
    const r = await as<{ members: number; total_days: number }>(DOI, "select * from public.last_week_team_summary()");
    expect(r.rows).toEqual([{ members: 2, total_days: 3 }]); // 도이 금·일 + 별 월
    expect((await as(MOM, "select * from public.last_week_team_summary()")).rows).toEqual([]);
  });
  it("친구 아닌 아이는 보이지 않고, 보호자가 부르면 빈 결과다", async () => {
    expect((await team(MOON)).map((r) => r.nickname)).toEqual(["달"]);
    expect(await team(MOM)).toEqual([]);
    expect((await as<{ n: number }>(MOON, "select public.my_challenge_friend_count() as n")).rows[0]?.n).toBe(0);
    expect((await as<{ n: number }>(DOI, "select public.my_challenge_friend_count() as n")).rows[0]?.n).toBe(1);
  });
  it("보호자가 주간 도전을 끄면 그 아이는 친구에게 안 보이고, 자기 화면도 비어 있다", async () => {
    expect((await as<{ ok: boolean }>(DAD, "select public.set_challenge_enabled($1, false) as ok", [DOI])).rows[0]?.ok).toBe(false);
    expect((await as<{ ok: boolean }>(DAD, "select public.set_challenge_enabled($1, false) as ok", [STAR])).rows[0]?.ok).toBe(true);
    expect((await team(DOI)).map((r) => r.nickname)).toEqual(["도이"]);
    expect(await team(STAR)).toEqual([]);
    expect((await as<{ n: number }>(DOI, "select public.my_challenge_friend_count() as n")).rows[0]?.n).toBe(0);
    await as(DAD, "select public.set_challenge_enabled($1, true)", [STAR]);
    expect((await team(DOI)).map((r) => r.nickname)).toEqual(["도이", "별"]);
  });
  it("아이는 challenge_enabled 를 직접 바꿀 수 없다", async () => {
    await expect(as(STAR, "update public.profiles set challenge_enabled = false where id = $1", [STAR])).rejects.toThrow(/permission denied/);
  });
  it("한쪽 보호자가 끊으면 바로 서로 안 보이고, 기록은 남는다", async () => {
    expect((await as<{ ok: boolean }>(DAD, "select public.remove_friend($1, $2) as ok", [STAR, DOI])).rows[0]?.ok).toBe(true);
    expect((await team(DOI)).map((r) => r.nickname)).toEqual(["도이"]);
    expect((await team(STAR)).map((r) => r.nickname)).toEqual(["별"]);
    expect((await db.query("select * from public.attempts where child_id = $1", [STAR])).rows).toHaveLength(2);
  });
  it("친구는 한 아이당 10명까지", async () => {
    const ids: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      const id = `00000000-0000-0000-0000-0000000001${String(i).padStart(2, "0")}`;
      ids.push(id);
      await db.query("insert into auth.users (id) values ($1)", [id]);
      await db.query(`insert into public.profiles (id, nickname, role, guardian_id) values ($1, $2, 'child', $3)`, [id, `친구${i}`, AUNT]);
      await db.query(`insert into public.friendships (child_a, child_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))`, [DOI, id]);
    }
    await as(MOM, `select public.create_friend_invite($1, 'DOIFULL2')`, [DOI]);
    expect((await redeem(DAD, "DOIFULL2", STAR))?.status).toBe("full");
  });
});

describe("단원 도전 팀 합계 (T12 §6)", () => {
  const CH = "m.e5.ch.frac-simplify-common";
  const P = ["c1", "c2", "c3"];
  type T = { members: number; solved: number; members_with_any: number };
  const teamCh = (who: string) => as<T>(who, "select * from public.team_challenge($1, $2)", [CH, P]).then((r) => r.rows);
  it("stage 'challenge' 기록은 서버만 쓴다. 아이 브라우저는 직접 쓸 수 없다", async () => {
    await expect(as(MOON, `insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, $2, 'challenge', 'c1', '{}', 'correct')`, [MOON, CH])).rejects.toThrow(/row-level security/);
    await db.query(`insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, $2, 'challenge', 'c1', '{}', 'correct')`, [MOON, CH]);
    await expect(db.query(`insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, $2, 'boss', 'c1', '{}', 'correct')`, [MOON, CH])).rejects.toThrow();
    // 다른 단계 기록은 지금처럼 아이가 쓸 수 있다
    await expect(as(MOON, `insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, 'n', 'concept', 'c1', '{}', 'correct')`, [MOON])).resolves.toBeDefined();
  });
  it("친구끼리는 합계만, 친구 아니면 내 것만", async () => {
    await db.query(`insert into public.friendships (child_a, child_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid)) on conflict do nothing`, [STAR, MOON]);
    await db.query(`insert into public.attempts (child_id, node_id, stage, problem_id, response, result) values ($1, $2, 'challenge', 'c1', '{}', 'correct'), ($1, $2, 'challenge', 'c2', '{}', 'correct'), ($1, $2, 'challenge', 'c3', '{}', 'wrong'), ($1, $2, 'challenge', 'zz', '{}', 'correct')`, [STAR, CH]);
    expect(await teamCh(STAR)).toEqual([{ members: 2, solved: 2, members_with_any: 2 }]);
    expect(await teamCh(MOON)).toEqual([{ members: 2, solved: 2, members_with_any: 2 }]);
    expect((await teamCh(MOM))).toEqual([]);
  });
  it("주간 도전을 끄면 팀이 아니다", async () => {
    await as(DAD, "select public.set_challenge_enabled($1, false)", [STAR]);
    expect(await teamCh(MOON)).toEqual([{ members: 1, solved: 1, members_with_any: 1 }]);
    expect(await teamCh(STAR)).toEqual([{ members: 1, solved: 2, members_with_any: 1 }]);
    await as(DAD, "select public.set_challenge_enabled($1, true)", [STAR]);
  });
});

describe("service_role 권한", () => {
  it("새 표와 함수를 서버 관리자 역할이 쓸 수 있다", async () => {
    const r = await db.query<{ t: boolean; f: boolean }>(
      `select has_table_privilege('service_role', 'public.friendships', 'select,insert,update,delete')
          and has_table_privilege('service_role', 'public.friend_invites', 'select,insert,update,delete') as t,
              has_function_privilege('service_role', 'public.weekly_team(date)', 'execute') as f`,
    );
    expect(r.rows[0]).toEqual({ t: true, f: true });
  });
});

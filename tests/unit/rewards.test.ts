import { describe, expect, it } from "vitest";
import { DAILY_GOAL, POINTS } from "@/lib/rewards/config";
import { isValidRewardCost } from "@/lib/rewards/cost";
import { levelFromXp, xpToReach } from "@/lib/rewards/level";
import { hasSummary } from "@/lib/rewards/labels";
import { balance, dailyProgress, deservedEvents, earnedBadges, selectNewEvents, type AttemptLite, type PointEvent } from "@/lib/rewards/points";

const at = (day: string, hm = "10:00") => new Date(`${day}T${hm}:00+09:00`).toISOString();
const a = (over: Partial<AttemptLite>): AttemptLite => ({
  node_id: "n",
  stage: "concept",
  problem_id: "c1",
  result: "correct",
  hint_level: 0,
  confidence: null,
  created_at: at("2027-03-10"),
  ...over,
});
const rules = new Map([["n", { concept: { minCorrect: 2 }, apply: { minCorrect: 4 }, deepen: { minCorrect: 0 } }]]);
const NOW = new Date("2027-03-10T20:00:00+09:00");
const run = (attempts: AttemptLite[], progress: { node_id: string; status: "learning" | "mastered" }[] = [], existing: PointEvent[] = []) =>
  deservedEvents({ attempts, progress, passRules: rules, existing, now: NOW });
const kinds = (es: PointEvent[]) => es.map((e) => `${e.kind}:${e.points}`);

describe("포인트 규칙", () => {
  it("그날 첫 학습 +10, 힌트 없이 첫 시도 정답 +10", () => {
    expect(kinds(run([a({})]))).toEqual(["daily:10", "correct:10"]);
  });
  it("틀리면 −20(T63), 다시 맞히거나 힌트를 보면 +6", () => {
    expect(kinds(run([a({ result: "wrong" }), a({ created_at: at("2027-03-10", "10:01") })]))).toEqual(["daily:10", "wrong:-20", "effort:6"]);
    expect(kinds(run([a({ hint_level: 2 })]))).toEqual(["daily:10", "effort:6"]);
  });
  it("invalid 는 무시", () => {
    expect(run([a({ result: "invalid" })])).toEqual([]);
  });
  it("같은 문제는 하루 한 번만 정답 포인트", () => {
    const es = run([a({}), a({ created_at: at("2027-03-10", "11:00") })]);
    expect(es.filter((e) => e.kind === "correct")).toHaveLength(1);
  });
  it("단계 통과 +20 (2번 안에 맞힌 문제가 기준 이상), 모두 힌트 없이 첫 시도면 스스로 해결", () => {
    const es = run([a({ problem_id: "c1" }), a({ problem_id: "c2", created_at: at("2027-03-10", "10:01") })]);
    expect(es.find((e) => e.key.startsWith("stage:"))).toMatchObject({ kind: "stage_perfect", points: POINTS.stagePassed });
    const es2 = run([a({ problem_id: "c1", hint_level: 1 }), a({ problem_id: "c2", created_at: at("2027-03-10", "10:01") })]);
    expect(es2.find((e) => e.key.startsWith("stage:"))?.kind).toBe("stage");
  });
  it("세 번째 시도에야 맞힌 문제는 단계 통과 개수로 안 센다", () => {
    const es = run([
      a({ problem_id: "c1" }),
      a({ problem_id: "c2", result: "wrong", created_at: at("2027-03-10", "10:01") }),
      a({ problem_id: "c2", result: "wrong", created_at: at("2027-03-10", "10:02") }),
      a({ problem_id: "c2", created_at: at("2027-03-10", "10:03") }),
    ]);
    expect(es.some((e) => e.key.startsWith("stage:"))).toBe(false);
  });
  it("심화 도전 +20 (결과와 무관), 심화는 단계 통과 포인트 없음", () => {
    const es = run([a({ stage: "deepen", problem_id: "d1", result: "wrong" })]);
    expect(kinds(es)).toEqual(["daily:10", "deepen:20"]);
  });
  it("노드 완료(자신감 고름) +30, 익힌 다음 날부터는 복습 +25", () => {
    expect(kinds(run([a({ confidence: 4 })]))).toContain("node:30");
    const existing: PointEvent[] = [{ key: "mastered:n", kind: "mastered", points: 50, day: "2027-03-08", node_id: "n" }];
    expect(kinds(run([a({ confidence: 4 })], [], existing))).toContain("review:25");
  });
  it("익힘 처음 달성 +50, 한 번만", () => {
    const es = run([], [{ node_id: "n", status: "mastered" }]);
    expect(es).toEqual([{ key: "mastered:n", kind: "mastered", points: 50, day: "2027-03-10", node_id: "n" }]);
  });
  it("연속 3일째 +30, 하루 빠지면 다시 1일부터", () => {
    const days = ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-05", "2027-03-06", "2027-03-07"];
    const es = run(days.map((d, i) => a({ problem_id: `p${i}`, created_at: at(d) })));
    expect(es.filter((e) => e.kind === "streak3").map((e) => e.day)).toEqual(["2027-03-03", "2027-03-07"]);
  });
  it("7일 연속 +70", () => {
    const es = run(Array.from({ length: 7 }, (_, i) => a({ problem_id: `p${i}`, created_at: at(`2027-03-0${i + 1}`) })));
    expect(es.find((e) => e.kind === "streak7")?.points).toBe(70);
  });
  it("자정 기준은 한국 시간", () => {
    const es = run([a({ created_at: "2027-03-09T15:30:00Z" })]); // 3월 10일 00:30 KST
    expect(es[0]?.day).toBe("2027-03-10");
  });
});

describe("selectNewEvents", () => {
  const ev = (key: string, points: number, day = "2027-03-10"): PointEvent => ({ key, kind: "correct", points, day, node_id: null });
  it("이미 받은 것은 빼고", () => {
    expect(selectNewEvents([ev("a", 10), ev("b", 10)], [ev("a", 10)]).map((e) => e.key)).toEqual(["b"]);
  });
  it("하루 400점을 넘으면 그날은 더 주지 않는다 (다른 날은 따로)", () => {
    const out = selectNewEvents([ev("x", 300), ev("y", 150), ev("z", 50), ev("w", 150, "2027-03-11")], [ev("old", 40)]);
    expect(out.map((e) => e.key)).toEqual(["x", "z", "w"]);
  });
});

describe("배지", () => {
  const e = (kind: PointEvent["kind"], n = 1) => Array.from({ length: n }, () => ({ kind }));
  it("규칙대로", () => {
    expect(earnedBadges([])).toEqual([]);
    expect(earnedBadges([...e("node"), ...e("mastered"), ...e("streak14"), ...e("stage_perfect"), ...e("effort", 10), ...e("review", 5), ...e("deepen")])).toEqual([
      "first-node",
      "first-mastered",
      "streak-7",
      "stage-perfect",
      "retry-10",
      "review-5",
      "deepen-first",
    ]);
    expect(earnedBadges(e("effort", 9))).toEqual([]);
  });
});

describe("레벨", () => {
  it("레벨 n→n+1 에 100×n XP", () => {
    expect([1, 2, 3, 4].map(xpToReach)).toEqual([0, 100, 300, 600]);
    expect(levelFromXp(0)).toEqual({ level: 1, name: "씨앗", xpIntoLevel: 0, xpForNext: 100 });
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100)).toMatchObject({ level: 2, xpIntoLevel: 0, xpForNext: 200 });
    expect(levelFromXp(-5).level).toBe(1);
  });
  it("5레벨마다 이름이 바뀌고 마지막 이름에서 멈춘다", () => {
    expect(levelFromXp(xpToReach(6)).name).toBe("새싹");
    expect(levelFromXp(xpToReach(60)).name).toBe("숲");
  });
});

describe("잔액", () => {
  it("받은 포인트 − 사용 − 대기", () => {
    expect(
      balance([{ points: 500 }, { points: 100 }], [
        { cost: 200, status: "approved" },
        { cost: 100, status: "pending" },
        { cost: 300, status: "declined" },
      ]),
    ).toEqual({ earned: 600, deducted: 0, spent: 200, held: 100, available: 300 });
  });
  it("깎인 점수는 쓸 수 있는 점수에서만 빠지고 레벨(earned)은 줄지 않는다, 0 아래로 내려가지 않음 (T63)", () => {
    expect(balance([{ points: 100 }, { points: -20 }], [])).toEqual({ earned: 100, deducted: 20, spent: 0, held: 0, available: 80 });
    expect(balance([{ points: 100 }, { points: -20 }], [{ cost: 100, status: "pending" }]).available).toBe(0);
  });
});

describe("오답 차감 (T63)", () => {
  it("정책 시행 전 오답은 소급해서 깎지 않는다", () => {
    const es = run([a({ result: "wrong", created_at: "2026-12-13T14:59:59.999Z" })]);
    expect(es.some((e) => e.kind === "wrong")).toBe(false);
  });
  it("같은 문제를 여러 번 틀려도 그날 처음 한 번만 깎는다", () => {
    const es = run([a({ result: "wrong" }), a({ result: "wrong", created_at: at("2027-03-10", "10:01") }), a({ result: "wrong", created_at: at("2027-03-10", "10:02") })]);
    expect(es.filter((e) => e.kind === "wrong")).toHaveLength(1);
    expect(POINTS.wrongPenalty).toBeGreaterThan(POINTS.correctFirstTry);
  });
  it("다른 노드의 같은 문제 id 는 다른 문제라서 각각 깎는다", () => {
    const es = run([a({ result: "wrong" }), a({ node_id: "m.other.node", result: "wrong", created_at: at("2027-03-10", "10:01") })]);
    expect(es.filter((e) => e.kind === "wrong")).toHaveLength(2);
  });
  it("심화·영재·올림피아드·단원 도전은 깎지 않는다", () => {
    for (const stage of ["deepen", "gifted1", "gifted4", "challenge"] as const) {
      expect(run([a({ stage, result: "wrong" })]).some((e) => e.kind === "wrong"), stage).toBe(false);
    }
  });
  it("지갑이 0 아래로 내려가지 않게 깎고, 깎을 것이 없으면 0점으로 기록", () => {
    const wrong = (k: string): PointEvent => ({ key: k, kind: "wrong", points: -20, day: "2027-03-10", node_id: "n" });
    const daily: PointEvent = { key: "daily:2027-03-10", kind: "daily", points: 10, day: "2027-03-10", node_id: null };
    const out = selectNewEvents([daily, wrong("w1"), wrong("w2")], []);
    expect(out.map((e) => e.points)).toEqual([10, -10, 0]);
    // 보상 신청으로 묶인 점수도 지갑에서 뺀다
    expect(selectNewEvents([wrong("w3")], [{ ...daily, points: 50 }], 40).map((e) => e.points)).toEqual([-10]);
  });
  it("차감은 하루 상한 계산에 섞이지 않는다", () => {
    const big = Array.from({ length: 40 }, (_, i): PointEvent => ({ key: `c${i}`, kind: "correct", points: 10, day: "2027-03-10", node_id: "n" }));
    const out = selectNewEvents([...big, { key: "w", kind: "wrong", points: -20, day: "2027-03-10", node_id: "n" }], []);
    expect(out.filter((e) => e.points > 0).reduce((s, e) => s + e.points, 0)).toBe(POINTS.dailyCap);
  });
});

describe("오늘 목표 (T63)", () => {
  const timed = (i: number, minutes: number, day = "2027-03-10"): AttemptLite =>
    a({ problem_id: `p${i}`, duration_ms: minutes * 60_000, created_at: new Date(Date.parse(`${day}T10:00:00+09:00`) + i * 60_000).toISOString() });
  it("문제당 최대 5분까지만 시간을 센다", () => {
    const p = dailyProgress([timed(0, 3), timed(1, 30)], "2027-03-10");
    expect(p).toMatchObject({ minutes: 8, problems: 2, goalMinutes: DAILY_GOAL.minutes, goalProblems: DAILY_GOAL.problems, reached: false });
  });
  it("같은 문제를 여러 번 풀어도 그 문제 시간은 합쳐서 5분까지만, 목표 보너스도 같다", () => {
    const again = (i: number, minutes: number, k: number) => ({ ...timed(i, minutes), created_at: new Date(Date.parse("2027-03-10T12:00:00+09:00") + k * 60_000).toISOString() });
    expect(dailyProgress([timed(0, 3), again(0, 4, 1), again(0, 5, 2), timed(1, 2)], "2027-03-10")).toMatchObject({ minutes: 7, problems: 2 });
    // 6문제를 5분씩 두 번(재시도 시간은 안 셈) + 시간 0인 14문제 → 30분, 20문제: 목표 아님
    const capped = Array.from({ length: 6 }, (_, i) => [timed(i, 5), again(i, 5, 30 + i)]).flat().concat(Array.from({ length: 14 }, (_, i) => again(50 + i, 0, 60 + i)));
    expect(dailyProgress(capped, "2027-03-10")).toMatchObject({ minutes: 30, problems: 20, reached: false });
    expect(run(capped).some((e) => e.kind === "goal")).toBe(false);
  });
  it("다른 날 기록과 invalid 는 세지 않는다", () => {
    expect(dailyProgress([timed(0, 3, "2027-03-09"), a({ result: "invalid", duration_ms: 60_000 })], "2027-03-10")).toMatchObject({ minutes: 0, problems: 0 });
  });
  it("60분·20문제를 모두 채우면 그날 한 번 +100, 하루 상한과 무관", () => {
    const atts = Array.from({ length: 20 }, (_, i) => timed(i, 3)); // 60분, 20문제
    const es = run(atts);
    expect(es.filter((e) => e.kind === "goal")).toEqual([{ key: "goal:2027-03-10", kind: "goal", points: POINTS.goalReached, day: "2027-03-10", node_id: null }]);
    expect(dailyProgress(atts, "2027-03-10").reached).toBe(true);
    expect(run(atts.slice(0, 19)).some((e) => e.kind === "goal")).toBe(false);
    const full = Array.from({ length: 40 }, (_, i): PointEvent => ({ key: `c${i}`, kind: "correct", points: 10, day: "2027-03-10", node_id: "n" }));
    expect(selectNewEvents([...full, ...es.filter((e) => e.kind === "goal")], []).some((e) => e.kind === "goal")).toBe(true);
  });
});

describe("보상 가격 (T63)", () => {
  it("1,000점 단위만", () => {
    expect([1000, 2000, 100000].every(isValidRewardCost)).toBe(true);
    expect([0, 300, 1500, 999, 101000, 1000.5].some(isValidRewardCost)).toBe(false);
  });
});

describe("완료 화면 (T63)", () => {
  it("깎이기만 해서 합계가 0 이하여도 점수 변화가 있으면 보여 준다", () => {
    expect(hasSummary({ gained: [{ kind: "wrong", points: -20 }], newBadges: [] })).toBe(true);
    expect(hasSummary({ gained: [], newBadges: [] })).toBe(false);
  });
});

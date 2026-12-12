import { describe, expect, it } from "vitest";
import { POINTS } from "@/lib/rewards/config";
import { levelFromXp, xpToReach } from "@/lib/rewards/level";
import { balance, deservedEvents, earnedBadges, selectNewEvents, type AttemptLite, type PointEvent } from "@/lib/rewards/points";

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
  it("틀린 뒤 다시 맞히거나 힌트를 보면 +6, 오답은 0", () => {
    expect(kinds(run([a({ result: "wrong" }), a({ created_at: at("2027-03-10", "10:01") })]))).toEqual(["daily:10", "effort:6"]);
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
    ).toEqual({ earned: 600, spent: 200, held: 100, available: 300 });
  });
});

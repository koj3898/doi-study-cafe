import { describe, expect, it } from "vitest";
import { ASSESS_CONFIG as C, levelRank, parseLevel } from "@/lib/assess/config";
import { fill, goalText, levelUpText, pickNodeFeedback, type SessionAttempt } from "@/lib/assess/feedback";
import { effectiveLevel, judgeLevel, levelChange, nextGoal } from "@/lib/assess/level";
import { computeMetrics, masteredDay, misconceptionOf, SUBJECT_DOMAINS, type AssessAttempt, type Metrics } from "@/lib/assess/metrics";
import { buildWeeklyReport, levelDropped } from "@/lib/assess/report";
import { assessChild } from "@/lib/assess/summary";
import { feedbackIssues, loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes, loadNode } from "@/lib/content/loader";
import type { ConceptNode } from "@/lib/content/types";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";

const node = loadNode("m.e5.frac.simplify");
const text = loadFeedbackText();
const NOW = new Date("2027-03-10T09:00:00+09:00"); // 수요일
const at = (daysAgo: number, hm = "10:00") => new Date(Date.parse(`2027-03-10T${hm}:00+09:00`) - daysAgo * 86_400_000).toISOString();

function att(over: Partial<AssessAttempt> = {}): AssessAttempt {
  return { node_id: node.id, stage: "concept", problem_id: "c1", result: "correct", hint_level: 0, created_at: at(0), ...over };
}
function prog(over: Partial<NodeProgress> = {}): NodeProgress {
  return { ...newProgress(node.id, true), lastStudiedAt: at(0), mastery: 70, ...over };
}
/** 서로 다른 문제 n개를 하루에 하나씩 맞힘 */
const many = (n: number, over: Partial<AssessAttempt> = {}) => Array.from({ length: n }, (_, i) => att({ problem_id: `x${i}`, created_at: at(i % 20), ...over }));

const base: Metrics = {
  problems: 20, firstTryRate: 0.8, avgHint: 0, reviewRetention: null, reviewCount: 0, misconceptions: [], misconceptionRepeats: 0,
  learned: 2, mastered: 2, avgMastery: 85, deepOrTier1: 0, tier2: 0, tier3: 0, challengesSolved: 0,
};
const m = (over: Partial<Metrics>) => ({ ...base, ...over });

describe("근거 지표", () => {
  it("같은 날 같은 문제는 첫 시도만 세고, 무효·오래된 기록은 뺀다", () => {
    const attempts = [
      att({ result: "wrong", created_at: at(1, "10:00") }),
      att({ result: "correct", hint_level: 2, created_at: at(1, "10:01") }),
      att({ problem_id: "c3", created_at: at(1) }),
      att({ problem_id: "c3", result: "invalid", created_at: at(1) }),
      att({ problem_id: "c1", created_at: at(40) }),
      att({ stage: "gifted1", problem_id: "g1", created_at: at(2) }),
    ];
    const r = computeMetrics({ attempts, progress: [prog()], nodes: [node], now: NOW });
    expect(r.problems).toBe(3);
    expect(r.firstTryRate).toBe(0.5);
    expect(r.avgHint).toBe(1);
    expect(r.learned).toBe(1);
    expect(r.avgMastery).toBe(70);
  });

  it("기록이 없으면 비율은 null", () => {
    const r = computeMetrics({ attempts: [], progress: [], nodes: [node], now: NOW });
    expect(r).toMatchObject({ problems: 0, firstTryRate: null, avgHint: null, reviewRetention: null, avgMastery: null });
  });

  it("오개념은 다시 채점해서 찾는다", () => {
    expect(misconceptionOf(node, att({ problem_id: "c2", result: "wrong", response: { kind: "choice", selected: [2] } }))).toBe("divide-one-part");
    expect(misconceptionOf(node, att({ problem_id: "c2", result: "wrong", response: { kind: "choice", selected: [3] } }))).toBeUndefined();
    expect(misconceptionOf(node, att({ problem_id: "zz", result: "wrong", response: {} }))).toBeUndefined();
    expect(misconceptionOf(node, att({ problem_id: "c2", result: "wrong", response: { kind: "oops" } }))).toBeUndefined();
    expect(misconceptionOf(undefined, att({ result: "wrong" }))).toBeUndefined();
    const wrongP2 = (d: number) => att({ stage: "principle", problem_id: "p2", result: "wrong", response: { kind: "fraction", value: [4, 8] }, created_at: at(d) });
    const r = computeMetrics({ attempts: [wrongP2(1), wrongP2(2), att({ problem_id: "c2", result: "wrong", response: { kind: "choice", selected: [2] } })], progress: [], nodes: [node], now: NOW });
    expect(r.misconceptions).toEqual([
      { nodeId: node.id, id: "subtract-same", count: 2 },
      { nodeId: node.id, id: "divide-one-part", count: 1 },
    ]);
    expect(r.misconceptionRepeats).toBe(1);
  });

  it("복습 유지율: 응용을 처음 통과한 날 뒤에 다시 푼 문제", () => {
    const pass = ["a1", "a2", "a3", "a4"].map((p) => att({ stage: "apply", problem_id: p, created_at: at(5) }));
    const later = [att({ problem_id: "c1", created_at: at(2) }), att({ problem_id: "c3", result: "wrong", created_at: at(1) })];
    const r = computeMetrics({ attempts: [...pass, ...later], progress: [prog({ status: "mastered", mastery: 90 })], nodes: [node], now: NOW });
    expect(r.reviewCount).toBe(2);
    expect(r.reviewRetention).toBe(0.5);
    expect(r.mastered).toBe(1);
  });

  it("복습 유지율 기준은 실제 익힘 시점: 첫 응용 통과 뒤 익히기 전 학습은 복습이 아니다 (Codex P2)", () => {
    // 월(5일 전) 응용 1회 통과, 화(4일 전) 응용 다시 통과하며 익힘, 화요일 다른 문제 실수, 목(2일 전) 복습
    const pass = (d: number) => ["a1", "a2", "a3", "a4"].map((p) => att({ stage: "apply", problem_id: p, created_at: at(d) }));
    const learning = att({ problem_id: "c3", result: "wrong", created_at: at(4, "11:00") });
    const review = att({ problem_id: "c1", created_at: at(2) });
    const attempts = [...pass(5), ...pass(4), learning, review];
    // 저장된 익힘 시각이 있으면 그 날
    const withTime = computeMetrics({ attempts, progress: [prog({ status: "mastered", masteredAt: at(4, "10:30") })], nodes: [node], now: NOW });
    expect(withTime).toMatchObject({ reviewCount: 1, reviewRetention: 1 });
    // 예전 기록(시각 없음)은 두 번째 응용 통과일로 어림
    const legacy = computeMetrics({ attempts, progress: [prog({ status: "mastered" })], nodes: [node], now: NOW });
    expect(legacy).toMatchObject({ reviewCount: 1, reviewRetention: 1 });
    expect(masteredDay(node, prog({ status: "mastered" }), pass(3))).toBeDefined();
    expect(masteredDay(node, prog({ status: "mastered" }), [])).toBeUndefined();
  });

  it("예전 기록: 같은 날 두 번 통과하면 그날 익힘으로 본다 (Codex P2)", () => {
    const pass = (d: number, t = "10:00") => ["a1", "a2", "a3", "a4"].map((p) => att({ stage: "apply", problem_id: p, created_at: at(d, t) }));
    const need = node.stages.apply.pass.minCorrect;
    const twice = [...pass(5), ...pass(5, "11:00")];
    // 월요일 두 번 통과 → 목요일 복습은 익힌 뒤의 복습
    expect(masteredDay(node, prog({ status: "mastered" }), [...twice, ...pass(2)])).toBe(masteredDay(node, prog({ status: "mastered" }), twice));
    const r = computeMetrics({ attempts: [...twice, att({ problem_id: "c1", created_at: at(2) })], progress: [prog({ status: "mastered" })], nodes: [node], now: NOW });
    expect(r.reviewCount).toBe(1);
    expect(need).toBeGreaterThan(0);
  });

  it("층·심화·단원 도전, 영역 필터", () => {
    const other: ConceptNode = { ...node, id: "m.e5.other", domain: "change-relation" };
    const progress = [prog({ status: "mastered", deepenDone: true, giftedTier: 3 }), { ...prog({ status: "review", giftedTier: 2 }), nodeId: other.id }];
    const attempts = [att({ stage: "challenge", node_id: "ch1", problem_id: "c1" }), att({ stage: "challenge", node_id: "ch1", problem_id: "c2", result: "wrong" })];
    const challenges = [{ id: "ch1", nodes: [node.id] }];
    const all = computeMetrics({ attempts, progress, nodes: [node, other], challenges, now: NOW });
    expect(all).toMatchObject({ mastered: 2, deepOrTier1: 2, tier2: 2, tier3: 1, challengesSolved: 1 });
    const rel = computeMetrics({ attempts, progress, nodes: [node, other], challenges, now: NOW, domain: "change-relation" });
    expect(rel).toMatchObject({ mastered: 1, tier3: 0, challengesSolved: 0 });
  });
});

describe("학습 레벨 판정", () => {
  it("문제가 적으면 알아보는 중", () => {
    expect(judgeLevel(m({ problems: C.minProblems - 1 })).level).toBe("unknown");
  });
  it("L1: 숙달도·복습 유지율·익힘 비율", () => {
    expect(judgeLevel(m({ avgMastery: 50 }))).toMatchObject({ level: "L1", reason: expect.stringContaining("50점") });
    expect(judgeLevel(m({ reviewCount: 5, reviewRetention: 0.4 })).level).toBe("L1");
    expect(judgeLevel(m({ reviewCount: 4, reviewRetention: 0.4 })).level).toBe("L2");
    expect(judgeLevel(m({ learned: 4, mastered: 1 })).level).toBe("L1");
    expect(judgeLevel(m({ learned: 4, mastered: 2 })).level).toBe("L2");
  });
  it("L2~L5 경계", () => {
    expect(judgeLevel(m({ mastered: 0, learned: 1 })).reason).toBe("교과 단계를 배우는 중");
    expect(judgeLevel(m({ mastered: 4, learned: 4, deepOrTier1: 1 })).level).toBe("L2");
    expect(judgeLevel(m({ mastered: 4, learned: 4, deepOrTier1: 2 })).level).toBe("L3");
    expect(judgeLevel(m({ mastered: 4, learned: 4, deepOrTier1: 4, tier2: 2 })).level).toBe("L4");
    expect(judgeLevel(m({ mastered: 4, learned: 4, tier3: 3, challengesSolved: 0, tier2: 3 })).level).toBe("L4");
    expect(judgeLevel(m({ mastered: 4, learned: 4, tier3: 3, challengesSolved: 1 })).level).toBe("L5");
  });
  it("익힌 개념이 3개보다 적으면 3단계 이상을 붙이지 않는다 (T411)", () => {
    // 운영에서 본 사례: 익힌 개념 3개 중 도전 층 2개 → 경시였던 것은 그대로 4단계, 1개로 심화였던 것은 2단계
    expect(judgeLevel(m({ mastered: 3, learned: 3, deepOrTier1: 3, tier2: 2 })).level).toBe("L4");
    expect(judgeLevel(m({ mastered: 1, learned: 1, deepOrTier1: 1 }))).toMatchObject({ level: "L2", reason: expect.stringContaining("3개부터") });
    expect(judgeLevel(m({ mastered: 2, learned: 2, deepOrTier1: 2, tier2: 2, tier3: 3, challengesSolved: 1 })).level).toBe("L2");
    expect(nextGoal("L2", m({ mastered: 1, learned: 1 }))).toEqual({ key: "L2-more", n: 2 });
  });
  it("익힌 개념이 3개 이상이면 최근 문제가 적어도 알아보는 중으로 돌아가지 않는다 (T411)", () => {
    expect(judgeLevel(m({ problems: 0, mastered: 3, learned: 3, deepOrTier1: 3 })).level).toBe("L3");
    expect(judgeLevel(m({ problems: 0, mastered: 2, learned: 2 })).level).toBe("unknown");
  });
  it("보호자 지정이 이긴다", () => {
    expect(effectiveLevel({ level: "L2", reason: "x" }, "L4")).toMatchObject({ level: "L4", overridden: true, reason: "보호자 지정 (판정: 2단계)" });
    expect(effectiveLevel({ level: "unknown", reason: "x" }, "L3").reason).toContain("알아보는 중");
    expect(effectiveLevel({ level: "L2", reason: "x" }, undefined)).toEqual({ level: "L2", reason: "x", overridden: false });
  });
  it("레벨 변화", () => {
    expect(levelChange(undefined, "L2")).toBe("first");
    expect(levelChange("unknown", "unknown")).toBe("same");
    expect(levelChange("L2", "L3")).toBe("up");
    expect(levelChange("L3", "L2")).toBe("down");
    expect(levelChange("L3", "unknown")).toBe("same");
    expect(levelChange("L3", "L3")).toBe("same");
    expect(levelRank("unknown")).toBe(0);
    expect(parseLevel("L5")).toBe("L5");
    expect(parseLevel("L9")).toBeUndefined();
  });
});

describe("다음 목표", () => {
  it("레벨마다 남은 개수", () => {
    expect(nextGoal("unknown", m({ problems: 4 }))).toEqual({ key: "unknown", n: 6 });
    expect(nextGoal("L1", m({ learned: 4, mastered: 1 }))).toEqual({ key: "L1-master", n: 1 });
    expect(nextGoal("L1", m({ reviewCount: 6, reviewRetention: 0.3 }))).toEqual({ key: "L1-review" });
    expect(nextGoal("L1", m({ avgMastery: 40 }))).toEqual({ key: "L1-mastery" });
    expect(nextGoal("L2", m({ mastered: 0 }))).toEqual({ key: "L2-first" });
    expect(nextGoal("L2", m({ mastered: 4, deepOrTier1: 1 }))).toEqual({ key: "L2", n: 1 });
    expect(nextGoal("L3", m({ mastered: 4, tier2: 0 }))).toEqual({ key: "L3", n: 2 });
    expect(nextGoal("L4", m({ tier3: 1 }))).toEqual({ key: "L4-tier", n: 2 });
    expect(nextGoal("L4", m({ tier3: 3 }))).toEqual({ key: "L4-challenge" });
    expect(nextGoal("L5", base)).toEqual({ key: "L5" });
  });
  it("문장 채우기", () => {
    expect(goalText(text, { key: "L2", n: 2 })).toBe("심화나 🧩 생각 넓히기를 2개 더 통과하면 🧩 3단계 생각 넓히기!");
    expect(levelUpText(text, "L3")).toBe("🧩 3단계 생각 넓히기에 올라왔어!");
    expect(fill("{a}와 {b}", { a: 1 })).toBe("1와 {b}");
  });
});

describe("오늘의 한마디", () => {
  const s = (over: Partial<SessionAttempt>): SessionAttempt => ({ stage: "concept", problemId: "c1", result: "correct", hintLevel: 0, ...over });
  it("힌트 없이 많이 맞히면 크게 칭찬, 그다음 생각 넓히기", () => {
    const attempts = ["c1", "c2", "c3", "p1", "p2"].map((p) => s({ problemId: p }));
    const f = pickNodeFeedback(text, node, attempts, ["concept", "principle", "reallife", "apply"]);
    expect(f.praise).toEqual({ key: "no-hint-many", text: "힌트 없이 5문제나 맞혔어!" });
    expect(f.next.key).toBe("gifted");
  });
  it("같은 오개념 2번이면 그 실수를 짚는다 (부정 문구 없이)", () => {
    const attempts = [
      s({ stage: "principle", problemId: "p2", result: "wrong", misconception: "subtract-same" }),
      s({ stage: "principle", problemId: "p2", result: "wrong", misconception: "subtract-same" }),
      s({ stage: "principle", problemId: "p2", hintLevel: 1 }),
    ];
    const f = pickNodeFeedback(text, node, attempts, ["principle"]);
    expect(f.praise).toEqual({ key: "retry", text: "틀렸던 문제를 다시 풀어서 1개나 맞혔어!" });
    expect(f.next.text).toBe("분모와 분자에서 같은 수를 빼는 실수가 2번 있었어. 다음엔 같은 수로 나누거나 곱해 보자.");
    expect(f.next.text).not.toMatch(/틀렸|못/);
  });
  it("문장이 없는 오개념은 일반 문구, 힌트를 많이 보면 힌트 없이 먼저", () => {
    const unknown = [s({ result: "wrong", misconception: "zzz" }), s({ result: "wrong", misconception: "zzz" })];
    expect(pickNodeFeedback(text, node, unknown, []).next.key).toBe("misconception-generic");
    expect(pickNodeFeedback(text, node, unknown, []).praise.key).toBe("finish");
    const hinted = [s({ hintLevel: 3 }), s({ problemId: "c2", hintLevel: 2 })];
    expect(pickNodeFeedback(text, node, hinted, []).next.key).toBe("less-hint");
  });
  it("심화 통과, 몇 문제만 힌트 없이, 기본은 복습", () => {
    expect(pickNodeFeedback(text, node, [s({ hintLevel: 1 })], ["deepen"]).praise.key).toBe("deepen");
    const f = pickNodeFeedback(text, { ...node, gifted: undefined }, [s({})], ["apply"]);
    expect(f.praise.text).toBe("힌트 없이 1문제를 맞혔어!");
    expect(f.next.key).toBe("review");
  });
});

describe("영역별 평가와 주간 리포트", () => {
  const nodes = loadAllNodes();
  it("콘텐츠가 있는 영역만, 보호자 지정 반영", () => {
    const r = assessChild({ attempts: many(12), progress: [prog()], nodes, now: NOW, override: { all: "L4" } });
    // 네 영역 모두 콘텐츠가 있다 (자료와 가능성은 T24 평균과 가능성부터)
    expect(r.map((a) => a.domain)).toEqual(["all", "number-operation", "change-relation", "geometry-measurement", "data-probability"]);
    expect(r[0]).toMatchObject({ level: "L4", overridden: true });
    expect(r[1]).toMatchObject({ level: "L2", overridden: false, goal: { key: "L2-first" } });
    expect(r[2].domain).toBe("change-relation");
  });

  it("과목을 고르면 그 과목의 영역으로 판정한다: 과학에 수학 영역이 나오지 않는다 (T411)", () => {
    const sci = nodes.filter((n) => n.subject === "science" && n.grade === "e5");
    const r = assessChild({ attempts: many(12), progress: [prog()], nodes: sci, now: NOW, domains: ["all", ...SUBJECT_DOMAINS.science] });
    expect(r[0].domain).toBe("all");
    expect(r.slice(1).every((a) => (SUBJECT_DOMAINS.science as readonly string[]).includes(a.domain))).toBe(true);
    // 수학 기록(약분)은 과학 전체에 들어가지 않는다
    expect(r[0].metrics).toMatchObject({ problems: 0, learned: 0 });
    expect(r[0].level).toBe("unknown");
  });

  it("리포트: 요약·추이·강점·보완·다음 주", () => {
    const wrongP2 = (d: number) => att({ stage: "principle", problem_id: "p2", result: "wrong", response: { kind: "fraction", value: [4, 8] }, created_at: at(d) });
    const applyPass = ["a1", "a2", "a3", "a4"].map((p) => att({ stage: "apply", problem_id: p, created_at: at(1) }));
    const attempts = [...many(12, { created_at: at(0) }), wrongP2(0), wrongP2(1), ...applyPass, att({ problem_id: "c1", created_at: at(0, "11:00") })];
    const progress = [prog({ status: "mastered", mastery: 90, nextReviewAt: at(-2) })];
    const assessments = assessChild({ attempts, progress, nodes, now: NOW });
    const history = [
      { day: "2027-02-15", domain: "all" as const, level: "L1" as const },
      { day: "2027-03-01", domain: "all" as const, level: "L2" as const },
      { day: "2027-03-03", domain: "all" as const, level: "L1" as const },
      { day: "2027-03-09", domain: "all" as const, level: "L2" as const },
    ];
    const adjustments = [
      { id: 1, node_id: node.id, kind: "test-out", reason: "확인 문제 통과", created_at: at(1), reverted_at: null },
      { id: 2, node_id: null, kind: "old", reason: "지난주", created_at: at(9), reverted_at: null },
    ];
    const r = buildWeeklyReport({ attempts, progress, nodes, assessments, history, adjustments, text, now: NOW });
    expect(r.weekStart).toBe("2027-03-08");
    expect(r.summary).toMatchObject({ studiedDays: 2, nodesFinished: 1 });
    expect(r.levels[0]?.weeks).toEqual(["L1", null, "L1", "L2"]);
    expect(r.strengths[0]).toContain("약분");
    expect(r.improve[0]).toMatchObject({ description: "분모와 분자에서 같은 수를 빼면 크기가 같다고 생각함", count: 2 });
    expect(r.adjustments.map((a) => a.id)).toEqual([1]);
    expect(r.nextWeek).toHaveLength(3);
    expect(r.nextWeek[0]).toContain("복습할 개념이 1개");
  });

  it("레벨 하락: 이번 주 기록이 지금 판정과 같아도 보인다 (Codex P2)", () => {
    expect(levelDropped(["L3", "L3", "L3", "L2"], "L2")).toBe(true);
    expect(levelDropped(["L2", "L2", "L3", "L3"], "L3")).toBe(false);
    expect(levelDropped(["L3", null, null, null], "L2")).toBe(true);
    expect(levelDropped([null, null, null, null], "L2")).toBe(false);
    expect(levelDropped(["L3", "unknown", "L3", "L3"], "L3")).toBe(false);
    // 이번 주 기록 뒤 판정이 내려간 경우도 표시 (Codex P2)
    expect(levelDropped([null, null, null, "L3"], "L2")).toBe(true);
    expect(levelDropped([null, null, "L3", "L2"], "L3")).toBe(false);
  });

  it("빈 리포트", () => {
    const r = buildWeeklyReport({ attempts: [], progress: [], nodes, assessments: assessChild({ attempts: [], progress: [], nodes, now: NOW }), history: [], adjustments: [], text, now: NOW });
    expect(r.summary).toEqual({ studiedDays: 0, nodesFinished: 0, reviewKept: 0, reviewTotal: 0 });
    expect(r.strengths).toEqual([]);
    expect(r.improve).toEqual([]);
    expect(r.nextWeek).toEqual(["다음 레벨 목표: 문제를 10개 더 풀면 나의 학습 레벨을 알 수 있어!"]);
  });
});

describe("feedback.json", () => {
  it("빠진 문장을 알려 준다", () => {
    expect(feedbackIssues({})).toContain("levelUp");
    expect(feedbackIssues({ levelUp: "x", levels: {}, goals: {}, praise: {}, next: {}, misconceptions: {} })).toContain("levels.L1");
    expect(() => loadFeedbackText("/nonexistent")).toThrow();
  });
});

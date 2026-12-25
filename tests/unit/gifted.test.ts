import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { giftedStage, tierOfStage, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { completeGiftedTier, newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { canShowSolution, findGiftedProblem, parseTier, thinkingStats, tierAccess, tierData, tierPassed } from "@/lib/learn/gifted";
import { buildConceptMap, findProblem, pickRetryProblems } from "@/lib/learn/tools";
import { progressFromRow, progressToRow } from "@/lib/progress/rows";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { deservedEvents, earnedBadges, type AttemptLite, type PointEvent } from "@/lib/rewards/points";
import { passRulesOf } from "@/lib/rewards/server";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));

const node = loadNode("m.e5.frac.simplify");
const NOW = new Date("2027-03-10T12:00:00+09:00");
const prog = (over: Partial<NodeProgress> = {}): NodeProgress => ({ ...newProgress(node.id, true), ...over });

describe("층 이름·주소 값", () => {
  it("stage ↔ tier", () => {
    expect(giftedStage(2)).toBe("gifted2");
    expect(tierOfStage("gifted3")).toBe(3);
    expect(tierOfStage("apply")).toBeNull();
    expect(parseTier("2")).toBe(2);
    expect(parseTier("4")).toBe(4);
    expect(tierOfStage("gifted4")).toBe(4);
    expect(parseTier("5")).toBeUndefined();
    expect(parseTier(null)).toBeUndefined();
  });
});

describe("층 열림 조건 (T11 §1)", () => {
  it("1층: 응용 통과 전에는 잠김, 통과하면 열림", () => {
    expect(tierAccess(node, 1, undefined).open).toBe(false);
    expect(tierAccess(node, 1, prog()).open).toBe(false);
    expect(tierAccess(node, 1, prog({ consecutivePasses: 1 })).open).toBe(true);
    expect(tierAccess(node, 1, prog({ status: "review" })).open).toBe(true);
  });
  it("4층(올림피아드, T60): 3층 통과 후에만", () => {
    const g = node.gifted!;
    const t3 = g.tiers.find((t) => t.tier === 3)!;
    const withT4 = { ...node, gifted: { ...g, tiers: [...g.tiers.filter((t) => t.tier !== 4), { ...t3, tier: 4 as const }] } };
    expect(tierAccess(withT4, 4, prog({ status: "mastered", giftedTier: 2 }))).toEqual({ open: false, reason: "🏔️ 영재 문제를 통과하면 열려요." });
    expect(tierAccess(withT4, 4, prog({ status: "mastered", giftedTier: 3 })).open).toBe(true);
    const without = { ...node, gifted: { ...g, tiers: g.tiers.filter((t) => t.tier !== 4) } };
    expect(tierAccess(without, 4, prog({ status: "mastered", giftedTier: 3 })).open).toBe(false);
  });
  it("2층: 1층 통과 후", () => {
    expect(tierAccess(node, 2, prog({ consecutivePasses: 1 }))).toEqual({ open: false, reason: "🧩 생각 넓히기를 통과하면 열려요." });
    expect(tierAccess(node, 2, prog({ giftedTier: 1 })).open).toBe(true);
  });
  it("3층: 2층 통과 + 익힘 + requires", () => {
    expect(tierAccess(node, 3, prog({ giftedTier: 1, status: "mastered" })).open).toBe(false);
    const notMastered = tierAccess(node, 3, prog({ giftedTier: 2 }));
    expect(notMastered.open === false && notMastered.reason).toBe("이 개념을 익히면 열려요.");
    expect(tierAccess(node, 3, prog({ giftedTier: 2, status: "mastered" })).open).toBe(true);
    const needs = { ...node, gifted: { ...node.gifted!, requires: ["x"] } } as ConceptNode;
    const r = tierAccess(needs, 3, prog({ giftedTier: 2, status: "mastered" }), [], new Map([["x", "통분"]]));
    expect(r.open === false && r.reason).toBe("먼저 통분을(를) 익히면 열려요.");
    expect(tierAccess(needs, 3, prog({ giftedTier: 2, status: "mastered" }), [prog({ nodeId: "x", status: "mastered" })]).open).toBe(true);
  });
  it("트랙이 없는 노드나 없는 층은 잠김", () => {
    const plain = { ...node, gifted: undefined } as ConceptNode;
    expect(tierAccess(plain, 1, prog({ status: "mastered" })).open).toBe(false);
  });
});

describe("층 통과·풀이 보기", () => {
  const t1 = tierData(node, 1)!;
  it("맞힌 문제 수가 기준 이상이면 통과 (같은 문제 중복·다른 층 문제는 안 셈)", () => {
    expect(tierPassed(t1, ["g1-1"])).toBe(false);
    expect(tierPassed(t1, ["g1-1", "g1-1", "g2-1"])).toBe(false);
    expect(tierPassed(t1, ["g1-1", "g1-3"])).toBe(true);
  });
  it("풀이는 맞혔거나 힌트를 끝까지 본 뒤에만", () => {
    const p = t1.problems[0]!;
    expect(canShowSolution(p, { solved: false, hintLevel: 2 })).toBe(false);
    expect(canShowSolution(p, { solved: false, hintLevel: 3 })).toBe(true);
    expect(canShowSolution(p, { solved: true, hintLevel: 0 })).toBe(true);
    expect(canShowSolution({ ...p, solution: undefined }, { solved: true, hintLevel: 0 })).toBe(false);
  });
});

describe("number-set 채점", () => {
  const p: Problem = { id: "x", type: "multi-answer", prompt: "", answer: { kind: "number-set", values: [2, 3, 5] } };
  it("순서·중복 상관없이 집합이 같으면 정답", () => {
    expect(grade(p, { kind: "number-set", values: [5, 3, 2, 2] }).status).toBe("correct");
    expect(grade(p, { kind: "number-set", values: [2, 3] }).status).toBe("wrong");
    expect(grade(p, { kind: "number-set", values: [2, 3, 4] }).status).toBe("wrong");
  });
  it("빈 답·정수가 아닌 값은 입력 안내", () => {
    expect(grade(p, { kind: "number-set", values: [] }).status).toBe("invalid");
    expect(grade(p, { kind: "number-set", values: [Number.NaN] }).status).toBe("invalid");
    expect(grade(p, { kind: "number", value: 2 }).status).toBe("invalid");
  });
  it("exact: false 면 일부만 맞게 써도 정답", () => {
    expect(grade({ ...p, answer: { kind: "number-set", values: [2, 3, 5], exact: false } }, { kind: "number-set", values: [3] }).status).toBe("correct");
  });
  it("예상 오답 연결", () => {
    const q = { ...p, wrongAnswers: [{ value: [2, 3], misconception: "miss-5" }] };
    expect(grade(q, { kind: "number-set", values: [2, 3] }).misconception).toBe("miss-5");
  });
});

describe("진도·저장", () => {
  it("completeGiftedTier 는 통과했을 때만, 더 높은 층으로만 올린다", () => {
    expect(completeGiftedTier(prog(), 1, false).giftedTier).toBeUndefined();
    expect(completeGiftedTier(prog({ giftedTier: 2 }), 1, true).giftedTier).toBe(2);
    expect(completeGiftedTier(prog({ giftedTier: 1 }), 2, true).giftedTier).toBe(2);
  });
  it("rows: gifted_tier 가 있을 때만 옮긴다 (마이그레이션 전 DB 호환)", () => {
    const row = progressToRow("c", prog());
    expect("gifted_tier" in row).toBe(false);
    expect(progressFromRow(row).giftedTier).toBeUndefined();
    const row2 = progressToRow("c", prog({ giftedTier: 2 }));
    expect(row2.gifted_tier).toBe(2);
    expect(progressFromRow(row2).giftedTier).toBe(2);
  });
  it("Supabase 저장소: 트랙 문제는 기록만, 숙달도는 그대로. 층 통과는 gifted_tier 로", async () => {
    const fake = new FakeSupabase();
    const store = createSupabaseProgressStore({ client: fake as unknown as SupabaseClient, childId: "c", now: () => NOW });
    await store.recordAttempt({ nodeId: node.id, stage: "gifted1", problemId: "g1-1", response: null, result: "correct", hintLevel: 0, durationMs: 1, createdAt: NOW.toISOString() });
    expect(fake.tables.attempts).toHaveLength(1);
    expect(fake.tables.node_progress).toHaveLength(0);
    await store.completeGiftedTier({ nodeId: node.id, tier: 1, passed: false });
    expect(fake.tables.node_progress).toHaveLength(0);
    await store.completeGiftedTier({ nodeId: node.id, tier: 1, passed: true });
    expect(fake.tables.node_progress?.[0]?.gifted_tier).toBe(1);
    expect(fake.tables.node_progress?.[0]?.mastery).toBe(0);
  });
});

describe("다시 풀기·개념 지도·생각 힘", () => {
  const at = (m: number) => new Date(NOW.getTime() + m * 60_000).toISOString();
  it("틀린 트랙 문제도 다시 도전 목록에 들어가고 문제를 찾을 수 있다", () => {
    const items = pickRetryProblems([{ node_id: node.id, stage: "gifted2", problem_id: "g2-1", result: "wrong", created_at: at(0) }], [node]);
    expect(items).toEqual([{ nodeId: node.id, stage: "gifted2", problemId: "g2-1" }]);
    expect(findProblem([node], items[0]!)?.id).toBe("g2-1");
    expect(findGiftedProblem(node, "apply", "g2-1")).toBeUndefined();
    expect(findGiftedProblem(undefined, "gifted2", "g2-1")).toBeUndefined();
  });
  it("개념 지도에 층 수·통과 층·열린 층", () => {
    const [g] = buildConceptMap([prog({ giftedTier: 1, consecutivePasses: 1 })], [node], [node.id], NOW);
    expect(g?.nodes[0]).toMatchObject({ giftedTiers: 3, giftedTier: 1, giftedOpen: 2 });
    const [g2] = buildConceptMap([], [{ ...node, gifted: undefined } as ConceptNode], [node.id], NOW);
    expect(g2?.nodes[0]).toMatchObject({ giftedTiers: 0, giftedTier: 0, giftedOpen: 0 });
  });
  it("생각 힘: 태그별로 문제를 한 번씩 센다 (교과 문제·invalid 는 제외)", () => {
    const stats = thinkingStats(
      [
        { node_id: node.id, stage: "gifted1", problem_id: "g1-1", result: "wrong" },
        { node_id: node.id, stage: "gifted1", problem_id: "g1-1", result: "correct" },
        { node_id: node.id, stage: "gifted1", problem_id: "g1-2", result: "wrong" },
        { node_id: node.id, stage: "gifted3", problem_id: "g3-3", result: "self" },
        { node_id: node.id, stage: "gifted3", problem_id: "g3-1", result: "invalid" },
        { node_id: node.id, stage: "concept", problem_id: "c1", result: "correct" },
      ],
      [node],
    );
    expect(stats).toEqual([
      { tag: "number-theory", label: "수의 성질", tried: 3, solved: 2 },
      { tag: "logic", label: "논리와 추론", tried: 1, solved: 0 },
      { tag: "proof", label: "설명과 증명", tried: 1, solved: 1 },
    ]);
    // 나의 진도는 고른 과목·학교급의 개념만 넘긴다: 다른 과목에서 푼 문제는 세지 않는다 (T411)
    expect(thinkingStats([{ node_id: node.id, stage: "gifted1", problem_id: "g1-1", result: "correct" }], [])).toEqual([]);
  });
});

describe("포인트·배지 (T11 §6)", () => {
  const at = (day: string, hm = "10:00") => new Date(`${day}T${hm}:00+09:00`).toISOString();
  const a = (over: Partial<AttemptLite>): AttemptLite => ({
    node_id: node.id,
    stage: "gifted1",
    problem_id: "g1-1",
    result: "correct",
    hint_level: 0,
    confidence: null,
    created_at: at("2027-03-10"),
    ...over,
  });
  const run = (attempts: AttemptLite[]) => deservedEvents({ attempts, progress: [], passRules: passRulesOf([node]), existing: [], now: NOW });
  const kinds = (es: PointEvent[]) => es.map((e) => `${e.kind}:${e.points}`);

  it("층 처음 도전 +10 (한 번만), 통과 기준을 채우면 층 통과 포인트", () => {
    const es = run([a({}), a({ problem_id: "g1-2", created_at: at("2027-03-11") }), a({ problem_id: "g1-3", created_at: at("2027-03-11", "10:05") })]);
    expect(kinds(es).filter((k) => k.startsWith("gifted"))).toEqual(["gifted_try:10", "gifted1:20"]);
  });
  it("3층은 1문제로 통과 +50, 교과 단계 통과 포인트는 주지 않는다", () => {
    const es = run([a({ stage: "gifted3", problem_id: "g3-1" })]);
    expect(kinds(es)).toEqual(["daily:10", "gifted_try:10", "correct:10", "gifted3:50"]);
  });
  it("배지: 생각 탐험가(1층 5개), 봉우리 정복(3층 첫 통과)", () => {
    const five = Array.from({ length: 5 }, () => ({ kind: "gifted1" as const }));
    expect(earnedBadges(five)).toContain("thinker-5");
    expect(earnedBadges(five.slice(1))).not.toContain("thinker-5");
    expect(earnedBadges([{ kind: "gifted3" }])).toContain("summit");
    expect(earnedBadges([{ kind: "gifted3" }])).not.toContain("olympiad");
    expect(earnedBadges([{ kind: "gifted4" }])).toEqual(expect.arrayContaining(["summit", "olympiad"]));
  });
});

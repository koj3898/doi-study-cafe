import { describe, expect, it } from "vitest";
import {
  adaptivePlan,
  adjustReason,
  applyAllFirstTry,
  misconceptionJustRepeated,
  newPerDay,
  offerTestOut,
  reviewMultiplier,
  testOutPassages,
  testOutProblems,
  weakestPrereq,
} from "@/lib/assess/adjust";
import type { AssessAttempt, Metrics } from "@/lib/assess/metrics";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode } from "@/lib/content/types";
import { completeReview, newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { buildAdaptiveCards, cardHref } from "@/lib/home/cards";

const node = loadNode("m.e5.frac.simplify");
const NOW = new Date("2027-03-10T09:00:00+09:00");
const at = (daysAgo: number) => new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString();
const n2: ConceptNode = { ...node, id: "m.e5.b", title: "통분", prerequisites: [node.id], gifted: undefined };
const n3: ConceptNode = { ...node, id: "m.e5.c", title: "크기 비교", prerequisites: [node.id], gifted: undefined };
const nodes = [node, n2, n3];
const order = nodes.map((n) => n.id);
const p = (id: string, over: Partial<NodeProgress> = {}): NodeProgress => ({ ...newProgress(id, true), ...over });
const metrics = (over: Partial<Metrics>): Metrics => ({
  problems: 20, firstTryRate: 0.8, avgHint: 0, reviewRetention: null, reviewCount: 0, misconceptions: [], misconceptionRepeats: 0,
  learned: 1, mastered: 1, avgMastery: 80, deepOrTier1: 0, tier2: 0, tier3: 0, challengesSolved: 0, ...over,
});

describe("복습 간격 배율", () => {
  it("유지율에 따라 0.7~1.5, 기록이 적으면 1", () => {
    expect(reviewMultiplier(undefined)).toBe(1);
    expect(reviewMultiplier(metrics({ reviewCount: 4, reviewRetention: 1 }))).toBe(1);
    expect(reviewMultiplier(metrics({ reviewCount: 5, reviewRetention: 0.95 }))).toBe(1.5);
    expect(reviewMultiplier(metrics({ reviewCount: 5, reviewRetention: 0.8 }))).toBe(1.2);
    expect(reviewMultiplier(metrics({ reviewCount: 5, reviewRetention: 0.65 }))).toBe(1);
    expect(reviewMultiplier(metrics({ reviewCount: 5, reviewRetention: 0.3 }))).toBe(0.7);
  });
  it("복습 간격에 배율을 곱한다 (최소 1일)", () => {
    const m = p(node.id, { status: "mastered", mastery: 90, reviewStep: 1 });
    const days = (x: NodeProgress) => Math.round((Date.parse(x.nextReviewAt as string) - NOW.getTime()) / 86_400_000);
    expect(days(completeReview(m, false, NOW))).toBe(7);
    expect(days(completeReview(m, false, NOW, 1.5))).toBe(11);
    expect(days(completeReview(p(node.id, { status: "mastered", mastery: 90 }), false, NOW, 0.1))).toBe(1);
  });
});

describe("하루 새 개념 수", () => {
  const day = (d: number, result = "correct", pid = `x${d}`): AssessAttempt => ({ node_id: node.id, stage: "concept", problem_id: pid, result, hint_level: 0, created_at: at(d) });
  it("L1·알아보는 중은 1개, 꾸준하고 정확하면 최대 3개", () => {
    const steady = [0, 1, 2, 3].map((d) => day(d));
    expect(newPerDay("L1", steady, NOW)).toBe(1);
    expect(newPerDay("unknown", steady, NOW)).toBe(1);
    expect(newPerDay("L2", steady, NOW)).toBe(3);
    expect(newPerDay("L2", [0, 1, 2].map((d) => day(d)), NOW)).toBe(1); // 공부한 날 부족
    const mixed = [...steady, day(0, "wrong", "w1"), day(1, "wrong", "w2"), day(0, "correct", "y"), day(2, "correct", "z")];
    expect(newPerDay("L3", mixed, NOW)).toBe(2);
    expect(newPerDay("L3", [...steady, ...["a", "b", "c", "d", "e"].map((x) => day(0, "wrong", x))], NOW)).toBe(1);
  });
});

describe("학습 레벨별 오늘의 추천", () => {
  const progress = [p(node.id, { status: "mastered", mastery: 72, giftedTier: 0, consecutivePasses: 2 }), p(n2.id), p(n3.id)];
  it("자동 조정 꺼짐·알아보는 중이면 기본 추천", () => {
    const plan = adaptivePlan(progress, order, nodes, NOW, { level: "L3", auto: false, newCount: 3 });
    expect(plan).toMatchObject({ newConcept: n2.id, moreNew: [], reviewFirst: false });
    expect(adaptivePlan(progress, order, nodes, NOW, { level: "unknown", auto: true, newCount: 3 }).moreNew).toEqual([]);
  });
  it("L1: 복습 먼저, 복습할 때가 아니어도 가장 약한 익힌 개념, 새 개념 1개", () => {
    const plan = adaptivePlan(progress, order, nodes, NOW, { level: "L1", auto: true, newCount: 3 });
    expect(plan).toEqual({ newConcept: n2.id, review: node.id, moreNew: [], reviewFirst: true });
    const cards = buildAdaptiveCards(plan, nodes);
    expect(cards.map((c) => c.kind)).toEqual(["review", "new"]);
    expect(adaptivePlan([p(node.id)], order, nodes, NOW, { level: "L1", auto: true, newCount: 1 })).toEqual({ newConcept: node.id, moreNew: [], reviewFirst: true });
  });
  it("L2: 하루 분량만큼 새 개념", () => {
    const plan = adaptivePlan(progress, order, nodes, NOW, { level: "L2", auto: true, newCount: 2 });
    expect(plan.moreNew).toEqual([n3.id]);
    expect(plan.gifted).toBeUndefined();
    expect(buildAdaptiveCards(plan, nodes).map((c) => c.nodeId)).toEqual([n2.id, n3.id, node.id]);
  });
  it("L3 이상: 영재 트랙 다음 층 카드 (도전 카드와 겹치면 하나만)", () => {
    const plan = adaptivePlan(progress, order, nodes, NOW, { level: "L3", auto: true, newCount: 1 });
    expect(plan.gifted).toEqual({ nodeId: node.id, tier: 1 });
    expect(plan.challenge).toBeUndefined();
    const cards = buildAdaptiveCards(plan, nodes);
    const g = cards.find((c) => c.kind === "gifted");
    expect(g && cardHref(g)).toBe(`/learn/${node.id}/gifted?tier=1`);
    const done = adaptivePlan([{ ...progress[0]!, giftedTier: 3 }, p(n2.id)], order, nodes, NOW, { level: "L4", auto: true, newCount: 1 });
    expect(done.gifted).toBeUndefined();
    const notOpen = adaptivePlan([p(node.id), p(n2.id)], order, nodes, NOW, { level: "L3", auto: true, newCount: 1 });
    expect(notOpen.gifted).toBeUndefined();
  });
});

describe("학습 화면 조정", () => {
  it("확인 문제: 개념·원리에서 자동 채점 문제 하나씩", () => {
    expect(testOutProblems(node).map((x) => [x.stage, x.problem.id])).toEqual([["concept", "c1"], ["principle", "p1"]]);
    expect(offerTestOut(node, undefined, true)).toBe(true);
    expect(offerTestOut(node, undefined, false)).toBe(false);
    expect(offerTestOut(node, p(node.id), true)).toBe(true);
    expect(offerTestOut(node, p(node.id, { mastery: 12 }), true)).toBe(false);
    const selfOnly: ConceptNode = { ...node, stages: { ...node.stages, principle: { ...node.stages.principle, problems: node.stages.principle.problems.filter((x) => x.answer.kind === "self-check") } } };
    expect(offerTestOut(selfOnly, undefined, true)).toBe(false);
  });
  it("확인 문제 지문: 그 단계 안내의 지문만, 지문이 없으면 빈 목록 (T451)", () => {
    const read = loadNode("en.h3.details.read");
    const ps = testOutPassages(read, "principle");
    expect(ps.length).toBeGreaterThan(0);
    expect(ps.every((b) => b.type === "passage")).toBe(true);
    expect(ps).toEqual(read.stages.principle.intro.filter((b) => b.type === "passage"));
    expect(testOutPassages(node, "concept")).toEqual([]);
    // 문제 글에 지문이 이미 있으면 두 번 보이지 않는다
    const c1 = read.stages.concept.problems[0];
    expect(c1.prompt).toContain("Do Teens Still Read?");
    expect(testOutPassages(read, "concept", c1.prompt)).toEqual([]);
    expect(testOutPassages(read, "principle", read.stages.principle.problems[0].prompt)).toEqual(ps);
    // 제목만 언급하면 지문을 그대로 보인다 (Codex PR 399)
    expect(testOutPassages(read, "principle", "Do Teens Still Read? 글의 화제는?")).toEqual(ps);
  });
  it("선수 개념: 콘텐츠에 있는 것 중 숙달도가 가장 낮은 것", () => {
    const n4: ConceptNode = { ...node, id: "m.e5.d", prerequisites: [n2.id, n3.id, "m.e4.none"] };
    const catalog = [n2, n3].map((n) => ({ id: n.id, title: n.title }));
    expect(weakestPrereq(n4, [p(n2.id, { mastery: 50 }), p(n3.id, { mastery: 20 })], catalog)).toEqual({ nodeId: n3.id, title: "크기 비교" });
    expect(weakestPrereq(node, [], catalog)).toBeUndefined();
  });
  it("오개념 반복은 두 번째에 한 번만", () => {
    const one = [{ misconception: "a" }];
    expect(misconceptionJustRepeated(one, "a")).toBe(false);
    expect(misconceptionJustRepeated([...one, { misconception: "a" }], "a")).toBe(true);
    expect(misconceptionJustRepeated([...one, { misconception: "a" }, { misconception: "a" }], "a")).toBe(false);
    expect(misconceptionJustRepeated(one, undefined)).toBe(false);
  });
  it("응용을 힌트 없이 첫 시도에 모두", () => {
    const all = node.stages.apply.problems.map((x) => ({ stage: "apply" as const, problemId: x.id, result: "correct", hintLevel: 0 }));
    expect(applyAllFirstTry(node, all)).toBe(true);
    expect(applyAllFirstTry(node, [{ ...all[0]!, hintLevel: 1 }, ...all])).toBe(false);
    expect(applyAllFirstTry(node, all.slice(1))).toBe(false);
  });
  it("조정 이유 한 줄", () => {
    expect(adjustReason("test-out", "약분")).toContain("확인 문제");
    expect(adjustReason("prereq-review", "약분", "배수")).toContain("'배수'");
    expect(adjustReason("prereq-review", "약분")).not.toContain("''");
    expect(adjustReason("misconception", "약분", "한쪽만 나눔")).toContain("(한쪽만 나눔)");
    expect(adjustReason("misconception", "약분")).not.toContain("(");
    expect(adjustReason("fast-track", "약분")).toContain("심화");
    expect(adjustReason("level", "", "L2 → L3")).toBe("학습 레벨이 바뀌었어요: L2 → L3");
  });
});

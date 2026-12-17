import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { DAY_MS, MASTERY_CONFIG } from "@/lib/engine/config";
import {
  applyAttempt,
  completeReview,
  completeStage,
  curriculumOrder,
  effectiveMastery,
  masteryDelta,
  newProgress,
  promoteReady,
  recommendToday,
  refresh,
  unlockReady,
  type NodeProgress,
} from "@/lib/engine/mastery";

const T0 = new Date("2027-03-02T09:00:00.000Z");
const at = (days: number) => new Date(T0.getTime() + days * DAY_MS);
const node = (id: string, prerequisites: string[] = []) => ({ id, prerequisites }) as unknown as ConceptNode;
const mastered = (over: Partial<NodeProgress> = {}): NodeProgress => ({
  ...newProgress("n", true),
  status: "mastered",
  mastery: 90,
  lastStudiedAt: T0.toISOString(),
  nextReviewAt: at(1).toISOString(),
  ...over,
});

describe("masteryDelta (정답 가중치)", () => {
  it("힌트 0단계 +12, 1~2단계 +8, 3~5단계 +4", () => {
    expect([0, 1, 2, 3, 5].map((h) => masteryDelta("correct", h))).toEqual([12, 8, 8, 4, 4]);
  });
  it("오답 −6, invalid·self 0", () => {
    expect(masteryDelta("wrong", 0)).toBe(-6);
    expect(masteryDelta("invalid", 0)).toBe(0);
    expect(masteryDelta("self", 0)).toBe(0);
  });
});

describe("applyAttempt", () => {
  it("숙달도는 0~100 안에 머문다", () => {
    const low = applyAttempt(newProgress("n", true), { result: "wrong", hintLevel: 0 }, T0);
    expect(low.mastery).toBe(0);
    const high = applyAttempt({ ...newProgress("n", true), mastery: 95 }, { result: "correct", hintLevel: 0 }, T0);
    expect(high.mastery).toBe(100);
  });
  it("invalid 는 아무것도 바꾸지 않는다", () => {
    const p = newProgress("n", true);
    expect(applyAttempt(p, { result: "invalid", hintLevel: 0 }, T0)).toBe(p);
  });
  it("마지막 학습 시각을 기록한다", () => {
    expect(applyAttempt(newProgress("n", true), { result: "correct", hintLevel: 0 }, T0).lastStudiedAt).toBe(T0.toISOString());
  });
  it("복습 중 오답이면 다음 복습을 1일 뒤로 되돌린다", () => {
    const p = mastered({ reviewStep: 2, nextReviewAt: at(7).toISOString() });
    const next = applyAttempt(p, { result: "wrong", hintLevel: 0, isReview: true }, at(7));
    expect(next.reviewStep).toBe(0);
    expect(next.nextReviewAt).toBe(at(8).toISOString());
  });
  it("복습이 아닌 오답은 복습 일정을 건드리지 않는다", () => {
    const p = mastered();
    expect(applyAttempt(p, { result: "wrong", hintLevel: 0 }, T0).nextReviewAt).toBe(p.nextReviewAt);
  });
});

describe("completeStage", () => {
  it("통과하면 다음 단계로, 못 하면 그대로", () => {
    const p = newProgress("n", true);
    expect(completeStage(p, "concept", true, T0).currentStage).toBe("principle");
    expect(completeStage(p, "concept", false, T0).currentStage).toBe("concept");
  });
  it("apply 다음 기본 위치는 apply (deepen 은 선택)", () => {
    expect(completeStage({ ...newProgress("n", true), currentStage: "apply" }, "apply", true, T0).currentStage).toBe("apply");
  });
  it("이미 지난 단계를 다시 통과해도 뒤로 가지 않는다", () => {
    const p = { ...newProgress("n", true), currentStage: "apply" as const };
    expect(completeStage(p, "concept", true, T0).currentStage).toBe("apply");
  });
  it("apply 연속 통과 수: 통과 +1, 실패 0", () => {
    let p = newProgress("n", true);
    p = completeStage(p, "apply", true, T0);
    expect(p.consecutivePasses).toBe(1);
    p = completeStage(p, "apply", false, T0);
    expect(p.consecutivePasses).toBe(0);
  });
  it("숙달도 80 이상 + apply 한 번 통과면 mastered, 1일 뒤 복습 (T252)", () => {
    let p = { ...newProgress("n", true), mastery: 85 };
    p = completeStage(p, "apply", true, at(1));
    expect(MASTERY_CONFIG.applyPassesToMaster).toBe(1);
    expect(p.status).toBe("mastered");
    expect(p.reviewStep).toBe(0);
    expect(p.nextReviewAt).toBe(at(2).toISOString());
    expect(p.masteredAt).toBe(at(1).toISOString()); // 익힘 시각 (T13 복습 유지율 기준)
    expect(completeStage(p, "apply", true, at(5)).masteredAt).toBe(at(1).toISOString());
  });
  it("apply 를 통과하지 않으면 숙달도가 높아도 learning", () => {
    let p = { ...newProgress("n", true), mastery: 100 };
    p = completeStage(completeStage(p, "concept", true, T0), "apply", false, T0);
    expect(p.status).toBe("learning");
  });
  it("apply 를 먼저 통과하고 숙달도가 나중에 80 에 닿아도 다음 단계를 마칠 때 mastered", () => {
    let p = completeStage({ ...newProgress("n", true), mastery: 70 }, "apply", true, T0);
    expect(p.status).toBe("learning");
    p = { ...p, mastery: 84 };
    p = completeStage(p, "creative", true, at(1), ["concept", "principle", "reallife", "apply", "creative", "deepen"]);
    expect(p.status).toBe("mastered");
  });
  it("apply 를 통과해도 숙달도 80 미만이면 learning", () => {
    let p = { ...newProgress("n", true), mastery: 79 };
    p = completeStage(completeStage(p, "apply", true, T0), "apply", true, T0);
    expect(p.status).toBe("learning");
  });
  it("생각 테마는 apply 통과와 관계없이 creative 까지 끝내야 익힘", () => {
    const p = completeStage({ ...newProgress("t", true), mastery: 100 }, "apply", true, T0, undefined, "theme");
    expect(p.status).toBe("learning");
  });
  it("응용을 못 넘긴 채 뒤 단계를 통과해도 이어 하기 위치는 응용에 머문다 (T254)", () => {
    const sci = ["concept", "principle", "reallife", "apply", "creative", "deepen"] as const;
    let p: NodeProgress = { ...newProgress("n", true), currentStage: "apply", mastery: 100 };
    p = completeStage(p, "apply", false, T0, sci);
    p = completeStage(p, "creative", true, T0, sci);
    expect(p.currentStage).toBe("apply");
    expect(p.status).toBe("learning");
    // 다음에 응용을 통과하면 창의 단계로 나아가고 익힘이 된다
    p = completeStage(p, "apply", true, at(1), sci);
    expect(p.currentStage).toBe("creative");
    expect(p.status).toBe("mastered");
  });
  it("앞 단계를 못 넘기면 뒤 단계를 통과해도 그 단계에 머문다 (수학) (T254)", () => {
    let p: NodeProgress = { ...newProgress("n", true), currentStage: "principle" };
    p = completeStage(p, "principle", false, T0);
    p = completeStage(p, "reallife", true, T0);
    expect(p.currentStage).toBe("principle");
    // 확인 문제로 건너뛸 때처럼 차례대로 통과하면 한 칸씩 나아간다
    const q = completeStage(completeStage(newProgress("m", true), "concept", true, T0), "principle", true, T0);
    expect(q.currentStage).toBe("reallife");
  });
  it("deepen 통과는 deepenDone 으로 기록", () => {
    expect(completeStage(mastered(), "deepen", true, T0).deepenDone).toBe(true);
    expect(completeStage(mastered(), "deepen", false, T0).deepenDone).toBe(false);
  });
});

describe("복습 간격 1·3·7·21일", () => {
  it("틀림 없이 복습하면 간격이 늘어나고 21일에서 멈춘다", () => {
    let p = mastered();
    const gaps: number[] = [];
    let now = at(1);
    for (let i = 0; i < 4; i++) {
      p = completeReview(p, false, now);
      const next = new Date(p.nextReviewAt ?? "");
      gaps.push(Math.round((next.getTime() - now.getTime()) / DAY_MS));
      now = next;
    }
    expect(gaps).toEqual([3, 7, 21, 21]);
  });
  it("복습에서 틀리면 1일로 되돌린다", () => {
    const p = completeReview(mastered({ reviewStep: 3 }), true, at(30));
    expect(p.reviewStep).toBe(0);
    expect(p.nextReviewAt).toBe(at(31).toISOString());
  });
  it("review 상태에서 숙달도가 80 이상으로 돌아오면 mastered", () => {
    const p = completeReview(mastered({ status: "review", mastery: 82, lastStudiedAt: at(5).toISOString() }), false, at(5));
    expect(p.status).toBe("mastered");
  });
  it("review 상태에서 숙달도가 낮으면 review 유지", () => {
    const p = completeReview(mastered({ status: "review", mastery: 65, lastStudiedAt: at(5).toISOString() }), false, at(5));
    expect(p.status).toBe("review");
  });
});

describe("망각(하루 −1, 최저 60, 70 미만이면 review)", () => {
  it("하루마다 1씩 줄어든다", () => {
    expect(effectiveMastery(mastered(), at(5))).toBe(85);
    expect(effectiveMastery(mastered(), at(0.5))).toBe(90);
  });
  it("60 아래로는 내려가지 않는다", () => {
    expect(effectiveMastery(mastered(), at(100))).toBe(MASTERY_CONFIG.decayFloor);
  });
  it("learning 노드는 줄지 않는다", () => {
    const p = { ...newProgress("n", true), mastery: 50, lastStudiedAt: T0.toISOString() };
    expect(effectiveMastery(p, at(30))).toBe(50);
  });
  it("70 미만이 되면 review", () => {
    expect(refresh(mastered(), at(20)).status).toBe("mastered"); // 70
    expect(refresh(mastered(), at(21)).status).toBe("review"); // 69
  });
  it("공부하면 줄어든 값에서 다시 더한다", () => {
    const p = applyAttempt(mastered(), { result: "correct", hintLevel: 0 }, at(10));
    expect(p.mastery).toBe(80 + 12);
    expect(p.lastStudiedAt).toBe(at(10).toISOString());
  });
});

describe("unlockReady", () => {
  const nodes = [node("a"), node("b", ["a"]), node("c", ["a", "m.e4.missing"])];
  it("선수 노드가 없거나 콘텐츠에 없는 선수만 있으면 바로 learning", () => {
    const out = unlockReady([], [node("x", ["m.e4.missing"]), node("y")]);
    expect(out.map((p) => p.status)).toEqual(["learning", "learning"]);
  });
  it("선수 노드가 mastered 가 아니면 locked", () => {
    const out = unlockReady([], nodes);
    expect(out.map((p) => p.status)).toEqual(["learning", "locked", "locked"]);
  });
  it("선수 노드가 mastered(또는 review) 되면 learning 으로 열린다", () => {
    const first = unlockReady([], nodes);
    const done = first.map((p) => (p.nodeId === "a" ? { ...p, status: "review" as const } : p));
    expect(unlockReady(done, nodes).map((p) => p.status)).toEqual(["review", "learning", "learning"]);
  });
});

describe("curriculumOrder", () => {
  it("선수 노드가 앞에 온다", () => {
    expect(curriculumOrder([node("c", ["b"]), node("b", ["a"]), node("a")])).toEqual(["a", "b", "c"]);
  });
  it("순환이 있어도 멈추지 않는다", () => {
    expect(curriculumOrder([node("a", ["b"]), node("b", ["a"])])).toEqual(["a", "b"]);
  });
});

describe("recommendToday", () => {
  const order = ["a", "b", "c", "d"];
  const p = (nodeId: string, over: Partial<NodeProgress>) => ({ ...newProgress(nodeId, true), ...over });

  it("처음 시작: 새 개념만", () => {
    const plan = recommendToday([p("a", {}), p("b", { status: "locked" })], order, T0);
    expect(plan).toEqual({ newConcept: "a" });
  });
  it("새 개념은 learning 중 순서상 가장 앞", () => {
    expect(recommendToday([p("c", {}), p("b", {})], order, T0).newConcept).toBe("b");
  });
  it("복습은 next_review_at 이 지난 것 중 가장 오래된 것", () => {
    const progress = [
      mastered({ nodeId: "a", nextReviewAt: at(2).toISOString(), deepenDone: true }),
      mastered({ nodeId: "b", nextReviewAt: at(1).toISOString(), deepenDone: true }),
      mastered({ nodeId: "c", nextReviewAt: at(9).toISOString(), deepenDone: true }),
    ];
    expect(recommendToday(progress, order, at(3)).review).toBe("b");
  });
  it("도전은 deepen 을 안 한 mastered 노드, 복습 칸과 겹치지 않게", () => {
    const progress = [
      mastered({ nodeId: "a", nextReviewAt: at(1).toISOString() }),
      mastered({ nodeId: "b", nextReviewAt: at(9).toISOString() }),
      p("c", {}),
    ];
    expect(recommendToday(progress, order, at(2))).toEqual({ newConcept: "c", review: "a", challenge: "b" });
  });
  it("순서 목록에 없는 노드는 뒤로", () => {
    expect(recommendToday([p("zz", {}), p("d", {})], order, T0).newConcept).toBe("d");
  });
  it("할 것이 없으면 빈 계획", () => {
    expect(recommendToday([], order, T0)).toEqual({});
  });
});

describe("promoteReady (바뀐 익힘 기준으로 기존 기록 다시 판정, T252)", () => {
  const nodes = [node("a"), node("b"), node("c"), node("d"), { id: "t", prerequisites: [], kind: "theme" } as unknown as ConceptNode];
  const learning = (id: string, over: Partial<NodeProgress> = {}): NodeProgress => ({ ...newProgress(id, true), currentStage: "creative", ...over });
  it("숙달도 80 이상 + apply 1회 통과인 학습 중 노드만 익힘으로 올린다", () => {
    const out = promoteReady(
      [
        learning("a", { mastery: 100, consecutivePasses: 1 }),
        learning("b", { mastery: 100, consecutivePasses: 0 }),
        learning("c", { mastery: 79, consecutivePasses: 1 }),
        learning("t", { mastery: 100, consecutivePasses: 1 }),
        learning("x", { mastery: 100, consecutivePasses: 1 }), // 콘텐츠에 없는 노드
      ],
      nodes,
      T0,
    );
    expect(out.map((p) => [p.nodeId, p.status])).toEqual([
      ["a", "mastered"],
      ["b", "learning"],
      ["c", "learning"],
      ["t", "learning"],
      ["x", "learning"],
    ]);
    expect(out[0]).toMatchObject({ reviewStep: 0, nextReviewAt: at(1).toISOString(), masteredAt: T0.toISOString(), currentStage: "creative" });
  });
  it("이미 익힘·복습·잠김 상태는 그대로 둔다", () => {
    const before = [mastered({ nodeId: "a", consecutivePasses: 1 }), mastered({ nodeId: "b", status: "review", mastery: 65 }), { ...newProgress("c", false), mastery: 90, consecutivePasses: 1 }];
    expect(promoteReady(before, nodes, at(3))).toEqual(before);
  });
  it("올린 노드를 선수로 둔 노드는 unlockReady 로 열린다", () => {
    const deps = [node("a"), node("d", ["a"])];
    const out = unlockReady(promoteReady([learning("a", { mastery: 90, consecutivePasses: 1 }), newProgress("d", false)], deps, T0), deps);
    expect(out.find((p) => p.nodeId === "d")?.status).toBe("learning");
  });
});

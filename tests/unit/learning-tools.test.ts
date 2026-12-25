import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode } from "@/lib/content/types";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { cardHref, withResume, type HomeCard } from "@/lib/home/cards";
import { initSession, reduce } from "@/lib/learn/session";
import {
  buildConceptMap,
  buildPracticeView,
  defaultStartStage,
  dueReviews,
  findMapNode,
  findProblem,
  giftedAfterNode,
  nodeAction,
  parseStage,
  pickResume,
  pickRetryProblems,
  reachableStages,
  weekSummary,
  type AttemptLite,
} from "@/lib/learn/tools";

const node = loadNode("m.e5.frac.simplify");
const p = (over: Partial<NodeProgress> = {}): NodeProgress => ({ ...newProgress(node.id, true), ...over });
const child = (id: string, prerequisites: string[], title = id): ConceptNode => ({ ...node, id, title, prerequisites });

describe("단계 고르기", () => {
  it("initSession 은 고른 단계의 안내부터 시작한다", () => {
    const s = initSession("reallife");
    expect(s.stageIdx).toBe(2);
    expect(s.phase).toBe("intro");
    expect(initSession().stageIdx).toBe(0);
  });

  it("goto-stage 는 그 단계 안내로 가고, 모르는 단계는 무시한다", () => {
    let s = reduce(node, initSession(), { type: "start-problems" });
    s = reduce(node, s, { type: "goto-stage", stage: "principle" });
    expect(s.stageIdx).toBe(1);
    expect(s.phase).toBe("intro");
    expect(s.queue).toEqual([]);
    const same = reduce(node, s, { type: "goto-stage", stage: "nope" as never });
    expect(same).toBe(s);
  });

  it("지나온 단계까지 누를 수 있고, 심화는 응용을 통과해야 열린다", () => {
    expect(reachableStages(undefined, { stageIdx: 0, passed: [] })).toEqual(["concept"]);
    expect(reachableStages(p({ currentStage: "reallife" }), { stageIdx: 0, passed: [] })).toEqual(["concept", "principle", "reallife"]);
    expect(reachableStages(undefined, { stageIdx: 3, passed: ["concept", "principle", "reallife"] })).toEqual(["concept", "principle", "reallife", "apply"]);
    expect(reachableStages(undefined, { stageIdx: 3, passed: ["apply"] })).toContain("deepen");
    expect(reachableStages(p({ currentStage: "apply", consecutivePasses: 1 }), { stageIdx: 0, passed: [] })).toContain("deepen");
    expect(reachableStages(p({ status: "mastered", currentStage: "apply" }), { stageIdx: 0, passed: [] })).toHaveLength(5);
    expect(reachableStages(undefined, { stageIdx: 4, passed: [] })).toContain("deepen");
  });

  it("주소의 stage 값은 아는 단계만 받는다", () => {
    expect(parseStage("apply")).toBe("apply");
    expect(parseStage("x")).toBeUndefined();
    expect(parseStage(null)).toBeUndefined();
  });
});

describe("이어 하기", () => {
  it("학습 중이고 개념보다 뒤에 있는 노드 중 가장 최근 것", () => {
    const list = [
      p({ nodeId: "a", currentStage: "principle", lastStudiedAt: "2027-03-01T00:00:00Z" }),
      p({ nodeId: "b", currentStage: "apply", lastStudiedAt: "2027-03-03T00:00:00Z" }),
      p({ nodeId: "c", currentStage: "concept", lastStudiedAt: "2027-03-05T00:00:00Z" }),
      p({ nodeId: "d", status: "mastered", currentStage: "apply", lastStudiedAt: "2027-03-06T00:00:00Z" }),
      p({ nodeId: "e", currentStage: "apply", lastStudiedAt: null }),
    ];
    expect(pickResume(list)?.nodeId).toBe("b");
    expect(pickResume([p()])).toBeUndefined();
  });

  it("이어 하기 카드가 맨 앞에 오고 같은 노드 카드는 빠진다", () => {
    const cards: HomeCard[] = [{ kind: "new", nodeId: node.id, title: "t", summary: "s" }, { kind: "review", nodeId: "other", title: "o", summary: "s" }];
    const out = withResume(cards, p({ currentStage: "principle" }), [node]);
    expect(out.map((c) => c.kind)).toEqual(["resume", "review"]);
    expect(cardHref(out[0] as HomeCard)).toBe(`/learn/${node.id}?stage=principle`);
    expect(cardHref(out[1] as HomeCard)).toBe("/learn/other");
    expect(withResume(cards, undefined, [node])).toBe(cards);
    expect(withResume(cards, p({ nodeId: "missing" }), [node])).toBe(cards);
  });
});

describe("멈춘 단계부터 이어 하기 (T254)", () => {
  it("단계를 붙이지 않은 링크로 와도 학습 중 노드는 멈춘 단계부터", () => {
    expect(defaultStartStage(p({ currentStage: "apply" }))).toBe("apply");
    expect(defaultStartStage(p({ currentStage: "creative" }))).toBe("creative");
    // 처음 여는 노드, 개념 단계, 익힌 노드(복습)는 처음부터
    expect(defaultStartStage(undefined)).toBeUndefined();
    expect(defaultStartStage(p())).toBeUndefined();
    expect(defaultStartStage(p({ status: "mastered", currentStage: "apply" }))).toBeUndefined();
  });
  it("이어 하기로 응용을 건너 시작해도 마침 화면에서 다음 영재 층을 권한다", () => {
    const fresh = { passed: [] as NodeProgress["currentStage"][], triedApply: false };
    expect(giftedAfterNode(node, p({ currentStage: "apply", consecutivePasses: 1 }), fresh)).toBe(1);
    expect(giftedAfterNode(node, p({ consecutivePasses: 1, giftedTier: 1 }), fresh)).toBe(2);
    // 3층부터는 익힘 조건이 있어 여기서 권하지 않는다
    expect(giftedAfterNode(node, p({ status: "mastered", giftedTier: 2 }), fresh)).toBeNull();
    // 이번에 응용을 통과했으면 권하고, 이번에 응용을 못 넘겼으면 권하지 않는다
    expect(giftedAfterNode(node, p(), { passed: ["apply"], triedApply: true })).toBe(1);
    expect(giftedAfterNode(node, p({ consecutivePasses: 1 }), { passed: [], triedApply: true })).toBeNull();
    expect(giftedAfterNode(node, p(), fresh)).toBeNull();
    expect(giftedAfterNode({}, p({ consecutivePasses: 1 }), fresh)).toBeNull();
  });
});

describe("다시 도전할 문제", () => {
  const first = node.stages.concept.problems[0]?.id as string;
  const second = node.stages.concept.problems[1]?.id as string;
  const a = (problem_id: string, result: string, created_at: string, node_id = node.id): AttemptLite => ({ node_id, stage: "concept", problem_id, result, created_at });

  it("틀린 뒤 끝내 못 맞힌 문제만, 나중에 맞히면 빠진다", () => {
    const items = pickRetryProblems(
      [
        a(first, "wrong", "2027-03-01T01:00:00Z"),
        a(second, "wrong", "2027-03-01T02:00:00Z"),
        a(second, "correct", "2027-03-01T03:00:00Z"),
        a("ghost", "wrong", "2027-03-01T04:00:00Z"),
        a(first, "correct", "2027-02-28T00:00:00Z"), // 틀리기 전에 맞힌 것은 상관없다
      ],
      [node],
    );
    expect(items).toEqual([{ nodeId: node.id, stage: "concept", problemId: first }]);
    expect(findProblem([node], items[0] as never)?.id).toBe(first);
  });

  it("다시 틀리면 다시 목록에 들어온다", () => {
    const items = pickRetryProblems(
      [a(first, "wrong", "2027-03-01T01:00:00Z"), a(first, "self", "2027-03-01T02:00:00Z"), a(first, "wrong", "2027-03-02T01:00:00Z")],
      [node],
    );
    expect(items).toHaveLength(1);
  });

  it("화면용으로 노드별 개수와 복습 목록을 만든다", () => {
    const v = buildPracticeView([{ nodeId: node.id }, { nodeId: "missing" }], [{ nodeId: node.id, stage: "concept", problemId: first }], [node]);
    expect(v.reviews.map((r) => r.nodeId)).toEqual([node.id]);
    expect(v.retryByNode).toEqual([{ nodeId: node.id, title: node.title, count: 1 }]);
  });
});

describe("오늘 복습", () => {
  it("복습 시각이 지난 익힌 노드만, 오래된 순", () => {
    const now = new Date("2027-03-10T00:00:00Z");
    const list = [
      p({ nodeId: "a", status: "mastered", nextReviewAt: "2027-03-09T00:00:00Z" }),
      p({ nodeId: "b", status: "review", nextReviewAt: "2027-03-01T00:00:00Z" }),
      p({ nodeId: "c", status: "mastered", nextReviewAt: "2027-03-11T00:00:00Z" }),
      p({ nodeId: "d", status: "learning", nextReviewAt: "2027-03-01T00:00:00Z" }),
    ];
    expect(dueReviews(list, now).map((x) => x.nodeId)).toEqual(["b", "a"]);
  });
});

describe("이번 주 요약", () => {
  // 2027-03-10 은 수요일 (한국 시간)
  const now = new Date("2027-03-10T03:00:00Z");
  it("월요일 시작으로 공부한 날을 표시하고 지난주와 비교한다", () => {
    const w = weekSummary(["2027-03-08T01:00:00Z", "2027-03-10T00:30:00Z", "2027-03-03T01:00:00Z"], now);
    expect(w.days).toEqual([true, false, true, false, false, false, false]);
    expect(w.studiedDays).toBe(2);
    expect(w.lastWeekDays).toBe(1);
    expect(w.message).toContain("1일 더");
  });
  it("한국 시간 자정을 기준으로 날짜를 나눈다", () => {
    // 3월 7일(일) 15:30 UTC = 3월 8일(월) 00:30 KST
    expect(weekSummary(["2027-03-07T15:30:00Z"], now).days[0]).toBe(true);
  });
  it("문구: 처음 · 같음 · 적음", () => {
    expect(weekSummary([], now).message).toContain("첫 공부");
    expect(weekSummary(["2027-03-08T01:00:00Z", "2027-03-01T01:00:00Z"], now).message).toContain("지난주만큼");
    expect(weekSummary(["2027-03-08T01:00:00Z", "2027-03-01T01:00:00Z", "2027-03-02T01:00:00Z"], now).message).toContain("오늘도");
  });
});

describe("개념 지도", () => {
  const now = new Date("2027-03-10T00:00:00Z");
  const nodes = [child("a", [], "약분"), child("b", ["a"], "통분"), { ...child("c", [], "다른 영역"), domain: "geometry-measurement" as const }];

  it("학년·영역으로 묶고 상태·지나온 단계·잠금 이유를 채운다", () => {
    const groups = buildConceptMap(
      [p({ nodeId: "a", currentStage: "reallife", mastery: 40 })],
      nodes,
      ["a", "b", "c", "x"],
      now,
    );
    expect(groups.map((g) => g.label)).toEqual(["초5 · 수와 연산", "초5 · 도형과 측정"]);
    const [a, b] = groups[0]?.nodes ?? [];
    expect(a).toMatchObject({ status: "learning", stagesDone: 2, mastery: 40 });
    expect(b).toMatchObject({ status: "locked", stagesDone: 0, needs: ["약분"] });
    expect(groups[1]?.nodes[0]?.status).toBe("learning");
  });

  it("익힌 노드는 4단계(심화까지 하면 5), 복습 때가 지나면 due", () => {
    const groups = buildConceptMap(
      [p({ nodeId: "a", status: "mastered", deepenDone: true, nextReviewAt: "2027-03-01T00:00:00Z" }), p({ nodeId: "b", status: "review" })],
      nodes,
      ["a", "b"],
      now,
    );
    expect(groups[0]?.nodes[0]).toMatchObject({ stagesDone: 5, due: true });
    expect(groups[0]?.nodes[1]).toMatchObject({ stagesDone: 4, due: false });
  });

  it("학습 중이어도 더 생각해 보기를 통과했으면 deepenDone (T254)", () => {
    const korean = { ...child("k", [], "생략된 내용 짐작하기"), subject: "korean" as const };
    const groups = buildConceptMap(
      [p({ nodeId: "k", currentStage: "creative", mastery: 60, deepenDone: true }), p({ nodeId: "a", status: "locked", deepenDone: true })],
      [korean, child("a", ["k"], "약분")],
      ["k", "a"],
      now,
    );
    const [k, a] = groups.flatMap((g) => g.nodes);
    // 국어 6단계: 내 생각 쓰기(creative)가 현재 단계, 더 생각해 보기는 통과
    expect(k).toMatchObject({ status: "learning", stagesDone: 4, deepenDone: true });
    expect(k?.stages.at(-1)).toBe("deepen");
    expect(a).toMatchObject({ status: "locked", deepenDone: false });
  });

  it("노드 시트는 id 로 지금 받은 지도에서 찾는다: 학습을 마친 뒤 새 지도면 새 숙달도·상태 (T339)", () => {
    const before = buildConceptMap([], nodes, ["a", "b", "c"], now);
    const after = buildConceptMap(
      [p({ nodeId: "a", status: "mastered", mastery: 100, currentStage: "apply", consecutivePasses: 1, lastStudiedAt: "2027-03-10T00:00:00Z" })],
      nodes,
      ["a", "b", "c"],
      now,
    );
    expect(findMapNode(before, "a")).toMatchObject({ status: "learning", started: false, mastery: 0 });
    expect(findMapNode(after, "a")).toMatchObject({ status: "mastered", started: true, mastery: 100 });
    // 선수를 익혔으니 다음 개념도 열린다
    expect(findMapNode(before, "b")?.status).toBe("locked");
    expect(findMapNode(after, "b")?.status).toBe("learning");
    expect(findMapNode(after, "x")).toBeNull();
  });

  it("노드 시트의 큰 버튼", () => {
    expect(nodeAction({ nodeId: "a", status: "locked", currentStage: "concept", due: false })).toBeNull();
    expect(nodeAction({ nodeId: "a", status: "learning", currentStage: "apply", due: false })).toEqual({ label: "이어 하기", href: "/learn/a?stage=apply" });
    expect(nodeAction({ nodeId: "a", status: "learning", currentStage: "concept", due: false })?.label).toBe("시작하기");
    expect(nodeAction({ nodeId: "a", status: "mastered", currentStage: "apply", due: true })?.label).toBe("복습하기");
    expect(nodeAction({ nodeId: "a", status: "review", currentStage: "apply", due: false })?.label).toBe("처음부터");
  });
});

import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { curriculumOrder, newProgress, unlockReady, type NodeProgress } from "@/lib/engine/mastery";
import { buildChoices } from "@/lib/home/cards";
import { hasStarted } from "@/lib/learn/started";
import { buildConceptMap } from "@/lib/learn/tools";

/** T257: 열렸지만 한 문제도 안 푼 개념은 화면에 "시작 전" */
const nodes = loadAllNodes();
const math = { subject: "math" as const };
const fresh = (over: Partial<NodeProgress> = {}): NodeProgress => ({ ...newProgress("x", true), ...over });

describe("hasStarted (T257)", () => {
  it("열리기만 한 노드는 시작 전", () => {
    expect(hasStarted(fresh(), math)).toBe(false);
    expect(hasStarted(undefined, math)).toBe(false);
  });

  it("한 번이라도 채점했거나 단계·숙달도·더 생각해 보기·영재 층에 흔적이 있으면 시작함", () => {
    // 개념 단계에서 틀려서 숙달도 0 이어도 풀어 본 것이다 (운영 기록: 소수와 합성수)
    expect(hasStarted(fresh({ lastStudiedAt: "2026-12-14T11:54:54.315Z" }), math)).toBe(true);
    expect(hasStarted(fresh({ mastery: 10 }), math)).toBe(true);
    expect(hasStarted(fresh({ currentStage: "principle" }), math)).toBe(true);
    expect(hasStarted(fresh({ deepenDone: true }), math)).toBe(true);
    expect(hasStarted(fresh({ giftedTier: 1 }), math)).toBe(true);
  });

  it("익힘·복습 노드는 시작함으로 본다", () => {
    expect(hasStarted(fresh({ status: "mastered" }), math)).toBe(true);
    expect(hasStarted(fresh({ status: "review" }), math)).toBe(true);
  });
});

describe("나의 진도·홈 개념 목록 (T257)", () => {
  const order = curriculumOrder(nodes);
  const now = new Date("2026-12-17T13:00:00Z");
  const first = "m.e5.divisor.meaning";
  const second = "m.e5.multiple.meaning";
  const progress = unlockReady([], nodes).map((p) =>
    p.nodeId === first ? { ...p, mastery: 40, currentStage: "reallife" as const, lastStudiedAt: now.toISOString() } : p,
  );
  const mapNodes = buildConceptMap(progress, nodes, order, now).flatMap((g) => g.nodes);
  const at = (id: string) => mapNodes.find((n) => n.nodeId === id)!;

  it("풀어 본 노드는 started, 안 푼 열린 노드와 잠긴 노드는 started 가 아니다", () => {
    expect(at(first)).toMatchObject({ status: "learning", started: true });
    expect(at(second)).toMatchObject({ status: "learning", started: false });
    expect(at("m.e5.divisor.relation")).toMatchObject({ status: "locked", started: false });
  });

  it("홈 다른 개념 고르기 목록에도 started 가 붙는다", () => {
    const choices = buildChoices(progress, nodes, order);
    expect(choices.find((c) => c.nodeId === first)?.started).toBe(true);
    expect(choices.find((c) => c.nodeId === second)?.started).toBe(false);
  });
});

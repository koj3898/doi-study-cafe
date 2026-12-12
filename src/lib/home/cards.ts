import type { ConceptNode } from "@/lib/content/types";
import type { NodeProgress, TodayPlan } from "@/lib/engine/mastery";

export type CardKind = "new" | "review" | "challenge";

export type HomeCard = { kind: CardKind; nodeId: string; title: string; summary: string };

export type NodeChoice = { nodeId: string; title: string; summary: string; status: "learning" | "mastered" | "review" };

export type HomeReward = { level: import("@/lib/rewards/level").LevelInfo; available: number };

export type HomeData = {
  nickname: string;
  /** 로그인한 아이만 */
  reward?: HomeReward;
  streak: number;
  cards: HomeCard[];
  choices: NodeChoice[];
};

/** 추천 결과를 카드로. 빈 칸과 콘텐츠에 없는 노드는 숨긴다. 순서: 새 개념 · 복습 · 도전 */
export function buildCards(plan: TodayPlan, nodes: ConceptNode[]): HomeCard[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const slots: [CardKind, string | undefined][] = [
    ["new", plan.newConcept],
    ["review", plan.review],
    ["challenge", plan.challenge],
  ];
  return slots.flatMap(([kind, id]) => {
    const node = id ? byId.get(id) : undefined;
    return node ? [{ kind, nodeId: node.id, title: node.title, summary: node.summary }] : [];
  });
}

/** "다른 개념 고르기" 목록: 학습 중·익힌 노드, 학습 순서대로 */
export function buildChoices(progress: NodeProgress[], nodes: ConceptNode[], order: string[]): NodeChoice[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return progress
    .filter((p): p is NodeProgress & { status: NodeChoice["status"] } => p.status !== "locked" && byId.has(p.nodeId))
    .sort((a, b) => order.indexOf(a.nodeId) - order.indexOf(b.nodeId))
    .map((p) => {
      const node = byId.get(p.nodeId) as ConceptNode;
      return { nodeId: p.nodeId, title: node.title, summary: node.summary, status: p.status };
    });
}

/** 카드를 끌어 옮기기: from 위치의 카드를 to 위치로 */
export function moveCard<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item as T);
  return next;
}

/** 다른 개념을 고르면 그 노드가 첫 카드가 된다. 같은 노드의 기존 카드는 뺀다. */
export function chooseNode(cards: HomeCard[], choice: NodeChoice): HomeCard[] {
  const kind: CardKind = choice.status === "learning" ? "new" : "review";
  const card: HomeCard = { kind, nodeId: choice.nodeId, title: choice.title, summary: choice.summary };
  return [card, ...cards.filter((c) => c.nodeId !== choice.nodeId)];
}

import { tierOfStage, type ConceptNode, type GiftedTier, type GiftedTierData, type Problem, type ThinkingTag } from "@/lib/content/types";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";

/** 층 이름·아이콘 (아이 화면) */
export const TIER_LABEL: Record<GiftedTier, { icon: string; label: string }> = {
  1: { icon: "🧩", label: "생각 넓히기" },
  2: { icon: "🚀", label: "도전 문제" },
  3: { icon: "🏔️", label: "영재 문제" },
  4: { icon: "🌟", label: "올림피아드" },
};

export const TAG_LABEL: Record<ThinkingTag, string> = {
  "number-theory": "수의 성질",
  combinatorics: "경우의 수",
  pattern: "규칙과 일반화",
  geometry: "도형 감각",
  logic: "논리와 추론",
  proof: "설명과 증명",
  observe: "관찰",
  classify: "분류",
  measure: "측정",
  predict: "예상",
  infer: "추리",
  variables: "변인 통제",
  model: "모형",
  data: "자료 해석",
  evaluate: "평가와 비판",
  structure: "글의 짜임",
  vocab: "어휘",
  grammar: "어법",
  perspective: "관점",
  argue: "논증",
  create: "창의 표현",
  listen: "듣기 이해",
  read: "읽기 이해",
  express: "영어 표현",
  culture: "문화 이해",
};

export function parseTier(raw: string | null | undefined): GiftedTier | undefined {
  return raw === "1" || raw === "2" || raw === "3" || raw === "4" ? (Number(raw) as GiftedTier) : undefined;
}

export function tierData(node: ConceptNode, tier: GiftedTier): GiftedTierData | undefined {
  return node.gifted?.tiers.find((t) => t.tier === tier);
}

const masteredStatus = (p: Pick<NodeProgress, "status"> | undefined) => p?.status === "mastered" || p?.status === "review";

export type TierAccess = { open: true } | { open: false; reason: string };

/**
 * 층이 열렸는지 (T11 §1).
 * 1층: 그 노드 응용(apply) 통과 · 2층: 1층 통과 · 3층: 2층 통과 + 그 노드 익힘 + requires 노드 모두 익힘.
 * 4층(올림피아드, T60): 3층 통과.
 * `others` 는 다른 노드의 진도 (requires 확인용).
 */
export function tierAccess(node: ConceptNode, tier: GiftedTier, p: NodeProgress | undefined, others: NodeProgress[] = [], titles: Map<string, string> = new Map()): TierAccess {
  if (!tierData(node, tier)) return { open: false, reason: "이 개념에는 아직 이 층 문제가 없어요." };
  const done = p?.giftedTier ?? 0;
  if (tier === 1) {
    const applyPassed = p !== undefined && (p.consecutivePasses >= 1 || masteredStatus(p) || done >= 1);
    return applyPassed ? { open: true } : { open: false, reason: "응용 단계를 통과하면 열려요." };
  }
  if (tier === 2) return done >= 1 ? { open: true } : { open: false, reason: "🧩 생각 넓히기를 통과하면 열려요." };
  if (tier === 4) return done >= 3 ? { open: true } : { open: false, reason: "🏔️ 영재 문제를 통과하면 열려요." };
  if (done < 2) return { open: false, reason: "🚀 도전 문제를 통과하면 열려요." };
  if (!masteredStatus(p)) return { open: false, reason: "이 개념을 익히면 열려요." };
  const missing = (node.gifted?.requires ?? []).filter((id) => !masteredStatus(others.find((o) => o.nodeId === id)));
  if (missing.length > 0) return { open: false, reason: `먼저 ${missing.map((id) => titles.get(id) ?? id).join(", ")}을(를) 익히면 열려요.` };
  return { open: true };
}

export type NextTier = { tier: GiftedTier; access: TierAccess };

/**
 * `passedTier` 층을 통과한 바로 뒤 다음 층이 열리는지 (T252).
 * 마침 화면이 "다음 층이 열렸어"라고 말하기 전에 확인한다. 3층은 2층 통과만으로는 안 열리고 개념을 익혀야 한다.
 * 다음 층 문제가 없으면 null.
 */
export function nextTierAccess(node: ConceptNode, passedTier: GiftedTier, p: NodeProgress | undefined, others: NodeProgress[] = [], titles: Map<string, string> = new Map()): NextTier | null {
  if (passedTier >= 4) return null;
  const tier = (passedTier + 1) as GiftedTier;
  if (!tierData(node, tier)) return null;
  const before = p ?? newProgress(node.id, true);
  return { tier, access: tierAccess(node, tier, { ...before, giftedTier: Math.max(before.giftedTier ?? 0, passedTier) }, others, titles) };
}

/** 한 층을 통과했는지: 맞힌(또는 스스로 확인한) 문제 수 >= minCorrect */
export function tierPassed(data: GiftedTierData, solvedIds: Iterable<string>): boolean {
  const ids = new Set(data.problems.map((p) => p.id));
  const solved = [...new Set(solvedIds)].filter((id) => ids.has(id)).length;
  return solved >= Math.max(1, data.pass.minCorrect);
}

/** 풀이를 보여 줘도 되는지: 맞혔거나, 힌트를 끝까지 봤을 때 */
export function canShowSolution(problem: Problem, state: { solved: boolean; hintLevel: number }): boolean {
  if (!problem.solution) return false;
  return state.solved || state.hintLevel >= (problem.hints?.length ?? 0);
}

export function findGiftedProblem(node: ConceptNode | undefined, stage: string, problemId: string): Problem | undefined {
  const tier = tierOfStage(stage);
  if (!node || tier === null) return undefined;
  return tierData(node, tier)?.problems.find((p) => p.id === problemId);
}

export type TagStat = { tag: ThinkingTag; label: string; tried: number; solved: number };

/**
 * "생각 힘": 주제 태그별로 도전한 문제 수와 맞힌 문제 수 (같은 문제는 한 번만 센다).
 * 다른 사람과 비교하지 않는다. 시도가 없는 태그는 빠진다.
 */
export function thinkingStats(attempts: { node_id: string; stage: string; problem_id: string; result: string }[], nodes: ConceptNode[]): TagStat[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const tried = new Map<ThinkingTag, Set<string>>();
  const solved = new Map<ThinkingTag, Set<string>>();
  for (const a of attempts) {
    if (a.result === "invalid") continue;
    const problem = findGiftedProblem(byId.get(a.node_id), a.stage, a.problem_id);
    if (!problem?.tags) continue;
    const key = `${a.node_id}|${a.stage}|${a.problem_id}`;
    for (const tag of problem.tags) {
      tried.set(tag, (tried.get(tag) ?? new Set()).add(key));
      if (a.result === "correct" || a.result === "self") solved.set(tag, (solved.get(tag) ?? new Set()).add(key));
    }
  }
  return [...tried.keys()]
    .sort((a, b) => Object.keys(TAG_LABEL).indexOf(a) - Object.keys(TAG_LABEL).indexOf(b))
    .map((tag) => ({ tag, label: TAG_LABEL[tag], tried: tried.get(tag)?.size ?? 0, solved: solved.get(tag)?.size ?? 0 }));
}

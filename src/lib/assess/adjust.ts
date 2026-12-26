import type { ConceptNode, GiftedTier, PassageBlock, Problem, StageName } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import { recommendToday, refresh, type NodeProgress, type TodayPlan } from "@/lib/engine/mastery";
import { tierAccess } from "@/lib/learn/gifted";
import { ASSESS_CONFIG as C, levelRank, type LevelOrUnknown } from "./config";
import { kstDay, type AssessAttempt, type Metrics } from "./metrics";

const isMastered = (p: NodeProgress) => p.status === "mastered" || p.status === "review";

/** 복습 간격 배율 (T13 §3-2). 복습 기록이 적으면 1 */
export function reviewMultiplier(m: Metrics | undefined): number {
  if (!m || m.reviewRetention === null || m.reviewCount < C.l1ReviewMinCount) return 1;
  const retention = m.reviewRetention;
  return C.reviewStretch.find((s) => retention >= s.minRetention)?.multiplier ?? 1;
}

/** 하루 새 개념 수 1~3: 최근 7일 공부한 날과 첫 시도 정답률로 (T13 §3-2). L1 은 1개 */
export function newPerDay(level: LevelOrUnknown, attempts: AssessAttempt[], now: Date): number {
  if (level === "L1" || level === "unknown") return C.newPerDayMin;
  const since = now.getTime() - 7 * DAY_MS;
  const recent = attempts.filter((a) => Date.parse(a.created_at) >= since && a.result !== "invalid" && /^(concept|principle|reallife|apply|deepen)$/.test(a.stage));
  const days = new Set(recent.map((a) => kstDay(a.created_at))).size;
  if (days < C.newPerDayStudyDays || recent.length === 0) return C.newPerDayMin;
  const first = new Map<string, AssessAttempt>();
  for (const a of [...recent].sort((x, y) => Date.parse(x.created_at) - Date.parse(y.created_at))) {
    const key = `${a.node_id}|${a.stage}|${a.problem_id}|${kstDay(a.created_at)}`;
    if (!first.has(key)) first.set(key, a);
  }
  const rate = [...first.values()].filter((a) => a.result === "correct" || a.result === "self").length / first.size;
  return Math.min(C.newPerDayMax, rate >= C.newPerDayRate3 ? 3 : rate >= C.newPerDayRate2 ? 2 : 1);
}

export type AdaptivePlan = TodayPlan & {
  /** 첫 새 개념 다음에 더 보여 줄 새 개념 (하루 분량) */
  moreNew: string[];
  /** L3 이상: 영재 트랙 다음 층 */
  gifted?: { nodeId: string; tier: GiftedTier };
  /** 카드 순서: L1 은 복습 먼저 */
  reviewFirst: boolean;
};

/**
 * 학습 레벨을 반영한 오늘의 추천 (T13 §3-2). auto=false 이거나 알아보는 중이면 기본 추천 그대로.
 * - L1: 복습·선수 우선, 새 개념 하루 1개. 복습할 때가 된 것이 없으면 숙달도가 가장 낮은 익힌 개념을 다시 다진다.
 * - L2: 기본 (새 개념 · 복습 · 도전)
 * - L3 이상: 새 개념 + 영재 트랙 층, 복습은 간격이 된 것만
 */
export function adaptivePlan(
  progress: NodeProgress[],
  order: string[],
  nodes: ConceptNode[],
  now: Date,
  opts: { level: LevelOrUnknown; auto: boolean; newCount: number },
): AdaptivePlan {
  const base = recommendToday(progress, order, now);
  if (!opts.auto || opts.level === "unknown") return { ...base, moreNew: [], reviewFirst: false };
  const rank = (id: string) => (order.indexOf(id) === -1 ? Number.MAX_SAFE_INTEGER : order.indexOf(id));
  const sorted = progress.map((p) => refresh(p, now)).sort((a, b) => rank(a.nodeId) - rank(b.nodeId));
  const learning = sorted.filter((p) => p.status === "learning").map((p) => p.nodeId);
  const count = opts.level === "L1" ? 1 : Math.max(C.newPerDayMin, Math.min(C.newPerDayMax, opts.newCount));
  const moreNew = learning.filter((id) => id !== base.newConcept).slice(0, count - 1);

  if (opts.level === "L1") {
    const weakest = sorted.filter(isMastered).sort((a, b) => a.mastery - b.mastery)[0]?.nodeId;
    const review = base.review ?? weakest;
    const plan: AdaptivePlan = { moreNew: [], reviewFirst: true };
    if (base.newConcept) plan.newConcept = base.newConcept;
    if (review) plan.review = review;
    return plan;
  }
  if (levelRank(opts.level) >= 3) {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    let gifted: AdaptivePlan["gifted"];
    for (const p of sorted) {
      const node = byId.get(p.nodeId);
      if (!node?.gifted) continue;
      const tier = Math.min(4, (p.giftedTier ?? 0) + 1) as GiftedTier;
      if ((p.giftedTier ?? 0) >= node.gifted.tiers.length) continue;
      if (tierAccess(node, tier, p, sorted).open) {
        gifted = { nodeId: node.id, tier };
        break;
      }
    }
    const plan: AdaptivePlan = { ...base, moreNew, reviewFirst: false };
    if (gifted) {
      plan.gifted = gifted;
      if (plan.challenge === gifted.nodeId) delete plan.challenge;
    }
    return plan;
  }
  return { ...base, moreNew, reviewFirst: false };
}

/** 확인 문제 (T13 §3-1): 개념·원리 단계에서 자동 채점되는 첫 문제 하나씩. 새 콘텐츠 없이 뽑는다 */
export function testOutProblems(node: ConceptNode): { stage: StageName; problem: Problem }[] {
  const pick = (stage: StageName) => node.stages[stage]?.problems.find((p) => p.answer.kind !== "self-check" && p.answer.kind !== "essay");
  return (["concept", "principle"] as const).flatMap((stage) => {
    const problem = pick(stage);
    return problem ? [{ stage, problem }] : [];
  });
}

/**
 * 확인 문제와 함께 보일 지문: 그 문제 단계의 안내에 있는 지문 (T451, 지문을 봐야 푸는 문제를 지문 없이 내지 않게).
 * 문제 글에 그 지문 본문이 이미 다 들어 있으면 두 번 보이지 않게 뺀다.
 */
export function testOutPassages(node: ConceptNode, stage: StageName, prompt = ""): PassageBlock[] {
  // 제목만 언급한 문제도 있어, 본문 문단이 모두 문제 글에 들어 있을 때만 같은 지문으로 본다
  const inPrompt = (b: PassageBlock) => b.paragraphs.length > 0 && b.paragraphs.every((para) => prompt.includes(para.slice(0, 30)));
  return (node.stages[stage]?.intro ?? []).filter((b): b is PassageBlock => b.type === "passage" && !inPrompt(b));
}

/** 확인 문제를 낼지: 자동 조정이 켜져 있고, 이 노드를 아직 시작하지 않았을 때 */
export function offerTestOut(node: ConceptNode, p: NodeProgress | undefined, auto: boolean): boolean {
  if (!auto || testOutProblems(node).length < C.testOutProblems) return false;
  return !p || (p.currentStage === "concept" && p.mastery === 0 && p.status === "learning");
}

/** 막혔을 때 먼저 볼 선수 개념: 콘텐츠에 있는 선수 중 숙달도가 가장 낮은 것 */
export function weakestPrereq(node: ConceptNode, progress: NodeProgress[], nodes: { id: string; title: string }[]): { nodeId: string; title: string } | undefined {
  const titles = new Map(nodes.map((n) => [n.id, n.title]));
  const candidates = node.prerequisites.filter((id) => titles.has(id));
  const mastery = (id: string) => progress.find((p) => p.nodeId === id)?.mastery ?? 0;
  const id = [...candidates].sort((a, b) => mastery(a) - mastery(b))[0];
  return id ? { nodeId: id, title: titles.get(id) as string } : undefined;
}

/** 자동 조정 종류와 보호자에게 보일 이유 (T13 §1: 모든 조정은 이유 한 줄) */
export const ADJUST_KINDS = ["test-out", "prereq-review", "misconception", "fast-track"] as const;
export type AdjustKind = (typeof ADJUST_KINDS)[number];

export function adjustReason(kind: AdjustKind | "level", title: string, extra = ""): string {
  switch (kind) {
    case "test-out":
      return `'${title}' 확인 문제를 힌트 없이 모두 맞혀 개념·원리 단계를 건너뛰었어요.`;
    case "prereq-review":
      return `'${title}'에서 한 단계를 두 번 모두 통과하지 못해 선수 개념${extra ? ` '${extra}'` : ""} 복습을 추천했어요.`;
    case "misconception":
      return `'${title}'에서 같은 오개념이 반복되어 안내 카드를 보여 줬어요${extra ? ` (${extra})` : ""}.`;
    case "fast-track":
      return `'${title}' 응용을 힌트 없이 첫 시도에 모두 맞혀 심화·생각 넓히기를 바로 제안했어요.`;
    case "level":
      return `학습 레벨이 바뀌었어요: ${extra}`;
  }
}

/** 이번 세션에서 방금 이 오개념이 반복 기준(2번)에 닿았는지. 닿은 그 순간 한 번만 true */
export function misconceptionJustRepeated(attempts: { misconception?: string }[], id: string | undefined): boolean {
  if (!id) return false;
  return attempts.filter((a) => a.misconception === id).length === C.misconceptionRepeat;
}

/** 응용 단계 문제를 모두 힌트 없이 첫 시도에 맞혔는지 (빠른 진행 제안) */
export function applyAllFirstTry(node: ConceptNode, attempts: { stage: StageName; problemId: string; result: string; hintLevel: number }[]): boolean {
  const ids = node.stages.apply.problems.map((p) => p.id);
  return (
    ids.length > 0 &&
    ids.every((id) => {
      const first = attempts.find((a) => a.stage === "apply" && a.problemId === id);
      return first !== undefined && first.result !== "wrong" && first.hintLevel === 0;
    })
  );
}

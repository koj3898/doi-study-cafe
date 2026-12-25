import { schoolOf } from "@/lib/content/catalog";
import { STAGE_ORDER, type ConceptNode, type NodeKind, type StageName } from "@/lib/content/types";
import { MASTERY_CONFIG as C, DAY_MS } from "./config";
import type { GradeStatus } from "./grade";

export type NodeStatus = "locked" | "learning" | "mastered" | "review";

/** node_progress 테이블 한 행과 같은 모양 (시간은 ISO 문자열) */
export type NodeProgress = {
  nodeId: string;
  mastery: number;
  status: NodeStatus;
  currentStage: StageName;
  consecutivePasses: number;
  lastStudiedAt: string | null;
  nextReviewAt: string | null;
  /** 다음 복습이 reviewIntervalsDays 의 몇 번째 간격인지 */
  reviewStep: number;
  deepenDone: boolean;
  /** 영재 심화 트랙에서 통과한 가장 높은 층 (0~3, T11). 숙달도와 무관 */
  giftedTier?: number;
  /** 처음 익힘이 된 시각 (T13 복습 유지율 기준). 마이그레이션 전 행에는 없다 */
  masteredAt?: string | null;
};

const clamp = (v: number) => Math.min(C.max, Math.max(C.min, v));
const addDays = (now: Date, days: number) => new Date(now.getTime() + days * DAY_MS).toISOString();
const wasMastered = (s: NodeStatus) => s === "mastered" || s === "review";

export function newProgress(nodeId: string, unlocked: boolean): NodeProgress {
  return {
    nodeId,
    mastery: 0,
    status: unlocked ? "learning" : "locked",
    currentStage: "concept",
    consecutivePasses: 0,
    lastStudiedAt: null,
    nextReviewAt: null,
    reviewStep: 0,
    deepenDone: false,
  };
}

/** 한 번의 채점 결과가 숙달도에 주는 변화량 */
export function masteryDelta(result: GradeStatus, hintLevel: number): number {
  if (result === "wrong") return C.wrong;
  if (result !== "correct") return 0; // invalid, self 는 숙달도에 넣지 않는다
  if (hintLevel <= 0) return C.correctNoHint;
  if (hintLevel <= C.lightHintMax) return C.correctLightHint;
  return C.correctHeavyHint;
}

/** 마지막 학습 뒤 지난 날수만큼 줄어든 숙달도 (mastered·review 노드만, 최저 60) */
export function effectiveMastery(p: NodeProgress, now: Date): number {
  if (!wasMastered(p.status) || !p.lastStudiedAt) return p.mastery;
  const days = Math.floor((now.getTime() - Date.parse(p.lastStudiedAt)) / DAY_MS);
  if (days <= 0) return p.mastery;
  return Math.min(p.mastery, Math.max(C.decayFloor, p.mastery - days * C.decayPerDay));
}

/** 줄어든 숙달도를 반영하고, 70 미만이면 review 로 바꾼다. lastStudiedAt 은 그대로 둔다. */
export function refresh(p: NodeProgress, now: Date): NodeProgress {
  const mastery = effectiveMastery(p, now);
  const status = p.status === "mastered" && mastery < C.reviewBelow ? "review" : p.status;
  return { ...p, mastery, status };
}

export type AttemptInput = { result: GradeStatus; hintLevel: number; isReview?: boolean };

/** 문제 하나를 채점한 뒤 호출 */
export function applyAttempt(p: NodeProgress, a: AttemptInput, now: Date): NodeProgress {
  if (a.result === "invalid") return p; // 시도로 세지 않는다
  const base = refresh(p, now);
  const next: NodeProgress = {
    ...base,
    mastery: clamp(base.mastery + masteryDelta(a.result, a.hintLevel)),
    lastStudiedAt: now.toISOString(),
  };
  if (a.isReview && a.result === "wrong") {
    next.reviewStep = 0;
    next.nextReviewAt = addDays(now, C.reviewResetDays);
  }
  return next;
}

/** 영재 트랙 한 층을 마쳤을 때 호출. 숙달도·익힘 판정에는 영향이 없다 (T11 §1) */
export function completeGiftedTier(p: NodeProgress, tier: number, passed: boolean): NodeProgress {
  if (!passed) return p;
  return { ...p, giftedTier: Math.max(p.giftedTier ?? 0, tier) };
}

/**
 * 한 단계(라운드 포함)를 마쳤을 때 호출. passed 는 콘텐츠의 pass 기준으로 판단한 값.
 * order 는 노드의 단계 순서 (T113: 과학은 추리 다음에 창의 사고가 있다). 익힘 판정은 과목과 관계없이 apply 통과로 한다.
 * kind = "theme" (T155 국어 생각 테마)는 점수 대신 creative(반대편에서 생각하기)까지 끝내면 익힘이 되고, 간격 복습은 잡지 않는다.
 */
export function completeStage(p: NodeProgress, stage: StageName, passed: boolean, now: Date, order: readonly StageName[] = STAGE_ORDER, kind?: NodeKind): NodeProgress {
  const next = { ...refresh(p, now) };
  const idx = order.indexOf(stage);
  // deepen 은 선택이므로 기본 위치는 deepen 바로 앞 단계(수학 apply, 과학 creative)에서 멈춘다
  const last = order.indexOf("deepen") > 0 ? order.indexOf("deepen") - 1 : order.length - 1;
  // 지금 단계(이어 하기 위치)를 통과했을 때만 한 칸 나아간다 (T254).
  // 세션은 못 넘긴 단계가 있어도 다음 단계로 계속 가므로, 뒤 단계를 통과했다고 못 넘긴 단계를 건너뛰면
  // 이어 하기·개념 지도가 통과하지 않은 단계를 "지난 단계"로 보이고 익힘에 필요한 응용을 다시 안 하게 된다.
  const current = order.indexOf(next.currentStage);
  if (passed && idx >= 0 && (idx === current || current < 0)) {
    next.currentStage = order[Math.min(idx + 1, last)] ?? next.currentStage;
  }
  if (stage === "apply") next.consecutivePasses = passed ? next.consecutivePasses + 1 : 0;
  if (stage === "deepen" && passed) next.deepenDone = true;

  if (kind === "theme") {
    if (stage === "creative" && passed && next.status === "learning") {
      next.status = "mastered";
      next.mastery = Math.max(next.mastery, C.masteredMin);
      next.nextReviewAt = null;
      if (!next.masteredAt) next.masteredAt = now.toISOString();
    }
    return next;
  }

  return readyToMaster(next) ? markMastered(next, now) : next;
}

/** 개념 노드(생각 테마 제외)의 익힘 조건: 학습 중 + 숙달도 80 이상 + apply 통과 수 (config) */
function readyToMaster(p: NodeProgress): boolean {
  return p.status === "learning" && p.mastery >= C.masteredMin && p.consecutivePasses >= C.applyPassesToMaster;
}

/** 익힘으로 바꾸고 첫 복습을 1일 뒤로 잡는다. 처음 익힌 시각은 한 번만 적는다. */
function markMastered(p: NodeProgress, now: Date): NodeProgress {
  return {
    ...p,
    status: "mastered",
    reviewStep: 0,
    nextReviewAt: addDays(now, C.reviewIntervalsDays[0]),
    masteredAt: p.masteredAt || now.toISOString(),
  };
}

/**
 * 저장된 진도를 지금 익힘 기준으로 다시 판정한다 (T252).
 * 기준이 바뀌기 전에 조건을 이미 채운 학습 중 노드(예: 숙달도 100, apply 1회 통과)를 익힘으로 올린다.
 * 생각 테마(kind = "theme")와 콘텐츠에 없는 노드는 건드리지 않는다. 바뀐 행은 호출한 쪽이 저장한다.
 */
export function promoteReady(progress: NodeProgress[], nodes: ConceptNode[], now: Date): NodeProgress[] {
  const kinds = new Map(nodes.map((n) => [n.id, n.kind]));
  return progress.map((p) => (kinds.has(p.nodeId) && kinds.get(p.nodeId) !== "theme" && readyToMaster(p) ? markMastered(p, now) : p));
}

/**
 * 복습 한 번을 마쳤을 때 호출. 틀린 문제가 있었으면 간격을 1일로 되돌린다.
 * multiplier: 복습 유지율에 따른 간격 배율 (T13 §3-2, 0.7~1.5). 간격은 최소 1일.
 */
export function completeReview(p: NodeProgress, hadWrong: boolean, now: Date, multiplier = 1): NodeProgress {
  const next = { ...refresh(p, now) };
  const intervals = C.reviewIntervalsDays;
  if (hadWrong) {
    next.reviewStep = 0;
    next.nextReviewAt = addDays(now, C.reviewResetDays);
  } else {
    next.reviewStep = Math.min(next.reviewStep + 1, intervals.length - 1);
    const days = intervals[next.reviewStep] ?? intervals[intervals.length - 1];
    next.nextReviewAt = addDays(now, Math.max(1, Math.round(days * multiplier)));
  }
  if (next.status === "review" && next.mastery >= C.masteredMin) next.status = "mastered";
  return next;
}

/**
 * 잠금을 푸는 데 쓰는 선수 노드 (T337): 같은 학교급(초등·중등·고등) 안의 선수만 센다.
 * 다른 학교급의 선수(예: 중1 노드의 초6 선수, 고1 노드의 중3 선수)는 학습 순서와 "먼저 볼 개념" 안내에만 쓰고,
 * 잠금에는 쓰지 않는다. 그래서 각 과정은 그 과정의 첫 개념부터 따로 열린다.
 * 학년을 모르는 노드(테스트용 등)는 예전처럼 모든 선수를 센다. 콘텐츠에 없는 선수 id 는 그대로 남긴다(충족으로 본다).
 */
export function unlockPrerequisites(node: Pick<ConceptNode, "prerequisites" | "grade">, byId: Map<string, Pick<ConceptNode, "grade">>): string[] {
  if (!node.grade) return node.prerequisites;
  const school = schoolOf(node.grade);
  return node.prerequisites.filter((id) => {
    const grade = byId.get(id)?.grade;
    return !grade || schoolOf(grade) === school;
  });
}

/** 같은 학교급 안의 선수 노드(unlockPrerequisites)가 모두 익힘(mastered·review)이면 locked → learning. 콘텐츠에 없는 선수 id 는 충족으로 본다. 한 번 열린 노드는 다시 잠그지 않는다. */
export function unlockReady(progress: NodeProgress[], nodes: ConceptNode[]): NodeProgress[] {
  const byId = new Map(progress.map((p) => [p.nodeId, p]));
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const satisfied = (id: string) => !nodeById.has(id) || wasMastered(byId.get(id)?.status ?? "locked");
  return nodes.map((node) => {
    const current = byId.get(node.id);
    const ready = unlockPrerequisites(node, nodeById).every(satisfied);
    if (!current) return newProgress(node.id, ready);
    return current.status === "locked" && ready ? { ...current, status: "learning" } : current;
  });
}

/** 선수 관계를 지키는 학습 순서. 같은 조건이면 입력 순서를 따른다. */
export function curriculumOrder(nodes: ConceptNode[]): string[] {
  const ids = new Set(nodes.map((n) => n.id));
  const done = new Set<string>();
  const order: string[] = [];
  let remaining = [...nodes];
  while (remaining.length > 0) {
    const ready = remaining.filter((n) => n.prerequisites.every((p) => !ids.has(p) || done.has(p)));
    // 순환이 있으면 남은 것을 입력 순서대로 붙인다
    const batch = ready.length > 0 ? ready.slice(0, 1) : remaining.slice(0, 1);
    for (const n of batch) {
      done.add(n.id);
      order.push(n.id);
    }
    remaining = remaining.filter((n) => !done.has(n.id));
  }
  return order;
}

export type TodayPlan = { newConcept?: string; review?: string; challenge?: string };

/** 오늘의 추천 3칸. 없는 칸은 비운다. */
export function recommendToday(progress: NodeProgress[], order: string[], now: Date): TodayPlan {
  const rank = (id: string) => {
    const i = order.indexOf(id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  const sorted = [...progress].map((p) => refresh(p, now)).sort((a, b) => rank(a.nodeId) - rank(b.nodeId));

  const newConcept = sorted.find((p) => p.status === "learning")?.nodeId;
  const review = sorted
    .filter((p) => wasMastered(p.status) && p.nextReviewAt !== null && Date.parse(p.nextReviewAt) <= now.getTime())
    .sort((a, b) => Date.parse(a.nextReviewAt ?? "") - Date.parse(b.nextReviewAt ?? ""))[0]?.nodeId;
  const challenge = sorted.find((p) => wasMastered(p.status) && !p.deepenDone && p.nodeId !== review)?.nodeId;

  const plan: TodayPlan = {};
  if (newConcept) plan.newConcept = newConcept;
  if (review) plan.review = review;
  if (challenge) plan.challenge = challenge;
  return plan;
}

import { ALL_STAGES, type ConceptNode, type Domain, type EnglishDomain, type KoreanDomain, type MathDomain, type ScienceDomain, type StageName, type Subject } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import { grade, type Response } from "@/lib/engine/grade";
import type { NodeProgress } from "@/lib/engine/mastery";
import { ASSESS_CONFIG as C } from "./config";

/** attempts 테이블에서 평가에 쓰는 열 */
export type AssessAttempt = {
  node_id: string;
  stage: string;
  problem_id: string;
  result: string;
  hint_level: number;
  created_at: string;
  response?: unknown;
};

/** 학습 레벨 영역 + 전체 */
export type DomainKey = Domain | "all";
/** 과목마다 영역 순서 (T411: 나의 진도는 고른 과목의 영역을 보여 준다) */
const MATH: readonly MathDomain[] = ["number-operation", "change-relation", "geometry-measurement", "data-probability"];
const SCIENCE: readonly ScienceDomain[] = ["motion-energy", "matter", "life", "earth-space", "science-society"];
const KOREAN: readonly KoreanDomain[] = ["listen-speak", "reading", "writing", "grammar", "literature", "media"];
const ENGLISH: readonly EnglishDomain[] = ["listening", "speaking", "reading", "writing", "vocab", "form"];
export const SUBJECT_DOMAINS: Record<Subject, readonly Domain[]> = { math: MATH, science: SCIENCE, korean: KOREAN, english: ENGLISH };
/** 기본(하루 기록·주간 리포트): 전체 + 수학 4영역 */
export const DOMAIN_KEYS: readonly DomainKey[] = ["all", ...SUBJECT_DOMAINS.math];

export type MisconceptionCount = { nodeId: string; id: string; count: number };

export type Metrics = {
  /** 최근 30일에 푼 문제 수 (같은 날 같은 문제는 1개) */
  problems: number;
  /** 첫 시도 정답률 0~1. 문제가 없으면 null */
  firstTryRate: number | null;
  /** 맞힌 문제에서 본 힌트 단계 평균 */
  avgHint: number | null;
  /** 익힌 뒤 다른 날 다시 푼 문제의 첫 시도 정답률 */
  reviewRetention: number | null;
  reviewCount: number;
  /** 최근 30일 오개념, 많이 나온 순 */
  misconceptions: MisconceptionCount[];
  /** 2번 이상 나온 오개념 종류 수 */
  misconceptionRepeats: number;
  learned: number;
  mastered: number;
  avgMastery: number | null;
  /** 익힌 노드 중 심화 통과 또는 🧩 1층 통과 */
  deepOrTier1: number;
  tier2: number;
  tier3: number;
  /** 단원 도전에서 맞힌 문제 수 */
  challengesSolved: number;
};

const KST_MS = 9 * 60 * 60 * 1000;
export const kstDay = (iso: string) => Math.floor((Date.parse(iso) + KST_MS) / DAY_MS);
const isRight = (r: string) => r === "correct" || r === "self";
const isStage = (s: string): s is StageName => (ALL_STAGES as readonly string[]).includes(s);
const mastered = (p: NodeProgress) => p.status === "mastered" || p.status === "review";

/** 다시 채점해서 오개념 id 를 찾는다. 기록된 답이 지금 콘텐츠와 맞지 않으면 없음 */
export function misconceptionOf(node: ConceptNode | undefined, a: AssessAttempt): string | undefined {
  if (!node || a.result !== "wrong" || !isStage(a.stage) || a.response == null) return undefined;
  const problem = node.stages[a.stage]?.problems.find((p) => p.id === a.problem_id);
  if (!problem) return undefined;
  try {
    return grade(problem, a.response as Response).misconception;
  } catch {
    return undefined;
  }
}

/** 응용 단계를 통과 기준만큼 맞힌 날들 (오래된 순) */
export function applyPassDays(node: ConceptNode, attempts: AssessAttempt[]): number[] {
  const byDay = new Map<number, Set<string>>();
  for (const a of attempts) {
    if (a.node_id !== node.id || a.stage !== "apply" || !isRight(a.result)) continue;
    const d = kstDay(a.created_at);
    byDay.set(d, (byDay.get(d) ?? new Set()).add(a.problem_id));
  }
  const need = node.stages.apply.pass.minCorrect;
  return [...byDay.entries()].filter(([, s]) => s.size >= need).map(([d]) => d).sort((x, y) => x - y);
}

/**
 * 응용 통과 횟수를 날짜별로 어림한 목록 (오래된 순, 통과 한 번에 한 칸).
 * 하루에 맞힌 응용 문제 수를 통과 기준으로 나눠, 같은 날 두 번 통과한 경우도 두 칸으로 센다.
 */
export function applyPasses(node: ConceptNode, attempts: AssessAttempt[]): number[] {
  const byDay = new Map<number, { ids: Set<string>; right: number }>();
  for (const a of attempts) {
    if (a.node_id !== node.id || a.stage !== "apply" || !isRight(a.result)) continue;
    const d = kstDay(a.created_at);
    const e = byDay.get(d) ?? { ids: new Set<string>(), right: 0 };
    e.ids.add(a.problem_id);
    e.right += 1;
    byDay.set(d, e);
  }
  const need = Math.max(1, node.stages.apply.pass.minCorrect);
  const out: number[] = [];
  for (const [d, e] of [...byDay.entries()].sort(([x], [y]) => x - y)) {
    if (e.ids.size < need) continue;
    const n = Math.max(1, Math.floor(e.right / need));
    for (let i = 0; i < n; i += 1) out.push(d);
  }
  return out;
}

/**
 * 익힘이 된 날. 저장된 masteredAt 이 있으면 그 날,
 * 없으면(T13-2 전 기록) 익힘에 필요한 응용 2회 통과 중 두 번째 통과의 날로 어림한다 (같은 날 두 번 통과면 그날).
 * T252 에서 기준이 1회 통과로 바뀌었지만 masteredAt 이 없는 행은 모두 옛 기준(2회)으로 익힌 것이라 그대로 둔다.
 */
export function masteredDay(node: ConceptNode, p: NodeProgress, attempts: AssessAttempt[]): number | undefined {
  if (p.masteredAt) return kstDay(p.masteredAt);
  const passes = applyPasses(node, attempts);
  return passes[1] ?? passes[0];
}

export type MetricsInput = {
  attempts: AssessAttempt[];
  progress: NodeProgress[];
  nodes: ConceptNode[];
  /** 단원 도전 id → 속한 노드 (영역 판정용) */
  challenges?: { id: string; nodes: string[] }[];
  now: Date;
  domain?: DomainKey;
  /** 기본은 ASSESS_CONFIG.windowDays (주간 리포트는 이번 주) */
  windowDays?: number;
};

/** 한 영역(또는 전체)의 근거 지표 */
export function computeMetrics({ attempts, progress, nodes, challenges = [], now, domain = "all", windowDays = C.windowDays }: MetricsInput): Metrics {
  const inDomain = nodes.filter((n) => domain === "all" || n.domain === domain);
  const byId = new Map(inDomain.map((n) => [n.id, n]));
  const since = now.getTime() - windowDays * DAY_MS;
  const recent = attempts.filter((a) => Date.parse(a.created_at) >= since && a.result !== "invalid");

  // 교과 단계 문제: 같은 날 같은 문제는 처음 시도만 본다
  const curriculum = recent.filter((a) => byId.has(a.node_id) && isStage(a.stage)).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const first = new Map<string, AssessAttempt>();
  for (const a of curriculum) {
    const key = `${a.node_id}|${a.stage}|${a.problem_id}|${kstDay(a.created_at)}`;
    if (!first.has(key)) first.set(key, a);
  }
  const firsts = [...first.values()];
  const giftedKeys = new Set(
    recent.filter((a) => byId.has(a.node_id) && /^gifted[1-4]$/.test(a.stage)).map((a) => `${a.node_id}|${a.stage}|${a.problem_id}|${kstDay(a.created_at)}`),
  );

  const right = curriculum.filter((a) => isRight(a.result));
  const progressIn = progress.filter((p) => byId.has(p.nodeId));
  const masteredIds = new Set(progressIn.filter(mastered).map((p) => p.nodeId));

  // 복습 유지율: 익힌 노드에서, 익힘이 된 날 뒤 다른 날에 푼 문제
  const passDay = new Map<string, number | undefined>();
  for (const p of progressIn.filter(mastered)) {
    const node = byId.get(p.nodeId);
    if (node) passDay.set(p.nodeId, masteredDay(node, p, attempts));
  }
  const reviews = firsts.filter((a) => {
    const d = passDay.get(a.node_id);
    return d !== undefined && kstDay(a.created_at) > d;
  });

  const misCount = new Map<string, MisconceptionCount>();
  for (const a of curriculum) {
    const id = misconceptionOf(byId.get(a.node_id), a);
    if (!id) continue;
    const key = `${a.node_id}|${id}`;
    const prev = misCount.get(key) ?? { nodeId: a.node_id, id, count: 0 };
    misCount.set(key, { ...prev, count: prev.count + 1 });
  }
  const misconceptions = [...misCount.values()].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));

  const learnedList = progressIn.filter((p) => p.lastStudiedAt !== null || mastered(p));
  // 단원 도전은 그 범위의 개념이 들어 있을 때만 센다 (T411: 과목·학교급으로 좁힌 "전체"도)
  const challengeIds = new Set(challenges.filter((c) => c.nodes.some((n) => byId.has(n))).map((c) => c.id));
  const solvedChallenge = new Set(attempts.filter((a) => a.stage === "challenge" && challengeIds.has(a.node_id) && isRight(a.result)).map((a) => `${a.node_id}|${a.problem_id}`));

  const rate = (list: AssessAttempt[]) => (list.length === 0 ? null : list.filter((a) => isRight(a.result)).length / list.length);
  return {
    problems: first.size + giftedKeys.size,
    firstTryRate: rate(firsts),
    avgHint: right.length === 0 ? null : right.reduce((s, a) => s + a.hint_level, 0) / right.length,
    reviewRetention: rate(reviews),
    reviewCount: reviews.length,
    misconceptions,
    misconceptionRepeats: misconceptions.filter((m) => m.count >= C.misconceptionRepeat).length,
    learned: learnedList.length,
    mastered: masteredIds.size,
    avgMastery: learnedList.length === 0 ? null : learnedList.reduce((s, p) => s + p.mastery, 0) / learnedList.length,
    deepOrTier1: progressIn.filter((p) => mastered(p) && (p.deepenDone || (p.giftedTier ?? 0) >= 1)).length,
    tier2: progressIn.filter((p) => (p.giftedTier ?? 0) >= 2).length,
    tier3: progressIn.filter((p) => (p.giftedTier ?? 0) >= 3).length,
    challengesSolved: solvedChallenge.size,
  };
}

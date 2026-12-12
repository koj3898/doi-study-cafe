import type { ConceptNode } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import type { NodeProgress } from "@/lib/engine/mastery";
import { thinkingStats } from "@/lib/learn/gifted";
import { levelRank, type LevelOrUnknown } from "./config";
import { goalText, type FeedbackText } from "./feedback";
import { applyPassDays, computeMetrics, kstDay, type AssessAttempt, type DomainKey } from "./metrics";
import type { DomainAssessment } from "./summary";

export const DOMAIN_NAME: Record<DomainKey, string> = {
  all: "전체",
  "number-operation": "수와 연산",
  "change-relation": "변화와 관계",
  "geometry-measurement": "도형과 측정",
  "data-probability": "자료와 가능성",
};

export type AdjustmentRow = { id: number; node_id: string | null; kind: string; reason: string; created_at: string; reverted_at: string | null };

export type WeeklyReport = {
  /** 이번 주 월요일 (한국 시간, YYYY-MM-DD) */
  weekStart: string;
  summary: { studiedDays: number; nodesFinished: number; reviewKept: number; reviewTotal: number };
  levels: { domain: DomainKey; name: string; level: LevelOrUnknown; reason: string; overridden: boolean; goal: string; weeks: (LevelOrUnknown | null)[]; dropped: boolean }[];
  strengths: string[];
  improve: { nodeId: string; title: string; description: string; count: number }[];
  adjustments: AdjustmentRow[];
  nextWeek: string[];
};

export type ReportInput = {
  attempts: AssessAttempt[];
  progress: NodeProgress[];
  nodes: ConceptNode[];
  assessments: DomainAssessment[];
  history: { day: string; domain: DomainKey; level: LevelOrUnknown }[];
  adjustments: AdjustmentRow[];
  text: FeedbackText;
  now: Date;
};

const isRight = (r: string) => r === "correct" || r === "self";
const pct = (v: number) => `${Math.round(v * 100)}%`;
const dateOf = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** 노드별 첫 시도 정답률 (최근 30일, 교과 단계) */
function nodeFirstTry(attempts: AssessAttempt[], nodeId: string, since: number) {
  const seen = new Set<string>();
  let total = 0;
  let right = 0;
  for (const a of [...attempts].sort((x, y) => Date.parse(x.created_at) - Date.parse(y.created_at))) {
    if (a.node_id !== nodeId || a.result === "invalid" || Date.parse(a.created_at) < since || !/^(concept|principle|reallife|apply|deepen)$/.test(a.stage)) continue;
    const key = `${a.stage}|${a.problem_id}|${kstDay(a.created_at)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total += 1;
    if (isRight(a.result)) right += 1;
  }
  return { total, rate: total === 0 ? 0 : right / total };
}

/**
 * 최근에 레벨이 내려갔는지 (보호자 화면에만 표시).
 * 이번 주 기록은 보통 지금 판정과 같으므로, 이번 주 기록이 없을 때만 지금 판정을 붙인다.
 * 같은 레벨이 이어지면 하나로 합친 뒤 마지막 두 값을 비교한다.
 */
export function levelDropped(weeks: (LevelOrUnknown | null)[], now: LevelOrUnknown): boolean {
  const seq = [...weeks, ...(weeks.at(-1) == null ? [now] : [])].filter((l): l is Exclude<LevelOrUnknown, "unknown"> => l != null && l !== "unknown");
  const runs = seq.filter((l, i) => i === 0 || l !== seq[i - 1]);
  const [prev, last] = runs.slice(-2);
  return prev !== undefined && last !== undefined && levelRank(last) < levelRank(prev);
}

/** 보호자 주간 리포트 (T13 §4-2). 문장은 모두 규칙으로 만든다 */
export function buildWeeklyReport({ attempts, progress, nodes, assessments, history, adjustments, text, now }: ReportInput): WeeklyReport {
  const today = kstDay(now.toISOString());
  const monday = today - ((today + 3) % 7); // 1970-01-01 은 목요일
  const weekStartMs = monday * DAY_MS - 9 * 60 * 60 * 1000; // 한국 시간 월요일 0시
  const weekDays = (now.getTime() - weekStartMs) / DAY_MS;

  const thisWeek = attempts.filter((a) => Date.parse(a.created_at) >= weekStartMs && a.result !== "invalid");
  const week = computeMetrics({ attempts, progress, nodes, now, windowDays: weekDays });
  const nodesFinished = nodes.filter((n) => applyPassDays(n, thisWeek).length > 0).length;

  const levels = assessments.map((a) => {
    // 4주 전 → 이번 주. 그 주의 마지막 기록
    const weeks = [3, 2, 1, 0].map((w) => {
      const start = dateOf(monday - 7 * w);
      const end = dateOf(monday - 7 * w + 6);
      return history.filter((h) => h.domain === a.domain && h.day >= start && h.day <= end).at(-1)?.level ?? null;
    });
    return {
      domain: a.domain,
      name: DOMAIN_NAME[a.domain],
      level: a.level,
      reason: a.reason,
      overridden: a.overridden,
      goal: goalText(text, a.goal),
      weeks,
      dropped: levelDropped(weeks, a.level),
    };
  });

  const since30 = now.getTime() - 30 * DAY_MS;
  const nodeStrengths = nodes
    .map((n) => ({ n, ...nodeFirstTry(attempts, n.id, since30) }))
    .filter((x) => x.total >= 3 && x.rate >= 0.8)
    .sort((a, b) => b.rate - a.rate)
    .map((x) => `${x.n.title}: 첫 시도 정답률 ${pct(x.rate)} (${x.total}문제)`);
  const tagStrengths = thinkingStats(attempts.filter((a) => Date.parse(a.created_at) >= since30), nodes)
    .filter((t) => t.tried >= 2 && t.solved / t.tried >= 0.7)
    .map((t) => `생각 힘 '${t.label}': ${t.tried}문제 중 ${t.solved}문제 해결`);
  const strengths = [...nodeStrengths, ...tagStrengths].slice(0, 3);

  const all = assessments.find((a) => a.domain === "all");
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const improve = (all?.metrics.misconceptions ?? []).slice(0, 3).map((m) => {
    const node = byId.get(m.nodeId);
    return {
      nodeId: m.nodeId,
      title: node?.title ?? m.nodeId,
      description: node?.misconceptions?.find((x) => x.id === m.id)?.description ?? m.id,
      count: m.count,
    };
  });

  const due = progress.filter((p) => (p.status === "mastered" || p.status === "review") && p.nextReviewAt !== null && Date.parse(p.nextReviewAt) <= now.getTime() + 7 * DAY_MS).length;
  const nextWeek: string[] = [];
  if (due > 0) nextWeek.push(`다음 주까지 복습할 개념이 ${due}개 있어요. 복습 카드를 먼저 챙겨 주세요.`);
  const top = improve[0];
  if (top && top.count >= 2) nextWeek.push(`'${top.title}'에서 "${top.description}" 실수가 ${top.count}번 나왔어요. 이 개념을 한 번 더 풀어 보게 해 주세요.`);
  if (all) nextWeek.push(`다음 레벨 목표: ${goalText(text, all.goal)}`);

  return {
    weekStart: dateOf(monday),
    summary: { studiedDays: new Set(thisWeek.map((a) => kstDay(a.created_at))).size, nodesFinished, reviewKept: Math.round((week.reviewRetention ?? 0) * week.reviewCount), reviewTotal: week.reviewCount },
    levels,
    strengths,
    improve,
    adjustments: adjustments.filter((a) => Date.parse(a.created_at) >= weekStartMs),
    nextWeek: nextWeek.slice(0, 3),
  };
}


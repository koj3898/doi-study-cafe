import type { Problem, UnitChallenge } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";

/** 단원 도전 (T12 §6) */
export type ChallengeAccess = { open: true } | { open: false; reasons: string[] };

const mastered = (p: NodeProgress | undefined) => p?.status === "mastered" || p?.status === "review";

/** 열리는 조건: 단원 개념을 모두 익힘 + 단원 안 노드 하나 이상에서 🚀 2층 통과 */
export function challengeAccess(ch: UnitChallenge, progress: NodeProgress[], titles: Map<string, string> = new Map()): ChallengeAccess {
  const by = new Map(progress.map((p) => [p.nodeId, p]));
  const reasons: string[] = [];
  const missing = ch.nodes.filter((id) => !mastered(by.get(id)));
  if (missing.length > 0) reasons.push(`단원 개념을 모두 익히면 열려요. 남은 개념: ${missing.map((id) => titles.get(id) ?? id).join(", ")}`);
  if (!ch.nodes.some((id) => (by.get(id)?.giftedTier ?? 0) >= 2)) reasons.push("단원 개념 중 하나에서 🚀 도전 문제 층을 통과하면 열려요.");
  return reasons.length === 0 ? { open: true } : { open: false, reasons };
}

/** 내가 맞힌 단원 도전 문제 id */
export function solvedIds(attempts: { node_id: string; stage: string; problem_id: string; result: string }[], ch: UnitChallenge): string[] {
  const ids = new Set(ch.problems.map((p) => p.id));
  return [...new Set(attempts.filter((a) => a.stage === "challenge" && a.node_id === ch.id && a.result === "correct" && ids.has(a.problem_id)).map((a) => a.problem_id))];
}

/** 아이 화면으로 보낼 문제: 풀이는 맞힌 문제만 (T12 §6, 힌트를 다 봐도 풀이는 숨김) */
export function publicProblems(ch: UnitChallenge, solved: string[]): Problem[] {
  return ch.problems.map((p) => (solved.includes(p.id) ? p : { ...p, solution: undefined }));
}

/** 팀 합계 문장. 친구가 없으면 나만 */
export function teamLine(team: { members: number; solved: number } | null, total: number): string | null {
  if (!team || team.members < 2) return null;
  return `우리 팀이 함께 푼 단원 도전: ${Math.min(team.solved, total)} / ${total}`;
}

"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { loadChallenge } from "@/lib/content/challenges";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";
import { createServiceClient } from "@/lib/db/server";
import { grade, type FeedbackKey, type Response } from "@/lib/engine/grade";
import { awardTogetherBadge, loadChallengeState } from "@/lib/learn/challenge-server";
import { syncRewards, type RewardSummary } from "@/lib/rewards/server";

export type ChallengeSubmit = {
  status: "correct" | "wrong" | "invalid" | "locked";
  feedbackKey?: FeedbackKey;
  misconception?: string;
  /** 맞혔을 때만 서버가 풀이를 보낸다 */
  solution?: string;
  summary?: RewardSummary | null;
};

/**
 * 단원 도전 답 제출: 서버가 열림 조건을 확인하고 채점 엔진으로 채점해 저장한다.
 * (80점짜리 문제라 브라우저가 보낸 채점 결과를 믿지 않는다.)
 */
export async function submitChallengeAnswer(challengeId: string, problemId: string, response: Response, hintLevel: number, durationMs: number): Promise<ChallengeSubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return { status: "locked" };
  const ch = loadChallenge(challengeId);
  const problem = ch?.problems.find((p) => p.id === problemId);
  if (!ch || !problem) return { status: "locked" };
  const nodes = loadAllNodes();
  const state = await loadChallengeState(me.client, me.profile.id, ch, new Map(nodes.map((n) => [n.id, n.title])));
  if (!state.access.open) return { status: "locked" };

  const result = grade(problem, response);
  if (result.status === "invalid") return { status: "invalid", feedbackKey: "invalid" };
  const status = result.status === "correct" ? "correct" : "wrong";
  const feedbackKey: FeedbackKey = status === "correct" ? "correct" : result.feedbackKey === "self-check" ? "wrong" : result.feedbackKey;
  // 아이 권한으로는 stage 'challenge' 를 쓸 수 없다 (RLS). 서버가 채점한 결과만 서비스 키로 저장한다.
  const admin = createServiceClient();
  const { error } = await admin.from("attempts").insert({
    child_id: me.profile.id,
    node_id: ch.id,
    stage: "challenge",
    problem_id: problem.id,
    response,
    result: status,
    hint_level: Math.max(0, Math.min(5, Math.trunc(hintLevel) || 0)),
    duration_ms: Math.max(0, Math.min(5 * 60_000, Math.trunc(durationMs) || 0)),
  });
  if (error) return { status: "invalid" };
  if (status === "wrong") return { status, feedbackKey, misconception: result.misconception };

  const summary = await syncRewards(admin, me.profile.id, [...nodes, ...loadExtraNodes()]); // 고전 서재(T197)·생각거리(T198) 포함
  const after = await loadChallengeState(me.client, me.profile.id, ch, new Map());
  await awardTogetherBadge(admin, me.profile.id, after.rawTeam);
  return { status, feedbackKey, solution: problem.solution, summary };
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Problem, UnitChallenge } from "@/lib/content/types";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { challengeAccess, publicProblems, solvedIds, teamLine, type ChallengeAccess } from "./challenge";

export const TOGETHER_BADGE = "together-conquer";

export type ChallengeState = {
  id: string;
  title: string;
  unit: string;
  intro: string;
  badge: UnitChallenge["badge"];
  access: ChallengeAccess;
  problems: Problem[];
  solved: string[];
  team: string | null;
};

type Team = { members: number; solved: number; members_with_any: number };

/** 아이 한 명 기준 단원 도전 상태. 풀이는 맞힌 문제만 담는다. */
export async function loadChallengeState(client: SupabaseClient, childId: string, ch: UnitChallenge, titles: Map<string, string>): Promise<ChallengeState & { rawTeam: Team | null }> {
  const [rows, attempts, team] = await Promise.all([
    client.from("node_progress").select("*").eq("child_id", childId),
    client.from("attempts").select("node_id, stage, problem_id, result").eq("child_id", childId).eq("stage", "challenge"),
    client.rpc("team_challenge", { p_challenge: ch.id, p_problems: ch.problems.map((p) => p.id) }),
  ]);
  const progress = ((rows.data ?? []) as NodeProgressRow[]).map(progressFromRow);
  const solved = solvedIds((attempts.data ?? []) as { node_id: string; stage: string; problem_id: string; result: string }[], ch);
  const rawTeam = ((team.data ?? []) as Team[])[0] ?? null;
  return {
    id: ch.id,
    title: ch.title,
    unit: ch.unit,
    intro: ch.intro,
    badge: ch.badge,
    access: challengeAccess(ch, progress, titles),
    problems: publicProblems(ch, solved),
    solved,
    team: teamLine(rawTeam, ch.problems.length),
    rawTeam,
  };
}

/** 팀 모두(2명 이상)가 이 단원 문제를 하나 이상 풀었으면 🤝 함께 정복 배지 (각자) */
export async function awardTogetherBadge(admin: SupabaseClient, childId: string, team: Team | null): Promise<boolean> {
  if (!team || team.members < 2 || team.members_with_any < team.members) return false;
  const { error } = await admin.from("badges_earned").upsert({ child_id: childId, badge_id: TOGETHER_BADGE }, { onConflict: "child_id,badge_id", ignoreDuplicates: true });
  return !error;
}

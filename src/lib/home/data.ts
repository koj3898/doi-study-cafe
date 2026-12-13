import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { curriculumOrder, recommendToday, unlockReady } from "@/lib/engine/mastery";
import { loadProgress, recommendTodayFor } from "@/lib/progress/supabase-store";
import { pickResume } from "@/lib/learn/tools";
import { adaptivePlan } from "@/lib/assess/adjust";
import type { LevelOrUnknown } from "@/lib/assess/config";
import { buildAdaptiveCards, buildCards, buildChoices, withResume, type HomeData } from "./cards";
import { localDay, streakDays } from "./streak";
import { dailyProgress, type AttemptTime } from "@/lib/rewards/points";
import { TIME_ZONE } from "@/lib/rewards/config";

/** 학습 레벨에 맞춘 추천에 필요한 값 (T13 §3-2) */
export type HomeAdaptive = { level: LevelOrUnknown; auto: boolean; newCount: number };

/** 로그인한 아이의 홈 화면 데이터. adaptive 가 있으면 학습 레벨에 맞춰 추천한다 */
export async function loadHomeData(
  client: SupabaseClient,
  child: { id: string; nickname: string },
  nodes: ConceptNode[],
  now = new Date(),
  adaptive?: HomeAdaptive,
): Promise<HomeData> {
  const deps = { client, childId: child.id, now: () => now };
  const plan = await recommendTodayFor(deps, nodes); // 잠금 해제 결과도 여기서 저장된다
  const progress = await loadProgress(deps);
  const since = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await client
    .from("attempts")
    .select("node_id, stage, problem_id, result, created_at, duration_ms")
    .eq("child_id", child.id)
    .gte("created_at", since);
  if (error) throw error;
  const rows = data as AttemptTime[];
  return {
    nickname: child.nickname,
    streak: streakDays(rows.map((r) => r.created_at), now),
    today: dailyProgress(rows, localDay(now, TIME_ZONE)),
    cards: withResume(
      adaptive ? buildAdaptiveCards(adaptivePlan(progress, curriculumOrder(nodes), nodes, now, adaptive), nodes) : buildCards(plan, nodes),
      pickResume(progress),
      nodes,
    ),
    choices: buildChoices(progress, nodes, curriculumOrder(nodes)),
  };
}

/** Supabase 연결 전 미리보기: 진도 없이 처음 시작한 상태 */
export function guestHomeData(nodes: ConceptNode[], now = new Date()): HomeData {
  const progress = unlockReady([], nodes);
  const order = curriculumOrder(nodes);
  return {
    nickname: "친구",
    streak: 0,
    today: dailyProgress([], localDay(now, TIME_ZONE)),
    cards: buildCards(recommendToday(progress, order, now), nodes),
    choices: buildChoices(progress, nodes, order),
  };
}

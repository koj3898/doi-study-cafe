import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { autoScope, inScope, resolveScope, scopeTabs, type Scope } from "@/lib/content/scope";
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

/**
 * 고른 과목·학교급(T112)으로 거른 진도·순서. 잠금 풀기는 전체 노드로 이미 계산된 progress 를 쓴다(잠금에는 같은 학교급 안의 선수만 센다, T337).
 * requested: 주소·쿠키 순서의 후보. 없거나 콘텐츠가 없으면 지금 배우는 곳
 */
function scoped<P extends { nodeId: string; status: string }>(progress: P[], nodes: ConceptNode[], requested: (Scope | undefined)[]) {
  const order = curriculumOrder(nodes);
  const scope = resolveScope(nodes, requested, () => autoScope(progress, nodes, order));
  const scopeNodes = nodes.filter((n) => inScope(n, scope));
  const ids = new Set(scopeNodes.map((n) => n.id));
  const inside = progress.filter((p) => ids.has(p.nodeId));
  return { scope, scopeNodes, progress: inside, order: order.filter((id) => ids.has(id)), locked: inside.every((p) => p.status === "locked") };
}

/** 로그인한 아이의 홈 화면 데이터. adaptive 가 있으면 학습 레벨에 맞춰 추천한다. 추천은 고른 학교급 안에서 (T112) */
export async function loadHomeData(
  client: SupabaseClient,
  child: { id: string; nickname: string },
  nodes: ConceptNode[],
  now = new Date(),
  adaptive?: HomeAdaptive,
  requested: (Scope | undefined)[] = [],
): Promise<HomeData> {
  const deps = { client, childId: child.id, now: () => now };
  const since = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString();
  // 진도 정리와 풀이 기록 묻기는 서로 기다릴 필요가 없어 한꺼번에 보낸다 (T274)
  const [all, { data, error }] = await Promise.all([
    // 잠금 해제 결과는 전체 개념 기준으로 여기서 저장된 뒤 다시 읽는다
    recommendTodayFor(deps, nodes).then(() => loadProgress(deps)),
    client
      .from("attempts")
      .select("node_id, stage, problem_id, result, created_at, duration_ms")
      .eq("child_id", child.id)
      .gte("created_at", since),
  ]);
  if (error) throw error;
  const { scope, scopeNodes, progress, order, locked } = scoped(all, nodes, requested);
  const rows = data as AttemptTime[];
  return {
    nickname: child.nickname,
    streak: streakDays(rows.map((r) => r.created_at), now),
    today: dailyProgress(rows, localDay(now, TIME_ZONE)),
    cards: withResume(
      adaptive ? buildAdaptiveCards(adaptivePlan(progress, order, scopeNodes, now, adaptive), nodes) : buildCards(recommendToday(progress, order, now), nodes),
      pickResume(progress),
      nodes,
    ),
    choices: buildChoices(progress, scopeNodes, order),
    scope: scopeTabs(nodes, scope),
    scopeLocked: locked,
  };
}

/** Supabase 연결 전 미리보기: 진도 없이 처음 시작한 상태 */
export function guestHomeData(nodes: ConceptNode[], now = new Date(), requested: (Scope | undefined)[] = []): HomeData {
  const { scope, scopeNodes, progress, order, locked } = scoped(unlockReady([], nodes), nodes, requested);
  return {
    nickname: "친구",
    streak: 0,
    today: dailyProgress([], localDay(now, TIME_ZONE)),
    cards: buildCards(recommendToday(progress, order, now), nodes),
    choices: buildChoices(progress, scopeNodes, order),
    scope: scopeTabs(nodes, scope),
    scopeLocked: locked,
  };
}

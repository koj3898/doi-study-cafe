import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { autoScope, inScope, resolveScope, scopeTabs, type Scope, type ScopeTabs } from "@/lib/content/scope";
import { curriculumOrder, promoteReady, unlockReady } from "@/lib/engine/mastery";
import { loadProgress } from "@/lib/progress/supabase-store";
import { goalText, type FeedbackText } from "@/lib/assess/feedback";
import { DOMAIN_NAME } from "@/lib/assess/report";
import { assessFor } from "@/lib/assess/server";
import { assessChild, type DomainAssessment } from "@/lib/assess/summary";
import { loadFeedbackText } from "@/lib/content/feedback";
import { levelFromXp, type LevelInfo } from "@/lib/rewards/level";
import { loadRewardStatus } from "@/lib/rewards/server";
import { thinkingStats, type TagStat } from "./gifted";
import { buildConceptMap, buildPracticeView, dueReviews, pickRetryProblems, weekSummary, type AttemptLite, type MapGroup, type PracticeView, type WeekSummary } from "./tools";

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_WINDOW_DAYS = 14;

/** 나의 진도의 학습 레벨 한 줄 (T13 §4-1). 아이에게는 이름과 다음 목표만 */
export type LevelLine = { domain: string; name: string; emoji: string; levelName: string; goal: string };

export function levelLines(assessments: DomainAssessment[], text: FeedbackText): LevelLine[] {
  return assessments.map((a) => ({
    domain: a.domain,
    name: DOMAIN_NAME[a.domain],
    emoji: text.levels[a.level].emoji,
    levelName: text.levels[a.level].name,
    goal: goalText(text, a.goal),
  }));
}

export type ProgressView = {
  nickname: string;
  level: LevelInfo;
  available: number;
  badges: number;
  week: WeekSummary;
  groups: MapGroup[];
  /** 개념 지도의 과목·학교급 탭 (T112). groups 는 고른 학교급만 */
  scope: ScopeTabs;
  /** 생각 힘: 영재 트랙 주제별 도전·해결 수 (T11) */
  thinking: TagStat[];
  /** 학습 레벨: 전체 + 영역별 (T13) */
  levels: LevelLine[];
  /** 보호자가 보는 중이면 true (버튼 없이 읽기만) */
  readOnly: boolean;
};

async function must<T>(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<T> {
  const { data, error } = await q;
  if (error) throw error;
  return data as T;
}

/** /progress 화면 데이터. client 는 아이 본인 또는 그 보호자의 로그인 클라이언트 (RLS로 막힘) */
export async function loadProgressView(
  client: SupabaseClient,
  child: { id: string; nickname: string },
  nodes: ConceptNode[],
  readOnly: boolean,
  now = new Date(),
  requested: (Scope | undefined)[] = [],
): Promise<ProgressView> {
  const since = new Date(now.getTime() - 14 * DAY_MS).toISOString();
  const [progress, status, times, badges, all, assessments] = await Promise.all([
    loadProgress({ client, childId: child.id }),
    loadRewardStatus(client, child.id),
    must<{ created_at: string }[]>(client.from("attempts").select("created_at").eq("child_id", child.id).gte("created_at", since)),
    must<{ badge_id: string }[]>(client.from("badges_earned").select("badge_id").eq("child_id", child.id)),
    must<{ node_id: string; stage: string; problem_id: string; result: string }[]>(
      client.from("attempts").select("node_id, stage, problem_id, result").eq("child_id", child.id),
    ),
    assessFor(client, child.id, nodes, now),
  ]);
  return {
    nickname: child.nickname,
    level: status.level,
    available: status.available,
    badges: badges.length,
    week: weekSummary(
      times.map((t) => t.created_at),
      now,
    ),
    // 홈에서 저장하기 전이라도 바뀐 익힘 기준(T252)으로 보여 준다 (보호자 화면은 읽기만)
    ...conceptMap(unlockReady(promoteReady(progress, nodes, now), nodes), nodes, now, requested),
    thinking: thinkingStats(all, nodes),
    levels: levelLines(assessments, loadFeedbackText()),
    readOnly,
  };
}

/** 개념 지도: 잠금은 전체 기준, 보여 주는 것은 고른 과목·학교급 (T112) */
function conceptMap(progress: ReturnType<typeof unlockReady>, nodes: ConceptNode[], now: Date, requested: (Scope | undefined)[]) {
  const order = curriculumOrder(nodes);
  const scope = resolveScope(nodes, requested, () => autoScope(progress, nodes, order));
  const only = new Set(nodes.filter((n) => inScope(n, scope)).map((n) => n.id));
  return { groups: buildConceptMap(progress, nodes, order, now, only), scope: scopeTabs(nodes, scope) };
}

/** Supabase 연결 전 미리보기 */
export function guestProgressView(nodes: ConceptNode[], now = new Date(), requested: (Scope | undefined)[] = []): ProgressView {
  return {
    nickname: "친구",
    level: levelFromXp(0),
    available: 0,
    badges: 0,
    week: weekSummary([], now),
    ...conceptMap(unlockReady([], nodes), nodes, now, requested),
    thinking: [],
    levels: levelLines(assessChild({ attempts: [], progress: [], nodes, now }), loadFeedbackText()),
    readOnly: false,
  };
}

export async function loadPracticeView(client: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<PracticeView> {
  const since = new Date(now.getTime() - RETRY_WINDOW_DAYS * DAY_MS).toISOString();
  const [progress, attempts] = await Promise.all([
    loadProgress({ client, childId }),
    must<AttemptLite[]>(
      client.from("attempts").select("node_id, stage, problem_id, result, created_at").eq("child_id", childId).gte("created_at", since),
    ),
  ]);
  return buildPracticeView(dueReviews(progress, now), pickRetryProblems(attempts, nodes), nodes);
}

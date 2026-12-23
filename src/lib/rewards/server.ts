import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { giftedStage, type AttemptStage, type ConceptNode } from "@/lib/content/types";
import { loadChallenges } from "@/lib/content/challenges";
import { mileageBadges, readingMileage, stageWordMap, storyIdsOf } from "@/lib/english/mileage";
import { englishAttempts } from "@/lib/english/mileage-server";
import { STORY_TEST_ID } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";
import { loadBadges, type BadgeDef } from "./badges";
import { levelFromXp, type LevelInfo } from "./level";
import { balance, deservedEvents, earnedBadges, selectNewEvents, type AttemptLite, type PassRule, type PointEvent, type ProgressLite } from "./points";

export type RewardSummary = {
  gained: Pick<PointEvent, "kind" | "points">[];
  gainedTotal: number;
  levelBefore: LevelInfo;
  levelAfter: LevelInfo;
  newBadges: BadgeDef[];
};

export type RewardStatus = { level: LevelInfo; xp: number; available: number; held: number };

export function passRulesOf(nodes: ConceptNode[]) {
  return new Map(
    nodes.map((n) => [
      n.id,
      Object.fromEntries([
        ...Object.entries(n.stages).map(([k, s]) => [k, { minCorrect: s.pass.minCorrect }]),
        ...(n.gifted?.tiers ?? []).map((t) => [giftedStage(t.tier), { minCorrect: t.pass.minCorrect }]),
      ]) as Partial<Record<AttemptStage, PassRule>>,
    ]),
  );
}

async function must<T>(p: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw error;
  return data as T;
}

/**
 * 학습 기록에서 받을 포인트·배지를 계산해 저장한다. admin = 서비스 키 클라이언트 (서버 전용).
 * 같은 기록으로 여러 번 불러도 결과가 같다 (중복 지급 없음).
 */
export async function syncRewards(admin: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<RewardSummary> {
  const [attempts, progress, existing, badgesHave, requests] = await Promise.all([
    must<AttemptLite[]>(admin.from("attempts").select("node_id, stage, problem_id, result, hint_level, confidence, created_at, duration_ms").eq("child_id", childId)),
    must<ProgressLite[]>(admin.from("node_progress").select("node_id, status").eq("child_id", childId)),
    must<PointEvent[]>(admin.from("point_events").select("key, kind, points, day, node_id").eq("child_id", childId)),
    must<{ badge_id: string }[]>(admin.from("badges_earned").select("badge_id").eq("child_id", childId)),
    must<{ cost: number; status: "pending" | "approved" | "declined" }[]>(admin.from("reward_requests").select("cost, status").eq("child_id", childId)),
  ]);
  const challenges = loadChallenges();
  const challengeProblems = new Set(challenges.flatMap((c) => c.problems.map((p) => `${c.id}:${p.id}`)));
  const candidates = deservedEvents({ attempts, progress, passRules: passRulesOf(nodes), existing, now, challengeProblems });
  const used = balance([], requests);
  const fresh = selectNewEvents(candidates, existing, used.spent + used.held);
  if (fresh.length > 0) {
    await must(admin.from("point_events").upsert(fresh.map((e) => ({ ...e, child_id: childId })), { onConflict: "child_id,key", ignoreDuplicates: true }));
  }

  const have = new Set(badgesHave.map((b) => b.badge_id));
  const rules = challenges.map((c) => ({ id: c.id, badgeId: c.badge.id, problemIds: c.problems.map((p) => p.id) }));
  // 읽은 단어 마일리지 배지 (T250): 푼 영어 단계의 지문 + 들은 매일 3분 영어 이야기
  // 풀이 기록이 많아도 끝까지 읽도록 쪽마다 나눠 읽는다
  const [english, stories] = await Promise.all([englishAttempts(admin, childId), storyRows(admin, childId)]);
  const mileage = readingMileage(stageWordMap(nodes), english, storyIdsOf(stories), loadStoryBook());
  const badgeIds = [...earnedBadges([...existing, ...candidates], rules), ...mileageBadges(mileage)].filter((id) => !have.has(id));
  if (badgeIds.length > 0) {
    await must(admin.from("badges_earned").upsert(badgeIds.map((badge_id) => ({ child_id: childId, badge_id })), { onConflict: "child_id,badge_id", ignoreDuplicates: true }));
  }
  const defs = loadBadges();
  // 레벨(XP)은 받은 점수만 센다: 차감해도 레벨은 내려가지 않는다 (T63)
  const plus = (list: { points: number }[]) => list.reduce((s, e) => s + Math.max(0, e.points), 0);
  const before = plus(existing);
  const shown = fresh.filter((e) => e.points !== 0);
  return {
    gained: shown.map((e) => ({ kind: e.kind, points: e.points })),
    gainedTotal: shown.reduce((s, e) => s + e.points, 0),
    levelBefore: levelFromXp(before),
    levelAfter: levelFromXp(before + plus(fresh)),
    newBadges: defs.filter((d) => badgeIds.includes(d.id)),
  };
}

/** 매일 3분 영어 이야기 기록 (T249). 못 읽으면 없는 것으로 본다 (마일리지 배지만 늦어진다) */
async function storyRows(client: SupabaseClient, childId: string): Promise<{ items: unknown }[]> {
  const { data, error } = await client.from("unit_test_results").select("items").eq("child_id", childId).eq("test_id", STORY_TEST_ID);
  return error ? [] : ((data ?? []) as { items: unknown }[]);
}

/** 레벨·잔액 (읽기 권한만 있으면 됨) */
export async function loadRewardStatus(client: SupabaseClient, childId: string): Promise<RewardStatus> {
  const [points, requests] = await Promise.all([
    must<{ points: number }[]>(client.from("point_events").select("points").eq("child_id", childId)),
    must<{ cost: number; status: "pending" | "approved" | "declined" }[]>(client.from("reward_requests").select("cost, status").eq("child_id", childId)),
  ]);
  const b = balance(points, requests);
  return { level: levelFromXp(b.earned), xp: b.earned, available: b.available, held: b.held };
}

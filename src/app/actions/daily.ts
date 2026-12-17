"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { createServiceClient } from "@/lib/db/server";
import type { Response } from "@/lib/engine/grade";
import { DAILY_TEST_ID, acceptableDay, keyOfProblem, rebuildSubmitted, reviewOf, scoreDaily, wordPool, type DailyResult, type DailyReview } from "@/lib/english/daily";
import { loadDailyState } from "@/lib/english/daily-server";

export type DailySubmit = { status: "locked" } | { status: "done"; result: DailyResult; review: DailyReview[] };

/**
 * 오늘의 영어 5분 단어 제출 (T242): 서버가 그날 낸 문제 id 와 날짜로 문제를 다시 만들어 채점 엔진으로 채점하고 저장한다.
 * 익히지 않은 단어, 5단어 초과, 오늘·어제가 아닌 날짜는 받지 않는다. 포인트·차감 없음.
 */
export async function submitDailyWords(day: string, ids: string[], responses: Record<string, Response | undefined>): Promise<DailySubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child" || !acceptableDay(day, new Date()) || !Array.isArray(ids) || ids.length > 20 || !ids.every((i) => typeof i === "string")) return { status: "locked" };
  const nodes = loadAllNodes();
  const state = await loadDailyState(me.client, me.profile.id, nodes);
  const problems = rebuildSubmitted(ids, wordPool(state.learned), wordPool(nodes.filter((n) => n.subject === "english")), day);
  if (!problems) return { status: "locked" };
  const result = scoreDaily(problems, responses);
  const { error } = await createServiceClient()
    .from("unit_test_results")
    .insert({
      child_id: me.profile.id,
      test_id: DAILY_TEST_ID,
      round: 1,
      score: Math.round((result.correct / Math.max(1, result.total)) * 100),
      correct: result.correct,
      items: result.items.map((i) => ({ ...i, level: "basic", response: responses[i.id] ?? null })),
    });
  if (error) return { status: "locked" };
  const byKey = new Map(wordPool(state.learned).map((w) => [w.key, w]));
  return { status: "done", result, review: problems.map((p) => reviewOf(p, byKey.get(keyOfProblem(p.id) ?? ""))) };
}

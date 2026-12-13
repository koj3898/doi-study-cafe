"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { createServiceClient } from "@/lib/db/server";
import type { Response } from "@/lib/engine/grade";
import { localDay } from "@/lib/home/streak";
import { POINTS, TIME_ZONE } from "@/lib/rewards/config";
import { answerText, scoreRound, type RoundResult } from "@/lib/learn/unit-test";
import { loadUnitTestState } from "@/lib/learn/unit-test-server";

export type UnitTestReview = { id: string; correctAnswer: string; solution?: string };
export type UnitTestSubmit =
  | { status: "locked" }
  | { status: "done"; result: RoundResult; review: UnitTestReview[]; bonus: number };

/**
 * 단원 평가 한 회 제출 (T64): 서버가 열림 조건을 확인하고 채점 엔진으로 25문항을 채점해 저장한다.
 * 브라우저가 보낸 채점 결과는 믿지 않는다. 처음 끝낸 회차는 +50점.
 */
export async function submitUnitTestRound(testId: string, round: number, responses: Record<string, Response | undefined>): Promise<UnitTestSubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return { status: "locked" };
  const test = loadUnitTest(testId);
  const r = test?.rounds.find((x) => x.round === round);
  if (!test || !r) return { status: "locked" };
  const state = await loadUnitTestState(me.client, me.profile.id, test, new Map(loadAllNodes().map((n) => [n.id, n.title])));
  if (!state.access.open) return { status: "locked" };

  const result = scoreRound(r.problems, responses);
  const admin = createServiceClient();
  const { error } = await admin.from("unit_test_results").insert({
    child_id: me.profile.id,
    test_id: test.id,
    round,
    score: result.score,
    correct: result.correct,
    items: result.items.map((i) => ({ ...i, response: responses[i.id] ?? null })),
  });
  if (error) return { status: "locked" };

  // 처음 끝낸 회차만 보너스 (같은 key 는 한 번만 저장된다)
  const key = `unittest:${test.id}:${round}`;
  const { data: had } = await admin.from("point_events").select("key").eq("child_id", me.profile.id).eq("key", key).maybeSingle();
  let bonus = 0;
  if (!had) {
    const { error: e2 } = await admin
      .from("point_events")
      .upsert({ child_id: me.profile.id, key, kind: "unittest", points: POINTS.unitTestDone, day: localDay(new Date(), TIME_ZONE), node_id: test.id }, { onConflict: "child_id,key", ignoreDuplicates: true });
    if (!e2) bonus = POINTS.unitTestDone;
  }

  const review = r.problems.map((p) => ({ id: p.id, correctAnswer: answerText(p), solution: p.solution }));
  return { status: "done", result, review, bonus };
}

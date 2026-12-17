"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { createServiceClient } from "@/lib/db/server";
import type { Response } from "@/lib/engine/grade";
import { CHECK_TEST_ID, isPhonicsArea, practiceTestId, scoreCheck, scorePractice, type CheckResult, type PracticeResult } from "@/lib/english/phonics";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";
import { answerText } from "@/lib/learn/unit-test";

export type PhonicsReview = { id: string; correctAnswer: string; solution?: string };
export type CheckSubmit = { status: "locked" } | { status: "done"; result: CheckResult };
export type PracticeSubmit = { status: "locked" } | { status: "done"; result: PracticeResult; review: PhonicsReview[] };

const percent = (correct: number, total: number) => Math.round((correct / Math.max(1, total)) * 100);

/**
 * 소리·철자 진단 제출 (T243): 서버가 채점 엔진으로 18문제를 채점해 영역별 판정을 저장한다.
 * 브라우저가 보낸 채점 결과는 믿지 않는다. 포인트·차감 없음(출발점 확인).
 */
export async function submitPhonicsCheck(responses: Record<string, Response | undefined>): Promise<CheckSubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return { status: "locked" };
  const check = loadPhonicsCheck();
  const scored = scoreCheck(check, responses);
  const { error } = await createServiceClient()
    .from("unit_test_results")
    .insert({
      child_id: me.profile.id,
      test_id: CHECK_TEST_ID,
      round: 1,
      score: percent(scored.correct, scored.total),
      correct: scored.correct,
      items: scored.items.map((i) => ({ ...i, level: "basic", response: responses[i.id] ?? null })),
    });
  if (error) return { status: "locked" };
  return { status: "done", result: { correct: scored.correct, total: scored.total, areas: scored.areas } };
}

/** 보충 카드 제출 (T243): 6문제를 채점해 저장하고, 결과 화면에서 정답과 풀이를 돌려준다 */
export async function submitPhonicsPractice(area: string, responses: Record<string, Response | undefined>): Promise<PracticeSubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child" || !isPhonicsArea(area)) return { status: "locked" };
  const check = loadPhonicsCheck();
  const result = scorePractice(check, area, responses);
  if (!result) return { status: "locked" };
  const { error } = await createServiceClient()
    .from("unit_test_results")
    .insert({
      child_id: me.profile.id,
      test_id: practiceTestId(area),
      round: 1,
      score: percent(result.correct, result.total),
      correct: result.correct,
      items: result.items.map((i) => ({ ...i, level: "basic", response: responses[i.id] ?? null })),
    });
  if (error) return { status: "locked" };
  const problems = check.areas.find((a) => a.id === area)?.practice ?? [];
  return { status: "done", result, review: problems.map((p) => ({ id: p.id, correctAnswer: answerText(p), ...(p.solution ? { solution: p.solution } : {}) })) };
}

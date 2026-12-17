import type { UnitTestProblem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import { publicRound, scoreRound } from "@/lib/learn/unit-test";

/**
 * 영어 소리·철자 진단과 보충 카드 (T243).
 * 초5 1단원 전에 초3~4 소리·철자(파닉스)를 6영역 × 3문제로 확인하고, 약한 영역만 보충 카드로 연습한다.
 * 채점은 채점 엔진(grade)이 하고, 저장은 서버 액션이 unit_test_results 에 한다.
 */

export const PHONICS_AREAS = ["letters", "short", "digraph", "blend", "long", "sight"] as const;
export type PhonicsAreaId = (typeof PHONICS_AREAS)[number];

export type PhonicsArea = {
  id: PhonicsAreaId;
  title: string;
  icon: string;
  /** 보충 카드 첫머리 설명 (한국어 2~3문장) */
  summary: string;
  /** 누르면 듣는 예시 단어 */
  examples: { word: string; meaning: string }[];
  /** 진단 문제 (듣고 고르기 3개) */
  check: UnitTestProblem[];
  /** 보충 카드 연습 문제 (듣고 고르기 4 + 받아쓰기 2) */
  practice: UnitTestProblem[];
};

export type PhonicsCheck = {
  id: string;
  title: string;
  /** 영역을 건너뛰려면 진단 3문제 중 몇 개를 맞혀야 하는지 */
  checkPass: number;
  /** 보충 카드를 끝내려면 연습 문제 중 몇 개를 맞혀야 하는지 */
  practicePass: number;
  areas: PhonicsArea[];
};

/** unit_test_results 에 남기는 id (DB 변경 없이 T64 표를 쓴다) */
export const CHECK_TEST_ID = "en.check.phonics";
export const practiceTestId = (area: PhonicsAreaId) => `${CHECK_TEST_ID}:${area}`;

export const isPhonicsArea = (v: unknown): v is PhonicsAreaId => typeof v === "string" && (PHONICS_AREAS as readonly string[]).includes(v);

/** 진단 문제 전체 (영역 순서대로) */
export const checkProblems = (c: PhonicsCheck) => c.areas.flatMap((a) => a.check);

/** 브라우저로 보낼 형태: 정답을 뺀다 */
export function publicCheck(c: PhonicsCheck): PhonicsCheck {
  return { ...c, areas: c.areas.map((a) => ({ ...a, check: publicRound(a.check), practice: publicRound(a.practice) })) };
}

export type AreaResult = { id: PhonicsAreaId; correct: number; total: number; strong: boolean };
export type CheckResult = { correct: number; total: number; areas: AreaResult[] };

/** 진단 채점: 영역마다 맞힌 수와 건너뛰기(strong) 판정 */
export function scoreCheck(c: PhonicsCheck, responses: Record<string, Response | undefined>): CheckResult & { items: { id: string; area: PhonicsAreaId; correct: boolean; answered: boolean }[] } {
  const items = c.areas.flatMap((a) => scoreRound(a.check, responses).items.map((i) => ({ id: i.id, area: a.id, correct: i.correct, answered: i.answered })));
  const areas = c.areas.map((a): AreaResult => {
    const mine = items.filter((i) => i.area === a.id);
    const correct = mine.filter((i) => i.correct).length;
    return { id: a.id, correct, total: mine.length, strong: correct >= Math.min(c.checkPass, mine.length) };
  });
  return { correct: items.filter((i) => i.correct).length, total: items.length, areas, items };
}

export type PracticeResult = { area: PhonicsAreaId; correct: number; total: number; passed: boolean; items: { id: string; correct: boolean; answered: boolean }[] };

/** 보충 카드 채점: practicePass 개 이상 맞히면 끝 */
export function scorePractice(c: PhonicsCheck, area: PhonicsAreaId, responses: Record<string, Response | undefined>): PracticeResult | null {
  const a = c.areas.find((x) => x.id === area);
  if (!a) return null;
  const r = scoreRound(a.practice, responses);
  return { area, correct: r.correct, total: r.total, passed: r.correct >= c.practicePass, items: r.items.map((i) => ({ id: i.id, correct: i.correct, answered: i.answered })) };
}

/** 저장된 결과 한 줄 (unit_test_results 의 일부) */
export type ResultRow = { test_id: string; correct: number; items: unknown; created_at: string };

export type PhonicsState = {
  /** 진단을 본 적이 있는지 */
  checked: boolean;
  /** 가장 최근 진단에서 보충이 필요한 영역 (영역 순서대로) */
  weak: PhonicsAreaId[];
  /** 그중 보충 카드를 끝낸 영역 */
  done: PhonicsAreaId[];
  /** 아직 남은 보충 카드 */
  remaining: PhonicsAreaId[];
};

/**
 * 저장된 결과로 지금 상태를 계산한다. 가장 최근 진단이 기준이고,
 * 보충 카드는 그 진단 뒤에 practicePass 이상 맞힌 기록이 있으면 끝난 것으로 본다.
 */
export function phonicsState(c: PhonicsCheck, rows: ResultRow[]): PhonicsState {
  const checks = rows.filter((r) => r.test_id === CHECK_TEST_ID).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const latest = checks[0];
  if (!latest) return { checked: false, weak: [], done: [], remaining: [] };
  const items = Array.isArray(latest.items) ? (latest.items as { area?: unknown; correct?: unknown }[]) : [];
  const weak = c.areas
    .filter((a) => {
      const mine = items.filter((i) => i.area === a.id);
      const correct = mine.filter((i) => i.correct === true).length;
      return correct < Math.min(c.checkPass, a.check.length);
    })
    .map((a) => a.id);
  const done = weak.filter((id) => rows.some((r) => r.test_id === practiceTestId(id) && r.created_at >= latest.created_at && r.correct >= c.practicePass));
  return { checked: true, weak, done, remaining: weak.filter((id) => !done.includes(id)) };
}

/** 콘텐츠 형식 검사: 문제 없으면 빈 배열 */
export function phonicsIssues(c: PhonicsCheck): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  if (c.areas.map((a) => a.id).join() !== PHONICS_AREAS.join()) issues.push(`영역 순서는 ${PHONICS_AREAS.join(", ")}`);
  for (const a of c.areas) {
    if (a.check.length !== 3) issues.push(`${a.id}: 진단 3문제`);
    if (a.practice.length !== 6) issues.push(`${a.id}: 연습 6문제`);
    if (a.examples.length < 4) issues.push(`${a.id}: 예시 단어 4개 이상`);
    for (const p of [...a.check, ...a.practice]) {
      if (ids.has(p.id)) issues.push(`${p.id}: id 중복`);
      ids.add(p.id);
      if (!p.audio) issues.push(`${p.id}: 듣기 단어 없음`);
      if (a.check.includes(p) && p.answer.kind !== "choice") issues.push(`${p.id}: 진단은 듣고 고르기만`);
    }
    if (a.practice.filter((p) => p.answer.kind === "choice").length !== 4) issues.push(`${a.id}: 연습 고르기 4문제`);
    if (a.practice.filter((p) => p.answer.kind === "text").length !== 2) issues.push(`${a.id}: 연습 받아쓰기 2문제`);
  }
  if (c.checkPass < 1 || c.checkPass > 3) issues.push("checkPass 는 1~3");
  if (c.practicePass < 1 || c.practicePass > 6) issues.push("practicePass 는 1~6");
  return issues;
}

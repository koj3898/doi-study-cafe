import { UNIT_TEST_LEVELS, type Answer, type UnitTest, type UnitTestLevel, type UnitTestProblem } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { grade, type Response } from "@/lib/engine/grade";
import { orderDisplay } from "@/lib/learn/shuffle";

/** 단원 평가 (T64) */
export type UnitTestAccess = { open: true } | { open: false; reasons: string[] };

export const LEVEL_LABEL: Record<UnitTestLevel, { label: string; icon: string }> = {
  basic: { label: "기본", icon: "🌱" },
  apply: { label: "응용", icon: "🔧" },
  composite: { label: "복합", icon: "🧩" },
  gifted: { label: "영재", icon: "🏔️" },
  olympiad: { label: "올림피아드", icon: "🌟" },
};

const done = (p: NodeProgress | undefined) => p?.status === "mastered" || p?.status === "review";

/** 열리는 조건: 단원 개념을 모두 익힘 */
export function unitTestAccess(test: UnitTest, progress: NodeProgress[], titles: Map<string, string> = new Map()): UnitTestAccess {
  const by = new Map(progress.map((p) => [p.nodeId, p]));
  const missing = test.nodes.filter((id) => !done(by.get(id)));
  return missing.length === 0 ? { open: true } : { open: false, reasons: [`단원 개념을 모두 익히면 열려요. 남은 개념: ${missing.map((id) => titles.get(id) ?? id).join(", ")}`] };
}

export type ItemResult = { id: string; level: UnitTestLevel; correct: boolean; answered: boolean };
export type RoundResult = {
  score: number;
  correct: number;
  total: number;
  byLevel: Record<UnitTestLevel, { correct: number; total: number }>;
  items: ItemResult[];
};

/** 한 회를 채점한다: 문항당 4점, 100점 만점. 답하지 않은 문항은 틀린 것으로 센다 */
export function scoreRound(problems: UnitTestProblem[], responses: Record<string, Response | undefined>): RoundResult {
  const byLevel = Object.fromEntries(UNIT_TEST_LEVELS.map((l) => [l, { correct: 0, total: 0 }])) as RoundResult["byLevel"];
  const items = problems.map((p): ItemResult => {
    const r = responses[p.id];
    const correct = r !== undefined && grade(p, r).status === "correct";
    byLevel[p.level].total += 1;
    if (correct) byLevel[p.level].correct += 1;
    return { id: p.id, level: p.level, correct, answered: r !== undefined };
  });
  const correct = items.filter((i) => i.correct).length;
  return { score: Math.round((correct / Math.max(1, problems.length)) * 100), correct, total: problems.length, byLevel, items };
}

/** 회차별 가장 좋은 점수 (없으면 null) */
export function bestScores(rows: { test_id: string; round: number; score: number }[], testId: string): (number | null)[] {
  return [1, 2, 3].map((round) => {
    const s = rows.filter((r) => r.test_id === testId && r.round === round).map((r) => r.score);
    return s.length ? Math.max(...s) : null;
  });
}

/**
 * 입력칸을 그리는 데 필요한 것만 남긴 정답 자리. 정답 값은 브라우저로 보내지 않는다.
 * (선택 문제의 correct 는 "여러 개 고르기" 여부만 알 수 있게 길이만 맞춘다)
 */
export function publicAnswer(a: Answer): Answer {
  switch (a.kind) {
    case "number":
      return { kind: "number", value: 0, ...(a.signed ? { signed: true } : {}) };
    case "fraction":
      return { kind: "fraction", value: [0, 1], acceptEquivalent: true, ...(a.mixed ? { mixed: true } : {}), ...(a.signed ? { signed: true } : {}) };
    case "choice":
      return { kind: "choice", options: a.options, correct: a.correct.map((_, i) => i) };
    case "number-set":
      return { kind: "number-set", values: [] };
    case "fraction-set":
      return { kind: "fraction-set", values: [] };
    // 순서·짝 맞추기 (T113): 보기는 보내고 정답 순서는 뺀다
    case "order":
      // 화면에 놓을 차례(T337)는 정답을 아는 여기서 구해, 정답 순서 그대로 보이지 않게 한다
      return { kind: "order", items: a.items, correct: [], ...(a.sentence ? { sentence: true } : {}), shown: orderDisplay(a) };
    case "match":
      return { kind: "match", left: a.left, right: a.right, correct: [] };
    // 짧은 답·근거 고르기 (T155): 정답 낱말과 정답 문장 번호는 빼고, 문장 카드만 보낸다
    case "text":
      return { kind: "text", accept: [], ...(a.lang ? { lang: a.lang } : {}) };
    case "highlight":
      return { kind: "highlight", sentences: a.sentences, correct: [] };
    default:
      return a;
  }
}

/** 아이 화면으로 보낼 문제: 풀기 전에는 정답·풀이·힌트·오답 연결을 빼고 보낸다 */
export function publicRound(problems: UnitTestProblem[]): UnitTestProblem[] {
  return problems.map((p) => {
    const out: UnitTestProblem = { ...p, answer: publicAnswer(p.answer) };
    delete out.solution;
    delete out.wrongAnswers;
    delete out.hints;
    return out;
  });
}

const frac = ([n, d]: number[], mixed = false) => {
  const sign = n * d < 0 ? "-" : "";
  const a = Math.abs(n);
  const b = Math.abs(d);
  if (b === 1) return `${sign}${a}`;
  if (mixed && a > b) return `${sign}${Math.floor(a / b)}\\frac{${a % b}}{${b}}`;
  return `${sign}\\frac{${a}}{${b}}`;
};

/** 결과 화면에 보여 줄 정답 (MathText 용 문자열) */
export function answerText(p: UnitTestProblem): string {
  const a = p.answer;
  switch (a.kind) {
    case "number":
      return `$${a.value}$`;
    case "fraction":
      return `$${frac(a.value, a.mixed)}$`;
    case "choice":
      return a.correct.map((i) => a.options[i]).join(", ");
    case "number-set":
      return `$${a.values.join(", ")}$`;
    case "fraction-set":
      return `$${a.values.map((v) => frac(v)).join(", ")}$`;
    case "order":
      return a.correct.map((i) => a.items[i]).join(a.sentence ? " " : " → ");
    case "match":
      return a.left.map((l, i) => `${l} - ${a.right[a.correct[i]]}`).join(", ");
    case "text":
      return a.accept[0] ?? "";
    case "highlight":
      return a.correct.map((i) => a.sentences[i]).join(" / ");
    default:
      return "";
  }
}

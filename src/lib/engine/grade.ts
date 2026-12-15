import type { Answer, Fraction, Problem } from "@/lib/content/types";
import { isEquivalent, isSame, isSignedFraction, isSimplest, isValidFraction } from "./fraction";

/** 대분수 입력칸에 쓴 그대로의 값 (자연수 칸을 비우면 whole 0) */
export type MixedParts = { whole: number; num: number; den: number };

/** 아이가 낸 답 */
export type Response =
  | { kind: "number"; value: number | null }
  | { kind: "fraction"; value: Fraction | null; mixed?: MixedParts }
  | { kind: "choice"; selected: number[] }
  | { kind: "fraction-set"; values: Fraction[] }
  | { kind: "self-check"; checked: boolean[] }
  | { kind: "number-set"; values: number[] }
  /** 순서 맞추기: 고른 차례대로 items 의 번호 (T113) */
  | { kind: "order"; sequence: number[] }
  /** 짝 맞추기: left[i] 에 고른 right 번호, 아직 안 고르면 -1 (T113) */
  | { kind: "match"; pairs: number[] };

/** correct/wrong 은 시도로 센다. invalid 는 입력 안내만, self 는 자기 점검(자동 채점 없음). */
export type GradeStatus = "correct" | "wrong" | "invalid" | "self";

export type FeedbackKey =
  | "correct"
  | "not-simplest"
  | "wrong-denominator"
  | "rejected"
  | "invalid"
  | "not-mixed"
  | "wrong"
  | "self-check";

export type GradeResult = { status: GradeStatus; feedbackKey: FeedbackKey; misconception?: string };

const ok: GradeResult = { status: "correct", feedbackKey: "correct" };
const wrong = (feedbackKey: FeedbackKey = "wrong"): GradeResult => ({ status: "wrong", feedbackKey });
const invalid: GradeResult = { status: "invalid", feedbackKey: "invalid" };

function sameSet(a: number[], b: number[]): boolean {
  const sa = new Set(a);
  const sb = new Set(b);
  return sa.size === sb.size && [...sa].every((x) => sb.has(x));
}

function dedupeFractions(values: Fraction[]): Fraction[] {
  return values.filter((v, i) => values.findIndex((w) => isSame(v, w)) === i);
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function gradeFraction(answer: Extract<Answer, { kind: "fraction" }>, value: Fraction): GradeResult {
  if (answer.rejectValues?.some((r) => isSame(r, value))) return wrong("rejected");
  if (isSame(answer.value, value)) return ok;
  if (!isEquivalent(answer.value, value)) return wrong();
  if (!answer.acceptEquivalent) return wrong("wrong-denominator");
  if (answer.requireSimplest && !isSimplest(value)) return wrong("not-simplest");
  return ok;
}

function gradeCore(answer: Answer, response: Response): GradeResult {
  switch (answer.kind) {
    case "number": {
      if (response.kind !== "number" || response.value === null || !Number.isFinite(response.value)) return invalid;
      return response.value === answer.value ? ok : wrong();
    }
    case "fraction": {
      if (response.kind !== "fraction") return invalid;
      const value = response.value;
      const valid = answer.signed ? isSignedFraction(value) : isValidFraction(value);
      if (!valid || value === null) return invalid;
      // 대분수 문제에서 분수 부분이 분모 이상이면 대분수로 다시 쓰게 안내 (시도로 세지 않음)
      if (answer.mixed && response.mixed && response.mixed.num >= response.mixed.den && response.mixed.num > 0) return { status: "invalid", feedbackKey: "not-mixed" };
      return gradeFraction(answer, value);
    }
    case "choice": {
      if (response.kind !== "choice" || response.selected.length === 0) return invalid;
      return sameSet(answer.correct, response.selected) ? ok : wrong();
    }
    case "fraction-set": {
      if (response.kind !== "fraction-set" || response.values.length === 0) return invalid;
      if (!response.values.every(isValidFraction)) return invalid;
      const given = dedupeFractions(response.values);
      const allCorrect = given.every((g) => answer.values.some((v) => isSame(v, g)));
      if (!allCorrect) return wrong();
      if (answer.exact === false) return ok;
      return given.length === dedupeFractions(answer.values).length ? ok : wrong();
    }
    case "rule": {
      if (response.kind !== "fraction" || !isValidFraction(response.value)) return invalid;
      const to = answer.params?.to;
      if (!isValidFraction(to)) throw new Error("equivalent-fraction 규칙에는 params.to 분수가 필요합니다.");
      if (answer.params?.notEqual === true && isSame(to, response.value)) return wrong("rejected");
      return isEquivalent(to, response.value) ? ok : wrong();
    }
    case "number-set": {
      if (response.kind !== "number-set" || response.values.length === 0) return invalid;
      if (!response.values.every((v) => Number.isInteger(v))) return invalid;
      const given = [...new Set(response.values)];
      const want = new Set(answer.values);
      if (!given.every((g) => want.has(g))) return wrong();
      if (answer.exact === false) return ok;
      return given.length === want.size ? ok : wrong();
    }
    case "order": {
      // 모두 늘어놓기 전에는 입력 안내 (시도로 세지 않음)
      if (response.kind !== "order" || response.sequence.length !== answer.items.length) return invalid;
      if (new Set(response.sequence).size !== answer.items.length || response.sequence.some((i) => !Number.isInteger(i) || i < 0 || i >= answer.items.length)) return invalid;
      return response.sequence.every((v, i) => v === answer.correct[i]) ? ok : wrong();
    }
    case "match": {
      if (response.kind !== "match" || response.pairs.length !== answer.left.length) return invalid;
      if (response.pairs.some((v) => !Number.isInteger(v) || v < 0 || v >= answer.right.length)) return invalid;
      return response.pairs.every((v, i) => v === answer.correct[i]) ? ok : wrong();
    }
    case "self-check":
      // 설명을 쓰지 않았으면(checked 가 빈 배열) 입력 안내
      if (response.kind !== "self-check" || response.checked.length === 0) return invalid;
      return { status: "self", feedbackKey: "self-check" };
  }
}

function responseValue(response: Response): unknown {
  switch (response.kind) {
    case "choice":
      return response.selected.length === 1 ? response.selected[0] : response.selected;
    case "fraction-set":
    case "number-set":
      return response.values;
    case "self-check":
      return response.checked;
    case "order":
      return response.sequence;
    case "match":
      return response.pairs;
    default:
      return response.value;
  }
}

/** 문제 하나를 채점한다. 정답 판정은 항상 이 함수가 한다 (AGENTS.md 6절). */
export function grade(problem: Problem, response: Response): GradeResult {
  const result = gradeCore(problem.answer, response);
  if (result.status !== "wrong") return result;
  const value = responseValue(response);
  const match = problem.wrongAnswers?.find((w) => deepEqual(w.value, value));
  return match ? { ...result, misconception: match.misconception } : result;
}

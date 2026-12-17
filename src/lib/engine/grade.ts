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
  | { kind: "match"; pairs: number[] }
  /** 짧은 답 (T155) */
  | { kind: "text"; value: string }
  /** 근거 고르기: 고른 문장 번호 (T155) */
  | { kind: "highlight"; selected: number[] }
  /** 긴 글: 쓴 글과 체크한 점검 항목 (T155). 글은 attempts.response 에 남아 보호자가 본다 */
  | { kind: "essay"; text: string; checked: boolean[] }
  /** 따라 말하기 (T200): 녹음한 횟수와 아이가 고른 느낌. 목소리 파일은 담지 않는다 */
  | { kind: "speak"; tries: number; rating: "same" | "again" | null };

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
  | "self-check"
  | "too-short";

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

/** 짧은 답 비교용: 앞뒤 공백·띄어쓰기·끝 문장 부호를 빼고, 영문은 소문자로 (T155) */
export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .replace(/\s+/g, "")
    .replace(/[.,!?。·…~'"‘’“”]+$/u, "")
    .toLowerCase();
}

/**
 * 영어 받아쓰기·짧은 답 비교용 (T200): 대소문자·문장 부호(. , ! ? " 등)는 따지지 않고,
 * 굽은 따옴표는 곧은 따옴표로, 낱말 사이 띄어쓰기는 한 칸으로 맞춘다. 낱말을 붙여 쓰면 다른 답이다.
 */
export function normalizeEnglish(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[‘’`´]/g, "'")
    .replace(/[.,!?;:"“”()…~]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** 긴 글 기본 최대 글자 수 (T155) */
export const ESSAY_MAX_CHARS = 2000;

/** 긴 글 글자 수: 앞뒤 공백을 뺀 글자 수 (띄어쓰기 포함) */
export const essayLength = (text: string) => [...text.trim()].length;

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
      // 문장 만들기는 같은 단어 카드가 둘 이상일 수 있어, 카드 번호가 아니라 놓인 단어로 비교한다
      if (answer.sentence) return response.sequence.every((v, i) => answer.items[v] === answer.items[answer.correct[i]]) ? ok : wrong();
      return response.sequence.every((v, i) => v === answer.correct[i]) ? ok : wrong();
    }
    case "match": {
      if (response.kind !== "match" || response.pairs.length !== answer.left.length) return invalid;
      if (response.pairs.some((v) => !Number.isInteger(v) || v < 0 || v >= answer.right.length)) return invalid;
      return response.pairs.every((v, i) => v === answer.correct[i]) ? ok : wrong();
    }
    case "text": {
      if (response.kind !== "text") return invalid;
      const norm = answer.lang === "en" ? normalizeEnglish : normalizeText;
      const given = norm(response.value);
      if (given === "") return invalid;
      return answer.accept.some((a) => norm(a) === given) ? ok : wrong();
    }
    case "speak": {
      // 한 번도 녹음(또는 따라 말하기)하지 않았거나 느낌을 고르지 않았으면 입력 안내
      if (response.kind !== "speak" || response.tries < 1 || response.rating === null) return invalid;
      return { status: "self", feedbackKey: "self-check" };
    }
    case "highlight": {
      if (response.kind !== "highlight" || response.selected.length === 0) return invalid;
      if (response.selected.some((v) => !Number.isInteger(v) || v < 0 || v >= answer.sentences.length)) return invalid;
      return sameSet(answer.correct, response.selected) ? ok : wrong();
    }
    case "essay": {
      if (response.kind !== "essay") return invalid;
      const len = essayLength(response.text);
      if (len === 0) return invalid;
      // 짧으면 "조금만 더 써 볼까?" (시도로 세지 않음). 너무 길면 입력 안내
      if (len < answer.minChars) return { status: "invalid", feedbackKey: "too-short" };
      if (len > (answer.maxChars ?? ESSAY_MAX_CHARS)) return invalid;
      return { status: "self", feedbackKey: "self-check" };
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
    case "highlight":
      return response.selected.length === 1 ? response.selected[0] : [...response.selected].sort((a, b) => a - b);
    case "text":
      return normalizeText(response.value);
    case "essay":
      return response.checked;
    case "speak":
      return response.rating;
    default:
      return response.value;
  }
}

/** 문제 하나를 채점한다. 정답 판정은 항상 이 함수가 한다 (AGENTS.md 6절). */
export function grade(problem: Problem, response: Response): GradeResult {
  const result = gradeCore(problem.answer, response);
  if (result.status !== "wrong") return result;
  // 영어 짧은 답(T200)의 예상 오답은 영어 규칙으로 맞춘 값과 비교한다
  const value = problem.answer.kind === "text" && problem.answer.lang === "en" && response.kind === "text" ? normalizeEnglish(response.value) : responseValue(response);
  const match = problem.wrongAnswers?.find((w) => deepEqual(w.value, value));
  return match ? { ...result, misconception: match.misconception } : result;
}

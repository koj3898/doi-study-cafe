import type { UnitTest, UnitTestProblem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";

/**
 * 단원 평가(T64) 정답 검증 도구.
 * 자연수 식 계산: 괄호 → ×·÷ → +·− (앞에서부터). 중간에 0보다 작아지거나 나누어떨어지지 않으면 null.
 */
class Bad extends Error {}

function apply(a: number, op: string, b: number): number {
  let r: number;
  if (op === "+") r = a + b;
  else if (op === "−") r = a - b;
  else if (op === "×") r = a * b;
  else {
    if (b === 0 || a % b !== 0) throw new Bad();
    r = a / b;
  }
  if (r < 0) throw new Bad();
  return r;
}

export function calc(src: string): number | null {
  const t = src.match(/\d+|[+−×÷()]/g) ?? [];
  let i = 0;
  const factor = (): number => {
    if (t[i] === "(") {
      i++;
      const v = sum();
      i++;
      return v;
    }
    return Number(t[i++]);
  };
  const product = (): number => {
    let v = factor();
    while (t[i] === "×" || t[i] === "÷") {
      const op = t[i++];
      v = apply(v, op, factor());
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (t[i] === "+" || t[i] === "−") {
      const op = t[i++];
      v = apply(v, op, product());
    }
    return v;
  };
  try {
    const v = sum();
    if (i !== t.length) throw new Error(`식 해석 실패: ${src}`);
    return v;
  } catch (e) {
    if (e instanceof Bad) return null;
    throw e;
  }
}

/** 수와 기호를 번갈아 이어 붙인 식 */
export const joinExpr = (nums: (number | string)[], ops: string[]) => nums.map((n, k) => (k === 0 ? `${n}` : `${ops[k - 1]} ${n}`)).join(" ");

/** 길이 n 인 기호 배열 전부 */
export function opSeqs(set: string[], n: number): string[][] {
  return n === 0 ? [[]] : opSeqs(set, n - 1).flatMap((s) => set.map((o) => [...s, o]));
}

/** 순열 전부 */
export function perms<T>(xs: T[]): T[][] {
  return xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

/** 괄호 한 쌍(두 수 이상을 묶음)을 넣은 식 전부 */
export function withOneParen(nums: number[], ops: string[]): string[] {
  const out: string[] = [];
  for (let a = 0; a < nums.length; a++)
    for (let b = a + 1; b < nums.length; b++) {
      const parts: string[] = nums.map(String);
      parts[a] = `(${parts[a]}`;
      parts[b] = `${parts[b]})`;
      out.push(joinExpr(parts, ops));
    }
  return out;
}

/** 문제 문장 첫 줄의 "a □ b □ c" 에서 수를 읽는다 */
export const boxNums = (prompt: string) => prompt.split("\n")[0].split("=")[0].split("□").map((s) => Number(s.trim()));

/** 문제 문장 첫 줄의 식 (등호 앞) */
export const firstLineExpr = (prompt: string) => prompt.split("\n")[0].split("=")[0].trim();

/** 정답 그대로 낸 응답 (채점 엔진이 정답으로 받는지 확인용) */
export function correctResponse(p: UnitTestProblem): Response {
  const a = p.answer;
  switch (a.kind) {
    case "number":
      return { kind: "number", value: a.value };
    case "choice":
      return { kind: "choice", selected: a.correct };
    case "number-set":
      return { kind: "number-set", values: a.values };
    case "fraction":
      return { kind: "fraction", value: a.value };
    case "fraction-set":
      return { kind: "fraction-set", values: a.values };
    case "order":
      return { kind: "order", sequence: a.correct };
    case "match":
      return { kind: "match", pairs: a.correct };
    default:
      throw new Error(`단원 평가에 쓰지 않는 정답 형식: ${a.kind}`);
  }
}

export const allProblems = (t: UnitTest) => t.rounds.flatMap((r) => r.problems);

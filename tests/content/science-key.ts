import { expect } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 과학 단원 정답 검증 도구 (T115~).
 * 단원 테스트는 문제마다 (1) 지문의 수로 다시 계산하는 식, (2) 사실 표로 만든 정답, (3) 따로 적어 둔 정답 글
 * 가운데 하나로 정답을 확인하고, 정답이 있는 문제가 모두 확인됐는지 본다.
 */
export type Value = number | number[] | string[] | string[][];

export function value(p: Problem): Value {
  const a = p.answer;
  switch (a.kind) {
    case "number":
      return a.value;
    case "number-set":
      return [...a.values].sort((x, y) => x - y);
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "order":
      return a.correct.map((i) => a.items[i]);
    case "match":
      return a.left.map((l, i) => [l, a.right[a.correct[i]]]);
    default:
      throw new Error(`정답 없는 형식 ${a.kind}`);
  }
}

/** 지문의 수 (쉼표 없는 자연수·소수) */
export const nums = (s: string) => [...s.replaceAll(",", "").matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 지문의 ① ② … 보기 이름 (번호 순서대로) */
export const circled = (s: string) => [...s.matchAll(/[①②③④⑤⑥⑦⑧⑨⑩] ([^①②③④⑤⑥⑦⑧⑨⑩]+?)(?= [①②③④⑤⑥⑦⑧⑨⑩]| 가운데|$)/g)].map((m) => m[1].trim());
export const pick = (names: string[], ok: (name: string) => boolean) => names.flatMap((n, i) => (ok(n) ? [i + 1] : []));

/** 단원의 문제 찾기: 노드 문제는 "노드 id/문제 id", 단원 평가 문제는 "문제 id" */
export function unitProblems(nodeIds: string[], testId: string): Map<string, Problem> {
  const map = new Map<string, Problem>();
  for (const id of nodeIds) {
    const n = loadNode(id);
    for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) map.set(`${id}/${p.id}`, p);
    for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) map.set(`${id}/${p.id}`, p);
  }
  const test = loadUnitTest(testId);
  if (!test) throw new Error(`${testId} 없음`);
  for (const r of test.rounds) for (const p of r.problems) map.set(p.id, p);
  return map;
}

export type UnitKey = {
  /** 지문을 받아 정답 수를 다시 계산 */
  numbers: Record<string, (prompt: string) => number>;
  /** 사실 표로 만든 정답 (지문을 받아 정답 값을 만든다) */
  facts: Record<string, (prompt: string, p: Problem) => Value>;
  /** 따로 적어 둔 고르기·순서 정답 글 */
  key: Record<string, string[]>;
};

export function checkUnit(problems: Map<string, Problem>, k: UnitKey) {
  const get = (id: string) => {
    const p = problems.get(id);
    if (!p) throw new Error(`${id} 없음`);
    return p;
  };
  for (const [id, f] of Object.entries(k.numbers)) expect(value(get(id)), `${id} 수`).toEqual(f(get(id).prompt));
  for (const [id, f] of Object.entries(k.facts)) expect(value(get(id)), `${id} 사실 표`).toEqual(f(get(id).prompt, get(id)));
  for (const [id, want] of Object.entries(k.key)) expect(value(get(id)), `${id} 정답 글`).toEqual(want);
  const covered = new Set([...Object.keys(k.numbers), ...Object.keys(k.facts), ...Object.keys(k.key)]);
  const graded = [...problems.entries()].filter(([, p]) => p.answer.kind !== "self-check").map(([id]) => id);
  expect(graded.filter((id) => !covered.has(id)), "검사하지 않은 정답 문제").toEqual([]);
}

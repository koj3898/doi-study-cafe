import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.frac-mul");
if (!test) throw new Error("분수의 곱셈 단원 평가 없음");
const gcd = (a: number, b: number): number => b === 0 ? Math.abs(a) : gcd(b, a % b);
const F = (n: number, d = 1): Fraction => { const g = gcd(n, d); return [n / g, d / g]; };
const W = (n: number): Fraction => F(n);
const mix = (w: number, n: number, d: number): Fraction => F(w * d + n, d);
const mul = (...fs: Fraction[]): Fraction => F(fs.reduce((v, f) => v * f[0], 1), fs.reduce((v, f) => v * f[1], 1));
const add = (a: Fraction, b: Fraction): Fraction => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction): Fraction => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);

function expected(r: number): Fraction[] {
  const a = r + 1;
  return [
    mul(F(a, a + 3), W(3 + r)), mul(W(4 + r), F(r + 2, r + 5)), mul(F(r + 1, r + 4), F(r + 2, r + 6)),
    mul(mix(1 + r, 1, r + 3), W(2 + r)), mul(W(6 + r), F(r + 2, r + 6)), mul(F(r + 3, r + 7), F(r + 2, r + 5)),
    mul(mix(1, r + 1, r + 4), mix(2, 1, r + 3)), mul(F(r + 1, r + 2), F(r + 2, r + 3), F(r + 3, r + 4)),
    mul(F(r + 2, r + 5), W(5 + r)), mul(W(12 + 2 * r), F(r + 1, r + 3)), F((4 + 2 * r) * (3 + r), 2),
    mul(F(r + 2, r + 4), F(r + 1, r + 3)), mul(W(10 + r), F(r + 2, r + 5)), mul(F(r + 2, r + 4), F(r + 1, r + 5)),
    mul(mix(1, r + 1, r + 4), W(3 + r)), mul(F(r + 1, r + 2), F(r + 2, r + 3), F(r + 3, r + 5)),
    mul(W(24 + 6 * r), F(2, 3), F(r + 1, r + 3)), mul(sub(mix(3, r, r + 3), mix(1, 1, r + 2)), F(r + 1, r + 4)),
    W(Array.from({ length: 100 }, (_, i) => i + 1).find((n) => mul(F(r + 1, r + 4), W(n))[1] === 1)!),
    add(mul(F(r + 1, r + 3), F(r + 2, r + 5)), mul(F(r + 2, r + 4), F(r + 1, r + 6))), F(2, 8 + r),
    W(Array.from({ length: 100 }, (_, i) => i + 1).find((n) => mul(F(r + 2, r + 6), W(n))[1] === 1)!),
    W(Array.from({ length: 30 + 5 * r }, (_, i) => i + 1).filter((n) => mul(F(r + 1, r + 5), W(n))[1] === 1).length),
    F(1, 8 + r), F(7 + r, 2),
  ];
}

function actual(problem: UnitTestProblem): Fraction {
  if (problem.answer.kind === "number") return F(problem.answer.value);
  if (problem.answer.kind === "fraction") return F(...problem.answer.value);
  throw new Error(`${problem.id}: 예상하지 않은 정답 형식`);
}

describe("T67 분수의 곱셈 단원 평가", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 유리수 계산과 완전 탐색으로 다시 계산한다`, () => {
      expect(round.problems.map(actual)).toEqual(expected(round.round));
    });
  }
  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });
  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(loadAllNodes().filter((n) => test.nodes.includes(n.id)).flatMap((n) => Object.values(n.stages).flatMap((s) => s.problems)).map((p) => p.prompt));
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});

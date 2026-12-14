import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.decimal-mul");
if (!test) throw new Error("소수의 곱셈 단원 평가 없음");
type Dec = [bigint, number];
const D = (n: number, places = 1): Dec => [BigInt(n), places];
const W = (n: number): Dec => [BigInt(n), 0];
const mul = (...xs: Dec[]): Dec => [xs.reduce((v, x) => v * x[0], BigInt(1)), xs.reduce((v, x) => v + x[1], 0)];
const value = ([n, places]: Dec): number => Number(n) / 10 ** places;
const add = (...xs: Dec[]): Dec => {
  const places = Math.max(...xs.map((x) => x[1]));
  return [xs.reduce((sum, [n, p]) => sum + n * BigInt(10 ** (places - p)), BigInt(0)), places];
};
const gcd = (a: number, b: number): number => b === 0 ? Math.abs(a) : gcd(b, a % b);

function expected(r: number): number[] {
  const a = D(12 + r), b = D(23 + r), c = D(14 + r, 2), d = D(25 + r, 2);
  const sum = (...xs: Dec[]) => value(add(...xs));
  return [
    value(mul(a, W(3 + r))), value(mul(W(4 + r), b)), value(mul(a, b)), value(mul(c, W(5 + r))),
    value(mul(W(6 + r), d)), value(mul(c, d)), value(mul(D(105 + 2 * r, 2), D(12 + r))), value(mul(D(11 + r), D(11 + r))),
    value(mul(a, W(5 + r))), value(mul(W(2300 + 100 * r), b)), value(mul(a, b)), value(mul(D(245 + 5 * r, 2), W(8 + r))),
    value(mul(D(35 + r), d, W(2 + r))), sum(mul(a, b), mul(c, W(5 + r))), value(mul(D(15 + r), D(15 + r))),
    value(mul(a, b, D(15 + r))), value(mul(a, b, W(3 + r))), value(D(25 + r)) - value(mul(D(25 + r), d)), 4 + r,
    sum(mul(a, b), mul(c, W(5 + r)), mul(d, W(6 + r))),
    value(mul(...Array.from({ length: 3 + r }, () => D(12 + r)))), 100 / gcd(25 + r, 100),
    Math.floor((30 + 5 * r) / (100 / gcd(20 + r, 100))), value(mul(D(11 + r), D(12 + r), D(13 + r), D(14 + r))),
    value(mul(D(10 + r), ...Array.from({ length: 5 + r }, () => D(5 + r, 2)))),
  ];
}
describe("T69 소수의 곱셈 단원 평가", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 BigInt 정수 곱으로 다시 계산한다`, () => {
      const actual = round.problems.map((p) => p.answer.kind === "number" ? p.answer.value : NaN);
      expect(actual).toEqual(expected(round.round));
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

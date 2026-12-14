import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.value-range");
if (!test) throw new Error("수의 범위와 어림하기 단원 평가 없음");

const ceilTo = (n: number, p: number) => Math.ceil(n / p) * p;
const floorTo = (n: number, p: number) => Math.floor(n / p) * p;
const roundTo = (n: number, p: number) => Math.floor((n + p / 2) / p) * p;
function values(lo: number, hi: number, predicate: (n: number) => boolean): number[] {
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(predicate);
}

function expected(r: number): number[] {
  const a1 = 100 + 10 * r, b1 = 108 + 12 * r;
  const a2 = 200 + 10 * r, b2 = 211 + 13 * r;
  const n4 = 1234 + 111 * r, n5 = 9876 - 123 * r, n6 = 2450 + 100 * r;
  const a7 = 500 + 5 * r, b7 = 520 + 8 * r;
  const m9 = 4 + r, a9 = 30 + 3 * r, b9 = 90 + 7 * r;
  const a10 = 40 + 4 * r, b10 = 95 + 5 * r, c10 = 55 + 2 * r, d10 = 110 + 3 * r;
  const people = 121 + 17 * r, seats = 24 + 3 * r;
  const rope = 500 + 40 * r, piece = 36 + 2 * r;
  const n13 = 2345 + 137 * r, target14 = 1200 + 200 * r;
  const bottles = 143 + 19 * r, pack = 8 + r;
  const a16 = 100 + 10 * r, b16 = 190 + 12 * r, c16 = 125 + 7 * r, d16 = 210 + 5 * r, m16 = 6 + r;
  const target17 = 450 + 20 * r, lo17 = target17 - 37, hi17 = target17 + 18;
  const total18 = 980 + 85 * r, box18 = 60 + 5 * r, target19 = 2000 + 300 * r;
  const n20 = 3456 + 211 * r, target21 = 3000 + 400 * r, m21 = 7 + r;
  const target22 = 5000 + 1000 * r, target23 = 1600 + 200 * r;
  const target24 = 4000 + 1000 * r, digit24 = r + 2, diff25 = 60 + 10 * r;
  const rounded = values(1, 10000, (x) => roundTo(x, 1000) === target22);

  return [
    values(1, 10000, (x) => x >= a1 && x <= b1).length,
    values(1, 10000, (x) => x > a2 && x < b2).length,
    values(1, 10000, (x) => x >= 350 + 20 * r)[0]!, ceilTo(n4, 10), floorTo(n5, 100), roundTo(n6, 100),
    values(1, 10000, (x) => x >= a7 && x < b7).length, Math.max(...values(1, 10000, (x) => x <= 700 + 17 * r)),
    values(a9, b9, (x) => x % m9 === 0).length,
    values(1, 1000, (x) => x >= a10 && x <= b10 && x > c10 && x <= d10).length,
    values(1, 100, (x) => x * seats >= people)[0]!, Math.floor(rope / piece), ceilTo(n13, 100) - floorTo(n13, 100),
    values(1, 10000, (x) => roundTo(x, 100) === target14).length,
    values(1, 100, (x) => x * pack >= bottles)[0]!,
    values(1, 10000, (x) => x >= a16 && x <= b16 && x > c16 && x < d16 && x % m16 === 0).length,
    values(lo17, hi17, (x) => roundTo(x, 10) === target17).length,
    Math.ceil(total18 / box18) - Math.floor(total18 / box18),
    values(1, 10000, (x) => ceilTo(x, 100) === target19).length,
    ceilTo(n20, 100) + floorTo(n20, 100) + roundTo(n20, 100),
    values(1, 10000, (x) => roundTo(x, 100) === target21 && x % m21 === 0).length,
    rounded[0]! + rounded.at(-1)!,
    values(1, 10000, (x) => ceilTo(x, 100) === target23 && roundTo(x, 100) === target23).length,
    values(1000, 9999, (x) => roundTo(x, 1000) === target24 && x % 10 === digit24).length,
    values(1, 10000, (x) => ceilTo(x, 10) - floorTo(x, 100) === diff25)[0]!,
  ];
}

describe("T66 수의 범위와 어림하기 단원 평가", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 경계 조건과 완전 탐색으로 다시 계산한다`, () => {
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

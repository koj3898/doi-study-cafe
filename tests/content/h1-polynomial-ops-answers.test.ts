import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 다항식의 연산 (T303) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.poly.arrange/c1": [
    "$x^3 + 3x^2 - 2x - 5$"
  ],
  "m.h1.poly.arrange/c2": -1,
  "m.h1.poly.arrange/c3": -6,
  "m.h1.poly.arrange/p1": -5,
  "m.h1.poly.arrange/p2": [
    "$-2x^3 + x^2y + 3xy^2 + y^3$"
  ],
  "m.h1.poly.arrange/r1": 8,
  "m.h1.poly.arrange/r2": -3,
  "m.h1.poly.arrange/r3": 10,
  "m.h1.poly.arrange/a1": -5,
  "m.h1.poly.arrange/a2": -1,
  "m.h1.poly.arrange/a3": -1,
  "m.h1.poly.arrange/a4": 5,
  "m.h1.poly.arrange/a5": [
    "$2x^2 + 2xy - 3y^2$"
  ],
  "m.h1.poly.arrange/d1": 2,
  "m.h1.poly.arrange/d2": -1,
  "m.h1.poly.arrange/g1-1": -1,
  "m.h1.poly.arrange/g1-2": 6,
  "m.h1.poly.arrange/g1-3": 55,
  "m.h1.poly.arrange/g2-1": 5,
  "m.h1.poly.arrange/g2-2": -2,
  "m.h1.poly.arrange/g2-3": 4,
  "m.h1.poly.arrange/g3-1": 10,
  "m.h1.poly.arrange/g3-2": 4,
  "m.h1.poly.arrange/g3-3": -3,
  "m.h1.poly.multiply/c1": -1,
  "m.h1.poly.multiply/c2": 12,
  "m.h1.poly.multiply/c3": [
    "$x^3 - 1$"
  ],
  "m.h1.poly.multiply/p1": 19,
  "m.h1.poly.multiply/p2": 18,
  "m.h1.poly.multiply/r1": 3,
  "m.h1.poly.multiply/r2": 58,
  "m.h1.poly.multiply/r3": 40,
  "m.h1.poly.multiply/a1": 1,
  "m.h1.poly.multiply/a2": 6,
  "m.h1.poly.multiply/a3": 18,
  "m.h1.poly.multiply/a4": 32,
  "m.h1.poly.multiply/a5": 14,
  "m.h1.poly.multiply/d1": 35,
  "m.h1.poly.multiply/d2": 65535,
  "m.h1.poly.multiply/g1-1": 2,
  "m.h1.poly.multiply/g1-2": -8,
  "m.h1.poly.multiply/g1-3": 1030301,
  "m.h1.poly.multiply/g2-1": 136,
  "m.h1.poly.multiply/g2-2": 14,
  "m.h1.poly.multiply/g2-3": 6,
  "m.h1.poly.multiply/g3-1": 16,
  "m.h1.poly.multiply/g3-2": 7,
  "m.h1.poly.multiply/g3-3": 123,
  "m.h1.poly.divide/c1": 5,
  "m.h1.poly.divide/c2": -1,
  "m.h1.poly.divide/c3": [
    "일차 이하의 식"
  ],
  "m.h1.poly.divide/p1": -2,
  "m.h1.poly.divide/p2": 3,
  "m.h1.poly.divide/r1": 3,
  "m.h1.poly.divide/r2": 5,
  "m.h1.poly.divide/r3": 7,
  "m.h1.poly.divide/a1": 2,
  "m.h1.poly.divide/a2": -5,
  "m.h1.poly.divide/a3": 15,
  "m.h1.poly.divide/a4": 2,
  "m.h1.poly.divide/a5": 15,
  "m.h1.poly.divide/d1": 10,
  "m.h1.poly.divide/d2": 3,
  "m.h1.poly.divide/g1-1": 3,
  "m.h1.poly.divide/g1-2": 2,
  "m.h1.poly.divide/g1-3": 6,
  "m.h1.poly.divide/g2-1": 6,
  "m.h1.poly.divide/g2-2": 5,
  "m.h1.poly.divide/g2-3": 2,
  "m.h1.poly.divide/g3-1": 1,
  "m.h1.poly.divide/g3-2": 1,
  "m.h1.poly.divide/g3-3": 5,
  "m.h1.poly.divide/g4-1": 7,
  "m.h1.poly.divide/g4-2": 11,
  "m.h1.poly.divide/g4-3": 11,
  "m.h1.ut.polynomial-ops/r1-01": [
    "$-2x^3 + x^2 + 4x + 7$"
  ],
  "m.h1.ut.polynomial-ops/r1-02": 3,
  "m.h1.ut.polynomial-ops/r1-03": 8,
  "m.h1.ut.polynomial-ops/r1-04": 1,
  "m.h1.ut.polynomial-ops/r1-05": 27,
  "m.h1.ut.polynomial-ops/r1-06": 28,
  "m.h1.ut.polynomial-ops/r1-07": 3,
  "m.h1.ut.polynomial-ops/r1-08": -10,
  "m.h1.ut.polynomial-ops/r1-09": 5,
  "m.h1.ut.polynomial-ops/r1-10": -1,
  "m.h1.ut.polynomial-ops/r1-11": 45,
  "m.h1.ut.polynomial-ops/r1-12": 14,
  "m.h1.ut.polynomial-ops/r1-13": 11,
  "m.h1.ut.polynomial-ops/r1-14": -1,
  "m.h1.ut.polynomial-ops/r1-15": -4,
  "m.h1.ut.polynomial-ops/r1-16": -1,
  "m.h1.ut.polynomial-ops/r1-17": 3,
  "m.h1.ut.polynomial-ops/r1-18": 30,
  "m.h1.ut.polynomial-ops/r1-19": 8,
  "m.h1.ut.polynomial-ops/r1-20": 47,
  "m.h1.ut.polynomial-ops/r1-21": 12,
  "m.h1.ut.polynomial-ops/r1-22": 3280,
  "m.h1.ut.polynomial-ops/r1-23": 15,
  "m.h1.ut.polynomial-ops/r1-24": -4,
  "m.h1.ut.polynomial-ops/r1-25": 17,
  "m.h1.ut.polynomial-ops/r2-01": [
    "$2x^3 - x^2 - 3x + 5$"
  ],
  "m.h1.ut.polynomial-ops/r2-02": -2,
  "m.h1.ut.polynomial-ops/r2-03": -15,
  "m.h1.ut.polynomial-ops/r2-04": 2,
  "m.h1.ut.polynomial-ops/r2-05": -9,
  "m.h1.ut.polynomial-ops/r2-06": 39,
  "m.h1.ut.polynomial-ops/r2-07": 1,
  "m.h1.ut.polynomial-ops/r2-08": -1,
  "m.h1.ut.polynomial-ops/r2-09": -9,
  "m.h1.ut.polynomial-ops/r2-10": 3,
  "m.h1.ut.polynomial-ops/r2-11": 100,
  "m.h1.ut.polynomial-ops/r2-12": 47,
  "m.h1.ut.polynomial-ops/r2-13": 10,
  "m.h1.ut.polynomial-ops/r2-14": -3,
  "m.h1.ut.polynomial-ops/r2-15": -6,
  "m.h1.ut.polynomial-ops/r2-16": 3,
  "m.h1.ut.polynomial-ops/r2-17": 5,
  "m.h1.ut.polynomial-ops/r2-18": 17,
  "m.h1.ut.polynomial-ops/r2-19": -3,
  "m.h1.ut.polynomial-ops/r2-20": 433,
  "m.h1.ut.polynomial-ops/r2-21": 15,
  "m.h1.ut.polynomial-ops/r2-22": 255,
  "m.h1.ut.polynomial-ops/r2-23": -12,
  "m.h1.ut.polynomial-ops/r2-24": -3,
  "m.h1.ut.polynomial-ops/r2-25": 13,
  "m.h1.ut.polynomial-ops/r3-01": [
    "$3x^3 + x^2 + 5x - 6$"
  ],
  "m.h1.ut.polynomial-ops/r3-02": -2,
  "m.h1.ut.polynomial-ops/r3-03": 17,
  "m.h1.ut.polynomial-ops/r3-04": -1,
  "m.h1.ut.polynomial-ops/r3-05": 6,
  "m.h1.ut.polynomial-ops/r3-06": 52,
  "m.h1.ut.polynomial-ops/r3-07": 10,
  "m.h1.ut.polynomial-ops/r3-08": 1,
  "m.h1.ut.polynomial-ops/r3-09": 9,
  "m.h1.ut.polynomial-ops/r3-10": 3,
  "m.h1.ut.polynomial-ops/r3-11": 155,
  "m.h1.ut.polynomial-ops/r3-12": 34,
  "m.h1.ut.polynomial-ops/r3-13": 25,
  "m.h1.ut.polynomial-ops/r3-14": -1,
  "m.h1.ut.polynomial-ops/r3-15": -6,
  "m.h1.ut.polynomial-ops/r3-16": 5,
  "m.h1.ut.polynomial-ops/r3-17": 9,
  "m.h1.ut.polynomial-ops/r3-18": 35,
  "m.h1.ut.polynomial-ops/r3-19": -8,
  "m.h1.ut.polynomial-ops/r3-20": 82,
  "m.h1.ut.polynomial-ops/r3-21": 20,
  "m.h1.ut.polynomial-ops/r3-22": 21845,
  "m.h1.ut.polynomial-ops/r3-23": 21,
  "m.h1.ut.polynomial-ops/r3-24": 4,
  "m.h1.ut.polynomial-ops/r3-25": 21
};

function value(p: Problem): unknown {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "number":
    case "fraction":
      return a.value;
    case "number-set":
      return a.values;
    default:
      return null;
  }
}

const graded: [string, Problem][] = [];
for (const id of ["m.h1.poly.arrange", "m.h1.poly.multiply", "m.h1.poly.divide"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.polynomial-ops");
if (!ut) throw new Error("m.h1.ut.polynomial-ops 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 다항식의 연산 (T303) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

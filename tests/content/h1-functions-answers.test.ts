import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 함수 (T316) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.func.meaning/c1": [
    "1 → a, 2 → a, 3 → b"
  ],
  "m.h1.func.meaning/c2": 3,
  "m.h1.func.meaning/c3": [
    "{(1, 2), (2, 3), (3, 4)}"
  ],
  "m.h1.func.meaning/p1": [
    "f(x) = 2x + 1"
  ],
  "m.h1.func.meaning/p2": 6,
  "m.h1.func.meaning/r1": [
    "일대일대응이다"
  ],
  "m.h1.func.meaning/r2": 81,
  "m.h1.func.meaning/r3": 120,
  "m.h1.func.meaning/a1": 360,
  "m.h1.func.meaning/a2": 3,
  "m.h1.func.meaning/a3": 4,
  "m.h1.func.meaning/a4": 10,
  "m.h1.func.meaning/a5": 2,
  "m.h1.func.meaning/d1": 6,
  "m.h1.func.meaning/d2": 1,
  "m.h1.func.meaning/g1-1": 32,
  "m.h1.func.meaning/g1-2": 84,
  "m.h1.func.meaning/g1-3": 9,
  "m.h1.func.meaning/g2-1": 8,
  "m.h1.func.meaning/g2-2": 2,
  "m.h1.func.meaning/g2-3": 24,
  "m.h1.func.meaning/g3-1": [
    "y = |x|"
  ],
  "m.h1.func.meaning/g3-2": 4,
  "m.h1.func.meaning/g3-3": 10,
  "m.h1.func.compose/c1": 9,
  "m.h1.func.compose/c2": 9,
  "m.h1.func.compose/c3": [
    "g(f(x))"
  ],
  "m.h1.func.compose/p1": [
    "h∘(g∘f) = (h∘g)∘f"
  ],
  "m.h1.func.compose/p2": -1,
  "m.h1.func.compose/r1": 25000,
  "m.h1.func.compose/r2": 600,
  "m.h1.func.compose/r3": 13,
  "m.h1.func.compose/a1": 2,
  "m.h1.func.compose/a2": 6,
  "m.h1.func.compose/a3": 3,
  "m.h1.func.compose/a4": -2,
  "m.h1.func.compose/a5": 3,
  "m.h1.func.compose/d1": 5,
  "m.h1.func.compose/d2": -2,
  "m.h1.func.compose/g1-1": 18,
  "m.h1.func.compose/g1-2": 4,
  "m.h1.func.compose/g1-3": 3,
  "m.h1.func.compose/g2-1": 4,
  "m.h1.func.compose/g2-2": 4,
  "m.h1.func.compose/g2-3": 4,
  "m.h1.func.compose/g3-1": 5,
  "m.h1.func.compose/g3-2": -4,
  "m.h1.func.compose/g3-3": 9,
  "m.h1.func.inverse/c1": 2,
  "m.h1.func.inverse/c2": [
    "$f^{-1}(x) = \\frac{1}{3}x + 2$"
  ],
  "m.h1.func.inverse/c3": [
    "f 가 일대일대응이다"
  ],
  "m.h1.func.inverse/p1": 9,
  "m.h1.func.inverse/p2": [
    "직선 y = x 에 대하여 대칭이다"
  ],
  "m.h1.func.inverse/r1": 7,
  "m.h1.func.inverse/r2": 35,
  "m.h1.func.inverse/r3": 7,
  "m.h1.func.inverse/a1": 6,
  "m.h1.func.inverse/a2": 3,
  "m.h1.func.inverse/a3": 4,
  "m.h1.func.inverse/a4": 1,
  "m.h1.func.inverse/a5": 3,
  "m.h1.func.inverse/d1": 6,
  "m.h1.func.inverse/d2": [
    "f⁻¹∘g⁻¹"
  ],
  "m.h1.func.inverse/g1-1": 1,
  "m.h1.func.inverse/g1-2": 5,
  "m.h1.func.inverse/g1-3": 5,
  "m.h1.func.inverse/g2-1": 2,
  "m.h1.func.inverse/g2-2": 3,
  "m.h1.func.inverse/g2-3": 2,
  "m.h1.func.inverse/g3-1": 8,
  "m.h1.func.inverse/g3-2": 2,
  "m.h1.func.inverse/g3-3": 2,
  "m.h1.func.inverse/g4-1": 15,
  "m.h1.func.inverse/g4-2": 26,
  "m.h1.func.inverse/g4-3": [
    17,
    4
  ],
  "m.h1.ut.functions/r1-01": 3,
  "m.h1.ut.functions/r1-02": 26,
  "m.h1.ut.functions/r1-03": 4,
  "m.h1.ut.functions/r1-04": 24,
  "m.h1.ut.functions/r1-05": [
    "y = −3x + 2"
  ],
  "m.h1.ut.functions/r1-06": -5,
  "m.h1.ut.functions/r1-07": 125,
  "m.h1.ut.functions/r1-08": 3,
  "m.h1.ut.functions/r1-09": 6,
  "m.h1.ut.functions/r1-10": 12,
  "m.h1.ut.functions/r1-11": 7,
  "m.h1.ut.functions/r1-12": 7,
  "m.h1.ut.functions/r1-13": 10,
  "m.h1.ut.functions/r1-14": 1,
  "m.h1.ut.functions/r1-15": 9,
  "m.h1.ut.functions/r1-16": 3,
  "m.h1.ut.functions/r1-17": -3,
  "m.h1.ut.functions/r1-18": 14,
  "m.h1.ut.functions/r1-19": 4,
  "m.h1.ut.functions/r1-20": 4,
  "m.h1.ut.functions/r1-21": 9,
  "m.h1.ut.functions/r1-22": 8,
  "m.h1.ut.functions/r1-23": [
    1,
    4
  ],
  "m.h1.ut.functions/r1-24": 41,
  "m.h1.ut.functions/r1-25": 4,
  "m.h1.ut.functions/r2-01": 3,
  "m.h1.ut.functions/r2-02": 18,
  "m.h1.ut.functions/r2-03": 5,
  "m.h1.ut.functions/r2-04": 120,
  "m.h1.ut.functions/r2-05": [
    "y = x³"
  ],
  "m.h1.ut.functions/r2-06": 5,
  "m.h1.ut.functions/r2-07": 60,
  "m.h1.ut.functions/r2-08": -2,
  "m.h1.ut.functions/r2-09": -10,
  "m.h1.ut.functions/r2-10": 11,
  "m.h1.ut.functions/r2-11": -3,
  "m.h1.ut.functions/r2-12": 3,
  "m.h1.ut.functions/r2-13": 15,
  "m.h1.ut.functions/r2-14": 4,
  "m.h1.ut.functions/r2-15": 2,
  "m.h1.ut.functions/r2-16": 1,
  "m.h1.ut.functions/r2-17": 2,
  "m.h1.ut.functions/r2-18": 78,
  "m.h1.ut.functions/r2-19": 4,
  "m.h1.ut.functions/r2-20": 3,
  "m.h1.ut.functions/r2-21": 21,
  "m.h1.ut.functions/r2-22": 16,
  "m.h1.ut.functions/r2-23": [
    25,
    4
  ],
  "m.h1.ut.functions/r2-24": 196,
  "m.h1.ut.functions/r2-25": 4,
  "m.h1.ut.functions/r3-01": 4,
  "m.h1.ut.functions/r3-02": 4,
  "m.h1.ut.functions/r3-03": 5,
  "m.h1.ut.functions/r3-04": 6,
  "m.h1.ut.functions/r3-05": [
    "y = (1/2)x − 4"
  ],
  "m.h1.ut.functions/r3-06": -5,
  "m.h1.ut.functions/r3-07": 5,
  "m.h1.ut.functions/r3-08": 4,
  "m.h1.ut.functions/r3-09": -4,
  "m.h1.ut.functions/r3-10": 7,
  "m.h1.ut.functions/r3-11": -1,
  "m.h1.ut.functions/r3-12": 9,
  "m.h1.ut.functions/r3-13": 20,
  "m.h1.ut.functions/r3-14": 3,
  "m.h1.ut.functions/r3-15": 4,
  "m.h1.ut.functions/r3-16": 4,
  "m.h1.ut.functions/r3-17": 3,
  "m.h1.ut.functions/r3-18": 11,
  "m.h1.ut.functions/r3-19": 3,
  "m.h1.ut.functions/r3-20": 4,
  "m.h1.ut.functions/r3-21": 81,
  "m.h1.ut.functions/r3-22": 19,
  "m.h1.ut.functions/r3-23": [
    1,
    8
  ],
  "m.h1.ut.functions/r3-24": 1057,
  "m.h1.ut.functions/r3-25": 2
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
for (const id of ["m.h1.func.meaning", "m.h1.func.compose", "m.h1.func.inverse"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.functions");
if (!ut) throw new Error("m.h1.ut.functions 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 함수 (T316) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 삼각함수의 그래프 (T321) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.tg.graph/c1": 3,
  "m.h2.tg.graph/c2": [
    2,
    3
  ],
  "m.h2.tg.graph/c3": [
    1,
    2
  ],
  "m.h2.tg.graph/p1": -2,
  "m.h2.tg.graph/p2": 4,
  "m.h2.tg.graph/r1": 7,
  "m.h2.tg.graph/r2": 12,
  "m.h2.tg.graph/r3": 55,
  "m.h2.tg.graph/a1": 7,
  "m.h2.tg.graph/a2": [
    3,
    4
  ],
  "m.h2.tg.graph/a3": [
    1,
    2
  ],
  "m.h2.tg.graph/a4": 3,
  "m.h2.tg.graph/a5": 6,
  "m.h2.tg.graph/d1": 3,
  "m.h2.tg.graph/d2": [
    1,
    2
  ],
  "m.h2.tg.graph/g1-1": [
    3,
    2
  ],
  "m.h2.tg.graph/g1-2": 6,
  "m.h2.tg.graph/g1-3": 12,
  "m.h2.tg.graph/g2-1": 4,
  "m.h2.tg.graph/g2-2": [
    1,
    2
  ],
  "m.h2.tg.graph/g2-3": [
    3,
    4
  ],
  "m.h2.tg.graph/g3-1": 6,
  "m.h2.tg.graph/g3-2": 6,
  "m.h2.tg.graph/g3-3": 1,
  "m.h2.tg.property/c1": [
    -1,
    2
  ],
  "m.h2.tg.property/c2": -1,
  "m.h2.tg.property/c3": [
    "cos θ"
  ],
  "m.h2.tg.property/p1": 1,
  "m.h2.tg.property/p2": [
    -3,
    4
  ],
  "m.h2.tg.property/r1": 0,
  "m.h2.tg.property/r2": 18,
  "m.h2.tg.property/r3": 3,
  "m.h2.tg.property/a1": [
    1,
    2
  ],
  "m.h2.tg.property/a2": 4,
  "m.h2.tg.property/a3": 0,
  "m.h2.tg.property/a4": 1,
  "m.h2.tg.property/a5": 2,
  "m.h2.tg.property/d1": [
    89,
    2
  ],
  "m.h2.tg.property/d2": -1,
  "m.h2.tg.property/g1-1": 1,
  "m.h2.tg.property/g1-2": 0,
  "m.h2.tg.property/g1-3": [
    -1,
    2
  ],
  "m.h2.tg.property/g2-1": [
    3,
    2
  ],
  "m.h2.tg.property/g2-2": 1,
  "m.h2.tg.property/g2-3": 0,
  "m.h2.tg.property/g3-1": [
    3,
    2
  ],
  "m.h2.tg.property/g3-2": 8,
  "m.h2.tg.property/g3-3": [
    4,
    5
  ],
  "m.h2.tg.equation/c1": 2,
  "m.h2.tg.equation/c2": 1,
  "m.h2.tg.equation/c3": [
    1,
    4
  ],
  "m.h2.tg.equation/p1": 2,
  "m.h2.tg.equation/p2": [
    2,
    3
  ],
  "m.h2.tg.equation/r1": 6,
  "m.h2.tg.equation/r2": 8,
  "m.h2.tg.equation/r3": 30,
  "m.h2.tg.equation/a1": 3,
  "m.h2.tg.equation/a2": [
    3,
    2
  ],
  "m.h2.tg.equation/a3": [
    4,
    3
  ],
  "m.h2.tg.equation/a4": 4,
  "m.h2.tg.equation/a5": 3,
  "m.h2.tg.equation/d1": [
    5,
    2
  ],
  "m.h2.tg.equation/d2": [
    1,
    2
  ],
  "m.h2.tg.equation/g1-1": 4,
  "m.h2.tg.equation/g1-2": [
    5,
    3
  ],
  "m.h2.tg.equation/g1-3": 3,
  "m.h2.tg.equation/g2-1": [
    1,
    4
  ],
  "m.h2.tg.equation/g2-2": -1,
  "m.h2.tg.equation/g2-3": [
    2,
    3
  ],
  "m.h2.tg.equation/g3-1": [
    2,
    3
  ],
  "m.h2.tg.equation/g3-2": 1,
  "m.h2.tg.equation/g3-3": [
    4,
    3
  ],
  "m.h2.tg.equation/g4-1": [
    1,
    2
  ],
  "m.h2.tg.equation/g4-2": 5,
  "m.h2.tg.equation/g4-3": 11,
  "m.h2.ut.trigraph/r1-01": -15,
  "m.h2.ut.trigraph/r1-02": [
    "y = sin 4x"
  ],
  "m.h2.ut.trigraph/r1-03": -1,
  "m.h2.ut.trigraph/r1-04": [
    "cos (5π/6)"
  ],
  "m.h2.ut.trigraph/r1-05": 2,
  "m.h2.ut.trigraph/r1-06": [
    4,
    3
  ],
  "m.h2.ut.trigraph/r1-07": [
    "y축"
  ],
  "m.h2.ut.trigraph/r1-08": 9,
  "m.h2.ut.trigraph/r1-09": [
    8,
    3
  ],
  "m.h2.ut.trigraph/r1-10": 0,
  "m.h2.ut.trigraph/r1-11": [
    -3,
    4
  ],
  "m.h2.ut.trigraph/r1-12": 1,
  "m.h2.ut.trigraph/r1-13": 2,
  "m.h2.ut.trigraph/r1-14": [
    2,
    3
  ],
  "m.h2.ut.trigraph/r1-15": 1,
  "m.h2.ut.trigraph/r1-16": [
    7,
    2
  ],
  "m.h2.ut.trigraph/r1-17": 3,
  "m.h2.ut.trigraph/r1-18": [
    4,
    3
  ],
  "m.h2.ut.trigraph/r1-19": 4,
  "m.h2.ut.trigraph/r1-20": [
    2,
    5
  ],
  "m.h2.ut.trigraph/r1-21": [
    7,
    8
  ],
  "m.h2.ut.trigraph/r1-22": 17,
  "m.h2.ut.trigraph/r1-23": [
    7,
    2
  ],
  "m.h2.ut.trigraph/r1-24": 3,
  "m.h2.ut.trigraph/r1-25": [
    1,
    3
  ],
  "m.h2.ut.trigraph/r2-01": 5,
  "m.h2.ut.trigraph/r2-02": [
    "y = tan 2x"
  ],
  "m.h2.ut.trigraph/r2-03": [
    3,
    4
  ],
  "m.h2.ut.trigraph/r2-04": [
    "cos (3π/4)"
  ],
  "m.h2.ut.trigraph/r2-05": 3,
  "m.h2.ut.trigraph/r2-06": [
    5,
    4
  ],
  "m.h2.ut.trigraph/r2-07": [
    "원점"
  ],
  "m.h2.ut.trigraph/r2-08": 12,
  "m.h2.ut.trigraph/r2-09": 12,
  "m.h2.ut.trigraph/r2-10": 9,
  "m.h2.ut.trigraph/r2-11": [
    3,
    4
  ],
  "m.h2.ut.trigraph/r2-12": 1,
  "m.h2.ut.trigraph/r2-13": [
    5,
    2
  ],
  "m.h2.ut.trigraph/r2-14": [
    5,
    3
  ],
  "m.h2.ut.trigraph/r2-15": [
    1,
    2
  ],
  "m.h2.ut.trigraph/r2-16": 4,
  "m.h2.ut.trigraph/r2-17": 0,
  "m.h2.ut.trigraph/r2-18": [
    1,
    12
  ],
  "m.h2.ut.trigraph/r2-19": 2,
  "m.h2.ut.trigraph/r2-20": [
    -4,
    3
  ],
  "m.h2.ut.trigraph/r2-21": -4,
  "m.h2.ut.trigraph/r2-22": 13,
  "m.h2.ut.trigraph/r2-23": 1,
  "m.h2.ut.trigraph/r2-24": 2,
  "m.h2.ut.trigraph/r2-25": [
    2,
    3
  ],
  "m.h2.ut.trigraph/r3-01": 16,
  "m.h2.ut.trigraph/r3-02": [
    "y = cos 4x"
  ],
  "m.h2.ut.trigraph/r3-03": [
    -3,
    2
  ],
  "m.h2.ut.trigraph/r3-04": [
    "tan (3π/4)"
  ],
  "m.h2.ut.trigraph/r3-05": 2,
  "m.h2.ut.trigraph/r3-06": [
    5,
    6
  ],
  "m.h2.ut.trigraph/r3-07": [
    "직선 x = π/2"
  ],
  "m.h2.ut.trigraph/r3-08": 2,
  "m.h2.ut.trigraph/r3-09": 18,
  "m.h2.ut.trigraph/r3-10": 5,
  "m.h2.ut.trigraph/r3-11": [
    5,
    2
  ],
  "m.h2.ut.trigraph/r3-12": 0,
  "m.h2.ut.trigraph/r3-13": 4,
  "m.h2.ut.trigraph/r3-14": [
    5,
    6
  ],
  "m.h2.ut.trigraph/r3-15": [
    11,
    2
  ],
  "m.h2.ut.trigraph/r3-16": -2,
  "m.h2.ut.trigraph/r3-17": [
    15,
    4
  ],
  "m.h2.ut.trigraph/r3-18": [
    1,
    2
  ],
  "m.h2.ut.trigraph/r3-19": [
    1,
    2
  ],
  "m.h2.ut.trigraph/r3-20": [
    -7,
    13
  ],
  "m.h2.ut.trigraph/r3-21": [
    -7,
    4
  ],
  "m.h2.ut.trigraph/r3-22": 10,
  "m.h2.ut.trigraph/r3-23": [
    3,
    2
  ],
  "m.h2.ut.trigraph/r3-24": 4,
  "m.h2.ut.trigraph/r3-25": 1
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
for (const id of ["m.h2.tg.graph", "m.h2.tg.property", "m.h2.tg.equation"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.trigraph");
if (!ut) throw new Error("m.h2.ut.trigraph 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 삼각함수의 그래프 (T321) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

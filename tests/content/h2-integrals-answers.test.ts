import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 적분 (T330) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.int.indef/c1": [
    "x³ + 4"
  ],
  "m.h2.int.indef/c2": 2,
  "m.h2.int.indef/c3": 3,
  "m.h2.int.indef/p1": -10,
  "m.h2.int.indef/p2": [
    "f(x)"
  ],
  "m.h2.int.indef/r1": 10,
  "m.h2.int.indef/r2": 150,
  "m.h2.int.indef/r3": 0,
  "m.h2.int.indef/a1": 15,
  "m.h2.int.indef/a2": 7,
  "m.h2.int.indef/a3": 11,
  "m.h2.int.indef/a4": 2,
  "m.h2.int.indef/a5": 3,
  "m.h2.int.indef/d1": 6,
  "m.h2.int.indef/d2": 5,
  "m.h2.int.indef/g1-1": 17,
  "m.h2.int.indef/g1-2": 1,
  "m.h2.int.indef/g1-3": [
    32,
    3
  ],
  "m.h2.int.indef/g2-1": 7,
  "m.h2.int.indef/g2-2": 8,
  "m.h2.int.indef/g2-3": 4,
  "m.h2.int.indef/g3-1": 14,
  "m.h2.int.indef/g3-2": -4,
  "m.h2.int.indef/g3-3": 4,
  "m.h2.int.definite/c1": 8,
  "m.h2.int.definite/c2": 8,
  "m.h2.int.definite/c3": 6,
  "m.h2.int.definite/p1": 12,
  "m.h2.int.definite/p2": -5,
  "m.h2.int.definite/r1": 26,
  "m.h2.int.definite/r2": 1000,
  "m.h2.int.definite/r3": 36,
  "m.h2.int.definite/a1": [
    5,
    2
  ],
  "m.h2.int.definite/a2": [
    17,
    6
  ],
  "m.h2.int.definite/a3": 9,
  "m.h2.int.definite/a4": 2,
  "m.h2.int.definite/a5": 1,
  "m.h2.int.definite/d1": 2,
  "m.h2.int.definite/d2": 2,
  "m.h2.int.definite/g1-1": -3,
  "m.h2.int.definite/g1-2": [
    16,
    3
  ],
  "m.h2.int.definite/g1-3": 3,
  "m.h2.int.definite/g2-1": 16,
  "m.h2.int.definite/g2-2": [
    -10,
    3
  ],
  "m.h2.int.definite/g2-3": 14,
  "m.h2.int.definite/g3-1": [
    32,
    3
  ],
  "m.h2.int.definite/g3-2": 9,
  "m.h2.int.definite/g3-3": 4,
  "m.h2.int.definite/g4-1": 26,
  "m.h2.int.definite/g4-2": 2,
  "m.h2.int.definite/g4-3": [
    1,
    4
  ],
  "m.h2.int.area/c1": 9,
  "m.h2.int.area/c2": [
    32,
    3
  ],
  "m.h2.int.area/c3": 2,
  "m.h2.int.area/p1": [
    1,
    6
  ],
  "m.h2.int.area/p2": [
    17,
    4
  ],
  "m.h2.int.area/r1": 36,
  "m.h2.int.area/r2": [
    32,
    3
  ],
  "m.h2.int.area/r3": [
    4,
    3
  ],
  "m.h2.int.area/a1": [
    9,
    2
  ],
  "m.h2.int.area/a2": [
    64,
    3
  ],
  "m.h2.int.area/a3": [
    1,
    2
  ],
  "m.h2.int.area/a4": [
    32,
    3
  ],
  "m.h2.int.area/a5": 3,
  "m.h2.int.area/d1": 6,
  "m.h2.int.area/d2": 6,
  "m.h2.int.area/g1-1": 8,
  "m.h2.int.area/g1-2": [
    9,
    2
  ],
  "m.h2.int.area/g1-3": [
    1,
    3
  ],
  "m.h2.int.area/g2-1": 2,
  "m.h2.int.area/g2-2": 16,
  "m.h2.int.area/g2-3": [
    27,
    4
  ],
  "m.h2.int.area/g3-1": [
    1,
    2
  ],
  "m.h2.int.area/g3-2": 8,
  "m.h2.int.area/g3-3": 108,
  "m.h2.int.motion/c1": 9,
  "m.h2.int.motion/c2": 8,
  "m.h2.int.motion/c3": 8,
  "m.h2.int.motion/p1": [
    5,
    2
  ],
  "m.h2.int.motion/p2": [
    "그 시간 동안 속도가 0 이상이다"
  ],
  "m.h2.int.motion/r1": 40,
  "m.h2.int.motion/r2": 36,
  "m.h2.int.motion/r3": 25,
  "m.h2.int.motion/a1": 3,
  "m.h2.int.motion/a2": [
    8,
    3
  ],
  "m.h2.int.motion/a3": 6,
  "m.h2.int.motion/a4": 16,
  "m.h2.int.motion/a5": 2,
  "m.h2.int.motion/d1": 3,
  "m.h2.int.motion/d2": 2,
  "m.h2.int.motion/g1-1": 4,
  "m.h2.int.motion/g1-2": [
    41,
    4
  ],
  "m.h2.int.motion/g1-3": [
    20,
    3
  ],
  "m.h2.int.motion/g2-1": 3,
  "m.h2.int.motion/g2-2": [
    9,
    2
  ],
  "m.h2.int.motion/g2-3": 12,
  "m.h2.int.motion/g3-1": 8,
  "m.h2.int.motion/g3-2": 18,
  "m.h2.int.motion/g3-3": 4,
  "m.h2.ut.integrals/r1-01": 4,
  "m.h2.ut.integrals/r1-02": 15,
  "m.h2.ut.integrals/r1-03": 6,
  "m.h2.ut.integrals/r1-04": [
    7,
    3
  ],
  "m.h2.ut.integrals/r1-05": 10,
  "m.h2.ut.integrals/r1-06": 5,
  "m.h2.ut.integrals/r1-07": -9,
  "m.h2.ut.integrals/r1-08": 4,
  "m.h2.ut.integrals/r1-09": 3,
  "m.h2.ut.integrals/r1-10": [
    5,
    2
  ],
  "m.h2.ut.integrals/r1-11": 11,
  "m.h2.ut.integrals/r1-12": [
    4,
    3
  ],
  "m.h2.ut.integrals/r1-13": [
    9,
    2
  ],
  "m.h2.ut.integrals/r1-14": [
    39,
    2
  ],
  "m.h2.ut.integrals/r1-15": -18,
  "m.h2.ut.integrals/r1-16": 2,
  "m.h2.ut.integrals/r1-17": [
    81,
    2
  ],
  "m.h2.ut.integrals/r1-18": [
    19,
    3
  ],
  "m.h2.ut.integrals/r1-19": 3,
  "m.h2.ut.integrals/r1-20": 10,
  "m.h2.ut.integrals/r1-21": [
    32,
    3
  ],
  "m.h2.ut.integrals/r1-22": 24,
  "m.h2.ut.integrals/r1-23": [
    -9,
    2
  ],
  "m.h2.ut.integrals/r1-24": [
    16,
    3
  ],
  "m.h2.ut.integrals/r1-25": [
    4,
    3
  ],
  "m.h2.ut.integrals/r2-01": 2,
  "m.h2.ut.integrals/r2-02": 15,
  "m.h2.ut.integrals/r2-03": 6,
  "m.h2.ut.integrals/r2-04": 16,
  "m.h2.ut.integrals/r2-05": 2,
  "m.h2.ut.integrals/r2-06": 1,
  "m.h2.ut.integrals/r2-07": 8,
  "m.h2.ut.integrals/r2-08": [
    "0"
  ],
  "m.h2.ut.integrals/r2-09": 20,
  "m.h2.ut.integrals/r2-10": 5,
  "m.h2.ut.integrals/r2-11": 4,
  "m.h2.ut.integrals/r2-12": [
    9,
    2
  ],
  "m.h2.ut.integrals/r2-13": [
    8,
    3
  ],
  "m.h2.ut.integrals/r2-14": [
    64,
    3
  ],
  "m.h2.ut.integrals/r2-15": [
    16,
    3
  ],
  "m.h2.ut.integrals/r2-16": 6,
  "m.h2.ut.integrals/r2-17": [
    32,
    3
  ],
  "m.h2.ut.integrals/r2-18": 20,
  "m.h2.ut.integrals/r2-19": 5,
  "m.h2.ut.integrals/r2-20": 6,
  "m.h2.ut.integrals/r2-21": [
    1,
    3
  ],
  "m.h2.ut.integrals/r2-22": 15,
  "m.h2.ut.integrals/r2-23": 16,
  "m.h2.ut.integrals/r2-24": [
    27,
    4
  ],
  "m.h2.ut.integrals/r2-25": [
    17,
    4
  ],
  "m.h2.ut.integrals/r3-01": 3,
  "m.h2.ut.integrals/r3-02": 4,
  "m.h2.ut.integrals/r3-03": 9,
  "m.h2.ut.integrals/r3-04": [
    4,
    3
  ],
  "m.h2.ut.integrals/r3-05": 14,
  "m.h2.ut.integrals/r3-06": -5,
  "m.h2.ut.integrals/r3-07": 4,
  "m.h2.ut.integrals/r3-08": 4,
  "m.h2.ut.integrals/r3-09": 7,
  "m.h2.ut.integrals/r3-10": 5,
  "m.h2.ut.integrals/r3-11": 7,
  "m.h2.ut.integrals/r3-12": [
    125,
    6
  ],
  "m.h2.ut.integrals/r3-13": [
    1,
    12
  ],
  "m.h2.ut.integrals/r3-14": 6,
  "m.h2.ut.integrals/r3-15": -9,
  "m.h2.ut.integrals/r3-16": [
    7,
    3
  ],
  "m.h2.ut.integrals/r3-17": [
    9,
    2
  ],
  "m.h2.ut.integrals/r3-18": [
    -25,
    3
  ],
  "m.h2.ut.integrals/r3-19": [
    28,
    3
  ],
  "m.h2.ut.integrals/r3-20": 4,
  "m.h2.ut.integrals/r3-21": [
    23,
    3
  ],
  "m.h2.ut.integrals/r3-22": 4,
  "m.h2.ut.integrals/r3-23": -2,
  "m.h2.ut.integrals/r3-24": 1,
  "m.h2.ut.integrals/r3-25": [
    1,
    4
  ]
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
for (const id of ["m.h2.int.indef", "m.h2.int.definite", "m.h2.int.area", "m.h2.int.motion"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.integrals");
if (!ut) throw new Error("m.h2.ut.integrals 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 적분 (T330) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

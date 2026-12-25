import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 삼각함수 (T320) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.trig.radian/c1": [
    1,
    3
  ],
  "m.h2.trig.radian/c2": 135,
  "m.h2.trig.radian/c3": 280,
  "m.h2.trig.radian/p1": 2,
  "m.h2.trig.radian/p2": 6,
  "m.h2.trig.radian/r1": [
    2,
    3
  ],
  "m.h2.trig.radian/r2": 120,
  "m.h2.trig.radian/r3": [
    3,
    2
  ],
  "m.h2.trig.radian/a1": [
    "−120°"
  ],
  "m.h2.trig.radian/a2": 25,
  "m.h2.trig.radian/a3": 3,
  "m.h2.trig.radian/a4": 8,
  "m.h2.trig.radian/a5": [
    "제1사분면 또는 제3사분면"
  ],
  "m.h2.trig.radian/d1": 57,
  "m.h2.trig.radian/d2": [
    1,
    2
  ],
  "m.h2.trig.radian/g1-1": 120,
  "m.h2.trig.radian/g1-2": 4,
  "m.h2.trig.radian/g1-3": 6,
  "m.h2.trig.radian/g2-1": 3,
  "m.h2.trig.radian/g2-2": 3,
  "m.h2.trig.radian/g2-3": [
    1,
    10
  ],
  "m.h2.trig.radian/g3-1": 2,
  "m.h2.trig.radian/g3-2": [
    2,
    3
  ],
  "m.h2.trig.radian/g3-3": 2,
  "m.h2.trig.define/c1": [
    4,
    5
  ],
  "m.h2.trig.define/c2": [
    -5,
    13
  ],
  "m.h2.trig.define/c3": 1,
  "m.h2.trig.define/p1": 3,
  "m.h2.trig.define/p2": [
    -1,
    2
  ],
  "m.h2.trig.define/r1": 10,
  "m.h2.trig.define/r2": -4,
  "m.h2.trig.define/r3": [
    5,
    6
  ],
  "m.h2.trig.define/a1": [
    -1,
    2
  ],
  "m.h2.trig.define/a2": 3,
  "m.h2.trig.define/a3": 2,
  "m.h2.trig.define/a4": -2,
  "m.h2.trig.define/a5": [
    -7,
    17
  ],
  "m.h2.trig.define/d1": [
    5,
    4
  ],
  "m.h2.trig.define/d2": -2,
  "m.h2.trig.define/g1-1": [
    7,
    5
  ],
  "m.h2.trig.define/g1-2": [
    -4,
    5
  ],
  "m.h2.trig.define/g1-3": -2,
  "m.h2.trig.define/g2-1": [
    "제2사분면 또는 제3사분면"
  ],
  "m.h2.trig.define/g2-2": 1,
  "m.h2.trig.define/g2-3": -1,
  "m.h2.trig.define/g3-1": [
    1,
    2
  ],
  "m.h2.trig.define/g3-2": -1,
  "m.h2.trig.define/g3-3": 3,
  "m.h2.trig.relation/c1": [
    -4,
    5
  ],
  "m.h2.trig.relation/c2": [
    8,
    9
  ],
  "m.h2.trig.relation/c3": [
    -12,
    5
  ],
  "m.h2.trig.relation/p1": [
    -3,
    8
  ],
  "m.h2.trig.relation/p2": 3,
  "m.h2.trig.relation/r1": [
    16,
    25
  ],
  "m.h2.trig.relation/r2": 10,
  "m.h2.trig.relation/r3": 1,
  "m.h2.trig.relation/a1": [
    3,
    4
  ],
  "m.h2.trig.relation/a2": [
    13,
    27
  ],
  "m.h2.trig.relation/a3": 1,
  "m.h2.trig.relation/a4": [
    -3,
    4
  ],
  "m.h2.trig.relation/a5": [
    -7,
    5
  ],
  "m.h2.trig.relation/d1": [
    1,
    4
  ],
  "m.h2.trig.relation/d2": [
    1,
    4
  ],
  "m.h2.trig.relation/g1-1": [
    32,
    15
  ],
  "m.h2.trig.relation/g1-2": [
    3,
    10
  ],
  "m.h2.trig.relation/g1-3": [
    4,
    5
  ],
  "m.h2.trig.relation/g2-1": [
    -4,
    3
  ],
  "m.h2.trig.relation/g2-2": [
    23,
    32
  ],
  "m.h2.trig.relation/g2-3": [
    -17,
    5
  ],
  "m.h2.trig.relation/g3-1": 2,
  "m.h2.trig.relation/g3-2": [
    5,
    2
  ],
  "m.h2.trig.relation/g3-3": 1,
  "m.h2.trig.relation/g4-1": [
    3,
    4
  ],
  "m.h2.trig.relation/g4-2": [
    3,
    16
  ],
  "m.h2.trig.relation/g4-3": 0,
  "m.h2.ut.trig/r1-01": [
    "2 라디안"
  ],
  "m.h2.ut.trig/r1-02": [
    5,
    3
  ],
  "m.h2.ut.trig/r1-03": [
    "−300° 와 420°"
  ],
  "m.h2.ut.trig/r1-04": 3,
  "m.h2.ut.trig/r1-05": 4,
  "m.h2.ut.trig/r1-06": [
    -4,
    5
  ],
  "m.h2.ut.trig/r1-07": -1,
  "m.h2.ut.trig/r1-08": -10,
  "m.h2.ut.trig/r1-09": 12,
  "m.h2.ut.trig/r1-10": 2,
  "m.h2.ut.trig/r1-11": 3,
  "m.h2.ut.trig/r1-12": [
    17,
    9
  ],
  "m.h2.ut.trig/r1-13": [
    3,
    5
  ],
  "m.h2.ut.trig/r1-14": -4,
  "m.h2.ut.trig/r1-15": [
    1,
    9
  ],
  "m.h2.ut.trig/r1-16": [
    118,
    125
  ],
  "m.h2.ut.trig/r1-17": [
    -3,
    4
  ],
  "m.h2.ut.trig/r1-18": 4,
  "m.h2.ut.trig/r1-19": [
    1,
    5
  ],
  "m.h2.ut.trig/r1-20": [
    -1,
    2
  ],
  "m.h2.ut.trig/r1-21": [
    17,
    13
  ],
  "m.h2.ut.trig/r1-22": [
    9,
    5
  ],
  "m.h2.ut.trig/r1-23": 4,
  "m.h2.ut.trig/r1-24": 12,
  "m.h2.ut.trig/r1-25": [
    7,
    8
  ],
  "m.h2.ut.trig/r2-01": [
    "2.4 라디안"
  ],
  "m.h2.ut.trig/r2-02": [
    1,
    4
  ],
  "m.h2.ut.trig/r2-03": [
    "−100° 와 620°"
  ],
  "m.h2.ut.trig/r2-04": 4,
  "m.h2.ut.trig/r2-05": 4,
  "m.h2.ut.trig/r2-06": [
    -12,
    13
  ],
  "m.h2.ut.trig/r2-07": 1,
  "m.h2.ut.trig/r2-08": -1,
  "m.h2.ut.trig/r2-09": [
    1,
    2
  ],
  "m.h2.ut.trig/r2-10": 4,
  "m.h2.ut.trig/r2-11": 2,
  "m.h2.ut.trig/r2-12": [
    49,
    25
  ],
  "m.h2.ut.trig/r2-13": [
    6,
    5
  ],
  "m.h2.ut.trig/r2-14": 4,
  "m.h2.ut.trig/r2-15": [
    1,
    4
  ],
  "m.h2.ut.trig/r2-16": [
    -32,
    7
  ],
  "m.h2.ut.trig/r2-17": [
    4,
    3
  ],
  "m.h2.ut.trig/r2-18": -2,
  "m.h2.ut.trig/r2-19": [
    -17,
    13
  ],
  "m.h2.ut.trig/r2-20": -1,
  "m.h2.ut.trig/r2-21": [
    7,
    5
  ],
  "m.h2.ut.trig/r2-22": [
    4,
    5
  ],
  "m.h2.ut.trig/r2-23": [
    7,
    2
  ],
  "m.h2.ut.trig/r2-24": 5,
  "m.h2.ut.trig/r2-25": [
    2,
    3
  ],
  "m.h2.ut.trig/r3-01": [
    "160°"
  ],
  "m.h2.ut.trig/r3-02": [
    1,
    6
  ],
  "m.h2.ut.trig/r3-03": [
    "1100° 와 −340°"
  ],
  "m.h2.ut.trig/r3-04": 2,
  "m.h2.ut.trig/r3-05": 5,
  "m.h2.ut.trig/r3-06": [
    -15,
    8
  ],
  "m.h2.ut.trig/r3-07": -1,
  "m.h2.ut.trig/r3-08": 7,
  "m.h2.ut.trig/r3-09": 6,
  "m.h2.ut.trig/r3-10": 2,
  "m.h2.ut.trig/r3-11": 4,
  "m.h2.ut.trig/r3-12": [
    14,
    9
  ],
  "m.h2.ut.trig/r3-13": [
    12,
    17
  ],
  "m.h2.ut.trig/r3-14": -8,
  "m.h2.ut.trig/r3-15": [
    8,
    9
  ],
  "m.h2.ut.trig/r3-16": [
    99,
    125
  ],
  "m.h2.ut.trig/r3-17": [
    25,
    12
  ],
  "m.h2.ut.trig/r3-18": -1,
  "m.h2.ut.trig/r3-19": [
    7,
    17
  ],
  "m.h2.ut.trig/r3-20": [
    1,
    2
  ],
  "m.h2.ut.trig/r3-21": [
    2,
    3
  ],
  "m.h2.ut.trig/r3-22": [
    10,
    3
  ],
  "m.h2.ut.trig/r3-23": -3,
  "m.h2.ut.trig/r3-24": 8,
  "m.h2.ut.trig/r3-25": [
    11,
    12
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
for (const id of ["m.h2.trig.radian", "m.h2.trig.define", "m.h2.trig.relation"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.trig");
if (!ut) throw new Error("m.h2.ut.trig 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 삼각함수 (T320) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

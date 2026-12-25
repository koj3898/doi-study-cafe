import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 조건부확률 정답표 (T334) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.cond.cond/c1": [
    2,
    5
  ],
  "m.h3.cond.cond/c2": [
    2,
    3
  ],
  "m.h3.cond.cond/c3": [
    2,
    5
  ],
  "m.h3.cond.cond/p1": [
    3,
    5
  ],
  "m.h3.cond.cond/p2": [
    "사건 A 가 일어났을 때 사건 B 가 일어날 확률"
  ],
  "m.h3.cond.cond/r1": [
    5,
    12
  ],
  "m.h3.cond.cond/r2": [
    1,
    4
  ],
  "m.h3.cond.cond/r3": [
    9,
    13
  ],
  "m.h3.cond.cond/a1": [
    1,
    4
  ],
  "m.h3.cond.cond/a2": [
    1,
    2
  ],
  "m.h3.cond.cond/a3": [
    1,
    2
  ],
  "m.h3.cond.cond/a4": [
    1,
    7
  ],
  "m.h3.cond.cond/a5": [
    3,
    4
  ],
  "m.h3.cond.cond/d1": [
    2,
    3
  ],
  "m.h3.cond.cond/d2": [
    1,
    5
  ],
  "m.h3.cond.cond/g1-1": [
    4,
    11
  ],
  "m.h3.cond.cond/g1-2": [
    1,
    4
  ],
  "m.h3.cond.cond/g1-3": [
    5,
    11
  ],
  "m.h3.cond.cond/g2-1": [
    1,
    5
  ],
  "m.h3.cond.cond/g2-2": [
    7,
    12
  ],
  "m.h3.cond.cond/g2-3": [
    3,
    5
  ],
  "m.h3.cond.cond/g3-1": [
    6,
    7
  ],
  "m.h3.cond.cond/g3-2": [
    2,
    3
  ],
  "m.h3.cond.cond/g3-3": [
    3,
    5
  ],
  "m.h3.cond.mult/c1": [
    1,
    6
  ],
  "m.h3.cond.mult/c2": [
    3,
    10
  ],
  "m.h3.cond.mult/c3": [
    1,
    45
  ],
  "m.h3.cond.mult/p1": [
    3,
    10
  ],
  "m.h3.cond.mult/p2": [
    4,
    15
  ],
  "m.h3.cond.mult/r1": [
    4,
    125
  ],
  "m.h3.cond.mult/r2": [
    19,
    200
  ],
  "m.h3.cond.mult/r3": [
    1,
    5
  ],
  "m.h3.cond.mult/a1": [
    4,
    7
  ],
  "m.h3.cond.mult/a2": [
    3,
    5
  ],
  "m.h3.cond.mult/a3": [
    5,
    12
  ],
  "m.h3.cond.mult/a4": [
    3,
    10
  ],
  "m.h3.cond.mult/a5": [
    1,
    3
  ],
  "m.h3.cond.mult/d1": [
    1,
    12
  ],
  "m.h3.cond.mult/d2": [
    1,
    5
  ],
  "m.h3.cond.mult/g1-1": [
    1,
    5
  ],
  "m.h3.cond.mult/g1-2": [
    3,
    10
  ],
  "m.h3.cond.mult/g1-3": [
    1,
    3
  ],
  "m.h3.cond.mult/g2-1": [
    9,
    16
  ],
  "m.h3.cond.mult/g2-2": [
    3,
    5
  ],
  "m.h3.cond.mult/g2-3": [
    1,
    2
  ],
  "m.h3.cond.mult/g3-1": [
    3,
    8
  ],
  "m.h3.cond.mult/g3-2": [
    2,
    5
  ],
  "m.h3.cond.mult/g3-3": [
    1,
    9
  ],
  "m.h3.cond.indep/c1": [
    1,
    4
  ],
  "m.h3.cond.indep/c2": [
    "서로 독립이다"
  ],
  "m.h3.cond.indep/c3": [
    1,
    12
  ],
  "m.h3.cond.indep/p1": [
    1,
    2
  ],
  "m.h3.cond.indep/p2": [
    "A 와 B 는 서로 종속이다"
  ],
  "m.h3.cond.indep/r1": [
    14,
    25
  ],
  "m.h3.cond.indep/r2": [
    47,
    50
  ],
  "m.h3.cond.indep/r3": [
    21,
    50
  ],
  "m.h3.cond.indep/a1": [
    1,
    6
  ],
  "m.h3.cond.indep/a2": [
    1,
    5
  ],
  "m.h3.cond.indep/a3": [
    9,
    25
  ],
  "m.h3.cond.indep/a4": [
    2,
    3
  ],
  "m.h3.cond.indep/a5": [
    3,
    4
  ],
  "m.h3.cond.indep/d1": [
    1,
    4
  ],
  "m.h3.cond.indep/d2": [
    1,
    4
  ],
  "m.h3.cond.indep/g1-1": [
    25,
    72
  ],
  "m.h3.cond.indep/g1-2": [
    16,
    27
  ],
  "m.h3.cond.indep/g1-3": [
    61,
    216
  ],
  "m.h3.cond.indep/g2-1": [
    5,
    6
  ],
  "m.h3.cond.indep/g2-2": [
    2,
    3
  ],
  "m.h3.cond.indep/g2-3": [
    "서로 독립이다"
  ],
  "m.h3.cond.indep/g3-1": [
    3,
    8
  ],
  "m.h3.cond.indep/g3-2": [
    1,
    2
  ],
  "m.h3.cond.indep/g3-3": [
    4,
    27
  ],
  "m.h3.cond.indep/g4-1": [
    20,
    27
  ],
  "m.h3.cond.indep/g4-2": [
    5,
    64
  ],
  "m.h3.cond.indep/g4-3": [
    11,
    24
  ],
  "m.h3.ut.cond/r1-01": [
    1,
    2
  ],
  "m.h3.ut.cond/r1-02": [
    1,
    3
  ],
  "m.h3.ut.cond/r1-03": [
    1,
    5
  ],
  "m.h3.ut.cond/r1-04": [
    1,
    10
  ],
  "m.h3.ut.cond/r1-05": [
    1,
    4
  ],
  "m.h3.ut.cond/r1-06": [
    1,
    15
  ],
  "m.h3.ut.cond/r1-07": [
    2,
    5
  ],
  "m.h3.ut.cond/r1-08": [
    1,
    36
  ],
  "m.h3.ut.cond/r1-09": [
    2,
    5
  ],
  "m.h3.ut.cond/r1-10": [
    4,
    15
  ],
  "m.h3.ut.cond/r1-11": [
    13,
    28
  ],
  "m.h3.ut.cond/r1-12": [
    13,
    20
  ],
  "m.h3.ut.cond/r1-13": [
    13,
    24
  ],
  "m.h3.ut.cond/r1-14": [
    27,
    125
  ],
  "m.h3.ut.cond/r1-15": [
    1,
    2
  ],
  "m.h3.ut.cond/r1-16": [
    2,
    5
  ],
  "m.h3.ut.cond/r1-17": [
    15,
    56
  ],
  "m.h3.ut.cond/r1-18": [
    6,
    13
  ],
  "m.h3.ut.cond/r1-19": [
    2,
    5
  ],
  "m.h3.ut.cond/r1-20": [
    5,
    16
  ],
  "m.h3.ut.cond/r1-21": [
    1,
    2
  ],
  "m.h3.ut.cond/r1-22": [
    2,
    27
  ],
  "m.h3.ut.cond/r1-23": [
    3,
    4
  ],
  "m.h3.ut.cond/r1-24": [
    5,
    16
  ],
  "m.h3.ut.cond/r1-25": [
    19,
    68
  ],
  "m.h3.ut.cond/r2-01": [
    1,
    4
  ],
  "m.h3.ut.cond/r2-02": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-03": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-04": [
    2,
    5
  ],
  "m.h3.ut.cond/r2-05": [
    1,
    8
  ],
  "m.h3.ut.cond/r2-06": [
    1,
    7
  ],
  "m.h3.ut.cond/r2-07": [
    3,
    10
  ],
  "m.h3.ut.cond/r2-08": [
    1,
    20
  ],
  "m.h3.ut.cond/r2-09": [
    1,
    3
  ],
  "m.h3.ut.cond/r2-10": [
    1,
    6
  ],
  "m.h3.ut.cond/r2-11": [
    2,
    3
  ],
  "m.h3.ut.cond/r2-12": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-13": [
    1,
    3
  ],
  "m.h3.ut.cond/r2-14": [
    3,
    8
  ],
  "m.h3.ut.cond/r2-15": [
    3,
    10
  ],
  "m.h3.ut.cond/r2-16": [
    1,
    3
  ],
  "m.h3.ut.cond/r2-17": [
    1,
    5
  ],
  "m.h3.ut.cond/r2-18": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-19": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-20": [
    216,
    625
  ],
  "m.h3.ut.cond/r2-21": [
    1,
    4
  ],
  "m.h3.ut.cond/r2-22": [
    125,
    324
  ],
  "m.h3.ut.cond/r2-23": [
    1,
    2
  ],
  "m.h3.ut.cond/r2-24": [
    64,
    81
  ],
  "m.h3.ut.cond/r2-25": [
    5,
    16
  ],
  "m.h3.ut.cond/r3-01": [
    1,
    3
  ],
  "m.h3.ut.cond/r3-02": [
    1,
    5
  ],
  "m.h3.ut.cond/r3-03": [
    1,
    4
  ],
  "m.h3.ut.cond/r3-04": [
    1,
    2
  ],
  "m.h3.ut.cond/r3-05": [
    1,
    4
  ],
  "m.h3.ut.cond/r3-06": [
    3,
    5
  ],
  "m.h3.ut.cond/r3-07": [
    3,
    4
  ],
  "m.h3.ut.cond/r3-08": [
    3,
    10
  ],
  "m.h3.ut.cond/r3-09": [
    2,
    3
  ],
  "m.h3.ut.cond/r3-10": [
    1,
    4
  ],
  "m.h3.ut.cond/r3-11": [
    8,
    15
  ],
  "m.h3.ut.cond/r3-12": [
    7,
    10
  ],
  "m.h3.ut.cond/r3-13": [
    27,
    40
  ],
  "m.h3.ut.cond/r3-14": [
    99,
    100
  ],
  "m.h3.ut.cond/r3-15": [
    3,
    20
  ],
  "m.h3.ut.cond/r3-16": [
    1,
    15
  ],
  "m.h3.ut.cond/r3-17": [
    11,
    21
  ],
  "m.h3.ut.cond/r3-18": [
    3,
    4
  ],
  "m.h3.ut.cond/r3-19": [
    1,
    2
  ],
  "m.h3.ut.cond/r3-20": [
    4,
    9
  ],
  "m.h3.ut.cond/r3-21": [
    7,
    10
  ],
  "m.h3.ut.cond/r3-22": [
    3,
    8
  ],
  "m.h3.ut.cond/r3-23": [
    1,
    2
  ],
  "m.h3.ut.cond/r3-24": [
    8525,
    46656
  ],
  "m.h3.ut.cond/r3-25": [
    64,
    73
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
for (const id of ["m.h3.cond.cond", "m.h3.cond.mult", "m.h3.cond.indep"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.cond");
if (!ut) throw new Error("m.h3.ut.cond 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 조건부확률 정답표 (T334) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

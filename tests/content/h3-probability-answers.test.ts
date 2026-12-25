import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 확률의 뜻과 활용 (T333) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.prob.meaning/c1": [
    1,
    3
  ],
  "m.h3.prob.meaning/c2": [
    3,
    8
  ],
  "m.h3.prob.meaning/c3": 1,
  "m.h3.prob.meaning/p1": [
    1,
    6
  ],
  "m.h3.prob.meaning/p2": [
    "어떤 사건의 확률도 0 이상 1 이하이다"
  ],
  "m.h3.prob.meaning/r1": [
    31,
    50
  ],
  "m.h3.prob.meaning/r2": [
    2,
    5
  ],
  "m.h3.prob.meaning/r3": [
    1,
    10
  ],
  "m.h3.prob.meaning/a1": [
    2,
    5
  ],
  "m.h3.prob.meaning/a2": [
    18,
    35
  ],
  "m.h3.prob.meaning/a3": [
    1,
    4
  ],
  "m.h3.prob.meaning/a4": [
    2,
    5
  ],
  "m.h3.prob.meaning/a5": [
    5,
    16
  ],
  "m.h3.prob.meaning/d1": [
    1,
    3
  ],
  "m.h3.prob.meaning/d2": [
    5,
    54
  ],
  "m.h3.prob.meaning/g1-1": [
    5,
    9
  ],
  "m.h3.prob.meaning/g1-2": [
    1,
    3
  ],
  "m.h3.prob.meaning/g1-3": [
    1,
    5
  ],
  "m.h3.prob.meaning/g2-1": 984,
  "m.h3.prob.meaning/g2-2": 1200,
  "m.h3.prob.meaning/g2-3": [
    "시행 횟수를 늘릴수록 상대도수가 일정한 값에 가까워진다"
  ],
  "m.h3.prob.meaning/g3-1": [
    11,
    30
  ],
  "m.h3.prob.meaning/g3-2": [
    5,
    18
  ],
  "m.h3.prob.meaning/g3-3": [
    1,
    6
  ],
  "m.h3.prob.add/c1": [
    5,
    8
  ],
  "m.h3.prob.add/c2": [
    2,
    3
  ],
  "m.h3.prob.add/c3": [
    "짝수의 눈이 나오는 사건과 1 의 눈이 나오는 사건"
  ],
  "m.h3.prob.add/p1": [
    2,
    3
  ],
  "m.h3.prob.add/p2": [
    9,
    10
  ],
  "m.h3.prob.add/r1": [
    4,
    5
  ],
  "m.h3.prob.add/r2": [
    2,
    9
  ],
  "m.h3.prob.add/r3": [
    8,
    25
  ],
  "m.h3.prob.add/a1": [
    3,
    7
  ],
  "m.h3.prob.add/a2": [
    1,
    6
  ],
  "m.h3.prob.add/a3": [
    5,
    9
  ],
  "m.h3.prob.add/a4": [
    1,
    7
  ],
  "m.h3.prob.add/a5": [
    1,
    6
  ],
  "m.h3.prob.add/d1": [
    3,
    4
  ],
  "m.h3.prob.add/d2": [
    37,
    50
  ],
  "m.h3.prob.add/g1-1": [
    1,
    3
  ],
  "m.h3.prob.add/g1-2": [
    7,
    20
  ],
  "m.h3.prob.add/g1-3": [
    13,
    36
  ],
  "m.h3.prob.add/g2-1": [
    3,
    10
  ],
  "m.h3.prob.add/g2-2": [
    5,
    6
  ],
  "m.h3.prob.add/g2-3": [
    1,
    2
  ],
  "m.h3.prob.add/g3-1": [
    27,
    40
  ],
  "m.h3.prob.add/g3-2": [
    3,
    4
  ],
  "m.h3.prob.add/g3-3": [
    7,
    8
  ],
  "m.h3.prob.comp/c1": [
    5,
    8
  ],
  "m.h3.prob.comp/c2": [
    7,
    8
  ],
  "m.h3.prob.comp/c3": [
    5,
    6
  ],
  "m.h3.prob.comp/p1": [
    11,
    36
  ],
  "m.h3.prob.comp/p2": [
    31,
    35
  ],
  "m.h3.prob.comp/r1": [
    7,
    10
  ],
  "m.h3.prob.comp/r2": [
    8,
    15
  ],
  "m.h3.prob.comp/r3": [
    62,
    125
  ],
  "m.h3.prob.comp/a1": [
    4,
    9
  ],
  "m.h3.prob.comp/a2": [
    7,
    9
  ],
  "m.h3.prob.comp/a3": [
    3,
    5
  ],
  "m.h3.prob.comp/a4": [
    23,
    28
  ],
  "m.h3.prob.comp/a5": [
    223,
    343
  ],
  "m.h3.prob.comp/d1": [
    11,
    12
  ],
  "m.h3.prob.comp/d2": 5,
  "m.h3.prob.comp/g1-1": [
    671,
    1296
  ],
  "m.h3.prob.comp/g1-2": [
    2,
    3
  ],
  "m.h3.prob.comp/g1-3": [
    45,
    56
  ],
  "m.h3.prob.comp/g2-1": [
    7,
    12
  ],
  "m.h3.prob.comp/g2-2": [
    1,
    3
  ],
  "m.h3.prob.comp/g2-3": [
    13,
    27
  ],
  "m.h3.prob.comp/g3-1": [
    33,
    100
  ],
  "m.h3.prob.comp/g3-2": [
    19,
    27
  ],
  "m.h3.prob.comp/g3-3": [
    61,
    216
  ],
  "m.h3.prob.comp/g4-1": [
    89,
    144
  ],
  "m.h3.prob.comp/g4-2": [
    43,
    64
  ],
  "m.h3.prob.comp/g4-3": [
    2,
    3
  ],
  "m.h3.ut.prob/r1-01": [
    1,
    2
  ],
  "m.h3.ut.prob/r1-02": [
    1,
    4
  ],
  "m.h3.ut.prob/r1-03": [
    13,
    20
  ],
  "m.h3.ut.prob/r1-04": [
    7,
    12
  ],
  "m.h3.ut.prob/r1-05": [
    3,
    10
  ],
  "m.h3.ut.prob/r1-06": [
    1,
    6
  ],
  "m.h3.ut.prob/r1-07": 0,
  "m.h3.ut.prob/r1-08": [
    2,
    5
  ],
  "m.h3.ut.prob/r1-09": [
    1,
    4
  ],
  "m.h3.ut.prob/r1-10": [
    5,
    18
  ],
  "m.h3.ut.prob/r1-11": [
    3,
    10
  ],
  "m.h3.ut.prob/r1-12": [
    3,
    5
  ],
  "m.h3.ut.prob/r1-13": [
    15,
    16
  ],
  "m.h3.ut.prob/r1-14": [
    9,
    20
  ],
  "m.h3.ut.prob/r1-15": [
    3,
    10
  ],
  "m.h3.ut.prob/r1-16": [
    1,
    3
  ],
  "m.h3.ut.prob/r1-17": [
    1,
    54
  ],
  "m.h3.ut.prob/r1-18": [
    11,
    15
  ],
  "m.h3.ut.prob/r1-19": [
    4,
    5
  ],
  "m.h3.ut.prob/r1-20": [
    2,
    3
  ],
  "m.h3.ut.prob/r1-21": [
    7,
    36
  ],
  "m.h3.ut.prob/r1-22": [
    1,
    5
  ],
  "m.h3.ut.prob/r1-23": [
    67,
    100
  ],
  "m.h3.ut.prob/r1-24": [
    175,
    1296
  ],
  "m.h3.ut.prob/r1-25": [
    1,
    14
  ],
  "m.h3.ut.prob/r2-01": [
    1,
    3
  ],
  "m.h3.ut.prob/r2-02": [
    1,
    8
  ],
  "m.h3.ut.prob/r2-03": [
    3,
    10
  ],
  "m.h3.ut.prob/r2-04": [
    7,
    10
  ],
  "m.h3.ut.prob/r2-05": [
    1,
    2
  ],
  "m.h3.ut.prob/r2-06": [
    1,
    12
  ],
  "m.h3.ut.prob/r2-07": 1,
  "m.h3.ut.prob/r2-08": [
    3,
    5
  ],
  "m.h3.ut.prob/r2-09": [
    1,
    5
  ],
  "m.h3.ut.prob/r2-10": [
    1,
    9
  ],
  "m.h3.ut.prob/r2-11": [
    1,
    2
  ],
  "m.h3.ut.prob/r2-12": [
    2,
    5
  ],
  "m.h3.ut.prob/r2-13": [
    3,
    4
  ],
  "m.h3.ut.prob/r2-14": [
    1,
    3
  ],
  "m.h3.ut.prob/r2-15": [
    7,
    15
  ],
  "m.h3.ut.prob/r2-16": [
    1,
    5
  ],
  "m.h3.ut.prob/r2-17": [
    1,
    36
  ],
  "m.h3.ut.prob/r2-18": [
    22,
    35
  ],
  "m.h3.ut.prob/r2-19": [
    4,
    7
  ],
  "m.h3.ut.prob/r2-20": [
    1,
    5
  ],
  "m.h3.ut.prob/r2-21": [
    1,
    6
  ],
  "m.h3.ut.prob/r2-22": [
    4,
    21
  ],
  "m.h3.ut.prob/r2-23": [
    4,
    15
  ],
  "m.h3.ut.prob/r2-24": [
    25,
    432
  ],
  "m.h3.ut.prob/r2-25": [
    1,
    105
  ],
  "m.h3.ut.prob/r3-01": [
    1,
    3
  ],
  "m.h3.ut.prob/r3-02": [
    1,
    8
  ],
  "m.h3.ut.prob/r3-03": [
    5,
    9
  ],
  "m.h3.ut.prob/r3-04": [
    1,
    2
  ],
  "m.h3.ut.prob/r3-05": [
    4,
    15
  ],
  "m.h3.ut.prob/r3-06": [
    1,
    36
  ],
  "m.h3.ut.prob/r3-07": 1,
  "m.h3.ut.prob/r3-08": [
    3,
    8
  ],
  "m.h3.ut.prob/r3-09": [
    1,
    3
  ],
  "m.h3.ut.prob/r3-10": [
    17,
    36
  ],
  "m.h3.ut.prob/r3-11": [
    3,
    5
  ],
  "m.h3.ut.prob/r3-12": [
    1,
    20
  ],
  "m.h3.ut.prob/r3-13": [
    31,
    32
  ],
  "m.h3.ut.prob/r3-14": [
    3,
    10
  ],
  "m.h3.ut.prob/r3-15": [
    1,
    11
  ],
  "m.h3.ut.prob/r3-16": [
    1,
    10
  ],
  "m.h3.ut.prob/r3-17": [
    5,
    108
  ],
  "m.h3.ut.prob/r3-18": [
    2,
    7
  ],
  "m.h3.ut.prob/r3-19": [
    4,
    9
  ],
  "m.h3.ut.prob/r3-20": [
    1,
    12
  ],
  "m.h3.ut.prob/r3-21": [
    11,
    18
  ],
  "m.h3.ut.prob/r3-22": [
    1,
    6
  ],
  "m.h3.ut.prob/r3-23": [
    29,
    50
  ],
  "m.h3.ut.prob/r3-24": [
    5,
    8
  ],
  "m.h3.ut.prob/r3-25": [
    47,
    128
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
for (const id of ["m.h3.prob.meaning", "m.h3.prob.add", "m.h3.prob.comp"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.prob");
if (!ut) throw new Error("m.h3.ut.prob 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 확률의 뜻과 활용 (T333) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

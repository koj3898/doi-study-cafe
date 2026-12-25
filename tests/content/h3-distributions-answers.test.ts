import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 확률분포 정답표 (T335) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.dist.rv/c1": [
    1,
    2
  ],
  "m.h3.dist.rv/c2": [
    "주사위 2 개를 던져 나온 두 눈의 합"
  ],
  "m.h3.dist.rv/c3": [
    1,
    2
  ],
  "m.h3.dist.rv/p1": [
    1,
    10
  ],
  "m.h3.dist.rv/p3": [
    3,
    10
  ],
  "m.h3.dist.rv/r1": [
    1,
    2
  ],
  "m.h3.dist.rv/r2": [
    3,
    5
  ],
  "m.h3.dist.rv/r3": [
    3,
    10
  ],
  "m.h3.dist.rv/a1": [
    6,
    11
  ],
  "m.h3.dist.rv/a2": [
    1,
    2
  ],
  "m.h3.dist.rv/a3": [
    5,
    18
  ],
  "m.h3.dist.rv/a4": [
    1,
    4
  ],
  "m.h3.dist.rv/a5": [
    1,
    8
  ],
  "m.h3.dist.rv/d1": [
    3,
    10
  ],
  "m.h3.dist.rv/d2": [
    3,
    4
  ],
  "m.h3.dist.rv/g1-1": [
    7,
    36
  ],
  "m.h3.dist.rv/g1-2": [
    3,
    10
  ],
  "m.h3.dist.rv/g1-3": [
    4,
    15
  ],
  "m.h3.dist.rv/g2-1": [
    13,
    14
  ],
  "m.h3.dist.rv/g2-2": [
    3,
    4
  ],
  "m.h3.dist.rv/g2-3": [
    3,
    4
  ],
  "m.h3.dist.rv/g3-1": [
    5,
    9
  ],
  "m.h3.dist.rv/g3-2": 2,
  "m.h3.dist.rv/g3-3": [
    2,
    3
  ],
  "m.h3.dist.mean/c1": [
    5,
    3
  ],
  "m.h3.dist.mean/c2": 7,
  "m.h3.dist.mean/c3": 2,
  "m.h3.dist.mean/p1": 4,
  "m.h3.dist.mean/p3": 12,
  "m.h3.dist.mean/r1": 20,
  "m.h3.dist.mean/r2": 100,
  "m.h3.dist.mean/r3": [
    1,
    2
  ],
  "m.h3.dist.mean/a1": [
    7,
    2
  ],
  "m.h3.dist.mean/a2": [
    35,
    12
  ],
  "m.h3.dist.mean/a3": 7,
  "m.h3.dist.mean/a4": 9,
  "m.h3.dist.mean/a5": 4,
  "m.h3.dist.mean/d1": [
    11,
    2
  ],
  "m.h3.dist.mean/d2": [
    4,
    5
  ],
  "m.h3.dist.mean/g1-1": [
    3,
    4
  ],
  "m.h3.dist.mean/g1-2": [
    161,
    36
  ],
  "m.h3.dist.mean/g1-3": 4,
  "m.h3.dist.mean/g2-1": 11,
  "m.h3.dist.mean/g2-2": 1,
  "m.h3.dist.mean/g2-3": 15,
  "m.h3.dist.mean/g3-1": 350,
  "m.h3.dist.mean/g3-2": [
    7,
    4
  ],
  "m.h3.dist.mean/g3-3": [
    5,
    3
  ],
  "m.h3.dist.binom/c1": [
    3,
    8
  ],
  "m.h3.dist.binom/c2": 2,
  "m.h3.dist.binom/c3": [
    8,
    5
  ],
  "m.h3.dist.binom/p1": [
    4,
    9
  ],
  "m.h3.dist.binom/p3": 18,
  "m.h3.dist.binom/r1": 4,
  "m.h3.dist.binom/r2": [
    49,
    25
  ],
  "m.h3.dist.binom/r3": [
    1,
    4
  ],
  "m.h3.dist.binom/a1": [
    3,
    16
  ],
  "m.h3.dist.binom/a2": 2,
  "m.h3.dist.binom/a3": 6,
  "m.h3.dist.binom/a4": [
    11,
    6
  ],
  "m.h3.dist.binom/a5": 2,
  "m.h3.dist.binom/d1": 8,
  "m.h3.dist.binom/d2": [
    1,
    27
  ],
  "m.h3.dist.binom/g1-1": 25,
  "m.h3.dist.binom/g1-2": [
    5,
    3
  ],
  "m.h3.dist.binom/g1-3": [
    5,
    4
  ],
  "m.h3.dist.binom/g2-1": 10,
  "m.h3.dist.binom/g2-2": [
    56,
    3
  ],
  "m.h3.dist.binom/g2-3": [
    7,
    8
  ],
  "m.h3.dist.binom/g3-1": 3,
  "m.h3.dist.binom/g3-2": 1,
  "m.h3.dist.binom/g3-3": [
    1,
    2
  ],
  "m.h3.dist.binom/g4-1": [
    5,
    16
  ],
  "m.h3.dist.binom/g4-2": [
    27,
    2
  ],
  "m.h3.dist.binom/g4-3": 7,
  "m.h3.dist.normal/c1": 0.1587,
  "m.h3.dist.normal/c2": 2,
  "m.h3.dist.normal/c3": [
    "직선 x = m 에 대하여 대칭이다"
  ],
  "m.h3.dist.normal/p1": 0.3413,
  "m.h3.dist.normal/p3": 0.8185,
  "m.h3.dist.normal/r1": 0.0228,
  "m.h3.dist.normal/r2": 0.6826,
  "m.h3.dist.normal/r3": 0.0668,
  "m.h3.dist.normal/a1": 30,
  "m.h3.dist.normal/a2": 0.0228,
  "m.h3.dist.normal/a3": 54,
  "m.h3.dist.normal/a4": 0.9332,
  "m.h3.dist.normal/a5": 3,
  "m.h3.dist.normal/d1": 50,
  "m.h3.dist.normal/d2": 114,
  "m.h3.dist.normal/g1-1": 60,
  "m.h3.dist.normal/g1-2": 50,
  "m.h3.dist.normal/g1-3": 2,
  "m.h3.dist.normal/g2-1": 0.2857,
  "m.h3.dist.normal/g2-2": 0.7745,
  "m.h3.dist.normal/g2-3": 0.9332,
  "m.h3.dist.normal/g3-1": 90,
  "m.h3.dist.normal/g3-2": 4772,
  "m.h3.dist.normal/g3-3": [
    "A 반"
  ],
  "m.h3.ut.dist/r1-01": [
    1,
    8
  ],
  "m.h3.ut.dist/r1-02": [
    1,
    9
  ],
  "m.h3.ut.dist/r1-03": 2,
  "m.h3.ut.dist/r1-04": 3,
  "m.h3.ut.dist/r1-05": 13,
  "m.h3.ut.dist/r1-06": 5,
  "m.h3.ut.dist/r1-07": [
    15,
    4
  ],
  "m.h3.ut.dist/r1-08": 0.9772,
  "m.h3.ut.dist/r1-09": [
    1,
    12
  ],
  "m.h3.ut.dist/r1-10": [
    2,
    5
  ],
  "m.h3.ut.dist/r1-11": 1,
  "m.h3.ut.dist/r1-12": 18,
  "m.h3.ut.dist/r1-13": [
    80,
    243
  ],
  "m.h3.ut.dist/r1-14": 0.8413,
  "m.h3.ut.dist/r1-15": 0.9104,
  "m.h3.ut.dist/r1-16": 2,
  "m.h3.ut.dist/r1-17": 48,
  "m.h3.ut.dist/r1-18": 2,
  "m.h3.ut.dist/r1-19": 1587,
  "m.h3.ut.dist/r1-20": [
    23,
    2
  ],
  "m.h3.ut.dist/r1-21": [
    1,
    3
  ],
  "m.h3.ut.dist/r1-22": [
    3,
    2
  ],
  "m.h3.ut.dist/r1-23": 60,
  "m.h3.ut.dist/r1-24": 4,
  "m.h3.ut.dist/r1-25": 3,
  "m.h3.ut.dist/r2-01": [
    1,
    3
  ],
  "m.h3.ut.dist/r2-02": [
    2,
    5
  ],
  "m.h3.ut.dist/r2-03": 3,
  "m.h3.ut.dist/r2-04": 25,
  "m.h3.ut.dist/r2-05": 2,
  "m.h3.ut.dist/r2-06": 10,
  "m.h3.ut.dist/r2-07": [
    20,
    3
  ],
  "m.h3.ut.dist/r2-08": 0.3085,
  "m.h3.ut.dist/r2-09": [
    15,
    64
  ],
  "m.h3.ut.dist/r2-10": [
    1,
    3
  ],
  "m.h3.ut.dist/r2-11": 2,
  "m.h3.ut.dist/r2-12": 5,
  "m.h3.ut.dist/r2-13": [
    1024,
    3125
  ],
  "m.h3.ut.dist/r2-14": 0.4332,
  "m.h3.ut.dist/r2-15": 50,
  "m.h3.ut.dist/r2-16": 5,
  "m.h3.ut.dist/r2-17": 32,
  "m.h3.ut.dist/r2-18": 12,
  "m.h3.ut.dist/r2-19": 668,
  "m.h3.ut.dist/r2-20": 10,
  "m.h3.ut.dist/r2-21": [
    4,
    5
  ],
  "m.h3.ut.dist/r2-22": [
    8,
    5
  ],
  "m.h3.ut.dist/r2-23": 5,
  "m.h3.ut.dist/r2-24": [
    8,
    9
  ],
  "m.h3.ut.dist/r2-25": [
    671,
    216
  ],
  "m.h3.ut.dist/r3-01": [
    1,
    4
  ],
  "m.h3.ut.dist/r3-02": [
    1,
    5
  ],
  "m.h3.ut.dist/r3-03": 4,
  "m.h3.ut.dist/r3-04": 4,
  "m.h3.ut.dist/r3-05": 9,
  "m.h3.ut.dist/r3-06": 20,
  "m.h3.ut.dist/r3-07": 10,
  "m.h3.ut.dist/r3-08": 0.5328,
  "m.h3.ut.dist/r3-09": [
    1,
    9
  ],
  "m.h3.ut.dist/r3-10": [
    2,
    3
  ],
  "m.h3.ut.dist/r3-11": 3,
  "m.h3.ut.dist/r3-12": 36,
  "m.h3.ut.dist/r3-13": [
    7,
    64
  ],
  "m.h3.ut.dist/r3-14": 0.6915,
  "m.h3.ut.dist/r3-15": 2,
  "m.h3.ut.dist/r3-16": [
    3,
    20
  ],
  "m.h3.ut.dist/r3-17": 20,
  "m.h3.ut.dist/r3-18": [
    20,
    9
  ],
  "m.h3.ut.dist/r3-19": 0.6687,
  "m.h3.ut.dist/r3-20": [
    320,
    3
  ],
  "m.h3.ut.dist/r3-21": [
    5,
    8
  ],
  "m.h3.ut.dist/r3-22": 108,
  "m.h3.ut.dist/r3-23": 52,
  "m.h3.ut.dist/r3-24": 2,
  "m.h3.ut.dist/r3-25": [
    91,
    36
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
for (const id of ["m.h3.dist.rv", "m.h3.dist.mean", "m.h3.dist.binom", "m.h3.dist.normal"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.dist");
if (!ut) throw new Error("m.h3.ut.dist 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 확률분포 정답표 (T335) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

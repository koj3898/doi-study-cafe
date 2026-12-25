import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 수열의 합과 수학적 귀납법 (T324) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.ser.sigma/c1": 15,
  "m.h2.ser.sigma/c2": 30,
  "m.h2.ser.sigma/c3": 16,
  "m.h2.ser.sigma/p1": 60,
  "m.h2.ser.sigma/p2": [
    "주어진 조건만으로는 알 수 없다"
  ],
  "m.h2.ser.sigma/r1": 110,
  "m.h2.ser.sigma/r2": 75,
  "m.h2.ser.sigma/r3": 68,
  "m.h2.ser.sigma/a1": 20,
  "m.h2.ser.sigma/a2": 16,
  "m.h2.ser.sigma/a3": 220,
  "m.h2.ser.sigma/a4": 170,
  "m.h2.ser.sigma/a5": 17,
  "m.h2.ser.sigma/d1": 20,
  "m.h2.ser.sigma/d2": 682,
  "m.h2.ser.sigma/g1-1": 10,
  "m.h2.ser.sigma/g1-2": 121,
  "m.h2.ser.sigma/g1-3": 20,
  "m.h2.ser.sigma/g2-1": 620,
  "m.h2.ser.sigma/g2-2": 10,
  "m.h2.ser.sigma/g2-3": 27,
  "m.h2.ser.sigma/g3-1": [
    1,
    20
  ],
  "m.h2.ser.sigma/g3-2": 41,
  "m.h2.ser.sigma/g3-3": [
    11,
    2
  ],
  "m.h2.ser.sums/c1": 385,
  "m.h2.ser.sums/c2": 225,
  "m.h2.ser.sums/c3": 120,
  "m.h2.ser.sums/p1": [
    9,
    10
  ],
  "m.h2.ser.sums/p2": 112,
  "m.h2.ser.sums/r1": 204,
  "m.h2.ser.sums/r2": 55,
  "m.h2.ser.sums/r3": 56,
  "m.h2.ser.sums/a1": 375,
  "m.h2.ser.sums/a2": 12,
  "m.h2.ser.sums/a3": [
    20,
    41
  ],
  "m.h2.ser.sums/a4": 440,
  "m.h2.ser.sums/a5": 3,
  "m.h2.ser.sums/d1": 1296,
  "m.h2.ser.sums/d2": 2485,
  "m.h2.ser.sums/g1-1": 1330,
  "m.h2.ser.sums/g1-2": 2970,
  "m.h2.ser.sums/g1-3": 220,
  "m.h2.ser.sums/g2-1": [
    29,
    45
  ],
  "m.h2.ser.sums/g2-2": [
    10,
    21
  ],
  "m.h2.ser.sums/g2-3": 2,
  "m.h2.ser.sums/g3-1": 220,
  "m.h2.ser.sums/g3-2": -165,
  "m.h2.ser.sums/g3-3": 505,
  "m.h2.ser.induct/c1": 14,
  "m.h2.ser.induct/c2": 32,
  "m.h2.ser.induct/c3": 13,
  "m.h2.ser.induct/p1": 23,
  "m.h2.ser.induct/p2": [
    "p(1) 이 참이고, p(k) 가 참이면 p(k + 1) 도 참이다"
  ],
  "m.h2.ser.induct/r1": 31,
  "m.h2.ser.induct/r2": 90,
  "m.h2.ser.induct/r3": 21,
  "m.h2.ser.induct/a1": 46,
  "m.h2.ser.induct/a2": 28,
  "m.h2.ser.induct/a3": 20,
  "m.h2.ser.induct/a4": 63,
  "m.h2.ser.induct/a5": [
    "k + 1"
  ],
  "m.h2.ser.induct/d1": [
    1,
    10
  ],
  "m.h2.ser.induct/d2": 39,
  "m.h2.ser.induct/g1-1": 4,
  "m.h2.ser.induct/g1-2": 1023,
  "m.h2.ser.induct/g1-3": 100,
  "m.h2.ser.induct/g2-1": [
    19,
    10
  ],
  "m.h2.ser.induct/g2-2": 3,
  "m.h2.ser.induct/g2-3": 1,
  "m.h2.ser.induct/g3-1": 5,
  "m.h2.ser.induct/g3-2": 56,
  "m.h2.ser.induct/g3-3": 400,
  "m.h2.ser.induct/g4-1": 1525,
  "m.h2.ser.induct/g4-2": -1,
  "m.h2.ser.induct/g4-3": 512,
  "m.h2.ut.series/r1-01": 57,
  "m.h2.ut.series/r1-02": 7,
  "m.h2.ut.series/r1-03": 97,
  "m.h2.ut.series/r1-04": [
    4,
    9
  ],
  "m.h2.ut.series/r1-05": -10,
  "m.h2.ut.series/r1-06": 93,
  "m.h2.ut.series/r1-07": 18,
  "m.h2.ut.series/r1-08": [
    "n = 1 일 때 명제가 성립한다"
  ],
  "m.h2.ut.series/r1-09": 168,
  "m.h2.ut.series/r1-10": [
    9,
    5
  ],
  "m.h2.ut.series/r1-11": 6,
  "m.h2.ut.series/r1-12": 100,
  "m.h2.ut.series/r1-13": 45,
  "m.h2.ut.series/r1-14": [
    -1,
    2
  ],
  "m.h2.ut.series/r1-15": 3,
  "m.h2.ut.series/r1-16": 1330,
  "m.h2.ut.series/r1-17": 1368,
  "m.h2.ut.series/r1-18": [
    33,
    16
  ],
  "m.h2.ut.series/r1-19": 32,
  "m.h2.ut.series/r1-20": 4,
  "m.h2.ut.series/r1-21": 258,
  "m.h2.ut.series/r1-22": 180,
  "m.h2.ut.series/r1-23": 111,
  "m.h2.ut.series/r1-24": 5050,
  "m.h2.ut.series/r1-25": [
    1805,
    1806
  ],
  "m.h2.ut.series/r2-01": 44,
  "m.h2.ut.series/r2-02": 2,
  "m.h2.ut.series/r2-03": 100,
  "m.h2.ut.series/r2-04": [
    69,
    56
  ],
  "m.h2.ut.series/r2-05": 62,
  "m.h2.ut.series/r2-06": 1,
  "m.h2.ut.series/r2-07": 31,
  "m.h2.ut.series/r2-08": 4,
  "m.h2.ut.series/r2-09": 645,
  "m.h2.ut.series/r2-10": [
    5,
    12
  ],
  "m.h2.ut.series/r2-11": 3,
  "m.h2.ut.series/r2-12": 56,
  "m.h2.ut.series/r2-13": [
    1,
    5
  ],
  "m.h2.ut.series/r2-14": 40,
  "m.h2.ut.series/r2-15": 1,
  "m.h2.ut.series/r2-16": 70,
  "m.h2.ut.series/r2-17": [
    1,
    7
  ],
  "m.h2.ut.series/r2-18": 95,
  "m.h2.ut.series/r2-19": 35,
  "m.h2.ut.series/r2-20": 3,
  "m.h2.ut.series/r2-21": [
    65,
    264
  ],
  "m.h2.ut.series/r2-22": [
    1,
    2
  ],
  "m.h2.ut.series/r2-23": [
    10,
    11
  ],
  "m.h2.ut.series/r2-24": 30,
  "m.h2.ut.series/r2-25": 256,
  "m.h2.ut.series/r3-01": 62,
  "m.h2.ut.series/r3-02": 20,
  "m.h2.ut.series/r3-03": 78,
  "m.h2.ut.series/r3-04": 2,
  "m.h2.ut.series/r3-05": 15,
  "m.h2.ut.series/r3-06": 64,
  "m.h2.ut.series/r3-07": 32,
  "m.h2.ut.series/r3-08": [
    "p(k + 1) 이 참이다"
  ],
  "m.h2.ut.series/r3-09": 1540,
  "m.h2.ut.series/r3-10": [
    21,
    22
  ],
  "m.h2.ut.series/r3-11": 128,
  "m.h2.ut.series/r3-12": 15,
  "m.h2.ut.series/r3-13": [
    1,
    2
  ],
  "m.h2.ut.series/r3-14": 5,
  "m.h2.ut.series/r3-15": 3,
  "m.h2.ut.series/r3-16": 100,
  "m.h2.ut.series/r3-17": 33,
  "m.h2.ut.series/r3-18": [
    1,
    19
  ],
  "m.h2.ut.series/r3-19": 55,
  "m.h2.ut.series/r3-20": 8,
  "m.h2.ut.series/r3-21": 715,
  "m.h2.ut.series/r3-22": 156,
  "m.h2.ut.series/r3-23": 179,
  "m.h2.ut.series/r3-24": 80,
  "m.h2.ut.series/r3-25": 190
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
for (const id of ["m.h2.ser.sigma", "m.h2.ser.sums", "m.h2.ser.induct"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.series");
if (!ut) throw new Error("m.h2.ut.series 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 수열의 합과 수학적 귀납법 (T324) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

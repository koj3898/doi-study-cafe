import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 행렬 (T311) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.mat.meaning/c1": 2,
  "m.h1.mat.meaning/c2": [
    "3 × 2 행렬"
  ],
  "m.h1.mat.meaning/c3": 18,
  "m.h1.mat.meaning/p1": 2,
  "m.h1.mat.meaning/p2": 5,
  "m.h1.mat.meaning/r1": [
    "Q 가게의 사과 판매량"
  ],
  "m.h1.mat.meaning/r2": 5,
  "m.h1.mat.meaning/r3": 273,
  "m.h1.mat.meaning/a1": 6,
  "m.h1.mat.meaning/a2": 6,
  "m.h1.mat.meaning/a3": 5,
  "m.h1.mat.meaning/a4": -1,
  "m.h1.mat.meaning/a5": 4,
  "m.h1.mat.meaning/d1": 4,
  "m.h1.mat.meaning/d2": 8,
  "m.h1.mat.meaning/g1-1": 12,
  "m.h1.mat.meaning/g1-2": 18,
  "m.h1.mat.meaning/g1-3": 7,
  "m.h1.mat.meaning/g2-1": 8,
  "m.h1.mat.meaning/g2-2": 1,
  "m.h1.mat.meaning/g2-3": 13,
  "m.h1.mat.meaning/g3-1": 2,
  "m.h1.mat.meaning/g3-2": 5,
  "m.h1.mat.meaning/g3-3": 6,
  "m.h1.mat.addsub/c1": 9,
  "m.h1.mat.addsub/c2": 5,
  "m.h1.mat.addsub/c3": [
    "영행렬 O"
  ],
  "m.h1.mat.addsub/p1": -4,
  "m.h1.mat.addsub/p2": 2,
  "m.h1.mat.addsub/r1": 152,
  "m.h1.mat.addsub/r2": 9,
  "m.h1.mat.addsub/r3": 2,
  "m.h1.mat.addsub/a1": 8,
  "m.h1.mat.addsub/a2": 8,
  "m.h1.mat.addsub/a3": 5,
  "m.h1.mat.addsub/a4": 3,
  "m.h1.mat.addsub/a5": 3,
  "m.h1.mat.addsub/d1": -2,
  "m.h1.mat.addsub/d2": 3,
  "m.h1.mat.addsub/g1-1": 0,
  "m.h1.mat.addsub/g1-2": 5,
  "m.h1.mat.addsub/g1-3": -1,
  "m.h1.mat.addsub/g2-1": 13,
  "m.h1.mat.addsub/g2-2": 2,
  "m.h1.mat.addsub/g2-3": 3,
  "m.h1.mat.addsub/g3-1": 10,
  "m.h1.mat.addsub/g3-2": 4,
  "m.h1.mat.addsub/g3-3": 5,
  "m.h1.mat.mult/c1": 11,
  "m.h1.mat.mult/c2": 10,
  "m.h1.mat.mult/c3": [
    "2 × 4 행렬"
  ],
  "m.h1.mat.mult/p1": 6,
  "m.h1.mat.mult/p2": -3,
  "m.h1.mat.mult/r1": 3900,
  "m.h1.mat.mult/r2": 27500,
  "m.h1.mat.mult/r3": 1,
  "m.h1.mat.mult/a1": 5,
  "m.h1.mat.mult/a2": 10,
  "m.h1.mat.mult/a3": -6,
  "m.h1.mat.mult/a4": 3,
  "m.h1.mat.mult/a5": 5,
  "m.h1.mat.mult/d1": -1,
  "m.h1.mat.mult/d2": 80,
  "m.h1.mat.mult/g1-1": 16,
  "m.h1.mat.mult/g1-2": 8,
  "m.h1.mat.mult/g1-3": 5,
  "m.h1.mat.mult/g2-1": 40,
  "m.h1.mat.mult/g2-2": 1,
  "m.h1.mat.mult/g2-3": 32,
  "m.h1.mat.mult/g3-1": 3,
  "m.h1.mat.mult/g3-2": 0,
  "m.h1.mat.mult/g3-3": 3,
  "m.h1.mat.mult/g4-1": 210,
  "m.h1.mat.mult/g4-2": 0,
  "m.h1.mat.mult/g4-3": 0,
  "m.h1.ut.matrix/r1-01": 5,
  "m.h1.ut.matrix/r1-02": 21,
  "m.h1.ut.matrix/r1-03": 2,
  "m.h1.ut.matrix/r1-04": 0,
  "m.h1.ut.matrix/r1-05": 0,
  "m.h1.ut.matrix/r1-06": 2,
  "m.h1.ut.matrix/r1-07": 4,
  "m.h1.ut.matrix/r1-08": [
    "3 × 4 행렬"
  ],
  "m.h1.ut.matrix/r1-09": 8,
  "m.h1.ut.matrix/r1-10": 1,
  "m.h1.ut.matrix/r1-11": 4,
  "m.h1.ut.matrix/r1-12": 4,
  "m.h1.ut.matrix/r1-13": 26,
  "m.h1.ut.matrix/r1-14": -1,
  "m.h1.ut.matrix/r1-15": 8400,
  "m.h1.ut.matrix/r1-16": -1,
  "m.h1.ut.matrix/r1-17": 12,
  "m.h1.ut.matrix/r1-18": 2,
  "m.h1.ut.matrix/r1-19": 15,
  "m.h1.ut.matrix/r1-20": 12,
  "m.h1.ut.matrix/r1-21": 165,
  "m.h1.ut.matrix/r1-22": 256,
  "m.h1.ut.matrix/r1-23": -2,
  "m.h1.ut.matrix/r1-24": 4,
  "m.h1.ut.matrix/r1-25": -2,
  "m.h1.ut.matrix/r2-01": 6,
  "m.h1.ut.matrix/r2-02": 32,
  "m.h1.ut.matrix/r2-03": 6,
  "m.h1.ut.matrix/r2-04": -4,
  "m.h1.ut.matrix/r2-05": 12,
  "m.h1.ut.matrix/r2-06": 1,
  "m.h1.ut.matrix/r2-07": 5,
  "m.h1.ut.matrix/r2-08": [
    "2 × 3 행렬"
  ],
  "m.h1.ut.matrix/r2-09": 9,
  "m.h1.ut.matrix/r2-10": 3,
  "m.h1.ut.matrix/r2-11": 5,
  "m.h1.ut.matrix/r2-12": 3,
  "m.h1.ut.matrix/r2-13": 47,
  "m.h1.ut.matrix/r2-14": 6,
  "m.h1.ut.matrix/r2-15": 8700,
  "m.h1.ut.matrix/r2-16": -4,
  "m.h1.ut.matrix/r2-17": 8,
  "m.h1.ut.matrix/r2-18": -3,
  "m.h1.ut.matrix/r2-19": 12,
  "m.h1.ut.matrix/r2-20": 84,
  "m.h1.ut.matrix/r2-21": 110,
  "m.h1.ut.matrix/r2-22": 512,
  "m.h1.ut.matrix/r2-23": 2,
  "m.h1.ut.matrix/r2-24": 5,
  "m.h1.ut.matrix/r2-25": 2,
  "m.h1.ut.matrix/r3-01": 5,
  "m.h1.ut.matrix/r3-02": 54,
  "m.h1.ut.matrix/r3-03": 7,
  "m.h1.ut.matrix/r3-04": 1,
  "m.h1.ut.matrix/r3-05": -5,
  "m.h1.ut.matrix/r3-06": 10,
  "m.h1.ut.matrix/r3-07": 5,
  "m.h1.ut.matrix/r3-08": [
    "4 × 3 행렬"
  ],
  "m.h1.ut.matrix/r3-09": 5,
  "m.h1.ut.matrix/r3-10": 1,
  "m.h1.ut.matrix/r3-11": 6,
  "m.h1.ut.matrix/r3-12": 6,
  "m.h1.ut.matrix/r3-13": 34,
  "m.h1.ut.matrix/r3-14": 1,
  "m.h1.ut.matrix/r3-15": 5000,
  "m.h1.ut.matrix/r3-16": -3,
  "m.h1.ut.matrix/r3-17": 8,
  "m.h1.ut.matrix/r3-18": 2,
  "m.h1.ut.matrix/r3-19": 15,
  "m.h1.ut.matrix/r3-20": 72,
  "m.h1.ut.matrix/r3-21": 275,
  "m.h1.ut.matrix/r3-22": 648,
  "m.h1.ut.matrix/r3-23": 0,
  "m.h1.ut.matrix/r3-24": 5,
  "m.h1.ut.matrix/r3-25": -2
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
for (const id of ["m.h1.mat.meaning", "m.h1.mat.addsub", "m.h1.mat.mult"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.matrix");
if (!ut) throw new Error("m.h1.ut.matrix 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 행렬 (T311) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

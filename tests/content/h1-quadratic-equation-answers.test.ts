import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 이차방정식 (T306) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.qeq.discriminant/c1": 13,
  "m.h1.qeq.discriminant/c2": [
    "서로 다른 두 허근"
  ],
  "m.h1.qeq.discriminant/c3": 9,
  "m.h1.qeq.discriminant/p1": 1,
  "m.h1.qeq.discriminant/p2": 5,
  "m.h1.qeq.discriminant/r1": [
    "서로 다른 두 허근"
  ],
  "m.h1.qeq.discriminant/r2": 9,
  "m.h1.qeq.discriminant/r3": 9,
  "m.h1.qeq.discriminant/a1": -1,
  "m.h1.qeq.discriminant/a2": 3,
  "m.h1.qeq.discriminant/a3": 6,
  "m.h1.qeq.discriminant/a4": 5,
  "m.h1.qeq.discriminant/a5": [
    "서로 다른 두 실근을 가진다"
  ],
  "m.h1.qeq.discriminant/d1": 49,
  "m.h1.qeq.discriminant/d2": 6,
  "m.h1.qeq.discriminant/g1-1": -36,
  "m.h1.qeq.discriminant/g1-2": 1,
  "m.h1.qeq.discriminant/g1-3": 2,
  "m.h1.qeq.discriminant/g2-1": 2,
  "m.h1.qeq.discriminant/g2-2": 3,
  "m.h1.qeq.discriminant/g2-3": 10,
  "m.h1.qeq.discriminant/g3-1": 12,
  "m.h1.qeq.discriminant/g3-2": 1,
  "m.h1.qeq.discriminant/g3-3": 0,
  "m.h1.qeq.vieta/c1": 7,
  "m.h1.qeq.vieta/c2": [
    -5,
    2
  ],
  "m.h1.qeq.vieta/c3": 13,
  "m.h1.qeq.vieta/p1": 13,
  "m.h1.qeq.vieta/p2": [
    -5,
    3
  ],
  "m.h1.qeq.vieta/r1": 4,
  "m.h1.qeq.vieta/r2": 54,
  "m.h1.qeq.vieta/r3": 2,
  "m.h1.qeq.vieta/a1": 52,
  "m.h1.qeq.vieta/a2": 18,
  "m.h1.qeq.vieta/a3": 7,
  "m.h1.qeq.vieta/a4": 6,
  "m.h1.qeq.vieta/a5": -11,
  "m.h1.qeq.vieta/d1": -7,
  "m.h1.qeq.vieta/d2": 47,
  "m.h1.qeq.vieta/g1-1": 20,
  "m.h1.qeq.vieta/g1-2": 16,
  "m.h1.qeq.vieta/g1-3": 10,
  "m.h1.qeq.vieta/g2-1": 4,
  "m.h1.qeq.vieta/g2-2": -4,
  "m.h1.qeq.vieta/g2-3": 24,
  "m.h1.qeq.vieta/g3-1": 11,
  "m.h1.qeq.vieta/g3-2": 2,
  "m.h1.qeq.vieta/g3-3": 128,
  "m.h1.qeq.build/c1": -13,
  "m.h1.qeq.build/c2": 5,
  "m.h1.qeq.build/c3": [
    "$x^2 - 4x + 7 = 0$"
  ],
  "m.h1.qeq.build/p1": -3,
  "m.h1.qeq.build/p2": 10,
  "m.h1.qeq.build/r1": 24,
  "m.h1.qeq.build/r2": 8,
  "m.h1.qeq.build/r3": 1,
  "m.h1.qeq.build/a1": 4,
  "m.h1.qeq.build/a2": 0,
  "m.h1.qeq.build/a3": -4,
  "m.h1.qeq.build/a4": 2,
  "m.h1.qeq.build/a5": 2,
  "m.h1.qeq.build/d1": 3,
  "m.h1.qeq.build/d2": 5,
  "m.h1.qeq.build/g1-1": -3,
  "m.h1.qeq.build/g1-2": -8,
  "m.h1.qeq.build/g1-3": 3,
  "m.h1.qeq.build/g2-1": 1,
  "m.h1.qeq.build/g2-2": -4,
  "m.h1.qeq.build/g2-3": -3,
  "m.h1.qeq.build/g3-1": 2,
  "m.h1.qeq.build/g3-2": 19,
  "m.h1.qeq.build/g3-3": 9,
  "m.h1.qeq.build/g4-1": 37,
  "m.h1.qeq.build/g4-2": -1,
  "m.h1.qeq.build/g4-3": 2,
  "m.h1.ut.quadratic-equation/r1-01": -11,
  "m.h1.ut.quadratic-equation/r1-02": [
    "서로 다른 두 실근"
  ],
  "m.h1.ut.quadratic-equation/r1-03": 16,
  "m.h1.ut.quadratic-equation/r1-04": 8,
  "m.h1.ut.quadratic-equation/r1-05": [
    2,
    3
  ],
  "m.h1.ut.quadratic-equation/r1-06": 12,
  "m.h1.ut.quadratic-equation/r1-07": 19,
  "m.h1.ut.quadratic-equation/r1-08": 13,
  "m.h1.ut.quadratic-equation/r1-09": 2,
  "m.h1.ut.quadratic-equation/r1-10": 32,
  "m.h1.ut.quadratic-equation/r1-11": 7,
  "m.h1.ut.quadratic-equation/r1-12": 40,
  "m.h1.ut.quadratic-equation/r1-13": 6,
  "m.h1.ut.quadratic-equation/r1-14": 9,
  "m.h1.ut.quadratic-equation/r1-15": 3,
  "m.h1.ut.quadratic-equation/r1-16": -5,
  "m.h1.ut.quadratic-equation/r1-17": 13,
  "m.h1.ut.quadratic-equation/r1-18": -18,
  "m.h1.ut.quadratic-equation/r1-19": 5,
  "m.h1.ut.quadratic-equation/r1-20": 13,
  "m.h1.ut.quadratic-equation/r1-21": -8,
  "m.h1.ut.quadratic-equation/r1-22": 1,
  "m.h1.ut.quadratic-equation/r1-23": 128,
  "m.h1.ut.quadratic-equation/r1-24": -1,
  "m.h1.ut.quadratic-equation/r1-25": -1024,
  "m.h1.ut.quadratic-equation/r2-01": -12,
  "m.h1.ut.quadratic-equation/r2-02": [
    "서로 다른 두 실근"
  ],
  "m.h1.ut.quadratic-equation/r2-03": 25,
  "m.h1.ut.quadratic-equation/r2-04": -8,
  "m.h1.ut.quadratic-equation/r2-05": [
    3,
    2
  ],
  "m.h1.ut.quadratic-equation/r2-06": 30,
  "m.h1.ut.quadratic-equation/r2-07": 13,
  "m.h1.ut.quadratic-equation/r2-08": 17,
  "m.h1.ut.quadratic-equation/r2-09": 2,
  "m.h1.ut.quadratic-equation/r2-10": 64,
  "m.h1.ut.quadratic-equation/r2-11": 8,
  "m.h1.ut.quadratic-equation/r2-12": 162,
  "m.h1.ut.quadratic-equation/r2-13": 0,
  "m.h1.ut.quadratic-equation/r2-14": -4,
  "m.h1.ut.quadratic-equation/r2-15": 4,
  "m.h1.ut.quadratic-equation/r2-16": -3,
  "m.h1.ut.quadratic-equation/r2-17": 19,
  "m.h1.ut.quadratic-equation/r2-18": -11,
  "m.h1.ut.quadratic-equation/r2-19": 10,
  "m.h1.ut.quadratic-equation/r2-20": 17,
  "m.h1.ut.quadratic-equation/r2-21": -8,
  "m.h1.ut.quadratic-equation/r2-22": 5,
  "m.h1.ut.quadratic-equation/r2-23": 54,
  "m.h1.ut.quadratic-equation/r2-24": -1,
  "m.h1.ut.quadratic-equation/r2-25": 8192,
  "m.h1.ut.quadratic-equation/r3-01": -20,
  "m.h1.ut.quadratic-equation/r3-02": [
    "서로 다른 두 실근"
  ],
  "m.h1.ut.quadratic-equation/r3-03": 36,
  "m.h1.ut.quadratic-equation/r3-04": 11,
  "m.h1.ut.quadratic-equation/r3-05": [
    -4,
    3
  ],
  "m.h1.ut.quadratic-equation/r3-06": 15,
  "m.h1.ut.quadratic-equation/r3-07": 1,
  "m.h1.ut.quadratic-equation/r3-08": 13,
  "m.h1.ut.quadratic-equation/r3-09": 1,
  "m.h1.ut.quadratic-equation/r3-10": 108,
  "m.h1.ut.quadratic-equation/r3-11": 9,
  "m.h1.ut.quadratic-equation/r3-12": 50,
  "m.h1.ut.quadratic-equation/r3-13": 10,
  "m.h1.ut.quadratic-equation/r3-14": -4,
  "m.h1.ut.quadratic-equation/r3-15": 5,
  "m.h1.ut.quadratic-equation/r3-16": -7,
  "m.h1.ut.quadratic-equation/r3-17": 147,
  "m.h1.ut.quadratic-equation/r3-18": -27,
  "m.h1.ut.quadratic-equation/r3-19": 19,
  "m.h1.ut.quadratic-equation/r3-20": 20,
  "m.h1.ut.quadratic-equation/r3-21": -16,
  "m.h1.ut.quadratic-equation/r3-22": 1,
  "m.h1.ut.quadratic-equation/r3-23": 250,
  "m.h1.ut.quadratic-equation/r3-24": -1,
  "m.h1.ut.quadratic-equation/r3-25": -65536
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
for (const id of ["m.h1.qeq.discriminant", "m.h1.qeq.vieta", "m.h1.qeq.build"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.quadratic-equation");
if (!ut) throw new Error("m.h1.ut.quadratic-equation 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 이차방정식 (T306) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

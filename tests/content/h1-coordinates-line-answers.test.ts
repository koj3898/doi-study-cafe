import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 평면좌표와 직선 (T312) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.crd.distance/c1": 5,
  "m.h1.crd.distance/c2": 10,
  "m.h1.crd.distance/c3": 13,
  "m.h1.crd.distance/p1": 25,
  "m.h1.crd.distance/p2": 5,
  "m.h1.crd.distance/r1": 10,
  "m.h1.crd.distance/r2": 13,
  "m.h1.crd.distance/r3": 1000,
  "m.h1.crd.distance/a1": 2,
  "m.h1.crd.distance/a2": [
    9,
    2
  ],
  "m.h1.crd.distance/a3": [
    "직각이등변삼각형"
  ],
  "m.h1.crd.distance/a4": 7,
  "m.h1.crd.distance/a5": 8,
  "m.h1.crd.distance/d1": 11,
  "m.h1.crd.distance/d2": [
    130,
    9
  ],
  "m.h1.crd.distance/g1-1": 10,
  "m.h1.crd.distance/g1-2": 14,
  "m.h1.crd.distance/g1-3": 16,
  "m.h1.crd.distance/g2-1": 8,
  "m.h1.crd.distance/g2-2": 5,
  "m.h1.crd.distance/g2-3": 4,
  "m.h1.crd.distance/g3-1": 48,
  "m.h1.crd.distance/g3-2": 0,
  "m.h1.crd.distance/g3-3": 4,
  "m.h1.crd.division/c1": 4,
  "m.h1.crd.division/c2": 6,
  "m.h1.crd.division/c3": 2,
  "m.h1.crd.division/p1": 6,
  "m.h1.crd.division/p2": 15,
  "m.h1.crd.division/r1": 6,
  "m.h1.crd.division/r2": 5,
  "m.h1.crd.division/r3": 4,
  "m.h1.crd.division/a1": 7,
  "m.h1.crd.division/a2": 4,
  "m.h1.crd.division/a3": 9,
  "m.h1.crd.division/a4": 8,
  "m.h1.crd.division/a5": 1,
  "m.h1.crd.division/d1": 6,
  "m.h1.crd.division/d2": 11,
  "m.h1.crd.division/g1-1": 7,
  "m.h1.crd.division/g1-2": -1,
  "m.h1.crd.division/g1-3": 3,
  "m.h1.crd.division/g2-1": [
    1,
    2
  ],
  "m.h1.crd.division/g2-2": 10,
  "m.h1.crd.division/g2-3": 13,
  "m.h1.crd.division/g3-1": 4,
  "m.h1.crd.division/g3-2": 8,
  "m.h1.crd.division/g3-3": 7,
  "m.h1.crd.line/c1": [
    1,
    2
  ],
  "m.h1.crd.line/c2": [
    "$x = 3$"
  ],
  "m.h1.crd.line/c3": 3,
  "m.h1.crd.line/p1": [
    -1,
    3
  ],
  "m.h1.crd.line/p2": 4,
  "m.h1.crd.line/r1": 10,
  "m.h1.crd.line/r2": 12,
  "m.h1.crd.line/r3": [
    1,
    4
  ],
  "m.h1.crd.line/a1": 5,
  "m.h1.crd.line/a2": 8,
  "m.h1.crd.line/a3": 6,
  "m.h1.crd.line/a4": 5,
  "m.h1.crd.line/a5": [
    2,
    3
  ],
  "m.h1.crd.line/d1": [
    3,
    2
  ],
  "m.h1.crd.line/d2": 1,
  "m.h1.crd.line/g1-1": -2,
  "m.h1.crd.line/g1-2": 6,
  "m.h1.crd.line/g1-3": 2,
  "m.h1.crd.line/g2-1": [
    5,
    2
  ],
  "m.h1.crd.line/g2-2": 2,
  "m.h1.crd.line/g2-3": -1,
  "m.h1.crd.line/g3-1": -8,
  "m.h1.crd.line/g3-2": 3,
  "m.h1.crd.line/g3-3": 2,
  "m.h1.crd.line/g4-1": 12,
  "m.h1.crd.line/g4-2": 1,
  "m.h1.crd.line/g4-3": 3,
  "m.h1.ut.coordinates-line/r1-01": 10,
  "m.h1.ut.coordinates-line/r1-02": 34,
  "m.h1.ut.coordinates-line/r1-03": 7,
  "m.h1.ut.coordinates-line/r1-04": 7,
  "m.h1.ut.coordinates-line/r1-05": 6,
  "m.h1.ut.coordinates-line/r1-06": 3,
  "m.h1.ut.coordinates-line/r1-07": [
    -1,
    2
  ],
  "m.h1.ut.coordinates-line/r1-08": [
    3,
    2
  ],
  "m.h1.ut.coordinates-line/r1-09": 2,
  "m.h1.ut.coordinates-line/r1-10": [
    25,
    2
  ],
  "m.h1.ut.coordinates-line/r1-11": 3,
  "m.h1.ut.coordinates-line/r1-12": [
    1,
    2
  ],
  "m.h1.ut.coordinates-line/r1-13": 8,
  "m.h1.ut.coordinates-line/r1-14": -6,
  "m.h1.ut.coordinates-line/r1-15": 13000,
  "m.h1.ut.coordinates-line/r1-16": 5,
  "m.h1.ut.coordinates-line/r1-17": 10,
  "m.h1.ut.coordinates-line/r1-18": 8,
  "m.h1.ut.coordinates-line/r1-19": 9,
  "m.h1.ut.coordinates-line/r1-20": 13,
  "m.h1.ut.coordinates-line/r1-21": 29,
  "m.h1.ut.coordinates-line/r1-22": 2,
  "m.h1.ut.coordinates-line/r1-23": 9,
  "m.h1.ut.coordinates-line/r1-24": 8,
  "m.h1.ut.coordinates-line/r1-25": [
    2,
    3
  ],
  "m.h1.ut.coordinates-line/r2-01": 13,
  "m.h1.ut.coordinates-line/r2-02": 41,
  "m.h1.ut.coordinates-line/r2-03": 0,
  "m.h1.ut.coordinates-line/r2-04": 1,
  "m.h1.ut.coordinates-line/r2-05": 5,
  "m.h1.ut.coordinates-line/r2-06": -2,
  "m.h1.ut.coordinates-line/r2-07": [
    1,
    3
  ],
  "m.h1.ut.coordinates-line/r2-08": -3,
  "m.h1.ut.coordinates-line/r2-09": 1,
  "m.h1.ut.coordinates-line/r2-10": 25,
  "m.h1.ut.coordinates-line/r2-11": 2,
  "m.h1.ut.coordinates-line/r2-12": 5,
  "m.h1.ut.coordinates-line/r2-13": 3,
  "m.h1.ut.coordinates-line/r2-14": 6,
  "m.h1.ut.coordinates-line/r2-15": 14000,
  "m.h1.ut.coordinates-line/r2-16": 10,
  "m.h1.ut.coordinates-line/r2-17": 20,
  "m.h1.ut.coordinates-line/r2-18": -5,
  "m.h1.ut.coordinates-line/r2-19": 4,
  "m.h1.ut.coordinates-line/r2-20": 29,
  "m.h1.ut.coordinates-line/r2-21": 28,
  "m.h1.ut.coordinates-line/r2-22": 4,
  "m.h1.ut.coordinates-line/r2-23": 12,
  "m.h1.ut.coordinates-line/r2-24": 7,
  "m.h1.ut.coordinates-line/r2-25": 4,
  "m.h1.ut.coordinates-line/r3-01": 25,
  "m.h1.ut.coordinates-line/r3-02": 61,
  "m.h1.ut.coordinates-line/r3-03": 8,
  "m.h1.ut.coordinates-line/r3-04": 0,
  "m.h1.ut.coordinates-line/r3-05": 4,
  "m.h1.ut.coordinates-line/r3-06": [
    1,
    2
  ],
  "m.h1.ut.coordinates-line/r3-07": -4,
  "m.h1.ut.coordinates-line/r3-08": 4,
  "m.h1.ut.coordinates-line/r3-09": 0,
  "m.h1.ut.coordinates-line/r3-10": 20,
  "m.h1.ut.coordinates-line/r3-11": 4,
  "m.h1.ut.coordinates-line/r3-12": -4,
  "m.h1.ut.coordinates-line/r3-13": [
    1,
    3
  ],
  "m.h1.ut.coordinates-line/r3-14": 2,
  "m.h1.ut.coordinates-line/r3-15": 15800,
  "m.h1.ut.coordinates-line/r3-16": 13,
  "m.h1.ut.coordinates-line/r3-17": 34,
  "m.h1.ut.coordinates-line/r3-18": 2,
  "m.h1.ut.coordinates-line/r3-19": [
    8,
    3
  ],
  "m.h1.ut.coordinates-line/r3-20": 58,
  "m.h1.ut.coordinates-line/r3-21": 46,
  "m.h1.ut.coordinates-line/r3-22": [
    8,
    3
  ],
  "m.h1.ut.coordinates-line/r3-23": 10,
  "m.h1.ut.coordinates-line/r3-24": 5,
  "m.h1.ut.coordinates-line/r3-25": -2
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
for (const id of ["m.h1.crd.distance", "m.h1.crd.division", "m.h1.crd.line"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.coordinates-line");
if (!ut) throw new Error("m.h1.ut.coordinates-line 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 평면좌표와 직선 (T312) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

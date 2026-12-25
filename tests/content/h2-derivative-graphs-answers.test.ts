import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 도함수의 활용 (1) (T328) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.dg.tangent/c1": 2,
  "m.h2.dg.tangent/c2": -4,
  "m.h2.dg.tangent/c3": 2,
  "m.h2.dg.tangent/p1": -3,
  "m.h2.dg.tangent/p2": [
    "y − f(a) = f′(a)(x − a)"
  ],
  "m.h2.dg.tangent/r1": 2,
  "m.h2.dg.tangent/r2": 4,
  "m.h2.dg.tangent/r3": 6,
  "m.h2.dg.tangent/a1": -9,
  "m.h2.dg.tangent/a2": 2,
  "m.h2.dg.tangent/a3": 0,
  "m.h2.dg.tangent/a4": 1,
  "m.h2.dg.tangent/a5": -2,
  "m.h2.dg.tangent/d1": -1,
  "m.h2.dg.tangent/d2": 3,
  "m.h2.dg.tangent/g1-1": 3,
  "m.h2.dg.tangent/g1-2": -12,
  "m.h2.dg.tangent/g1-3": 8,
  "m.h2.dg.tangent/g2-1": -1,
  "m.h2.dg.tangent/g2-2": -1,
  "m.h2.dg.tangent/g2-3": 1,
  "m.h2.dg.tangent/g3-1": 1,
  "m.h2.dg.tangent/g3-2": 2,
  "m.h2.dg.tangent/g3-3": -4,
  "m.h2.dg.mvt/c1": 2,
  "m.h2.dg.mvt/c2": 2,
  "m.h2.dg.mvt/c3": [
    "두 끝점을 잇는 직선과 기울기가 같은 접선이 구간 안에 있다"
  ],
  "m.h2.dg.mvt/p1": 2,
  "m.h2.dg.mvt/p2": [
    "x = 0 에서 미분가능하지 않아서"
  ],
  "m.h2.dg.mvt/r1": 90,
  "m.h2.dg.mvt/r2": 100,
  "m.h2.dg.mvt/r3": 2,
  "m.h2.dg.mvt/a1": 1,
  "m.h2.dg.mvt/a2": 3,
  "m.h2.dg.mvt/a3": 2,
  "m.h2.dg.mvt/a4": 3,
  "m.h2.dg.mvt/a5": 7,
  "m.h2.dg.mvt/d1": 18,
  "m.h2.dg.mvt/d2": 5,
  "m.h2.dg.mvt/g1-1": 3,
  "m.h2.dg.mvt/g1-2": 2,
  "m.h2.dg.mvt/g1-3": 6,
  "m.h2.dg.mvt/g2-1": 2,
  "m.h2.dg.mvt/g2-2": 1,
  "m.h2.dg.mvt/g2-3": 3,
  "m.h2.dg.mvt/g3-1": 13,
  "m.h2.dg.mvt/g3-2": 2,
  "m.h2.dg.mvt/g3-3": 3,
  "m.h2.dg.extrema/c1": 2,
  "m.h2.dg.extrema/c2": 2,
  "m.h2.dg.extrema/c3": 1,
  "m.h2.dg.extrema/p1": [
    "극값을 갖지 않는다"
  ],
  "m.h2.dg.extrema/p2": 1,
  "m.h2.dg.extrema/r1": 2,
  "m.h2.dg.extrema/r2": 5,
  "m.h2.dg.extrema/r3": 27,
  "m.h2.dg.extrema/a1": 7,
  "m.h2.dg.extrema/a2": 1,
  "m.h2.dg.extrema/a3": 6,
  "m.h2.dg.extrema/a4": [
    "증가하다가 x = −1 에서 극대, 감소하다가 x = 1 에서 극소, 다시 증가한다"
  ],
  "m.h2.dg.extrema/a5": 20,
  "m.h2.dg.extrema/d1": -20,
  "m.h2.dg.extrema/d2": 4,
  "m.h2.dg.extrema/g1-1": 4,
  "m.h2.dg.extrema/g1-2": 1,
  "m.h2.dg.extrema/g1-3": 0,
  "m.h2.dg.extrema/g2-1": 3,
  "m.h2.dg.extrema/g2-2": 4,
  "m.h2.dg.extrema/g2-3": 27,
  "m.h2.dg.extrema/g3-1": 3,
  "m.h2.dg.extrema/g3-2": 3,
  "m.h2.dg.extrema/g3-3": 27,
  "m.h2.dg.extrema/g4-1": -32,
  "m.h2.dg.extrema/g4-2": 7,
  "m.h2.dg.extrema/g4-3": 2,
  "m.h2.ut.dgraph/r1-01": 12,
  "m.h2.ut.dgraph/r1-02": 2,
  "m.h2.ut.dgraph/r1-03": 1,
  "m.h2.ut.dgraph/r1-04": 3,
  "m.h2.ut.dgraph/r1-05": 16,
  "m.h2.ut.dgraph/r1-06": [
    "f(x) = (x − 1)³, a = 1"
  ],
  "m.h2.ut.dgraph/r1-07": 8,
  "m.h2.ut.dgraph/r1-08": 2,
  "m.h2.ut.dgraph/r1-09": 2,
  "m.h2.ut.dgraph/r1-10": [
    4,
    3
  ],
  "m.h2.ut.dgraph/r1-11": -3,
  "m.h2.ut.dgraph/r1-12": -1,
  "m.h2.ut.dgraph/r1-13": 4,
  "m.h2.ut.dgraph/r1-14": 1,
  "m.h2.ut.dgraph/r1-15": 20,
  "m.h2.ut.dgraph/r1-16": -2,
  "m.h2.ut.dgraph/r1-17": 6,
  "m.h2.ut.dgraph/r1-18": 3,
  "m.h2.ut.dgraph/r1-19": 144,
  "m.h2.ut.dgraph/r1-20": 5,
  "m.h2.ut.dgraph/r1-21": 2,
  "m.h2.ut.dgraph/r1-22": 8,
  "m.h2.ut.dgraph/r1-23": -16,
  "m.h2.ut.dgraph/r1-24": 2,
  "m.h2.ut.dgraph/r1-25": -27,
  "m.h2.ut.dgraph/r2-01": 11,
  "m.h2.ut.dgraph/r2-02": [
    7,
    4
  ],
  "m.h2.ut.dgraph/r2-03": 4,
  "m.h2.ut.dgraph/r2-04": 4,
  "m.h2.ut.dgraph/r2-05": 1,
  "m.h2.ut.dgraph/r2-06": [
    "극대이다"
  ],
  "m.h2.ut.dgraph/r2-07": 3,
  "m.h2.ut.dgraph/r2-08": -3,
  "m.h2.ut.dgraph/r2-09": [
    4,
    3
  ],
  "m.h2.ut.dgraph/r2-10": 8,
  "m.h2.ut.dgraph/r2-11": 2,
  "m.h2.ut.dgraph/r2-12": 2,
  "m.h2.ut.dgraph/r2-13": 32,
  "m.h2.ut.dgraph/r2-14": 12,
  "m.h2.ut.dgraph/r2-15": 0,
  "m.h2.ut.dgraph/r2-16": [
    25,
    4
  ],
  "m.h2.ut.dgraph/r2-17": -2,
  "m.h2.ut.dgraph/r2-18": 10,
  "m.h2.ut.dgraph/r2-19": 32,
  "m.h2.ut.dgraph/r2-20": 0,
  "m.h2.ut.dgraph/r2-21": 16,
  "m.h2.ut.dgraph/r2-22": 2,
  "m.h2.ut.dgraph/r2-23": 2,
  "m.h2.ut.dgraph/r2-24": 0,
  "m.h2.ut.dgraph/r2-25": -1,
  "m.h2.ut.dgraph/r3-01": 3,
  "m.h2.ut.dgraph/r3-02": 4,
  "m.h2.ut.dgraph/r3-03": 2,
  "m.h2.ut.dgraph/r3-04": -2,
  "m.h2.ut.dgraph/r3-05": -16,
  "m.h2.ut.dgraph/r3-06": [
    "실수 전체에서 증가한다"
  ],
  "m.h2.ut.dgraph/r3-07": 8,
  "m.h2.ut.dgraph/r3-08": 2,
  "m.h2.ut.dgraph/r3-09": -1,
  "m.h2.ut.dgraph/r3-10": [
    -1,
    2
  ],
  "m.h2.ut.dgraph/r3-11": 4,
  "m.h2.ut.dgraph/r3-12": 3,
  "m.h2.ut.dgraph/r3-13": 32,
  "m.h2.ut.dgraph/r3-14": 12,
  "m.h2.ut.dgraph/r3-15": 81,
  "m.h2.ut.dgraph/r3-16": [
    1,
    4
  ],
  "m.h2.ut.dgraph/r3-17": 32,
  "m.h2.ut.dgraph/r3-18": 4,
  "m.h2.ut.dgraph/r3-19": 16,
  "m.h2.ut.dgraph/r3-20": 0,
  "m.h2.ut.dgraph/r3-21": 17,
  "m.h2.ut.dgraph/r3-22": 2,
  "m.h2.ut.dgraph/r3-23": -81,
  "m.h2.ut.dgraph/r3-24": 4,
  "m.h2.ut.dgraph/r3-25": -16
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
for (const id of ["m.h2.dg.tangent", "m.h2.dg.extrema", "m.h2.dg.mvt"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.dgraph");
if (!ut) throw new Error("m.h2.ut.dgraph 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 도함수의 활용 (1) (T328) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 여러 가지 부등식 (T309) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.ineq.linear/c1": 3,
  "m.h1.ineq.linear/c2": 2,
  "m.h1.ineq.linear/c3": [
    "해가 없다"
  ],
  "m.h1.ineq.linear/p1": 12,
  "m.h1.ineq.linear/p2": 7,
  "m.h1.ineq.linear/r1": 5,
  "m.h1.ineq.linear/r2": 25,
  "m.h1.ineq.linear/r3": 25,
  "m.h1.ineq.linear/a1": 11,
  "m.h1.ineq.linear/a2": 1,
  "m.h1.ineq.linear/a3": 2,
  "m.h1.ineq.linear/a4": 6,
  "m.h1.ineq.linear/a5": [
    "$x < -\\frac{2}{a}$"
  ],
  "m.h1.ineq.linear/d1": 0,
  "m.h1.ineq.linear/d2": 7,
  "m.h1.ineq.linear/g1-1": 6,
  "m.h1.ineq.linear/g1-2": 7,
  "m.h1.ineq.linear/g1-3": 4,
  "m.h1.ineq.linear/g2-1": 7,
  "m.h1.ineq.linear/g2-2": 3,
  "m.h1.ineq.linear/g2-3": 12,
  "m.h1.ineq.linear/g3-1": 3,
  "m.h1.ineq.linear/g3-2": -2,
  "m.h1.ineq.linear/g3-3": 2,
  "m.h1.ineq.abs/c1": 5,
  "m.h1.ineq.abs/c2": 3,
  "m.h1.ineq.abs/c3": 3,
  "m.h1.ineq.abs/p1": 3,
  "m.h1.ineq.abs/p2": 6,
  "m.h1.ineq.abs/r1": 205,
  "m.h1.ineq.abs/r2": 11,
  "m.h1.ineq.abs/r3": 7,
  "m.h1.ineq.abs/a1": 2,
  "m.h1.ineq.abs/a2": 6,
  "m.h1.ineq.abs/a3": 0,
  "m.h1.ineq.abs/a4": 6,
  "m.h1.ineq.abs/a5": 4,
  "m.h1.ineq.abs/d1": 2,
  "m.h1.ineq.abs/d2": 5,
  "m.h1.ineq.abs/g1-1": 9,
  "m.h1.ineq.abs/g1-2": 9,
  "m.h1.ineq.abs/g1-3": 6,
  "m.h1.ineq.abs/g2-1": 2,
  "m.h1.ineq.abs/g2-2": 4,
  "m.h1.ineq.abs/g2-3": 7,
  "m.h1.ineq.abs/g3-1": 3,
  "m.h1.ineq.abs/g3-2": 5,
  "m.h1.ineq.abs/g3-3": 6,
  "m.h1.ineq.quad/c1": 2,
  "m.h1.ineq.quad/c2": 4,
  "m.h1.ineq.quad/c3": [
    "모든 실수"
  ],
  "m.h1.ineq.quad/p1": 7,
  "m.h1.ineq.quad/p2": -5,
  "m.h1.ineq.quad/r1": 4,
  "m.h1.ineq.quad/r2": 6,
  "m.h1.ineq.quad/r3": 7,
  "m.h1.ineq.quad/a1": 4,
  "m.h1.ineq.quad/a2": 5,
  "m.h1.ineq.quad/a3": [
    4,
    3
  ],
  "m.h1.ineq.quad/a4": 3,
  "m.h1.ineq.quad/a5": 3,
  "m.h1.ineq.quad/d1": 5,
  "m.h1.ineq.quad/d2": 1,
  "m.h1.ineq.quad/g1-1": 4,
  "m.h1.ineq.quad/g1-2": -2,
  "m.h1.ineq.quad/g1-3": 0,
  "m.h1.ineq.quad/g2-1": 0,
  "m.h1.ineq.quad/g2-2": 5,
  "m.h1.ineq.quad/g2-3": 3,
  "m.h1.ineq.quad/g3-1": 4,
  "m.h1.ineq.quad/g3-2": 3,
  "m.h1.ineq.quad/g3-3": 5,
  "m.h1.ineq.quad/g4-1": 6,
  "m.h1.ineq.quad/g4-2": 4,
  "m.h1.ineq.quad/g4-3": 5,
  "m.h1.ut.inequalities/r1-01": 5,
  "m.h1.ut.inequalities/r1-02": 2,
  "m.h1.ut.inequalities/r1-03": 7,
  "m.h1.ut.inequalities/r1-04": 2,
  "m.h1.ut.inequalities/r1-05": 3,
  "m.h1.ut.inequalities/r1-06": 6,
  "m.h1.ut.inequalities/r1-07": [
    "모든 실수"
  ],
  "m.h1.ut.inequalities/r1-08": -13,
  "m.h1.ut.inequalities/r1-09": 15,
  "m.h1.ut.inequalities/r1-10": 2,
  "m.h1.ut.inequalities/r1-11": 7,
  "m.h1.ut.inequalities/r1-12": 4,
  "m.h1.ut.inequalities/r1-13": 7,
  "m.h1.ut.inequalities/r1-14": 6,
  "m.h1.ut.inequalities/r1-15": 3,
  "m.h1.ut.inequalities/r1-16": [
    3,
    2
  ],
  "m.h1.ut.inequalities/r1-17": 5,
  "m.h1.ut.inequalities/r1-18": 15,
  "m.h1.ut.inequalities/r1-19": 6,
  "m.h1.ut.inequalities/r1-20": 21,
  "m.h1.ut.inequalities/r1-21": 5,
  "m.h1.ut.inequalities/r1-22": 6,
  "m.h1.ut.inequalities/r1-23": 7,
  "m.h1.ut.inequalities/r1-24": 5,
  "m.h1.ut.inequalities/r1-25": 4,
  "m.h1.ut.inequalities/r2-01": 5,
  "m.h1.ut.inequalities/r2-02": 4,
  "m.h1.ut.inequalities/r2-03": 9,
  "m.h1.ut.inequalities/r2-04": 6,
  "m.h1.ut.inequalities/r2-05": 5,
  "m.h1.ut.inequalities/r2-06": 6,
  "m.h1.ut.inequalities/r2-07": [
    "해가 없다"
  ],
  "m.h1.ut.inequalities/r2-08": -1,
  "m.h1.ut.inequalities/r2-09": 19,
  "m.h1.ut.inequalities/r2-10": 1,
  "m.h1.ut.inequalities/r2-11": 10,
  "m.h1.ut.inequalities/r2-12": 6,
  "m.h1.ut.inequalities/r2-13": 3,
  "m.h1.ut.inequalities/r2-14": 2,
  "m.h1.ut.inequalities/r2-15": -1,
  "m.h1.ut.inequalities/r2-16": [
    5,
    6
  ],
  "m.h1.ut.inequalities/r2-17": 7,
  "m.h1.ut.inequalities/r2-18": 4,
  "m.h1.ut.inequalities/r2-19": 7,
  "m.h1.ut.inequalities/r2-20": 13,
  "m.h1.ut.inequalities/r2-21": 5,
  "m.h1.ut.inequalities/r2-22": 12,
  "m.h1.ut.inequalities/r2-23": 9,
  "m.h1.ut.inequalities/r2-24": 7,
  "m.h1.ut.inequalities/r2-25": 8,
  "m.h1.ut.inequalities/r3-01": 9,
  "m.h1.ut.inequalities/r3-02": 4,
  "m.h1.ut.inequalities/r3-03": 11,
  "m.h1.ut.inequalities/r3-04": 4,
  "m.h1.ut.inequalities/r3-05": 4,
  "m.h1.ut.inequalities/r3-06": 6,
  "m.h1.ut.inequalities/r3-07": [
    "x ≠ 3 인 모든 실수"
  ],
  "m.h1.ut.inequalities/r3-08": -7,
  "m.h1.ut.inequalities/r3-09": 11,
  "m.h1.ut.inequalities/r3-10": 2,
  "m.h1.ut.inequalities/r3-11": 10,
  "m.h1.ut.inequalities/r3-12": 2,
  "m.h1.ut.inequalities/r3-13": 5,
  "m.h1.ut.inequalities/r3-14": 8,
  "m.h1.ut.inequalities/r3-15": -2,
  "m.h1.ut.inequalities/r3-16": [
    5,
    4
  ],
  "m.h1.ut.inequalities/r3-17": 4,
  "m.h1.ut.inequalities/r3-18": 14,
  "m.h1.ut.inequalities/r3-19": 9,
  "m.h1.ut.inequalities/r3-20": 41,
  "m.h1.ut.inequalities/r3-21": 3,
  "m.h1.ut.inequalities/r3-22": 2,
  "m.h1.ut.inequalities/r3-23": 11,
  "m.h1.ut.inequalities/r3-24": 6,
  "m.h1.ut.inequalities/r3-25": 9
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
for (const id of ["m.h1.ineq.linear", "m.h1.ineq.abs", "m.h1.ineq.quad"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.inequalities");
if (!ut) throw new Error("m.h1.ut.inequalities 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 여러 가지 부등식 (T309) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

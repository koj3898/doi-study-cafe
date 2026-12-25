import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 미분계수와 도함수 (T327) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.der.coef/c1": 4,
  "m.h2.der.coef/c2": 2,
  "m.h2.der.coef/c3": 3,
  "m.h2.der.coef/p1": 5,
  "m.h2.der.coef/p2": [
    "x = a 인 점에서의 접선의 기울기"
  ],
  "m.h2.der.coef/r1": 15,
  "m.h2.der.coef/r2": 30,
  "m.h2.der.coef/r3": 8,
  "m.h2.der.coef/a1": 6,
  "m.h2.der.coef/a2": 8,
  "m.h2.der.coef/a3": 3,
  "m.h2.der.coef/a4": 4,
  "m.h2.der.coef/a5": -7,
  "m.h2.der.coef/d1": 6,
  "m.h2.der.coef/d2": 12,
  "m.h2.der.coef/g1-1": 20,
  "m.h2.der.coef/g1-2": 12,
  "m.h2.der.coef/g1-3": 2,
  "m.h2.der.coef/g2-1": 5,
  "m.h2.der.coef/g2-2": 0,
  "m.h2.der.coef/g2-3": 0,
  "m.h2.der.coef/g3-1": 3,
  "m.h2.der.coef/g3-2": [
    -1,
    4
  ],
  "m.h2.der.coef/g3-3": [
    1,
    4
  ],
  "m.h2.der.diffcont/c1": [
    "연속이지만 미분가능하지 않다"
  ],
  "m.h2.der.diffcont/c2": 2,
  "m.h2.der.diffcont/c3": 2,
  "m.h2.der.diffcont/p1": -2,
  "m.h2.der.diffcont/p2": [
    "x = a 에서 연속이다"
  ],
  "m.h2.der.diffcont/r1": 4,
  "m.h2.der.diffcont/r2": 3,
  "m.h2.der.diffcont/r3": 10,
  "m.h2.der.diffcont/a1": -5,
  "m.h2.der.diffcont/a2": 2,
  "m.h2.der.diffcont/a3": 2,
  "m.h2.der.diffcont/a4": 0,
  "m.h2.der.diffcont/a5": 3,
  "m.h2.der.diffcont/d1": 1,
  "m.h2.der.diffcont/d2": 2,
  "m.h2.der.diffcont/g1-1": 5,
  "m.h2.der.diffcont/g1-2": -12,
  "m.h2.der.diffcont/g1-3": 3,
  "m.h2.der.diffcont/g2-1": 0,
  "m.h2.der.diffcont/g2-2": 3,
  "m.h2.der.diffcont/g2-3": 2,
  "m.h2.der.diffcont/g3-1": -1,
  "m.h2.der.diffcont/g3-2": 2,
  "m.h2.der.diffcont/g3-3": 8,
  "m.h2.der.rules/c1": 5,
  "m.h2.der.rules/c2": 8,
  "m.h2.der.rules/c3": 0,
  "m.h2.der.rules/p1": 3,
  "m.h2.der.rules/p2": [
    "f′(x)g(x) + f(x)g′(x)"
  ],
  "m.h2.der.rules/r1": 9,
  "m.h2.der.rules/r2": 12,
  "m.h2.der.rules/r3": 20,
  "m.h2.der.rules/a1": 2,
  "m.h2.der.rules/a2": 1,
  "m.h2.der.rules/a3": 6,
  "m.h2.der.rules/a4": 2,
  "m.h2.der.rules/a5": 7,
  "m.h2.der.rules/d1": 50,
  "m.h2.der.rules/d2": -1,
  "m.h2.der.rules/g1-1": 11,
  "m.h2.der.rules/g1-2": -1,
  "m.h2.der.rules/g1-3": -6,
  "m.h2.der.rules/g2-1": 11,
  "m.h2.der.rules/g2-2": 3,
  "m.h2.der.rules/g2-3": 9,
  "m.h2.der.rules/g3-1": 8,
  "m.h2.der.rules/g3-2": 4,
  "m.h2.der.rules/g3-3": 6,
  "m.h2.der.rules/g4-1": 4950,
  "m.h2.der.rules/g4-2": 10,
  "m.h2.der.rules/g4-3": 6,
  "m.h2.ut.derivatives/r1-01": 2,
  "m.h2.ut.derivatives/r1-02": 5,
  "m.h2.ut.derivatives/r1-03": [
    "x = −1 에서 좌미분계수와 우미분계수가 달라 미분가능하지 않다"
  ],
  "m.h2.ut.derivatives/r1-04": 32,
  "m.h2.ut.derivatives/r1-05": 5,
  "m.h2.ut.derivatives/r1-06": 6,
  "m.h2.ut.derivatives/r1-07": 5,
  "m.h2.ut.derivatives/r1-08": 1,
  "m.h2.ut.derivatives/r1-09": 11,
  "m.h2.ut.derivatives/r1-10": 2,
  "m.h2.ut.derivatives/r1-11": 2,
  "m.h2.ut.derivatives/r1-12": -1,
  "m.h2.ut.derivatives/r1-13": 8,
  "m.h2.ut.derivatives/r1-14": 12,
  "m.h2.ut.derivatives/r1-15": 2,
  "m.h2.ut.derivatives/r1-16": 1,
  "m.h2.ut.derivatives/r1-17": 7,
  "m.h2.ut.derivatives/r1-18": 2,
  "m.h2.ut.derivatives/r1-19": 30,
  "m.h2.ut.derivatives/r1-20": 0,
  "m.h2.ut.derivatives/r1-21": 2,
  "m.h2.ut.derivatives/r1-22": 3,
  "m.h2.ut.derivatives/r1-23": 0,
  "m.h2.ut.derivatives/r1-24": 45,
  "m.h2.ut.derivatives/r1-25": 7,
  "m.h2.ut.derivatives/r2-01": 4,
  "m.h2.ut.derivatives/r2-02": 5,
  "m.h2.ut.derivatives/r2-03": [
    "연속이지만 미분가능하지 않은 함수가 있다"
  ],
  "m.h2.ut.derivatives/r2-04": 6,
  "m.h2.ut.derivatives/r2-05": -4,
  "m.h2.ut.derivatives/r2-06": -4,
  "m.h2.ut.derivatives/r2-07": -3,
  "m.h2.ut.derivatives/r2-08": 4,
  "m.h2.ut.derivatives/r2-09": 3,
  "m.h2.ut.derivatives/r2-10": 3,
  "m.h2.ut.derivatives/r2-11": 8,
  "m.h2.ut.derivatives/r2-12": 7,
  "m.h2.ut.derivatives/r2-13": 10,
  "m.h2.ut.derivatives/r2-14": 6,
  "m.h2.ut.derivatives/r2-15": 7,
  "m.h2.ut.derivatives/r2-16": 4,
  "m.h2.ut.derivatives/r2-17": 2,
  "m.h2.ut.derivatives/r2-18": 5,
  "m.h2.ut.derivatives/r2-19": 10,
  "m.h2.ut.derivatives/r2-20": 36,
  "m.h2.ut.derivatives/r2-21": 1,
  "m.h2.ut.derivatives/r2-22": 4,
  "m.h2.ut.derivatives/r2-23": -5,
  "m.h2.ut.derivatives/r2-24": 10,
  "m.h2.ut.derivatives/r2-25": 1,
  "m.h2.ut.derivatives/r3-01": 2,
  "m.h2.ut.derivatives/r3-02": -2,
  "m.h2.ut.derivatives/r3-03": 1,
  "m.h2.ut.derivatives/r3-04": 12,
  "m.h2.ut.derivatives/r3-05": -2,
  "m.h2.ut.derivatives/r3-06": [
    5,
    2
  ],
  "m.h2.ut.derivatives/r3-07": 2,
  "m.h2.ut.derivatives/r3-08": -3,
  "m.h2.ut.derivatives/r3-09": 2,
  "m.h2.ut.derivatives/r3-10": -2,
  "m.h2.ut.derivatives/r3-11": 7,
  "m.h2.ut.derivatives/r3-12": 3,
  "m.h2.ut.derivatives/r3-13": 9,
  "m.h2.ut.derivatives/r3-14": 32,
  "m.h2.ut.derivatives/r3-15": -12,
  "m.h2.ut.derivatives/r3-16": [
    3,
    2
  ],
  "m.h2.ut.derivatives/r3-17": 1,
  "m.h2.ut.derivatives/r3-18": 0,
  "m.h2.ut.derivatives/r3-19": -3,
  "m.h2.ut.derivatives/r3-20": -2,
  "m.h2.ut.derivatives/r3-21": 8,
  "m.h2.ut.derivatives/r3-22": -6,
  "m.h2.ut.derivatives/r3-23": -3,
  "m.h2.ut.derivatives/r3-24": 28,
  "m.h2.ut.derivatives/r3-25": 27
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
for (const id of ["m.h2.der.coef", "m.h2.der.diffcont", "m.h2.der.rules"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.derivatives");
if (!ut) throw new Error("m.h2.ut.derivatives 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 미분계수와 도함수 (T327) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 이차방정식과 이차함수 (T307) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.qf.roots/c1": 5,
  "m.h1.qf.roots/c2": 4,
  "m.h1.qf.roots/c3": [
    "만나지 않는다"
  ],
  "m.h1.qf.roots/p1": 4,
  "m.h1.qf.roots/p2": 0,
  "m.h1.qf.roots/r1": 4,
  "m.h1.qf.roots/r2": 6,
  "m.h1.qf.roots/r3": 9,
  "m.h1.qf.roots/a1": -7,
  "m.h1.qf.roots/a2": 1,
  "m.h1.qf.roots/a3": -5,
  "m.h1.qf.roots/a4": -2,
  "m.h1.qf.roots/a5": [
    "모든 실수 x 에서 y > 0"
  ],
  "m.h1.qf.roots/d1": 2,
  "m.h1.qf.roots/d2": 5,
  "m.h1.qf.roots/g1-1": 6,
  "m.h1.qf.roots/g1-2": 6,
  "m.h1.qf.roots/g1-3": 2,
  "m.h1.qf.roots/g2-1": 5,
  "m.h1.qf.roots/g2-2": 4,
  "m.h1.qf.roots/g2-3": 1,
  "m.h1.qf.roots/g3-1": -1,
  "m.h1.qf.roots/g3-2": 3,
  "m.h1.qf.roots/g3-3": 0,
  "m.h1.qf.line/c1": 1,
  "m.h1.qf.line/c2": [
    "한 점에서 만난다(접한다)"
  ],
  "m.h1.qf.line/c3": -1,
  "m.h1.qf.line/p1": 0,
  "m.h1.qf.line/p2": 4,
  "m.h1.qf.line/r1": [
    "만나지 않는다"
  ],
  "m.h1.qf.line/r2": 5,
  "m.h1.qf.line/r3": 3,
  "m.h1.qf.line/a1": 2,
  "m.h1.qf.line/a2": -4,
  "m.h1.qf.line/a3": 3,
  "m.h1.qf.line/a4": -2,
  "m.h1.qf.line/a5": 80,
  "m.h1.qf.line/d1": 1,
  "m.h1.qf.line/d2": 3,
  "m.h1.qf.line/g1-1": -3,
  "m.h1.qf.line/g1-2": 0,
  "m.h1.qf.line/g1-3": 2,
  "m.h1.qf.line/g2-1": 4,
  "m.h1.qf.line/g2-2": 5,
  "m.h1.qf.line/g2-3": 2,
  "m.h1.qf.line/g3-1": 4,
  "m.h1.qf.line/g3-2": -8,
  "m.h1.qf.line/g3-3": [
    1,
    2
  ],
  "m.h1.qf.extreme/c1": 2,
  "m.h1.qf.extreme/c2": 6,
  "m.h1.qf.extreme/c3": 3,
  "m.h1.qf.extreme/p1": 4,
  "m.h1.qf.extreme/p2": 7,
  "m.h1.qf.extreme/r1": 50,
  "m.h1.qf.extreme/r2": 45,
  "m.h1.qf.extreme/r3": 5,
  "m.h1.qf.extreme/a1": 1,
  "m.h1.qf.extreme/a2": 4,
  "m.h1.qf.extreme/a3": [
    9,
    4
  ],
  "m.h1.qf.extreme/a4": 4,
  "m.h1.qf.extreme/a5": 36,
  "m.h1.qf.extreme/d1": 3,
  "m.h1.qf.extreme/d2": 2,
  "m.h1.qf.extreme/g1-1": 0,
  "m.h1.qf.extreme/g1-2": 2,
  "m.h1.qf.extreme/g1-3": 12,
  "m.h1.qf.extreme/g2-1": [
    4,
    5
  ],
  "m.h1.qf.extreme/g2-2": 50,
  "m.h1.qf.extreme/g2-3": 2,
  "m.h1.qf.extreme/g3-1": -2,
  "m.h1.qf.extreme/g3-2": 1,
  "m.h1.qf.extreme/g3-3": 5,
  "m.h1.qf.extreme/g4-1": 2,
  "m.h1.qf.extreme/g4-2": 6,
  "m.h1.qf.extreme/g4-3": 2,
  "m.h1.ut.quadratic-function/r1-01": 7,
  "m.h1.ut.quadratic-function/r1-02": 9,
  "m.h1.ut.quadratic-function/r1-03": [
    "만나지 않는다"
  ],
  "m.h1.ut.quadratic-function/r1-04": 2,
  "m.h1.ut.quadratic-function/r1-05": -4,
  "m.h1.ut.quadratic-function/r1-06": [
    "만나지 않는다"
  ],
  "m.h1.ut.quadratic-function/r1-07": -3,
  "m.h1.ut.quadratic-function/r1-08": -4,
  "m.h1.ut.quadratic-function/r1-09": 5,
  "m.h1.ut.quadratic-function/r1-10": 2,
  "m.h1.ut.quadratic-function/r1-11": 0,
  "m.h1.ut.quadratic-function/r1-12": -36,
  "m.h1.ut.quadratic-function/r1-13": 7,
  "m.h1.ut.quadratic-function/r1-14": 25,
  "m.h1.ut.quadratic-function/r1-15": 72,
  "m.h1.ut.quadratic-function/r1-16": 7,
  "m.h1.ut.quadratic-function/r1-17": 250,
  "m.h1.ut.quadratic-function/r1-18": -23,
  "m.h1.ut.quadratic-function/r1-19": -1,
  "m.h1.ut.quadratic-function/r1-20": 27,
  "m.h1.ut.quadratic-function/r1-21": 2,
  "m.h1.ut.quadratic-function/r1-22": 3,
  "m.h1.ut.quadratic-function/r1-23": 7,
  "m.h1.ut.quadratic-function/r1-24": 2,
  "m.h1.ut.quadratic-function/r1-25": 4,
  "m.h1.ut.quadratic-function/r2-01": 6,
  "m.h1.ut.quadratic-function/r2-02": 25,
  "m.h1.ut.quadratic-function/r2-03": [
    "한 점에서 만난다(접한다)"
  ],
  "m.h1.ut.quadratic-function/r2-04": 4,
  "m.h1.ut.quadratic-function/r2-05": -1,
  "m.h1.ut.quadratic-function/r2-06": [
    "한 점에서 만난다(접한다)"
  ],
  "m.h1.ut.quadratic-function/r2-07": -4,
  "m.h1.ut.quadratic-function/r2-08": 0,
  "m.h1.ut.quadratic-function/r2-09": 16,
  "m.h1.ut.quadratic-function/r2-10": -2,
  "m.h1.ut.quadratic-function/r2-11": -4,
  "m.h1.ut.quadratic-function/r2-12": -16,
  "m.h1.ut.quadratic-function/r2-13": 5,
  "m.h1.ut.quadratic-function/r2-14": 49,
  "m.h1.ut.quadratic-function/r2-15": 128,
  "m.h1.ut.quadratic-function/r2-16": 9,
  "m.h1.ut.quadratic-function/r2-17": 50,
  "m.h1.ut.quadratic-function/r2-18": -35,
  "m.h1.ut.quadratic-function/r2-19": -23,
  "m.h1.ut.quadratic-function/r2-20": 8,
  "m.h1.ut.quadratic-function/r2-21": 16,
  "m.h1.ut.quadratic-function/r2-22": 5,
  "m.h1.ut.quadratic-function/r2-23": 11,
  "m.h1.ut.quadratic-function/r2-24": 4,
  "m.h1.ut.quadratic-function/r2-25": 6,
  "m.h1.ut.quadratic-function/r3-01": 7,
  "m.h1.ut.quadratic-function/r3-02": 16,
  "m.h1.ut.quadratic-function/r3-03": [
    "두 점에서 만난다"
  ],
  "m.h1.ut.quadratic-function/r3-04": -2,
  "m.h1.ut.quadratic-function/r3-05": -9,
  "m.h1.ut.quadratic-function/r3-06": [
    "두 점에서 만난다"
  ],
  "m.h1.ut.quadratic-function/r3-07": 6,
  "m.h1.ut.quadratic-function/r3-08": 12,
  "m.h1.ut.quadratic-function/r3-09": 0,
  "m.h1.ut.quadratic-function/r3-10": 1,
  "m.h1.ut.quadratic-function/r3-11": -2,
  "m.h1.ut.quadratic-function/r3-12": -64,
  "m.h1.ut.quadratic-function/r3-13": 12,
  "m.h1.ut.quadratic-function/r3-14": 81,
  "m.h1.ut.quadratic-function/r3-15": 200,
  "m.h1.ut.quadratic-function/r3-16": 11,
  "m.h1.ut.quadratic-function/r3-17": 612,
  "m.h1.ut.quadratic-function/r3-18": -25,
  "m.h1.ut.quadratic-function/r3-19": 1,
  "m.h1.ut.quadratic-function/r3-20": 125,
  "m.h1.ut.quadratic-function/r3-21": 54,
  "m.h1.ut.quadratic-function/r3-22": 7,
  "m.h1.ut.quadratic-function/r3-23": 5,
  "m.h1.ut.quadratic-function/r3-24": 0,
  "m.h1.ut.quadratic-function/r3-25": 10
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
for (const id of ["m.h1.qf.roots", "m.h1.qf.line", "m.h1.qf.extreme"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.quadratic-function");
if (!ut) throw new Error("m.h1.ut.quadratic-function 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 이차방정식과 이차함수 (T307) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

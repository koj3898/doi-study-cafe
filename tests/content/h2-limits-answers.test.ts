import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 함수의 극한 (T325) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.lim.meaning/c1": 5,
  "m.h2.lim.meaning/c2": 2,
  "m.h2.lim.meaning/c3": 2,
  "m.h2.lim.meaning/p1": 2,
  "m.h2.lim.meaning/p2": [
    "존재하지 않는다"
  ],
  "m.h2.lim.meaning/r1": 20,
  "m.h2.lim.meaning/r2": 3000,
  "m.h2.lim.meaning/r3": 0,
  "m.h2.lim.meaning/a1": 1,
  "m.h2.lim.meaning/a2": -1,
  "m.h2.lim.meaning/a3": 4,
  "m.h2.lim.meaning/a4": [
    "양의 무한대로 발산한다"
  ],
  "m.h2.lim.meaning/a5": 1,
  "m.h2.lim.meaning/d1": 4,
  "m.h2.lim.meaning/d2": 4,
  "m.h2.lim.meaning/g1-1": 2,
  "m.h2.lim.meaning/g1-2": 6,
  "m.h2.lim.meaning/g1-3": 1,
  "m.h2.lim.meaning/g2-1": 1,
  "m.h2.lim.meaning/g2-2": 0,
  "m.h2.lim.meaning/g2-3": -4,
  "m.h2.lim.meaning/g3-1": 1,
  "m.h2.lim.meaning/g3-2": 0,
  "m.h2.lim.meaning/g3-3": 3,
  "m.h2.lim.calc/c1": 2,
  "m.h2.lim.calc/c2": 6,
  "m.h2.lim.calc/c3": 2,
  "m.h2.lim.calc/p1": 3,
  "m.h2.lim.calc/p2": [
    "0"
  ],
  "m.h2.lim.calc/r1": 500,
  "m.h2.lim.calc/r2": 300,
  "m.h2.lim.calc/r3": 20,
  "m.h2.lim.calc/a1": [
    1,
    4
  ],
  "m.h2.lim.calc/a2": 2,
  "m.h2.lim.calc/a3": -2,
  "m.h2.lim.calc/a4": -1,
  "m.h2.lim.calc/a5": 3,
  "m.h2.lim.calc/d1": 5,
  "m.h2.lim.calc/d2": 1,
  "m.h2.lim.calc/g1-1": 10,
  "m.h2.lim.calc/g1-2": [
    3,
    2
  ],
  "m.h2.lim.calc/g1-3": 2,
  "m.h2.lim.calc/g2-1": [
    3,
    2
  ],
  "m.h2.lim.calc/g2-2": 1,
  "m.h2.lim.calc/g2-3": [
    -1,
    2
  ],
  "m.h2.lim.calc/g3-1": 3,
  "m.h2.lim.calc/g3-2": 1,
  "m.h2.lim.calc/g3-3": 0,
  "m.h2.lim.coef/c1": 1,
  "m.h2.lim.coef/c2": -2,
  "m.h2.lim.coef/c3": 1,
  "m.h2.lim.coef/p1": [
    1,
    4
  ],
  "m.h2.lim.coef/p2": [
    "0 이다"
  ],
  "m.h2.lim.coef/r1": 18,
  "m.h2.lim.coef/r2": 6,
  "m.h2.lim.coef/r3": 5,
  "m.h2.lim.coef/a1": 5,
  "m.h2.lim.coef/a2": 3,
  "m.h2.lim.coef/a3": 8,
  "m.h2.lim.coef/a4": 3,
  "m.h2.lim.coef/a5": 1,
  "m.h2.lim.coef/d1": 6,
  "m.h2.lim.coef/d2": 12,
  "m.h2.lim.coef/g1-1": 6,
  "m.h2.lim.coef/g1-2": -3,
  "m.h2.lim.coef/g1-3": 3,
  "m.h2.lim.coef/g2-1": 15,
  "m.h2.lim.coef/g2-2": 6,
  "m.h2.lim.coef/g2-3": 5,
  "m.h2.lim.coef/g3-1": -4,
  "m.h2.lim.coef/g3-2": 2,
  "m.h2.lim.coef/g3-3": 12,
  "m.h2.lim.coef/g4-1": 15,
  "m.h2.lim.coef/g4-2": 6,
  "m.h2.lim.coef/g4-3": 12,
  "m.h2.ut.limits/r1-01": 15,
  "m.h2.ut.limits/r1-02": 7,
  "m.h2.ut.limits/r1-03": 0,
  "m.h2.ut.limits/r1-04": -4,
  "m.h2.ut.limits/r1-05": 3,
  "m.h2.ut.limits/r1-06": -5,
  "m.h2.ut.limits/r1-07": [
    "양의 무한대로 발산한다"
  ],
  "m.h2.ut.limits/r1-08": 4,
  "m.h2.ut.limits/r1-09": [
    1,
    4
  ],
  "m.h2.ut.limits/r1-10": [
    3,
    2
  ],
  "m.h2.ut.limits/r1-11": 10,
  "m.h2.ut.limits/r1-12": 1,
  "m.h2.ut.limits/r1-13": 0,
  "m.h2.ut.limits/r1-14": 6,
  "m.h2.ut.limits/r1-15": 4,
  "m.h2.ut.limits/r1-16": 8,
  "m.h2.ut.limits/r1-17": [
    1,
    4
  ],
  "m.h2.ut.limits/r1-18": 1,
  "m.h2.ut.limits/r1-19": [
    1,
    2
  ],
  "m.h2.ut.limits/r1-20": 8,
  "m.h2.ut.limits/r1-21": -1,
  "m.h2.ut.limits/r1-22": 3,
  "m.h2.ut.limits/r1-23": 10,
  "m.h2.ut.limits/r1-24": 1,
  "m.h2.ut.limits/r1-25": 5,
  "m.h2.ut.limits/r2-01": -3,
  "m.h2.ut.limits/r2-02": 2,
  "m.h2.ut.limits/r2-03": [
    1,
    2
  ],
  "m.h2.ut.limits/r2-04": [
    1,
    6
  ],
  "m.h2.ut.limits/r2-05": 0,
  "m.h2.ut.limits/r2-06": 13,
  "m.h2.ut.limits/r2-07": [
    "존재하지 않는다"
  ],
  "m.h2.ut.limits/r2-08": 3,
  "m.h2.ut.limits/r2-09": [
    1,
    6
  ],
  "m.h2.ut.limits/r2-10": -2,
  "m.h2.ut.limits/r2-11": 1,
  "m.h2.ut.limits/r2-12": -1,
  "m.h2.ut.limits/r2-13": 3,
  "m.h2.ut.limits/r2-14": 4,
  "m.h2.ut.limits/r2-15": 3,
  "m.h2.ut.limits/r2-16": 20,
  "m.h2.ut.limits/r2-17": [
    1,
    3
  ],
  "m.h2.ut.limits/r2-18": 0,
  "m.h2.ut.limits/r2-19": [
    5,
    2
  ],
  "m.h2.ut.limits/r2-20": -6,
  "m.h2.ut.limits/r2-21": [
    1,
    2
  ],
  "m.h2.ut.limits/r2-22": 7,
  "m.h2.ut.limits/r2-23": 2,
  "m.h2.ut.limits/r2-24": [
    1,
    2
  ],
  "m.h2.ut.limits/r2-25": 7,
  "m.h2.ut.limits/r3-01": 0,
  "m.h2.ut.limits/r3-02": 8,
  "m.h2.ut.limits/r3-03": 1,
  "m.h2.ut.limits/r3-04": 4,
  "m.h2.ut.limits/r3-05": [
    1,
    2
  ],
  "m.h2.ut.limits/r3-06": 2,
  "m.h2.ut.limits/r3-07": [
    "양의 무한대로 발산한다"
  ],
  "m.h2.ut.limits/r3-08": 1,
  "m.h2.ut.limits/r3-09": 6,
  "m.h2.ut.limits/r3-10": 1,
  "m.h2.ut.limits/r3-11": 4,
  "m.h2.ut.limits/r3-12": 2,
  "m.h2.ut.limits/r3-13": 2,
  "m.h2.ut.limits/r3-14": 6,
  "m.h2.ut.limits/r3-15": -6,
  "m.h2.ut.limits/r3-16": 18,
  "m.h2.ut.limits/r3-17": 1,
  "m.h2.ut.limits/r3-18": 1,
  "m.h2.ut.limits/r3-19": 6,
  "m.h2.ut.limits/r3-20": 5,
  "m.h2.ut.limits/r3-21": 8,
  "m.h2.ut.limits/r3-22": 4,
  "m.h2.ut.limits/r3-23": 1,
  "m.h2.ut.limits/r3-24": [
    1,
    2
  ],
  "m.h2.ut.limits/r3-25": -1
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
for (const id of ["m.h2.lim.meaning", "m.h2.lim.calc", "m.h2.lim.coef"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.limits");
if (!ut) throw new Error("m.h2.ut.limits 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 함수의 극한 (T325) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

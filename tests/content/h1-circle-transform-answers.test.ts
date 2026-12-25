import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 원의 방정식과 도형의 이동 (T313) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.cir.ptline/c1": 3,
  "m.h1.cir.ptline/c2": 2,
  "m.h1.cir.ptline/c3": 2,
  "m.h1.cir.ptline/p1": 1,
  "m.h1.cir.ptline/p2": 4,
  "m.h1.cir.ptline/r1": 4,
  "m.h1.cir.ptline/r2": 5,
  "m.h1.cir.ptline/r3": 2,
  "m.h1.cir.ptline/a1": 2,
  "m.h1.cir.ptline/a2": 4,
  "m.h1.cir.ptline/a3": [
    21,
    2
  ],
  "m.h1.cir.ptline/a4": 2,
  "m.h1.cir.ptline/a5": [
    3,
    4
  ],
  "m.h1.cir.ptline/d1": 4,
  "m.h1.cir.ptline/d2": -2,
  "m.h1.cir.ptline/g1-1": 3,
  "m.h1.cir.ptline/g1-2": 2,
  "m.h1.cir.ptline/g1-3": 4,
  "m.h1.cir.ptline/g2-1": -14,
  "m.h1.cir.ptline/g2-2": [
    25,
    2
  ],
  "m.h1.cir.ptline/g2-3": -4,
  "m.h1.cir.ptline/g3-1": [
    12,
    5
  ],
  "m.h1.cir.ptline/g3-2": -2,
  "m.h1.cir.ptline/g3-3": 1,
  "m.h1.cir.equation/c1": 4,
  "m.h1.cir.equation/c2": -3,
  "m.h1.cir.equation/c3": -2,
  "m.h1.cir.equation/p1": 4,
  "m.h1.cir.equation/p2": 4,
  "m.h1.cir.equation/r1": [
    "원 위에 있어"
  ],
  "m.h1.cir.equation/r2": -4,
  "m.h1.cir.equation/r3": 5,
  "m.h1.cir.equation/a1": 1,
  "m.h1.cir.equation/a2": 5,
  "m.h1.cir.equation/a3": 2,
  "m.h1.cir.equation/a4": 10,
  "m.h1.cir.equation/a5": 6,
  "m.h1.cir.equation/d1": 7,
  "m.h1.cir.equation/d2": 3,
  "m.h1.cir.equation/g1-1": 5,
  "m.h1.cir.equation/g1-2": 5,
  "m.h1.cir.equation/g1-3": 4,
  "m.h1.cir.equation/g2-1": 13,
  "m.h1.cir.equation/g2-2": -4,
  "m.h1.cir.equation/g2-3": 10,
  "m.h1.cir.equation/g3-1": 8,
  "m.h1.cir.equation/g3-2": [
    5,
    4
  ],
  "m.h1.cir.equation/g3-3": 0,
  "m.h1.cir.position/c1": [
    "접해"
  ],
  "m.h1.cir.position/c2": [
    "만나지 않아"
  ],
  "m.h1.cir.position/c3": 4,
  "m.h1.cir.position/p1": 5,
  "m.h1.cir.position/p2": 9,
  "m.h1.cir.position/r1": 100,
  "m.h1.cir.position/r2": 2,
  "m.h1.cir.position/r3": 10,
  "m.h1.cir.position/a1": 8,
  "m.h1.cir.position/a2": [
    10,
    3
  ],
  "m.h1.cir.position/a3": 4,
  "m.h1.cir.position/a4": -25,
  "m.h1.cir.position/a5": 5,
  "m.h1.cir.position/d1": 3,
  "m.h1.cir.position/d2": 6,
  "m.h1.cir.position/g1-1": 4,
  "m.h1.cir.position/g1-2": [
    2,
    3
  ],
  "m.h1.cir.position/g1-3": 60,
  "m.h1.cir.position/g2-1": 3,
  "m.h1.cir.position/g2-2": 20,
  "m.h1.cir.position/g2-3": 3,
  "m.h1.cir.position/g3-1": 8,
  "m.h1.cir.position/g3-2": [
    4,
    5
  ],
  "m.h1.cir.position/g3-3": 15,
  "m.h1.cir.position/g4-1": 8,
  "m.h1.cir.position/g4-2": -1,
  "m.h1.cir.position/g4-3": 5,
  "m.h1.cir.transform/c1": 2,
  "m.h1.cir.transform/c2": -5,
  "m.h1.cir.transform/c3": -3,
  "m.h1.cir.transform/p1": -5,
  "m.h1.cir.transform/p2": 2,
  "m.h1.cir.transform/r1": 5,
  "m.h1.cir.transform/r2": 4,
  "m.h1.cir.transform/r3": 2,
  "m.h1.cir.transform/a1": [
    -1,
    2
  ],
  "m.h1.cir.transform/a2": -1,
  "m.h1.cir.transform/a3": -2,
  "m.h1.cir.transform/a4": 1,
  "m.h1.cir.transform/a5": 32,
  "m.h1.cir.transform/d1": 80,
  "m.h1.cir.transform/d2": 8,
  "m.h1.cir.transform/g1-1": 0,
  "m.h1.cir.transform/g1-2": 3,
  "m.h1.cir.transform/g1-3": 3,
  "m.h1.cir.transform/g2-1": 4,
  "m.h1.cir.transform/g2-2": 2,
  "m.h1.cir.transform/g2-3": 1,
  "m.h1.cir.transform/g3-1": 73,
  "m.h1.cir.transform/g3-2": 40,
  "m.h1.cir.transform/g3-3": [
    5,
    3
  ],
  "m.h1.ut.circle-transform/r1-01": 3,
  "m.h1.ut.circle-transform/r1-02": 5,
  "m.h1.ut.circle-transform/r1-03": -2,
  "m.h1.ut.circle-transform/r1-04": [
    "접해"
  ],
  "m.h1.ut.circle-transform/r1-05": 0,
  "m.h1.ut.circle-transform/r1-06": -7,
  "m.h1.ut.circle-transform/r1-07": -4,
  "m.h1.ut.circle-transform/r1-08": 25,
  "m.h1.ut.circle-transform/r1-09": [
    9,
    2
  ],
  "m.h1.ut.circle-transform/r1-10": 25,
  "m.h1.ut.circle-transform/r1-11": 8,
  "m.h1.ut.circle-transform/r1-12": 16,
  "m.h1.ut.circle-transform/r1-13": 1,
  "m.h1.ut.circle-transform/r1-14": 4,
  "m.h1.ut.circle-transform/r1-15": 2,
  "m.h1.ut.circle-transform/r1-16": 1,
  "m.h1.ut.circle-transform/r1-17": 12,
  "m.h1.ut.circle-transform/r1-18": -22,
  "m.h1.ut.circle-transform/r1-19": 15,
  "m.h1.ut.circle-transform/r1-20": 8,
  "m.h1.ut.circle-transform/r1-21": 8,
  "m.h1.ut.circle-transform/r1-22": 20,
  "m.h1.ut.circle-transform/r1-23": 12,
  "m.h1.ut.circle-transform/r1-24": 4,
  "m.h1.ut.circle-transform/r1-25": 11,
  "m.h1.ut.circle-transform/r2-01": 2,
  "m.h1.ut.circle-transform/r2-02": 3,
  "m.h1.ut.circle-transform/r2-03": -3,
  "m.h1.ut.circle-transform/r2-04": [
    "두 점에서 만나"
  ],
  "m.h1.ut.circle-transform/r2-05": 4,
  "m.h1.ut.circle-transform/r2-06": -5,
  "m.h1.ut.circle-transform/r2-07": 9,
  "m.h1.ut.circle-transform/r2-08": 169,
  "m.h1.ut.circle-transform/r2-09": 7,
  "m.h1.ut.circle-transform/r2-10": 5,
  "m.h1.ut.circle-transform/r2-11": 6,
  "m.h1.ut.circle-transform/r2-12": 23,
  "m.h1.ut.circle-transform/r2-13": 6,
  "m.h1.ut.circle-transform/r2-14": 9,
  "m.h1.ut.circle-transform/r2-15": -2,
  "m.h1.ut.circle-transform/r2-16": 2,
  "m.h1.ut.circle-transform/r2-17": [
    8,
    3
  ],
  "m.h1.ut.circle-transform/r2-18": -19,
  "m.h1.ut.circle-transform/r2-19": 10,
  "m.h1.ut.circle-transform/r2-20": -4,
  "m.h1.ut.circle-transform/r2-21": 18,
  "m.h1.ut.circle-transform/r2-22": 16,
  "m.h1.ut.circle-transform/r2-23": 12,
  "m.h1.ut.circle-transform/r2-24": 32,
  "m.h1.ut.circle-transform/r2-25": 39,
  "m.h1.ut.circle-transform/r3-01": 2,
  "m.h1.ut.circle-transform/r3-02": 4,
  "m.h1.ut.circle-transform/r3-03": 8,
  "m.h1.ut.circle-transform/r3-04": [
    "만나지 않아"
  ],
  "m.h1.ut.circle-transform/r3-05": -4,
  "m.h1.ut.circle-transform/r3-06": 4,
  "m.h1.ut.circle-transform/r3-07": 4,
  "m.h1.ut.circle-transform/r3-08": 100,
  "m.h1.ut.circle-transform/r3-09": [
    13,
    6
  ],
  "m.h1.ut.circle-transform/r3-10": 13,
  "m.h1.ut.circle-transform/r3-11": 16,
  "m.h1.ut.circle-transform/r3-12": 41,
  "m.h1.ut.circle-transform/r3-13": 0,
  "m.h1.ut.circle-transform/r3-14": 12,
  "m.h1.ut.circle-transform/r3-15": [
    1,
    2
  ],
  "m.h1.ut.circle-transform/r3-16": 1,
  "m.h1.ut.circle-transform/r3-17": [
    7,
    3
  ],
  "m.h1.ut.circle-transform/r3-18": -12,
  "m.h1.ut.circle-transform/r3-19": 5,
  "m.h1.ut.circle-transform/r3-20": 10,
  "m.h1.ut.circle-transform/r3-21": 25,
  "m.h1.ut.circle-transform/r3-22": 28,
  "m.h1.ut.circle-transform/r3-23": 16,
  "m.h1.ut.circle-transform/r3-24": 8,
  "m.h1.ut.circle-transform/r3-25": 22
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
for (const id of ["m.h1.cir.ptline", "m.h1.cir.equation", "m.h1.cir.position", "m.h1.cir.transform"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.circle-transform");
if (!ut) throw new Error("m.h1.ut.circle-transform 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 원의 방정식과 도형의 이동 (T313) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

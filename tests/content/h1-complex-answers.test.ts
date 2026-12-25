import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 복소수 (T305) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.cplx.meaning/c1": -5,
  "m.h1.cplx.meaning/c2": [
    "$2 + \\sqrt{3}i$"
  ],
  "m.h1.cplx.meaning/c3": -2,
  "m.h1.cplx.meaning/p1": 10,
  "m.h1.cplx.meaning/p2": -7,
  "m.h1.cplx.meaning/r1": 3,
  "m.h1.cplx.meaning/r2": -2,
  "m.h1.cplx.meaning/r3": 6,
  "m.h1.cplx.meaning/a1": 2,
  "m.h1.cplx.meaning/a2": 0,
  "m.h1.cplx.meaning/a3": 8,
  "m.h1.cplx.meaning/a4": 6,
  "m.h1.cplx.meaning/a5": -1,
  "m.h1.cplx.meaning/d1": 2,
  "m.h1.cplx.meaning/d2": -3,
  "m.h1.cplx.meaning/g1-1": 3,
  "m.h1.cplx.meaning/g1-2": -2,
  "m.h1.cplx.meaning/g1-3": 169,
  "m.h1.cplx.meaning/g2-1": 0,
  "m.h1.cplx.meaning/g2-2": 6,
  "m.h1.cplx.meaning/g2-3": 1,
  "m.h1.cplx.meaning/g3-1": 13,
  "m.h1.cplx.meaning/g3-2": 5,
  "m.h1.cplx.meaning/g3-3": 4,
  "m.h1.cplx.calc/c1": -3,
  "m.h1.cplx.calc/c2": 5,
  "m.h1.cplx.calc/c3": -1,
  "m.h1.cplx.calc/p1": 3,
  "m.h1.cplx.calc/p2": 2,
  "m.h1.cplx.calc/r1": 4,
  "m.h1.cplx.calc/r2": -2,
  "m.h1.cplx.calc/r3": -1,
  "m.h1.cplx.calc/a1": 2,
  "m.h1.cplx.calc/a2": 32,
  "m.h1.cplx.calc/a3": 4,
  "m.h1.cplx.calc/a4": 0,
  "m.h1.cplx.calc/a5": 0,
  "m.h1.cplx.calc/d1": -1,
  "m.h1.cplx.calc/d2": 1,
  "m.h1.cplx.calc/g1-1": -1,
  "m.h1.cplx.calc/g1-2": 1,
  "m.h1.cplx.calc/g1-3": -1,
  "m.h1.cplx.calc/g2-1": 0,
  "m.h1.cplx.calc/g2-2": 16,
  "m.h1.cplx.calc/g2-3": [
    -14,
    25
  ],
  "m.h1.cplx.calc/g3-1": 1,
  "m.h1.cplx.calc/g3-2": 1,
  "m.h1.cplx.calc/g3-3": 0,
  "m.h1.cplx.calc/g4-1": 25,
  "m.h1.cplx.calc/g4-2": 0,
  "m.h1.cplx.calc/g4-3": 8,
  "m.h1.cplx.negroot/c1": [
    "$\\pm 3i$"
  ],
  "m.h1.cplx.negroot/c2": 4,
  "m.h1.cplx.negroot/c3": -4,
  "m.h1.cplx.negroot/p1": -6,
  "m.h1.cplx.negroot/p2": -3,
  "m.h1.cplx.negroot/r1": 5,
  "m.h1.cplx.negroot/r2": 16,
  "m.h1.cplx.negroot/r3": -9,
  "m.h1.cplx.negroot/a1": -3,
  "m.h1.cplx.negroot/a2": 0,
  "m.h1.cplx.negroot/a3": 36,
  "m.h1.cplx.negroot/a4": 2,
  "m.h1.cplx.negroot/a5": [
    "a < 0, b < 0"
  ],
  "m.h1.cplx.negroot/d1": 5,
  "m.h1.cplx.negroot/d2": 55,
  "m.h1.cplx.negroot/g1-1": 4,
  "m.h1.cplx.negroot/g1-2": 2,
  "m.h1.cplx.negroot/g1-3": -2,
  "m.h1.cplx.negroot/g2-1": -4,
  "m.h1.cplx.negroot/g2-2": -6,
  "m.h1.cplx.negroot/g2-3": 6,
  "m.h1.cplx.negroot/g3-1": 4,
  "m.h1.cplx.negroot/g3-2": 9,
  "m.h1.cplx.negroot/g3-3": 0,
  "m.h1.ut.complex/r1-01": -21,
  "m.h1.ut.complex/r1-02": -3,
  "m.h1.ut.complex/r1-03": -2,
  "m.h1.ut.complex/r1-04": 10,
  "m.h1.ut.complex/r1-05": 9,
  "m.h1.ut.complex/r1-06": [
    "$-i$"
  ],
  "m.h1.ut.complex/r1-07": -2,
  "m.h1.ut.complex/r1-08": -6,
  "m.h1.ut.complex/r1-09": -1,
  "m.h1.ut.complex/r1-10": 29,
  "m.h1.ut.complex/r1-11": 0,
  "m.h1.ut.complex/r1-12": -1,
  "m.h1.ut.complex/r1-13": 5,
  "m.h1.ut.complex/r1-14": 0,
  "m.h1.ut.complex/r1-15": 3,
  "m.h1.ut.complex/r1-16": 10,
  "m.h1.ut.complex/r1-17": 4096,
  "m.h1.ut.complex/r1-18": -3,
  "m.h1.ut.complex/r1-19": [
    14,
    25
  ],
  "m.h1.ut.complex/r1-20": 1,
  "m.h1.ut.complex/r1-21": 15,
  "m.h1.ut.complex/r1-22": 0,
  "m.h1.ut.complex/r1-23": 78,
  "m.h1.ut.complex/r1-24": -64,
  "m.h1.ut.complex/r1-25": 0,
  "m.h1.ut.complex/r2-01": -24,
  "m.h1.ut.complex/r2-02": 4,
  "m.h1.ut.complex/r2-03": 7,
  "m.h1.ut.complex/r2-04": 8,
  "m.h1.ut.complex/r2-05": 6,
  "m.h1.ut.complex/r2-06": [
    "$-i$"
  ],
  "m.h1.ut.complex/r2-07": 3,
  "m.h1.ut.complex/r2-08": -10,
  "m.h1.ut.complex/r2-09": 1,
  "m.h1.ut.complex/r2-10": 25,
  "m.h1.ut.complex/r2-11": 0,
  "m.h1.ut.complex/r2-12": 4,
  "m.h1.ut.complex/r2-13": 3,
  "m.h1.ut.complex/r2-14": 0,
  "m.h1.ut.complex/r2-15": -4,
  "m.h1.ut.complex/r2-16": -10,
  "m.h1.ut.complex/r2-17": 65536,
  "m.h1.ut.complex/r2-18": -5,
  "m.h1.ut.complex/r2-19": [
    -238,
    169
  ],
  "m.h1.ut.complex/r2-20": 1,
  "m.h1.ut.complex/r2-21": 12,
  "m.h1.ut.complex/r2-22": 0,
  "m.h1.ut.complex/r2-23": 66,
  "m.h1.ut.complex/r2-24": 256,
  "m.h1.ut.complex/r2-25": 0,
  "m.h1.ut.complex/r3-01": 10,
  "m.h1.ut.complex/r3-02": -5,
  "m.h1.ut.complex/r3-03": 2,
  "m.h1.ut.complex/r3-04": 0,
  "m.h1.ut.complex/r3-05": 11,
  "m.h1.ut.complex/r3-06": [
    "$i$"
  ],
  "m.h1.ut.complex/r3-07": 1,
  "m.h1.ut.complex/r3-08": -6,
  "m.h1.ut.complex/r3-09": 3,
  "m.h1.ut.complex/r3-10": 37,
  "m.h1.ut.complex/r3-11": 0,
  "m.h1.ut.complex/r3-12": 1,
  "m.h1.ut.complex/r3-13": 2,
  "m.h1.ut.complex/r3-14": 0,
  "m.h1.ut.complex/r3-15": 5,
  "m.h1.ut.complex/r3-16": 3,
  "m.h1.ut.complex/r3-17": -8388608,
  "m.h1.ut.complex/r3-18": -2,
  "m.h1.ut.complex/r3-19": [
    -322,
    289
  ],
  "m.h1.ut.complex/r3-20": 1,
  "m.h1.ut.complex/r3-21": 9,
  "m.h1.ut.complex/r3-22": 0,
  "m.h1.ut.complex/r3-23": 120,
  "m.h1.ut.complex/r3-24": 16,
  "m.h1.ut.complex/r3-25": 0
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
for (const id of ["m.h1.cplx.meaning", "m.h1.cplx.calc", "m.h1.cplx.negroot"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.complex");
if (!ut) throw new Error("m.h1.ut.complex 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 복소수 (T305) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

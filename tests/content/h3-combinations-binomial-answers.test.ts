import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 중복조합과 이항정리 (T332) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.comb.hcomb/c1": 6,
  "m.h3.comb.hcomb/c2": 15,
  "m.h3.comb.hcomb/c3": 6,
  "m.h3.comb.hcomb/p1": 6,
  "m.h3.comb.hcomb/p2": [
    "○○||○"
  ],
  "m.h3.comb.hcomb/r1": 20,
  "m.h3.comb.hcomb/r2": 7,
  "m.h3.comb.hcomb/r3": 21,
  "m.h3.comb.hcomb/a1": 15,
  "m.h3.comb.hcomb/a2": 35,
  "m.h3.comb.hcomb/a3": 15,
  "m.h3.comb.hcomb/a4": 56,
  "m.h3.comb.hcomb/a5": 6,
  "m.h3.comb.hcomb/d1": 10,
  "m.h3.comb.hcomb/d2": 6,
  "m.h3.comb.hcomb/g1-1": 15,
  "m.h3.comb.hcomb/g1-2": 28,
  "m.h3.comb.hcomb/g1-3": 24,
  "m.h3.comb.hcomb/g2-1": 15,
  "m.h3.comb.hcomb/g2-2": 24,
  "m.h3.comb.hcomb/g2-3": 20,
  "m.h3.comb.hcomb/g3-1": 15,
  "m.h3.comb.hcomb/g3-2": 50,
  "m.h3.comb.hcomb/g3-3": 40,
  "m.h3.comb.hsol/c1": 15,
  "m.h3.comb.hsol/c2": 7,
  "m.h3.comb.hsol/c3": 10,
  "m.h3.comb.hsol/p1": 56,
  "m.h3.comb.hsol/p2": 15,
  "m.h3.comb.hsol/r1": 21,
  "m.h3.comb.hsol/r2": 36,
  "m.h3.comb.hsol/r3": 28,
  "m.h3.comb.hsol/a1": 21,
  "m.h3.comb.hsol/a2": 20,
  "m.h3.comb.hsol/a3": 10,
  "m.h3.comb.hsol/a4": 35,
  "m.h3.comb.hsol/a5": 16,
  "m.h3.comb.hsol/d1": 35,
  "m.h3.comb.hsol/d2": 6,
  "m.h3.comb.hsol/g1-1": 10,
  "m.h3.comb.hsol/g1-2": 6,
  "m.h3.comb.hsol/g1-3": 35,
  "m.h3.comb.hsol/g2-1": 15,
  "m.h3.comb.hsol/g2-2": 6,
  "m.h3.comb.hsol/g2-3": 35,
  "m.h3.comb.hsol/g3-1": 20,
  "m.h3.comb.hsol/g3-2": 35,
  "m.h3.comb.hsol/g3-3": 4,
  "m.h3.comb.hsol/g4-1": 28,
  "m.h3.comb.hsol/g4-2": 13,
  "m.h3.comb.hsol/g4-3": 19,
  "m.h3.comb.binom/c1": 6,
  "m.h3.comb.binom/c2": 10,
  "m.h3.comb.binom/c3": 12,
  "m.h3.comb.binom/p1": 54,
  "m.h3.comb.binom/p2": -6,
  "m.h3.comb.binom/r1": 10,
  "m.h3.comb.binom/r2": 64,
  "m.h3.comb.binom/r3": 128,
  "m.h3.comb.binom/a1": 80,
  "m.h3.comb.binom/a2": 15,
  "m.h3.comb.binom/a3": -80,
  "m.h3.comb.binom/a4": 126,
  "m.h3.comb.binom/a5": 21,
  "m.h3.comb.binom/d1": 128,
  "m.h3.comb.binom/d2": 1,
  "m.h3.comb.binom/g1-1": 70,
  "m.h3.comb.binom/g1-2": 2,
  "m.h3.comb.binom/g1-3": 10,
  "m.h3.comb.binom/g2-1": 56,
  "m.h3.comb.binom/g2-2": 4,
  "m.h3.comb.binom/g2-3": 10,
  "m.h3.comb.binom/g3-1": 512,
  "m.h3.comb.binom/g3-2": 7,
  "m.h3.comb.binom/g3-3": 51,
  "m.h3.ut.comb/r1-01": 10,
  "m.h3.ut.comb/r1-02": 10,
  "m.h3.ut.comb/r1-03": 21,
  "m.h3.ut.comb/r1-04": 32,
  "m.h3.ut.comb/r1-05": 5,
  "m.h3.ut.comb/r1-06": 15,
  "m.h3.ut.comb/r1-07": 6,
  "m.h3.ut.comb/r1-08": 7,
  "m.h3.ut.comb/r1-09": 84,
  "m.h3.ut.comb/r1-10": -108,
  "m.h3.ut.comb/r1-11": 3,
  "m.h3.ut.comb/r1-12": 10,
  "m.h3.ut.comb/r1-13": 6,
  "m.h3.ut.comb/r1-14": 4,
  "m.h3.ut.comb/r1-15": 15,
  "m.h3.ut.comb/r1-16": 10,
  "m.h3.ut.comb/r1-17": 60,
  "m.h3.ut.comb/r1-18": 6,
  "m.h3.ut.comb/r1-19": 35,
  "m.h3.ut.comb/r1-20": 2048,
  "m.h3.ut.comb/r1-21": 21,
  "m.h3.ut.comb/r1-22": 55,
  "m.h3.ut.comb/r1-23": 35,
  "m.h3.ut.comb/r1-24": 10,
  "m.h3.ut.comb/r1-25": 16,
  "m.h3.ut.comb/r2-01": 10,
  "m.h3.ut.comb/r2-02": 10,
  "m.h3.ut.comb/r2-03": 7,
  "m.h3.ut.comb/r2-04": 16,
  "m.h3.ut.comb/r2-05": 10,
  "m.h3.ut.comb/r2-06": 3,
  "m.h3.ut.comb/r2-07": 4,
  "m.h3.ut.comb/r2-08": 9,
  "m.h3.ut.comb/r2-09": 35,
  "m.h3.ut.comb/r2-10": 48,
  "m.h3.ut.comb/r2-11": 4,
  "m.h3.ut.comb/r2-12": 5,
  "m.h3.ut.comb/r2-13": 10,
  "m.h3.ut.comb/r2-14": 35,
  "m.h3.ut.comb/r2-15": 15,
  "m.h3.ut.comb/r2-16": 12,
  "m.h3.ut.comb/r2-17": -20,
  "m.h3.ut.comb/r2-18": 28,
  "m.h3.ut.comb/r2-19": 35,
  "m.h3.ut.comb/r2-20": 256,
  "m.h3.ut.comb/r2-21": 34,
  "m.h3.ut.comb/r2-22": 13,
  "m.h3.ut.comb/r2-23": 10,
  "m.h3.ut.comb/r2-24": 24,
  "m.h3.ut.comb/r2-25": 4,
  "m.h3.ut.comb/r3-01": 4,
  "m.h3.ut.comb/r3-02": 6,
  "m.h3.ut.comb/r3-03": 15,
  "m.h3.ut.comb/r3-04": 512,
  "m.h3.ut.comb/r3-05": 28,
  "m.h3.ut.comb/r3-06": 4,
  "m.h3.ut.comb/r3-07": 10,
  "m.h3.ut.comb/r3-08": -12,
  "m.h3.ut.comb/r3-09": 10,
  "m.h3.ut.comb/r3-10": 35,
  "m.h3.ut.comb/r3-11": 160,
  "m.h3.ut.comb/r3-12": 15,
  "m.h3.ut.comb/r3-13": 10,
  "m.h3.ut.comb/r3-14": 8,
  "m.h3.ut.comb/r3-15": 7,
  "m.h3.ut.comb/r3-16": 5,
  "m.h3.ut.comb/r3-17": 24,
  "m.h3.ut.comb/r3-18": 20,
  "m.h3.ut.comb/r3-19": 10,
  "m.h3.ut.comb/r3-20": 364,
  "m.h3.ut.comb/r3-21": 38,
  "m.h3.ut.comb/r3-22": 6,
  "m.h3.ut.comb/r3-23": 59049,
  "m.h3.ut.comb/r3-24": 35,
  "m.h3.ut.comb/r3-25": 1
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
for (const id of ["m.h3.comb.binom", "m.h3.comb.hcomb", "m.h3.comb.hsol"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.comb");
if (!ut) throw new Error("m.h3.ut.comb 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 중복조합과 이항정리 (T332) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

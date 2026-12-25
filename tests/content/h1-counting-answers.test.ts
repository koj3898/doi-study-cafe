import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 경우의 수 (T310) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.cnt.rule/c1": 4,
  "m.h1.cnt.rule/c2": 12,
  "m.h1.cnt.rule/c3": 9,
  "m.h1.cnt.rule/p1": 10,
  "m.h1.cnt.rule/p2": 12,
  "m.h1.cnt.rule/r1": 8,
  "m.h1.cnt.rule/r2": 24,
  "m.h1.cnt.rule/r3": 59,
  "m.h1.cnt.rule/a1": 27,
  "m.h1.cnt.rule/a2": 6,
  "m.h1.cnt.rule/a3": 18,
  "m.h1.cnt.rule/a4": 6,
  "m.h1.cnt.rule/a5": 36,
  "m.h1.cnt.rule/d1": 24,
  "m.h1.cnt.rule/d2": 15,
  "m.h1.cnt.rule/g1-1": 48,
  "m.h1.cnt.rule/g1-2": 20,
  "m.h1.cnt.rule/g1-3": 12,
  "m.h1.cnt.rule/g2-1": 24,
  "m.h1.cnt.rule/g2-2": 10,
  "m.h1.cnt.rule/g2-3": 17,
  "m.h1.cnt.rule/g3-1": 21,
  "m.h1.cnt.rule/g3-2": 26,
  "m.h1.cnt.rule/g3-3": 72,
  "m.h1.cnt.perm/c1": 20,
  "m.h1.cnt.perm/c2": 24,
  "m.h1.cnt.perm/c3": 120,
  "m.h1.cnt.perm/p1": 7,
  "m.h1.cnt.perm/p2": 12,
  "m.h1.cnt.perm/r1": 42,
  "m.h1.cnt.perm/r2": 60,
  "m.h1.cnt.perm/r3": 5040,
  "m.h1.cnt.perm/a1": 48,
  "m.h1.cnt.perm/a2": 48,
  "m.h1.cnt.perm/a3": 72,
  "m.h1.cnt.perm/a4": 24,
  "m.h1.cnt.perm/a5": 49,
  "m.h1.cnt.perm/d1": 60,
  "m.h1.cnt.perm/d2": 80,
  "m.h1.cnt.perm/g1-1": 56,
  "m.h1.cnt.perm/g1-2": 24,
  "m.h1.cnt.perm/g1-3": 5,
  "m.h1.cnt.perm/g2-1": 156,
  "m.h1.cnt.perm/g2-2": 480,
  "m.h1.cnt.perm/g2-3": 30,
  "m.h1.cnt.perm/g3-1": 72,
  "m.h1.cnt.perm/g3-2": 73,
  "m.h1.cnt.perm/g3-3": 60,
  "m.h1.cnt.comb/c1": 10,
  "m.h1.cnt.comb/c2": 35,
  "m.h1.cnt.comb/c3": 15,
  "m.h1.cnt.comb/p1": 8,
  "m.h1.cnt.comb/p2": 45,
  "m.h1.cnt.comb/r1": 56,
  "m.h1.cnt.comb/r2": 21,
  "m.h1.cnt.comb/r3": 40,
  "m.h1.cnt.comb/a1": 14,
  "m.h1.cnt.comb/a2": 56,
  "m.h1.cnt.comb/a3": 31,
  "m.h1.cnt.comb/a4": 44,
  "m.h1.cnt.comb/a5": 60,
  "m.h1.cnt.comb/d1": 18,
  "m.h1.cnt.comb/d2": 28,
  "m.h1.cnt.comb/g1-1": 36,
  "m.h1.cnt.comb/g1-2": 120,
  "m.h1.cnt.comb/g1-3": 15,
  "m.h1.cnt.comb/g2-1": 6,
  "m.h1.cnt.comb/g2-2": 70,
  "m.h1.cnt.comb/g2-3": 6,
  "m.h1.cnt.comb/g3-1": 56,
  "m.h1.cnt.comb/g3-2": 36,
  "m.h1.cnt.comb/g3-3": 35,
  "m.h1.cnt.comb/g4-1": 17,
  "m.h1.cnt.comb/g4-2": 384,
  "m.h1.cnt.comb/g4-3": 210,
  "m.h1.ut.counting/r1-01": 10,
  "m.h1.ut.counting/r1-02": 12,
  "m.h1.ut.counting/r1-03": 210,
  "m.h1.ut.counting/r1-04": 36,
  "m.h1.ut.counting/r1-05": 72,
  "m.h1.ut.counting/r1-06": 120,
  "m.h1.ut.counting/r1-07": 15,
  "m.h1.ut.counting/r1-08": 9,
  "m.h1.ut.counting/r1-09": 100,
  "m.h1.ut.counting/r1-10": 240,
  "m.h1.ut.counting/r1-11": 46,
  "m.h1.ut.counting/r1-12": 27,
  "m.h1.ut.counting/r1-13": 8,
  "m.h1.ut.counting/r1-14": 12,
  "m.h1.ut.counting/r1-15": 150,
  "m.h1.ut.counting/r1-16": 1440,
  "m.h1.ut.counting/r1-17": [
    "cabed"
  ],
  "m.h1.ut.counting/r1-18": 45,
  "m.h1.ut.counting/r1-19": 74,
  "m.h1.ut.counting/r1-20": 30,
  "m.h1.ut.counting/r1-21": 28,
  "m.h1.ut.counting/r1-22": 55,
  "m.h1.ut.counting/r1-23": 50,
  "m.h1.ut.counting/r1-24": 33,
  "m.h1.ut.counting/r1-25": 24,
  "m.h1.ut.counting/r2-01": 10,
  "m.h1.ut.counting/r2-02": 12,
  "m.h1.ut.counting/r2-03": 360,
  "m.h1.ut.counting/r2-04": 56,
  "m.h1.ut.counting/r2-05": 56,
  "m.h1.ut.counting/r2-06": 84,
  "m.h1.ut.counting/r2-07": 14,
  "m.h1.ut.counting/r2-08": 10,
  "m.h1.ut.counting/r2-09": 180,
  "m.h1.ut.counting/r2-10": 1440,
  "m.h1.ut.counting/r2-11": 36,
  "m.h1.ut.counting/r2-12": 35,
  "m.h1.ut.counting/r2-13": 8,
  "m.h1.ut.counting/r2-14": 16,
  "m.h1.ut.counting/r2-15": 90,
  "m.h1.ut.counting/r2-16": 2400,
  "m.h1.ut.counting/r2-17": [
    "dbaec"
  ],
  "m.h1.ut.counting/r2-18": 60,
  "m.h1.ut.counting/r2-19": 145,
  "m.h1.ut.counting/r2-20": 30,
  "m.h1.ut.counting/r2-21": 55,
  "m.h1.ut.counting/r2-22": 78,
  "m.h1.ut.counting/r2-23": 112,
  "m.h1.ut.counting/r2-24": 18,
  "m.h1.ut.counting/r2-25": 40,
  "m.h1.ut.counting/r3-01": 21,
  "m.h1.ut.counting/r3-02": 18,
  "m.h1.ut.counting/r3-03": 336,
  "m.h1.ut.counting/r3-04": 120,
  "m.h1.ut.counting/r3-05": 90,
  "m.h1.ut.counting/r3-06": 165,
  "m.h1.ut.counting/r3-07": 17,
  "m.h1.ut.counting/r3-08": 11,
  "m.h1.ut.counting/r3-09": 294,
  "m.h1.ut.counting/r3-10": 10080,
  "m.h1.ut.counting/r3-11": 52,
  "m.h1.ut.counting/r3-12": 44,
  "m.h1.ut.counting/r3-13": 8,
  "m.h1.ut.counting/r3-14": 9,
  "m.h1.ut.counting/r3-15": 126,
  "m.h1.ut.counting/r3-16": 144,
  "m.h1.ut.counting/r3-17": [
    "eacdb"
  ],
  "m.h1.ut.counting/r3-18": 100,
  "m.h1.ut.counting/r3-19": 110,
  "m.h1.ut.counting/r3-20": 40,
  "m.h1.ut.counting/r3-21": 15,
  "m.h1.ut.counting/r3-22": 105,
  "m.h1.ut.counting/r3-23": 30,
  "m.h1.ut.counting/r3-24": 24,
  "m.h1.ut.counting/r3-25": 60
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
for (const id of ["m.h1.cnt.rule", "m.h1.cnt.perm", "m.h1.cnt.comb"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.counting");
if (!ut) throw new Error("m.h1.ut.counting 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 경우의 수 (T310) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

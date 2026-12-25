import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 집합 (T314) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.set.meaning/c1": [
    "10 보다 작은 자연수의 모임"
  ],
  "m.h1.set.meaning/c2": 3,
  "m.h1.set.meaning/c3": 6,
  "m.h1.set.meaning/p1": [
    "{3} ∈ A"
  ],
  "m.h1.set.meaning/p2": 7,
  "m.h1.set.meaning/r1": [
    "귀여운 동물의 모임"
  ],
  "m.h1.set.meaning/r2": 10,
  "m.h1.set.meaning/r3": 11,
  "m.h1.set.meaning/a1": 5,
  "m.h1.set.meaning/a2": 4,
  "m.h1.set.meaning/a3": 2,
  "m.h1.set.meaning/a4": 8,
  "m.h1.set.meaning/a5": 2,
  "m.h1.set.meaning/d1": 6,
  "m.h1.set.meaning/d2": 17,
  "m.h1.set.meaning/g1-1": 8,
  "m.h1.set.meaning/g1-2": 9,
  "m.h1.set.meaning/g1-3": 5,
  "m.h1.set.meaning/g2-1": 5,
  "m.h1.set.meaning/g2-2": 4,
  "m.h1.set.meaning/g2-3": 16,
  "m.h1.set.meaning/g3-1": 5,
  "m.h1.set.meaning/g3-2": 8,
  "m.h1.set.meaning/g3-3": 7,
  "m.h1.set.subset/c1": 8,
  "m.h1.set.subset/c2": 15,
  "m.h1.set.subset/c3": [
    "∅ ⊂ A"
  ],
  "m.h1.set.subset/p1": 8,
  "m.h1.set.subset/p2": 2,
  "m.h1.set.subset/r1": 16,
  "m.h1.set.subset/r2": 31,
  "m.h1.set.subset/r3": 8,
  "m.h1.set.subset/a1": 7,
  "m.h1.set.subset/a2": 4,
  "m.h1.set.subset/a3": 7,
  "m.h1.set.subset/a4": 16,
  "m.h1.set.subset/a5": 2,
  "m.h1.set.subset/d1": 16,
  "m.h1.set.subset/d2": 80,
  "m.h1.set.subset/g1-1": 64,
  "m.h1.set.subset/g1-2": 16,
  "m.h1.set.subset/g1-3": 15,
  "m.h1.set.subset/g2-1": 8,
  "m.h1.set.subset/g2-2": 2,
  "m.h1.set.subset/g2-3": 3,
  "m.h1.set.subset/g3-1": 8,
  "m.h1.set.subset/g3-2": 13,
  "m.h1.set.subset/g3-3": 4,
  "m.h1.set.ops/c1": 5,
  "m.h1.set.ops/c2": 2,
  "m.h1.set.ops/c3": 4,
  "m.h1.set.ops/p1": 17,
  "m.h1.set.ops/p2": 5,
  "m.h1.set.ops/r1": 23,
  "m.h1.set.ops/r2": 7,
  "m.h1.set.ops/r3": 11,
  "m.h1.set.ops/a1": 6,
  "m.h1.set.ops/a2": 16,
  "m.h1.set.ops/a3": 16,
  "m.h1.set.ops/a4": 5,
  "m.h1.set.ops/a5": 20,
  "m.h1.set.ops/d1": 23,
  "m.h1.set.ops/d2": 4,
  "m.h1.set.ops/g1-1": 1,
  "m.h1.set.ops/g1-2": 10,
  "m.h1.set.ops/g1-3": 3,
  "m.h1.set.ops/g2-1": 20,
  "m.h1.set.ops/g2-2": 16,
  "m.h1.set.ops/g2-3": 4,
  "m.h1.set.ops/g3-1": 74,
  "m.h1.set.ops/g3-2": 15,
  "m.h1.set.ops/g3-3": 8,
  "m.h1.set.ops/g4-1": 300,
  "m.h1.set.ops/g4-2": 64,
  "m.h1.set.ops/g4-3": 81,
  "m.h1.ut.sets/r1-01": 6,
  "m.h1.ut.sets/r1-02": 16,
  "m.h1.ut.sets/r1-03": 7,
  "m.h1.ut.sets/r1-04": 6,
  "m.h1.ut.sets/r1-05": 3,
  "m.h1.ut.sets/r1-06": 7,
  "m.h1.ut.sets/r1-07": [
    "{1, 2} ∈ A"
  ],
  "m.h1.ut.sets/r1-08": 15,
  "m.h1.ut.sets/r1-09": 32,
  "m.h1.ut.sets/r1-10": 24,
  "m.h1.ut.sets/r1-11": 16,
  "m.h1.ut.sets/r1-12": 20,
  "m.h1.ut.sets/r1-13": 22,
  "m.h1.ut.sets/r1-14": 18,
  "m.h1.ut.sets/r1-15": 2,
  "m.h1.ut.sets/r1-16": 24,
  "m.h1.ut.sets/r1-17": 12,
  "m.h1.ut.sets/r1-18": 1,
  "m.h1.ut.sets/r1-19": 27,
  "m.h1.ut.sets/r1-20": 26,
  "m.h1.ut.sets/r1-21": 12,
  "m.h1.ut.sets/r1-22": 6,
  "m.h1.ut.sets/r1-23": 16,
  "m.h1.ut.sets/r1-24": 784,
  "m.h1.ut.sets/r1-25": 64,
  "m.h1.ut.sets/r2-01": 6,
  "m.h1.ut.sets/r2-02": 32,
  "m.h1.ut.sets/r2-03": 63,
  "m.h1.ut.sets/r2-04": 6,
  "m.h1.ut.sets/r2-05": 2,
  "m.h1.ut.sets/r2-06": 6,
  "m.h1.ut.sets/r2-07": [
    "∅ ∈ A"
  ],
  "m.h1.ut.sets/r2-08": 19,
  "m.h1.ut.sets/r2-09": 32,
  "m.h1.ut.sets/r2-10": 56,
  "m.h1.ut.sets/r2-11": 17,
  "m.h1.ut.sets/r2-12": 20,
  "m.h1.ut.sets/r2-13": 27,
  "m.h1.ut.sets/r2-14": 10,
  "m.h1.ut.sets/r2-15": 3,
  "m.h1.ut.sets/r2-16": 48,
  "m.h1.ut.sets/r2-17": 24,
  "m.h1.ut.sets/r2-18": 4,
  "m.h1.ut.sets/r2-19": 20,
  "m.h1.ut.sets/r2-20": 57,
  "m.h1.ut.sets/r2-21": 32,
  "m.h1.ut.sets/r2-22": 12,
  "m.h1.ut.sets/r2-23": 11,
  "m.h1.ut.sets/r2-24": 144,
  "m.h1.ut.sets/r2-25": 256,
  "m.h1.ut.sets/r3-01": 9,
  "m.h1.ut.sets/r3-02": 128,
  "m.h1.ut.sets/r3-03": 15,
  "m.h1.ut.sets/r3-04": 7,
  "m.h1.ut.sets/r3-05": 2,
  "m.h1.ut.sets/r3-06": 12,
  "m.h1.ut.sets/r3-07": [
    "{c} ∈ A"
  ],
  "m.h1.ut.sets/r3-08": 26,
  "m.h1.ut.sets/r3-09": 16,
  "m.h1.ut.sets/r3-10": 12,
  "m.h1.ut.sets/r3-11": 6,
  "m.h1.ut.sets/r3-12": 16,
  "m.h1.ut.sets/r3-13": 38,
  "m.h1.ut.sets/r3-14": 18,
  "m.h1.ut.sets/r3-15": 1,
  "m.h1.ut.sets/r3-16": 12,
  "m.h1.ut.sets/r3-17": 24,
  "m.h1.ut.sets/r3-18": 8,
  "m.h1.ut.sets/r3-19": 25,
  "m.h1.ut.sets/r3-20": 11,
  "m.h1.ut.sets/r3-21": 80,
  "m.h1.ut.sets/r3-22": 24,
  "m.h1.ut.sets/r3-23": 8,
  "m.h1.ut.sets/r3-24": 336,
  "m.h1.ut.sets/r3-25": 16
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
for (const id of ["m.h1.set.meaning", "m.h1.set.subset", "m.h1.set.ops"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.sets");
if (!ut) throw new Error("m.h1.ut.sets 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 집합 (T314) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

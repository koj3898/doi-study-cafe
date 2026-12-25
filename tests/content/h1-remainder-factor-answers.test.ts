import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 나머지정리와 인수분해 (T304) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.poly.identity/c1": [
    "$(x + 1)^2 = x^2 + 2x + 1$"
  ],
  "m.h1.poly.identity/c2": 8,
  "m.h1.poly.identity/c3": 5,
  "m.h1.poly.identity/p1": -6,
  "m.h1.poly.identity/p2": 2,
  "m.h1.poly.identity/r1": 7,
  "m.h1.poly.identity/r2": 11,
  "m.h1.poly.identity/r3": 4,
  "m.h1.poly.identity/a1": 1,
  "m.h1.poly.identity/a2": 7,
  "m.h1.poly.identity/a3": 5,
  "m.h1.poly.identity/a4": 4,
  "m.h1.poly.identity/a5": 16,
  "m.h1.poly.identity/d1": 14,
  "m.h1.poly.identity/d2": 8,
  "m.h1.poly.identity/g1-1": 4,
  "m.h1.poly.identity/g1-2": -2,
  "m.h1.poly.identity/g1-3": 6,
  "m.h1.poly.identity/g2-1": 6,
  "m.h1.poly.identity/g2-2": 1,
  "m.h1.poly.identity/g2-3": -1,
  "m.h1.poly.identity/g3-1": 2,
  "m.h1.poly.identity/g3-2": 2,
  "m.h1.poly.identity/g3-3": 32,
  "m.h1.poly.remainder/c1": 5,
  "m.h1.poly.remainder/c2": -6,
  "m.h1.poly.remainder/c3": [
    "$x - 2$"
  ],
  "m.h1.poly.remainder/p1": 3,
  "m.h1.poly.remainder/p2": 4,
  "m.h1.poly.remainder/r1": 4,
  "m.h1.poly.remainder/r2": 3,
  "m.h1.poly.remainder/r3": 1,
  "m.h1.poly.remainder/a1": -3,
  "m.h1.poly.remainder/a2": 5,
  "m.h1.poly.remainder/a3": 5,
  "m.h1.poly.remainder/a4": 15,
  "m.h1.poly.remainder/a5": -6,
  "m.h1.poly.remainder/d1": 5,
  "m.h1.poly.remainder/d2": 1,
  "m.h1.poly.remainder/g1-1": 1,
  "m.h1.poly.remainder/g1-2": -1,
  "m.h1.poly.remainder/g1-3": [
    19,
    9
  ],
  "m.h1.poly.remainder/g2-1": 3,
  "m.h1.poly.remainder/g2-2": 8,
  "m.h1.poly.remainder/g2-3": 4,
  "m.h1.poly.remainder/g3-1": 1,
  "m.h1.poly.remainder/g3-2": 1,
  "m.h1.poly.remainder/g3-3": 1,
  "m.h1.poly.factor/c1": [
    "$(x + 2)(x^2 - 2x + 4)$"
  ],
  "m.h1.poly.factor/c2": 12,
  "m.h1.poly.factor/c3": 1,
  "m.h1.poly.factor/p1": 2,
  "m.h1.poly.factor/p2": -6,
  "m.h1.poly.factor/r1": 5,
  "m.h1.poly.factor/r2": 2,
  "m.h1.poly.factor/r3": 10303,
  "m.h1.poly.factor/a1": 2,
  "m.h1.poly.factor/a2": 2,
  "m.h1.poly.factor/a3": 5,
  "m.h1.poly.factor/a4": 9,
  "m.h1.poly.factor/a5": [
    "$(x + y - 1)(x - y + 1)$"
  ],
  "m.h1.poly.factor/d1": 31,
  "m.h1.poly.factor/d2": 8,
  "m.h1.poly.factor/g1-1": 6,
  "m.h1.poly.factor/g1-2": 1,
  "m.h1.poly.factor/g1-3": 9703,
  "m.h1.poly.factor/g2-1": 15,
  "m.h1.poly.factor/g2-2": 0,
  "m.h1.poly.factor/g2-3": 4,
  "m.h1.poly.factor/g3-1": 2,
  "m.h1.poly.factor/g3-2": 9,
  "m.h1.poly.factor/g3-3": 13,
  "m.h1.poly.factor/g4-1": -4,
  "m.h1.poly.factor/g4-2": 4100626,
  "m.h1.poly.factor/g4-3": 6,
  "m.h1.ut.remainder-factor/r1-01": -2,
  "m.h1.ut.remainder-factor/r1-02": 4,
  "m.h1.ut.remainder-factor/r1-03": 7,
  "m.h1.ut.remainder-factor/r1-04": -5,
  "m.h1.ut.remainder-factor/r1-05": [
    "$x - 2$"
  ],
  "m.h1.ut.remainder-factor/r1-06": 20,
  "m.h1.ut.remainder-factor/r1-07": 2,
  "m.h1.ut.remainder-factor/r1-08": 6,
  "m.h1.ut.remainder-factor/r1-09": -3,
  "m.h1.ut.remainder-factor/r1-10": 5,
  "m.h1.ut.remainder-factor/r1-11": 16,
  "m.h1.ut.remainder-factor/r1-12": 3,
  "m.h1.ut.remainder-factor/r1-13": 243,
  "m.h1.ut.remainder-factor/r1-14": 6,
  "m.h1.ut.remainder-factor/r1-15": 35,
  "m.h1.ut.remainder-factor/r1-16": 13,
  "m.h1.ut.remainder-factor/r1-17": 3,
  "m.h1.ut.remainder-factor/r1-18": 11,
  "m.h1.ut.remainder-factor/r1-19": 2,
  "m.h1.ut.remainder-factor/r1-20": 6,
  "m.h1.ut.remainder-factor/r1-21": 5,
  "m.h1.ut.remainder-factor/r1-22": 122,
  "m.h1.ut.remainder-factor/r1-23": -9,
  "m.h1.ut.remainder-factor/r1-24": -1,
  "m.h1.ut.remainder-factor/r1-25": 3,
  "m.h1.ut.remainder-factor/r2-01": 5,
  "m.h1.ut.remainder-factor/r2-02": -4,
  "m.h1.ut.remainder-factor/r2-03": 5,
  "m.h1.ut.remainder-factor/r2-04": 6,
  "m.h1.ut.remainder-factor/r2-05": [
    "$x + 1$"
  ],
  "m.h1.ut.remainder-factor/r2-06": 20,
  "m.h1.ut.remainder-factor/r2-07": -3,
  "m.h1.ut.remainder-factor/r2-08": -4,
  "m.h1.ut.remainder-factor/r2-09": 0,
  "m.h1.ut.remainder-factor/r2-10": -2,
  "m.h1.ut.remainder-factor/r2-11": 30,
  "m.h1.ut.remainder-factor/r2-12": 2,
  "m.h1.ut.remainder-factor/r2-13": 1,
  "m.h1.ut.remainder-factor/r2-14": -6,
  "m.h1.ut.remainder-factor/r2-15": 72,
  "m.h1.ut.remainder-factor/r2-16": 10,
  "m.h1.ut.remainder-factor/r2-17": 2,
  "m.h1.ut.remainder-factor/r2-18": 8,
  "m.h1.ut.remainder-factor/r2-19": 1,
  "m.h1.ut.remainder-factor/r2-20": 18,
  "m.h1.ut.remainder-factor/r2-21": 1,
  "m.h1.ut.remainder-factor/r2-22": 365,
  "m.h1.ut.remainder-factor/r2-23": -4,
  "m.h1.ut.remainder-factor/r2-24": 1,
  "m.h1.ut.remainder-factor/r2-25": 7,
  "m.h1.ut.remainder-factor/r3-01": -3,
  "m.h1.ut.remainder-factor/r3-02": 9,
  "m.h1.ut.remainder-factor/r3-03": 25,
  "m.h1.ut.remainder-factor/r3-04": 2,
  "m.h1.ut.remainder-factor/r3-05": [
    "$x - 3$"
  ],
  "m.h1.ut.remainder-factor/r3-06": 6,
  "m.h1.ut.remainder-factor/r3-07": 4,
  "m.h1.ut.remainder-factor/r3-08": -6,
  "m.h1.ut.remainder-factor/r3-09": 3,
  "m.h1.ut.remainder-factor/r3-10": 0,
  "m.h1.ut.remainder-factor/r3-11": 35,
  "m.h1.ut.remainder-factor/r3-12": 4,
  "m.h1.ut.remainder-factor/r3-13": 1,
  "m.h1.ut.remainder-factor/r3-14": 6,
  "m.h1.ut.remainder-factor/r3-15": 52,
  "m.h1.ut.remainder-factor/r3-16": 13,
  "m.h1.ut.remainder-factor/r3-17": 4,
  "m.h1.ut.remainder-factor/r3-18": 11,
  "m.h1.ut.remainder-factor/r3-19": 1,
  "m.h1.ut.remainder-factor/r3-20": 3,
  "m.h1.ut.remainder-factor/r3-21": 13,
  "m.h1.ut.remainder-factor/r3-22": 313,
  "m.h1.ut.remainder-factor/r3-23": -16,
  "m.h1.ut.remainder-factor/r3-24": 1,
  "m.h1.ut.remainder-factor/r3-25": 1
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
for (const id of ["m.h1.poly.identity", "m.h1.poly.remainder", "m.h1.poly.factor"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.remainder-factor");
if (!ut) throw new Error("m.h1.ut.remainder-factor 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 나머지정리와 인수분해 (T304) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

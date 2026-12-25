import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 사인법칙과 코사인법칙 (T322) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.law.sine/c1": 5,
  "m.h2.law.sine/c2": 32,
  "m.h2.law.sine/c3": 12,
  "m.h2.law.sine/p1": 4,
  "m.h2.law.sine/p2": 7,
  "m.h2.law.sine/r1": 30,
  "m.h2.law.sine/r2": 8,
  "m.h2.law.sine/r3": 3,
  "m.h2.law.sine/a1": 18,
  "m.h2.law.sine/a2": [
    "a = b 인 이등변삼각형"
  ],
  "m.h2.law.sine/a3": 24,
  "m.h2.law.sine/a4": [
    4,
    3
  ],
  "m.h2.law.sine/a5": 15,
  "m.h2.law.sine/d1": 12,
  "m.h2.law.sine/d2": 90,
  "m.h2.law.sine/g1-1": 4,
  "m.h2.law.sine/g1-2": 2,
  "m.h2.law.sine/g1-3": 14,
  "m.h2.law.sine/g2-1": 150,
  "m.h2.law.sine/g2-2": 36,
  "m.h2.law.sine/g2-3": 48,
  "m.h2.law.sine/g3-1": 9,
  "m.h2.law.sine/g3-2": 16,
  "m.h2.law.sine/g3-3": [
    36,
    5
  ],
  "m.h2.law.cosine/c1": 7,
  "m.h2.law.cosine/c2": 49,
  "m.h2.law.cosine/c3": [
    -1,
    2
  ],
  "m.h2.law.cosine/p1": [
    1,
    5
  ],
  "m.h2.law.cosine/p2": [
    "예각삼각형"
  ],
  "m.h2.law.cosine/r1": 7,
  "m.h2.law.cosine/r2": 13,
  "m.h2.law.cosine/r3": 60,
  "m.h2.law.cosine/a1": 120,
  "m.h2.law.cosine/a2": 9,
  "m.h2.law.cosine/a3": 120,
  "m.h2.law.cosine/a4": 129,
  "m.h2.law.cosine/a5": [
    3,
    32
  ],
  "m.h2.law.cosine/d1": 60,
  "m.h2.law.cosine/d2": [
    "a = b 인 이등변삼각형"
  ],
  "m.h2.law.cosine/g1-1": 120,
  "m.h2.law.cosine/g1-2": [
    129,
    4
  ],
  "m.h2.law.cosine/g1-3": 16,
  "m.h2.law.cosine/g2-1": 60,
  "m.h2.law.cosine/g2-2": 1,
  "m.h2.law.cosine/g2-3": [
    7,
    8
  ],
  "m.h2.law.cosine/g3-1": 19,
  "m.h2.law.cosine/g3-2": [
    56,
    13
  ],
  "m.h2.law.cosine/g3-3": 1,
  "m.h2.law.area/c1": 12,
  "m.h2.law.area/c2": 5,
  "m.h2.law.area/c3": 30,
  "m.h2.law.area/p1": [
    1,
    2
  ],
  "m.h2.law.area/p2": 300,
  "m.h2.law.area/r1": 150,
  "m.h2.law.area/r2": 30,
  "m.h2.law.area/r3": 4,
  "m.h2.law.area/a1": 108,
  "m.h2.law.area/a2": 5,
  "m.h2.law.area/a3": 3,
  "m.h2.law.area/a4": 150,
  "m.h2.law.area/a5": 6,
  "m.h2.law.area/d1": 6,
  "m.h2.law.area/d2": 8,
  "m.h2.law.area/g1-1": 60,
  "m.h2.law.area/g1-2": [
    675,
    16
  ],
  "m.h2.law.area/g1-3": 30,
  "m.h2.law.area/g2-1": [
    3,
    4
  ],
  "m.h2.law.area/g2-2": [
    169,
    3
  ],
  "m.h2.law.area/g2-3": [
    108,
    19
  ],
  "m.h2.law.area/g3-1": [
    1,
    4
  ],
  "m.h2.law.area/g3-2": [
    25,
    4
  ],
  "m.h2.law.area/g3-3": [
    -11,
    24
  ],
  "m.h2.law.area/g4-1": 15,
  "m.h2.law.area/g4-2": 84,
  "m.h2.law.area/g4-3": 75,
  "m.h2.ut.law/r1-01": 2,
  "m.h2.ut.law/r1-02": 18,
  "m.h2.ut.law/r1-03": [
    -1,
    4
  ],
  "m.h2.ut.law/r1-04": 6,
  "m.h2.ut.law/r1-05": [
    "4, 5, 7"
  ],
  "m.h2.ut.law/r1-06": 30,
  "m.h2.ut.law/r1-07": 15,
  "m.h2.ut.law/r1-08": 800,
  "m.h2.ut.law/r1-09": [
    3,
    4
  ],
  "m.h2.ut.law/r1-10": 130,
  "m.h2.ut.law/r1-11": 60,
  "m.h2.ut.law/r1-12": 192,
  "m.h2.ut.law/r1-13": 12,
  "m.h2.ut.law/r1-14": 76,
  "m.h2.ut.law/r1-15": 28,
  "m.h2.ut.law/r1-16": 20,
  "m.h2.ut.law/r1-17": 13,
  "m.h2.ut.law/r1-18": 6,
  "m.h2.ut.law/r1-19": 3,
  "m.h2.ut.law/r1-20": [
    175,
    16
  ],
  "m.h2.ut.law/r1-21": 300,
  "m.h2.ut.law/r1-22": [
    7,
    8
  ],
  "m.h2.ut.law/r1-23": [
    28,
    3
  ],
  "m.h2.ut.law/r1-24": 16,
  "m.h2.ut.law/r1-25": 768,
  "m.h2.ut.law/r2-01": [
    4,
    3
  ],
  "m.h2.ut.law/r2-02": 45,
  "m.h2.ut.law/r2-03": [
    11,
    16
  ],
  "m.h2.ut.law/r2-04": 9,
  "m.h2.ut.law/r2-05": [
    "5, 7, 9"
  ],
  "m.h2.ut.law/r2-06": 60,
  "m.h2.ut.law/r2-07": 12,
  "m.h2.ut.law/r2-08": 150,
  "m.h2.ut.law/r2-09": [
    11,
    14
  ],
  "m.h2.ut.law/r2-10": 48,
  "m.h2.ut.law/r2-11": 30,
  "m.h2.ut.law/r2-12": 3,
  "m.h2.ut.law/r2-13": 36,
  "m.h2.ut.law/r2-14": 19,
  "m.h2.ut.law/r2-15": 13,
  "m.h2.ut.law/r2-16": 15,
  "m.h2.ut.law/r2-17": 19,
  "m.h2.ut.law/r2-18": 12,
  "m.h2.ut.law/r2-19": 6,
  "m.h2.ut.law/r2-20": [
    864,
    49
  ],
  "m.h2.ut.law/r2-21": 588,
  "m.h2.ut.law/r2-22": [
    -1,
    2
  ],
  "m.h2.ut.law/r2-23": [
    97,
    3
  ],
  "m.h2.ut.law/r2-24": 72,
  "m.h2.ut.law/r2-25": 4563,
  "m.h2.ut.law/r3-01": 3,
  "m.h2.ut.law/r3-02": 66,
  "m.h2.ut.law/r3-03": [
    23,
    32
  ],
  "m.h2.ut.law/r3-04": 32,
  "m.h2.ut.law/r3-05": [
    "2, 3, 4"
  ],
  "m.h2.ut.law/r3-06": 45,
  "m.h2.ut.law/r3-07": 14,
  "m.h2.ut.law/r3-08": 54,
  "m.h2.ut.law/r3-09": [
    15,
    16
  ],
  "m.h2.ut.law/r3-10": 13,
  "m.h2.ut.law/r3-11": 135,
  "m.h2.ut.law/r3-12": [
    243,
    4
  ],
  "m.h2.ut.law/r3-13": 16,
  "m.h2.ut.law/r3-14": 26,
  "m.h2.ut.law/r3-15": 52,
  "m.h2.ut.law/r3-16": 28,
  "m.h2.ut.law/r3-17": 21,
  "m.h2.ut.law/r3-18": 4,
  "m.h2.ut.law/r3-19": 4,
  "m.h2.ut.law/r3-20": [
    56,
    9
  ],
  "m.h2.ut.law/r3-21": 108,
  "m.h2.ut.law/r3-22": [
    "b = c 인 이등변삼각형"
  ],
  "m.h2.ut.law/r3-23": [
    19,
    3
  ],
  "m.h2.ut.law/r3-24": 8,
  "m.h2.ut.law/r3-25": 12288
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
for (const id of ["m.h2.law.sine", "m.h2.law.cosine", "m.h2.law.area"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.law");
if (!ut) throw new Error("m.h2.ut.law 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 사인법칙과 코사인법칙 (T322) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

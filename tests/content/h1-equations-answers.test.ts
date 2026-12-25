import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 여러 가지 방정식 (T308) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.eqn.higher/c1": 2,
  "m.h1.eqn.higher/c2": 3,
  "m.h1.eqn.higher/c3": 4,
  "m.h1.eqn.higher/p1": -3,
  "m.h1.eqn.higher/p2": -3,
  "m.h1.eqn.higher/r1": 3,
  "m.h1.eqn.higher/r2": 4,
  "m.h1.eqn.higher/r3": 5,
  "m.h1.eqn.higher/a1": -2,
  "m.h1.eqn.higher/a2": 6,
  "m.h1.eqn.higher/a3": 0,
  "m.h1.eqn.higher/a4": -2,
  "m.h1.eqn.higher/a5": -1,
  "m.h1.eqn.higher/d1": -2,
  "m.h1.eqn.higher/d2": 4,
  "m.h1.eqn.higher/g1-1": 9,
  "m.h1.eqn.higher/g1-2": 3,
  "m.h1.eqn.higher/g1-3": 2,
  "m.h1.eqn.higher/g2-1": -2,
  "m.h1.eqn.higher/g2-2": -1,
  "m.h1.eqn.higher/g2-3": 1,
  "m.h1.eqn.higher/g3-1": 1,
  "m.h1.eqn.higher/g3-2": 11,
  "m.h1.eqn.higher/g3-3": 0,
  "m.h1.eqn.linquad/c1": 5,
  "m.h1.eqn.linquad/c2": 3,
  "m.h1.eqn.linquad/c3": [
    "일차방정식을 한 문자에 대해 풀어 이차방정식에 대입한다"
  ],
  "m.h1.eqn.linquad/p1": 2,
  "m.h1.eqn.linquad/p2": -4,
  "m.h1.eqn.linquad/r1": 6,
  "m.h1.eqn.linquad/r2": 6,
  "m.h1.eqn.linquad/r3": 6,
  "m.h1.eqn.linquad/a1": 2,
  "m.h1.eqn.linquad/a2": 2,
  "m.h1.eqn.linquad/a3": 65,
  "m.h1.eqn.linquad/a4": 4,
  "m.h1.eqn.linquad/a5": 60,
  "m.h1.eqn.linquad/d1": 5,
  "m.h1.eqn.linquad/d2": 4,
  "m.h1.eqn.linquad/g1-1": 4,
  "m.h1.eqn.linquad/g1-2": 4,
  "m.h1.eqn.linquad/g1-3": 7,
  "m.h1.eqn.linquad/g2-1": 8,
  "m.h1.eqn.linquad/g2-2": 28,
  "m.h1.eqn.linquad/g2-3": 10,
  "m.h1.eqn.linquad/g3-1": 36,
  "m.h1.eqn.linquad/g3-2": -1,
  "m.h1.eqn.linquad/g3-3": 26,
  "m.h1.eqn.quadquad/c1": 4,
  "m.h1.eqn.quadquad/c2": 6,
  "m.h1.eqn.quadquad/c3": 2,
  "m.h1.eqn.quadquad/p1": 3,
  "m.h1.eqn.quadquad/p2": 3,
  "m.h1.eqn.quadquad/r1": 5,
  "m.h1.eqn.quadquad/r2": 14,
  "m.h1.eqn.quadquad/r3": 4,
  "m.h1.eqn.quadquad/a1": -3,
  "m.h1.eqn.quadquad/a2": 12,
  "m.h1.eqn.quadquad/a3": 4,
  "m.h1.eqn.quadquad/a4": 4,
  "m.h1.eqn.quadquad/a5": 5,
  "m.h1.eqn.quadquad/d1": -1,
  "m.h1.eqn.quadquad/d2": 5,
  "m.h1.eqn.quadquad/g1-1": 3,
  "m.h1.eqn.quadquad/g1-2": 8,
  "m.h1.eqn.quadquad/g1-3": 2,
  "m.h1.eqn.quadquad/g2-1": 5,
  "m.h1.eqn.quadquad/g2-2": 1,
  "m.h1.eqn.quadquad/g2-3": 72,
  "m.h1.eqn.quadquad/g3-1": 4,
  "m.h1.eqn.quadquad/g3-2": -1,
  "m.h1.eqn.quadquad/g3-3": 14,
  "m.h1.eqn.quadquad/g4-1": 8,
  "m.h1.eqn.quadquad/g4-2": -2,
  "m.h1.eqn.quadquad/g4-3": 36,
  "m.h1.ut.equations/r1-01": 3,
  "m.h1.ut.equations/r1-02": 4,
  "m.h1.ut.equations/r1-03": 4,
  "m.h1.ut.equations/r1-04": 5,
  "m.h1.ut.equations/r1-05": 5,
  "m.h1.ut.equations/r1-06": 4,
  "m.h1.ut.equations/r1-07": 7,
  "m.h1.ut.equations/r1-08": -1,
  "m.h1.ut.equations/r1-09": -6,
  "m.h1.ut.equations/r1-10": 4,
  "m.h1.ut.equations/r1-11": 1,
  "m.h1.ut.equations/r1-12": -1,
  "m.h1.ut.equations/r1-13": 72,
  "m.h1.ut.equations/r1-14": -4,
  "m.h1.ut.equations/r1-15": 5,
  "m.h1.ut.equations/r1-16": 8,
  "m.h1.ut.equations/r1-17": 8,
  "m.h1.ut.equations/r1-18": 4,
  "m.h1.ut.equations/r1-19": 28,
  "m.h1.ut.equations/r1-20": 5,
  "m.h1.ut.equations/r1-21": 12,
  "m.h1.ut.equations/r1-22": 17,
  "m.h1.ut.equations/r1-23": 1,
  "m.h1.ut.equations/r1-24": 12,
  "m.h1.ut.equations/r1-25": 6,
  "m.h1.ut.equations/r2-01": 4,
  "m.h1.ut.equations/r2-02": 5,
  "m.h1.ut.equations/r2-03": 3,
  "m.h1.ut.equations/r2-04": 5,
  "m.h1.ut.equations/r2-05": 8,
  "m.h1.ut.equations/r2-06": 7,
  "m.h1.ut.equations/r2-07": 5,
  "m.h1.ut.equations/r2-08": -1,
  "m.h1.ut.equations/r2-09": 6,
  "m.h1.ut.equations/r2-10": -2,
  "m.h1.ut.equations/r2-11": 2,
  "m.h1.ut.equations/r2-12": 2,
  "m.h1.ut.equations/r2-13": 35,
  "m.h1.ut.equations/r2-14": -5,
  "m.h1.ut.equations/r2-15": 13,
  "m.h1.ut.equations/r2-16": 1,
  "m.h1.ut.equations/r2-17": 12,
  "m.h1.ut.equations/r2-18": 2,
  "m.h1.ut.equations/r2-19": 65,
  "m.h1.ut.equations/r2-20": 10,
  "m.h1.ut.equations/r2-21": -9,
  "m.h1.ut.equations/r2-22": 28,
  "m.h1.ut.equations/r2-23": -1,
  "m.h1.ut.equations/r2-24": 8,
  "m.h1.ut.equations/r2-25": 5,
  "m.h1.ut.equations/r3-01": 5,
  "m.h1.ut.equations/r3-02": 6,
  "m.h1.ut.equations/r3-03": 5,
  "m.h1.ut.equations/r3-04": 4,
  "m.h1.ut.equations/r3-05": 8,
  "m.h1.ut.equations/r3-06": 3,
  "m.h1.ut.equations/r3-07": 11,
  "m.h1.ut.equations/r3-08": -1,
  "m.h1.ut.equations/r3-09": -2,
  "m.h1.ut.equations/r3-10": 8,
  "m.h1.ut.equations/r3-11": 1,
  "m.h1.ut.equations/r3-12": 7,
  "m.h1.ut.equations/r3-13": 91,
  "m.h1.ut.equations/r3-14": -6,
  "m.h1.ut.equations/r3-15": 17,
  "m.h1.ut.equations/r3-16": 13,
  "m.h1.ut.equations/r3-17": 16,
  "m.h1.ut.equations/r3-18": 3,
  "m.h1.ut.equations/r3-19": 217,
  "m.h1.ut.equations/r3-20": 15,
  "m.h1.ut.equations/r3-21": -20,
  "m.h1.ut.equations/r3-22": 41,
  "m.h1.ut.equations/r3-23": -1,
  "m.h1.ut.equations/r3-24": 16,
  "m.h1.ut.equations/r3-25": 4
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
for (const id of ["m.h1.eqn.higher", "m.h1.eqn.linquad", "m.h1.eqn.quadquad"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.equations");
if (!ut) throw new Error("m.h1.ut.equations 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 여러 가지 방정식 (T308) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 유리함수와 무리함수 (T317) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.ri.ratexpr/c1": 1,
  "m.h1.ri.ratexpr/c2": 2,
  "m.h1.ri.ratexpr/c3": [
    "더 약분할 수 없다"
  ],
  "m.h1.ri.ratexpr/p1": 2,
  "m.h1.ri.ratexpr/p2": [
    9,
    10
  ],
  "m.h1.ri.ratexpr/r1": 4,
  "m.h1.ri.ratexpr/r2": 2,
  "m.h1.ri.ratexpr/r3": 180,
  "m.h1.ri.ratexpr/a1": 4,
  "m.h1.ri.ratexpr/a2": 2,
  "m.h1.ri.ratexpr/a3": 6,
  "m.h1.ri.ratexpr/a4": [
    10,
    21
  ],
  "m.h1.ri.ratexpr/a5": 7,
  "m.h1.ri.ratexpr/d1": 3,
  "m.h1.ri.ratexpr/d2": [
    2,
    3
  ],
  "m.h1.ri.ratexpr/g1-1": [
    9,
    22
  ],
  "m.h1.ri.ratexpr/g1-2": 18,
  "m.h1.ri.ratexpr/g1-3": 4,
  "m.h1.ri.ratexpr/g2-1": [
    325,
    462
  ],
  "m.h1.ri.ratexpr/g2-2": 2,
  "m.h1.ri.ratexpr/g2-3": [
    3,
    10
  ],
  "m.h1.ri.ratexpr/g3-1": 5,
  "m.h1.ri.ratexpr/g3-2": [
    1,
    11
  ],
  "m.h1.ri.ratexpr/g3-3": 0,
  "m.h1.ri.ratgraph/c1": 4,
  "m.h1.ri.ratgraph/c2": [
    "제1사분면과 제3사분면"
  ],
  "m.h1.ri.ratgraph/c3": 10,
  "m.h1.ri.ratgraph/p1": 3,
  "m.h1.ri.ratgraph/p2": 3,
  "m.h1.ri.ratgraph/r1": 5,
  "m.h1.ri.ratgraph/r2": 10,
  "m.h1.ri.ratgraph/r3": 80,
  "m.h1.ri.ratgraph/a1": 8,
  "m.h1.ri.ratgraph/a2": 5,
  "m.h1.ri.ratgraph/a3": [
    9,
    2
  ],
  "m.h1.ri.ratgraph/a4": 1,
  "m.h1.ri.ratgraph/a5": 3,
  "m.h1.ri.ratgraph/d1": 6,
  "m.h1.ri.ratgraph/d2": -2,
  "m.h1.ri.ratgraph/g1-1": 1,
  "m.h1.ri.ratgraph/g1-2": 2,
  "m.h1.ri.ratgraph/g1-3": 3,
  "m.h1.ri.ratgraph/g2-1": 5,
  "m.h1.ri.ratgraph/g2-2": 2,
  "m.h1.ri.ratgraph/g2-3": 8,
  "m.h1.ri.ratgraph/g3-1": 4,
  "m.h1.ri.ratgraph/g3-2": -1,
  "m.h1.ri.ratgraph/g3-3": 1,
  "m.h1.ri.ratgraph/g4-1": 4,
  "m.h1.ri.ratgraph/g4-2": -5,
  "m.h1.ri.ratgraph/g4-3": 5,
  "m.h1.ri.irrational/c1": 5,
  "m.h1.ri.irrational/c2": 3,
  "m.h1.ri.irrational/c3": [
    "{x | x ≤ 0}"
  ],
  "m.h1.ri.irrational/p1": -3,
  "m.h1.ri.irrational/p2": [
    "제3사분면과 제4사분면"
  ],
  "m.h1.ri.irrational/r1": 9,
  "m.h1.ri.irrational/r2": 4,
  "m.h1.ri.irrational/r3": 25,
  "m.h1.ri.irrational/a1": -12,
  "m.h1.ri.irrational/a2": 7,
  "m.h1.ri.irrational/a3": 5,
  "m.h1.ri.irrational/a4": 3,
  "m.h1.ri.irrational/a5": 2,
  "m.h1.ri.irrational/d1": [
    -7,
    4
  ],
  "m.h1.ri.irrational/d2": 5,
  "m.h1.ri.irrational/g1-1": 9,
  "m.h1.ri.irrational/g1-2": 9,
  "m.h1.ri.irrational/g1-3": 3,
  "m.h1.ri.irrational/g2-1": [
    9,
    4
  ],
  "m.h1.ri.irrational/g2-2": 8,
  "m.h1.ri.irrational/g2-3": 6,
  "m.h1.ri.irrational/g3-1": -4,
  "m.h1.ri.irrational/g3-2": 2,
  "m.h1.ri.irrational/g3-3": 10,
  "m.h1.ut.ratirr/r1-01": 3,
  "m.h1.ut.ratirr/r1-02": 5,
  "m.h1.ut.ratirr/r1-03": 4,
  "m.h1.ut.ratirr/r1-04": 2,
  "m.h1.ut.ratirr/r1-05": [
    "제2사분면과 제4사분면"
  ],
  "m.h1.ut.ratirr/r1-06": 3,
  "m.h1.ut.ratirr/r1-07": 17,
  "m.h1.ut.ratirr/r1-08": 4,
  "m.h1.ut.ratirr/r1-09": 6,
  "m.h1.ut.ratirr/r1-10": 10,
  "m.h1.ut.ratirr/r1-11": 6,
  "m.h1.ut.ratirr/r1-12": 3,
  "m.h1.ut.ratirr/r1-13": [
    15,
    16
  ],
  "m.h1.ut.ratirr/r1-14": 8,
  "m.h1.ut.ratirr/r1-15": 13,
  "m.h1.ut.ratirr/r1-16": 7,
  "m.h1.ut.ratirr/r1-17": [
    -3,
    2
  ],
  "m.h1.ut.ratirr/r1-18": 8,
  "m.h1.ut.ratirr/r1-19": [
    -1,
    2
  ],
  "m.h1.ut.ratirr/r1-20": 3,
  "m.h1.ut.ratirr/r1-21": 4,
  "m.h1.ut.ratirr/r1-22": [
    1,
    2
  ],
  "m.h1.ut.ratirr/r1-23": 6,
  "m.h1.ut.ratirr/r1-24": [
    265,
    6
  ],
  "m.h1.ut.ratirr/r1-25": 12,
  "m.h1.ut.ratirr/r2-01": -4,
  "m.h1.ut.ratirr/r2-02": 3,
  "m.h1.ut.ratirr/r2-03": 5,
  "m.h1.ut.ratirr/r2-04": 1,
  "m.h1.ut.ratirr/r2-05": [
    "제1사분면과 제3사분면"
  ],
  "m.h1.ut.ratirr/r2-06": 5,
  "m.h1.ut.ratirr/r2-07": 7,
  "m.h1.ut.ratirr/r2-08": 13,
  "m.h1.ut.ratirr/r2-09": -2,
  "m.h1.ut.ratirr/r2-10": 3,
  "m.h1.ut.ratirr/r2-11": 2,
  "m.h1.ut.ratirr/r2-12": 9,
  "m.h1.ut.ratirr/r2-13": [
    29,
    45
  ],
  "m.h1.ut.ratirr/r2-14": -13,
  "m.h1.ut.ratirr/r2-15": 4,
  "m.h1.ut.ratirr/r2-16": 7,
  "m.h1.ut.ratirr/r2-17": [
    1,
    2
  ],
  "m.h1.ut.ratirr/r2-18": 4,
  "m.h1.ut.ratirr/r2-19": [
    3,
    2
  ],
  "m.h1.ut.ratirr/r2-20": 4,
  "m.h1.ut.ratirr/r2-21": 5,
  "m.h1.ut.ratirr/r2-22": [
    1,
    4
  ],
  "m.h1.ut.ratirr/r2-23": 4,
  "m.h1.ut.ratirr/r2-24": [
    -35,
    3
  ],
  "m.h1.ut.ratirr/r2-25": 9,
  "m.h1.ut.ratirr/r3-01": 4,
  "m.h1.ut.ratirr/r3-02": -2,
  "m.h1.ut.ratirr/r3-03": 7,
  "m.h1.ut.ratirr/r3-04": 2,
  "m.h1.ut.ratirr/r3-05": [
    "제4사분면"
  ],
  "m.h1.ut.ratirr/r3-06": -3,
  "m.h1.ut.ratirr/r3-07": 3,
  "m.h1.ut.ratirr/r3-08": -6,
  "m.h1.ut.ratirr/r3-09": -4,
  "m.h1.ut.ratirr/r3-10": 2,
  "m.h1.ut.ratirr/r3-11": 6,
  "m.h1.ut.ratirr/r3-12": 2,
  "m.h1.ut.ratirr/r3-13": [
    11,
    26
  ],
  "m.h1.ut.ratirr/r3-14": 4,
  "m.h1.ut.ratirr/r3-15": 0,
  "m.h1.ut.ratirr/r3-16": 9,
  "m.h1.ut.ratirr/r3-17": [
    7,
    2
  ],
  "m.h1.ut.ratirr/r3-18": 2,
  "m.h1.ut.ratirr/r3-19": [
    1,
    3
  ],
  "m.h1.ut.ratirr/r3-20": 5,
  "m.h1.ut.ratirr/r3-21": 6,
  "m.h1.ut.ratirr/r3-22": [
    1,
    6
  ],
  "m.h1.ut.ratirr/r3-23": 8,
  "m.h1.ut.ratirr/r3-24": 100,
  "m.h1.ut.ratirr/r3-25": 22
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
for (const id of ["m.h1.ri.ratexpr", "m.h1.ri.irrational", "m.h1.ri.ratgraph"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.ratirr");
if (!ut) throw new Error("m.h1.ut.ratirr 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 유리함수와 무리함수 (T317) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

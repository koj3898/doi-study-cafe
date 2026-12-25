import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 지수함수와 로그함수 (T319) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.ef.common/c1": 3,
  "m.h2.ef.common/c2": -2,
  "m.h2.ef.common/c3": 2,
  "m.h2.ef.common/p1": 7,
  "m.h2.ef.common/p2": 4,
  "m.h2.ef.common/r1": 10000,
  "m.h2.ef.common/r2": 1000,
  "m.h2.ef.common/r3": 24,
  "m.h2.ef.common/a1": 15,
  "m.h2.ef.common/a2": 8,
  "m.h2.ef.common/a3": 900,
  "m.h2.ef.common/a4": 1000,
  "m.h2.ef.common/a5": 4,
  "m.h2.ef.common/d1": 10,
  "m.h2.ef.common/d2": 2000,
  "m.h2.ef.common/g1-1": 1,
  "m.h2.ef.common/g1-2": 24,
  "m.h2.ef.common/g1-3": 10000,
  "m.h2.ef.common/g2-1": 3,
  "m.h2.ef.common/g2-2": 14,
  "m.h2.ef.common/g2-3": 12,
  "m.h2.ef.common/g3-1": 17,
  "m.h2.ef.common/g3-2": 7,
  "m.h2.ef.common/g3-3": 7,
  "m.h2.ef.graph/c1": 3,
  "m.h2.ef.graph/c2": [
    "x 가 커지면 y 는 작아진다"
  ],
  "m.h2.ef.graph/c3": 2,
  "m.h2.ef.graph/p1": 4,
  "m.h2.ef.graph/p2": 8,
  "m.h2.ef.graph/r1": 800,
  "m.h2.ef.graph/r2": 8,
  "m.h2.ef.graph/r3": 8000,
  "m.h2.ef.graph/a1": [
    17,
    2
  ],
  "m.h2.ef.graph/a2": 4,
  "m.h2.ef.graph/a3": [
    1,
    3
  ],
  "m.h2.ef.graph/a4": 4,
  "m.h2.ef.graph/a5": [
    "log₂ 3"
  ],
  "m.h2.ef.graph/d1": 4,
  "m.h2.ef.graph/d2": 2,
  "m.h2.ef.graph/g1-1": 6,
  "m.h2.ef.graph/g1-2": 9,
  "m.h2.ef.graph/g1-3": 2,
  "m.h2.ef.graph/g2-1": 6,
  "m.h2.ef.graph/g2-2": 2,
  "m.h2.ef.graph/g2-3": 4,
  "m.h2.ef.graph/g3-1": 3,
  "m.h2.ef.graph/g3-2": 6,
  "m.h2.ef.graph/g3-3": 2,
  "m.h2.ef.equation/c1": 3,
  "m.h2.ef.equation/c2": 10,
  "m.h2.ef.equation/c3": [
    "x < −3"
  ],
  "m.h2.ef.equation/p1": 2,
  "m.h2.ef.equation/p2": 4,
  "m.h2.ef.equation/r1": 5,
  "m.h2.ef.equation/r2": 12,
  "m.h2.ef.equation/r3": 100,
  "m.h2.ef.equation/a1": 1,
  "m.h2.ef.equation/a2": 7,
  "m.h2.ef.equation/a3": -3,
  "m.h2.ef.equation/a4": 8,
  "m.h2.ef.equation/a5": 3,
  "m.h2.ef.equation/d1": 1,
  "m.h2.ef.equation/d2": 3,
  "m.h2.ef.equation/g1-1": 2,
  "m.h2.ef.equation/g1-2": 4,
  "m.h2.ef.equation/g1-3": 4,
  "m.h2.ef.equation/g2-1": 3,
  "m.h2.ef.equation/g2-2": 3,
  "m.h2.ef.equation/g2-3": 3,
  "m.h2.ef.equation/g3-1": 9,
  "m.h2.ef.equation/g3-2": 4,
  "m.h2.ef.equation/g3-3": 10,
  "m.h2.ef.equation/g4-1": 2,
  "m.h2.ef.equation/g4-2": 27,
  "m.h2.ef.equation/g4-3": 8,
  "m.h2.ut.expfunc/r1-01": -3,
  "m.h2.ut.expfunc/r1-02": 10,
  "m.h2.ut.expfunc/r1-03": -4,
  "m.h2.ut.expfunc/r1-04": -4,
  "m.h2.ut.expfunc/r1-05": 4,
  "m.h2.ut.expfunc/r1-06": 13,
  "m.h2.ut.expfunc/r1-07": 5,
  "m.h2.ut.expfunc/r1-08": 8,
  "m.h2.ut.expfunc/r1-09": 2,
  "m.h2.ut.expfunc/r1-10": 2,
  "m.h2.ut.expfunc/r1-11": [
    17,
    4
  ],
  "m.h2.ut.expfunc/r1-12": 4,
  "m.h2.ut.expfunc/r1-13": 4,
  "m.h2.ut.expfunc/r1-14": 4,
  "m.h2.ut.expfunc/r1-15": 2,
  "m.h2.ut.expfunc/r1-16": 4,
  "m.h2.ut.expfunc/r1-17": 1,
  "m.h2.ut.expfunc/r1-18": 8,
  "m.h2.ut.expfunc/r1-19": 32,
  "m.h2.ut.expfunc/r1-20": 6,
  "m.h2.ut.expfunc/r1-21": 5,
  "m.h2.ut.expfunc/r1-22": 15,
  "m.h2.ut.expfunc/r1-23": 8,
  "m.h2.ut.expfunc/r1-24": 7,
  "m.h2.ut.expfunc/r1-25": 1,
  "m.h2.ut.expfunc/r2-01": 4,
  "m.h2.ut.expfunc/r2-02": 10,
  "m.h2.ut.expfunc/r2-03": 6,
  "m.h2.ut.expfunc/r2-04": 5,
  "m.h2.ut.expfunc/r2-05": -4,
  "m.h2.ut.expfunc/r2-06": 13,
  "m.h2.ut.expfunc/r2-07": 3,
  "m.h2.ut.expfunc/r2-08": 8,
  "m.h2.ut.expfunc/r2-09": 2,
  "m.h2.ut.expfunc/r2-10": 3,
  "m.h2.ut.expfunc/r2-11": 6,
  "m.h2.ut.expfunc/r2-12": -3,
  "m.h2.ut.expfunc/r2-13": 9,
  "m.h2.ut.expfunc/r2-14": 2,
  "m.h2.ut.expfunc/r2-15": 2,
  "m.h2.ut.expfunc/r2-16": 2,
  "m.h2.ut.expfunc/r2-17": 3,
  "m.h2.ut.expfunc/r2-18": 3,
  "m.h2.ut.expfunc/r2-19": 3,
  "m.h2.ut.expfunc/r2-20": 8,
  "m.h2.ut.expfunc/r2-21": 9,
  "m.h2.ut.expfunc/r2-22": 80,
  "m.h2.ut.expfunc/r2-23": 1,
  "m.h2.ut.expfunc/r2-24": 6,
  "m.h2.ut.expfunc/r2-25": 3,
  "m.h2.ut.expfunc/r3-01": [
    3,
    2
  ],
  "m.h2.ut.expfunc/r3-02": 11,
  "m.h2.ut.expfunc/r3-03": 5,
  "m.h2.ut.expfunc/r3-04": 3,
  "m.h2.ut.expfunc/r3-05": [
    3,
    2
  ],
  "m.h2.ut.expfunc/r3-06": 9,
  "m.h2.ut.expfunc/r3-07": 3,
  "m.h2.ut.expfunc/r3-08": 7,
  "m.h2.ut.expfunc/r3-09": 4,
  "m.h2.ut.expfunc/r3-10": 4,
  "m.h2.ut.expfunc/r3-11": 12,
  "m.h2.ut.expfunc/r3-12": 4,
  "m.h2.ut.expfunc/r3-13": 6,
  "m.h2.ut.expfunc/r3-14": 5,
  "m.h2.ut.expfunc/r3-15": 4,
  "m.h2.ut.expfunc/r3-16": 5,
  "m.h2.ut.expfunc/r3-17": 2,
  "m.h2.ut.expfunc/r3-18": 9,
  "m.h2.ut.expfunc/r3-19": 1000,
  "m.h2.ut.expfunc/r3-20": 8,
  "m.h2.ut.expfunc/r3-21": 17,
  "m.h2.ut.expfunc/r3-22": 8,
  "m.h2.ut.expfunc/r3-23": 9,
  "m.h2.ut.expfunc/r3-24": 17,
  "m.h2.ut.expfunc/r3-25": 0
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
for (const id of ["m.h2.ef.common", "m.h2.ef.graph", "m.h2.ef.equation"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.expfunc");
if (!ut) throw new Error("m.h2.ut.expfunc 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 지수함수와 로그함수 (T319) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

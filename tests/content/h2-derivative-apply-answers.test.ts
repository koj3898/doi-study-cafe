import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 도함수의 활용 (2) (T329) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.da.equation/c1": 3,
  "m.h2.da.equation/c2": 2,
  "m.h2.da.equation/c3": 3,
  "m.h2.da.equation/p1": 26,
  "m.h2.da.equation/p2": [
    "(극댓값) × (극솟값) < 0"
  ],
  "m.h2.da.equation/r1": 2,
  "m.h2.da.equation/r2": 3,
  "m.h2.da.equation/r3": 2,
  "m.h2.da.equation/a1": 4,
  "m.h2.da.equation/a2": 17,
  "m.h2.da.equation/a3": 31,
  "m.h2.da.equation/a4": 0,
  "m.h2.da.equation/a5": 2,
  "m.h2.da.equation/d1": 2,
  "m.h2.da.equation/d2": -4,
  "m.h2.da.equation/g1-1": 31,
  "m.h2.da.equation/g1-2": 3,
  "m.h2.da.equation/g1-3": 4,
  "m.h2.da.equation/g2-1": 3,
  "m.h2.da.equation/g2-2": 2,
  "m.h2.da.equation/g2-3": 6,
  "m.h2.da.equation/g3-1": 26,
  "m.h2.da.equation/g3-2": 7,
  "m.h2.da.equation/g3-3": 2,
  "m.h2.da.equation/g4-1": 20,
  "m.h2.da.equation/g4-2": 1,
  "m.h2.da.equation/g4-3": 15,
  "m.h2.da.inequality/c1": 1,
  "m.h2.da.inequality/c2": 2,
  "m.h2.da.inequality/c3": 0,
  "m.h2.da.inequality/p1": 2,
  "m.h2.da.inequality/p2": [
    "h(x) = f(x) − g(x) 의 x ≥ 0 에서의 최솟값이 0 이상임을 보인다"
  ],
  "m.h2.da.inequality/r1": 1,
  "m.h2.da.inequality/r2": 4,
  "m.h2.da.inequality/r3": 32,
  "m.h2.da.inequality/a1": 0,
  "m.h2.da.inequality/a2": 3,
  "m.h2.da.inequality/a3": -4,
  "m.h2.da.inequality/a4": 2,
  "m.h2.da.inequality/a5": -2,
  "m.h2.da.inequality/d1": 1,
  "m.h2.da.inequality/d2": 1,
  "m.h2.da.inequality/g1-1": 27,
  "m.h2.da.inequality/g1-2": 3,
  "m.h2.da.inequality/g1-3": 1,
  "m.h2.da.inequality/g2-1": 7,
  "m.h2.da.inequality/g2-2": 0,
  "m.h2.da.inequality/g2-3": 2,
  "m.h2.da.inequality/g3-1": 1,
  "m.h2.da.inequality/g3-2": 27,
  "m.h2.da.inequality/g3-3": 2,
  "m.h2.da.motion/c1": 9,
  "m.h2.da.motion/c2": 6,
  "m.h2.da.motion/c3": 2,
  "m.h2.da.motion/p1": 4,
  "m.h2.da.motion/p2": [
    "점이 양의 방향으로 움직인다"
  ],
  "m.h2.da.motion/r1": 20,
  "m.h2.da.motion/r2": 50,
  "m.h2.da.motion/r3": 12,
  "m.h2.da.motion/a1": 12,
  "m.h2.da.motion/a2": 12,
  "m.h2.da.motion/a3": 1,
  "m.h2.da.motion/a4": -3,
  "m.h2.da.motion/a5": 30,
  "m.h2.da.motion/d1": 3,
  "m.h2.da.motion/d2": 2,
  "m.h2.da.motion/g1-1": 28,
  "m.h2.da.motion/g1-2": [
    3,
    2
  ],
  "m.h2.da.motion/g1-3": [
    133,
    4
  ],
  "m.h2.da.motion/g2-1": 18,
  "m.h2.da.motion/g2-2": 3,
  "m.h2.da.motion/g2-3": 3,
  "m.h2.da.motion/g3-1": 41,
  "m.h2.da.motion/g3-2": 9,
  "m.h2.da.motion/g3-3": -6,
  "m.h2.ut.dapply/r1-01": 3,
  "m.h2.ut.dapply/r1-02": 2,
  "m.h2.ut.dapply/r1-03": 9,
  "m.h2.ut.dapply/r1-04": 16,
  "m.h2.ut.dapply/r1-05": 9,
  "m.h2.ut.dapply/r1-06": 2,
  "m.h2.ut.dapply/r1-07": 3,
  "m.h2.ut.dapply/r1-08": [
    "속도"
  ],
  "m.h2.ut.dapply/r1-09": 3,
  "m.h2.ut.dapply/r1-10": 128,
  "m.h2.ut.dapply/r1-11": 48,
  "m.h2.ut.dapply/r1-12": 0,
  "m.h2.ut.dapply/r1-13": 34,
  "m.h2.ut.dapply/r1-14": 12,
  "m.h2.ut.dapply/r1-15": 80,
  "m.h2.ut.dapply/r1-16": 27,
  "m.h2.ut.dapply/r1-17": 54,
  "m.h2.ut.dapply/r1-18": 2,
  "m.h2.ut.dapply/r1-19": 46,
  "m.h2.ut.dapply/r1-20": 7,
  "m.h2.ut.dapply/r1-21": 3,
  "m.h2.ut.dapply/r1-22": -1,
  "m.h2.ut.dapply/r1-23": -22,
  "m.h2.ut.dapply/r1-24": 1,
  "m.h2.ut.dapply/r1-25": 15,
  "m.h2.ut.dapply/r2-01": 3,
  "m.h2.ut.dapply/r2-02": 2,
  "m.h2.ut.dapply/r2-03": 4,
  "m.h2.ut.dapply/r2-04": 54,
  "m.h2.ut.dapply/r2-05": 5,
  "m.h2.ut.dapply/r2-06": 14,
  "m.h2.ut.dapply/r2-07": 4,
  "m.h2.ut.dapply/r2-08": [
    "바뀌지 않는다"
  ],
  "m.h2.ut.dapply/r2-09": 31,
  "m.h2.ut.dapply/r2-10": 16,
  "m.h2.ut.dapply/r2-11": 16,
  "m.h2.ut.dapply/r2-12": -16,
  "m.h2.ut.dapply/r2-13": 8,
  "m.h2.ut.dapply/r2-14": 0,
  "m.h2.ut.dapply/r2-15": 50,
  "m.h2.ut.dapply/r2-16": 4,
  "m.h2.ut.dapply/r2-17": 4,
  "m.h2.ut.dapply/r2-18": 2,
  "m.h2.ut.dapply/r2-19": 11,
  "m.h2.ut.dapply/r2-20": 3,
  "m.h2.ut.dapply/r2-21": 9,
  "m.h2.ut.dapply/r2-22": 4,
  "m.h2.ut.dapply/r2-23": -27,
  "m.h2.ut.dapply/r2-24": -1,
  "m.h2.ut.dapply/r2-25": 27,
  "m.h2.ut.dapply/r3-01": 1,
  "m.h2.ut.dapply/r3-02": 2,
  "m.h2.ut.dapply/r3-03": 25,
  "m.h2.ut.dapply/r3-04": 128,
  "m.h2.ut.dapply/r3-05": 8,
  "m.h2.ut.dapply/r3-06": 18,
  "m.h2.ut.dapply/r3-07": 5,
  "m.h2.ut.dapply/r3-08": [
    "t = 1 에서의 속도"
  ],
  "m.h2.ut.dapply/r3-09": 31,
  "m.h2.ut.dapply/r3-10": 54,
  "m.h2.ut.dapply/r3-11": 243,
  "m.h2.ut.dapply/r3-12": -2,
  "m.h2.ut.dapply/r3-13": 23,
  "m.h2.ut.dapply/r3-14": 18,
  "m.h2.ut.dapply/r3-15": 5,
  "m.h2.ut.dapply/r3-16": 15,
  "m.h2.ut.dapply/r3-17": 32,
  "m.h2.ut.dapply/r3-18": 4,
  "m.h2.ut.dapply/r3-19": 64,
  "m.h2.ut.dapply/r3-20": 3,
  "m.h2.ut.dapply/r3-21": 79,
  "m.h2.ut.dapply/r3-22": 81,
  "m.h2.ut.dapply/r3-23": 4,
  "m.h2.ut.dapply/r3-24": 26,
  "m.h2.ut.dapply/r3-25": -81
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
for (const id of ["m.h2.da.equation", "m.h2.da.inequality", "m.h2.da.motion"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.dapply");
if (!ut) throw new Error("m.h2.ut.dapply 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 도함수의 활용 (2) (T329) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

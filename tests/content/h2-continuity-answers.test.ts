import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 함수의 연속 (T326) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.cont.meaning/c1": 2,
  "m.h2.cont.meaning/c2": 4,
  "m.h2.cont.meaning/c3": [
    "연속이다"
  ],
  "m.h2.cont.meaning/p1": 1,
  "m.h2.cont.meaning/p2": [
    "극한값은 있지만 불연속이다"
  ],
  "m.h2.cont.meaning/r1": 2,
  "m.h2.cont.meaning/r2": 10,
  "m.h2.cont.meaning/r3": -4,
  "m.h2.cont.meaning/a1": 6,
  "m.h2.cont.meaning/a2": [
    1,
    4
  ],
  "m.h2.cont.meaning/a3": 1,
  "m.h2.cont.meaning/a4": 1,
  "m.h2.cont.meaning/a5": 5,
  "m.h2.cont.meaning/d1": 7,
  "m.h2.cont.meaning/d2": -1,
  "m.h2.cont.meaning/g1-1": 3,
  "m.h2.cont.meaning/g1-2": 2,
  "m.h2.cont.meaning/g1-3": 3,
  "m.h2.cont.meaning/g2-1": -2,
  "m.h2.cont.meaning/g2-2": 4,
  "m.h2.cont.meaning/g2-3": 4,
  "m.h2.cont.meaning/g3-1": 2,
  "m.h2.cont.meaning/g3-2": -2,
  "m.h2.cont.meaning/g3-3": [
    9,
    4
  ],
  "m.h2.cont.props/c1": 1,
  "m.h2.cont.props/c2": 3,
  "m.h2.cont.props/c3": 2,
  "m.h2.cont.props/p1": 5,
  "m.h2.cont.props/p2": [
    "f(x) − 3g(x)"
  ],
  "m.h2.cont.props/r1": 7,
  "m.h2.cont.props/r2": 0,
  "m.h2.cont.props/r3": 2,
  "m.h2.cont.props/a1": 7,
  "m.h2.cont.props/a2": 1,
  "m.h2.cont.props/a3": 0,
  "m.h2.cont.props/a4": 4,
  "m.h2.cont.props/a5": 2,
  "m.h2.cont.props/d1": -2,
  "m.h2.cont.props/d2": 2,
  "m.h2.cont.props/g1-1": -1,
  "m.h2.cont.props/g1-2": 4,
  "m.h2.cont.props/g1-3": 1,
  "m.h2.cont.props/g2-1": -1,
  "m.h2.cont.props/g2-2": 4,
  "m.h2.cont.props/g2-3": 2,
  "m.h2.cont.props/g3-1": -6,
  "m.h2.cont.props/g3-2": 8,
  "m.h2.cont.props/g3-3": 2,
  "m.h2.cont.ivt/c1": 4,
  "m.h2.cont.ivt/c2": 1,
  "m.h2.cont.ivt/c3": [
    "최댓값과 최솟값을 모두 가진다"
  ],
  "m.h2.cont.ivt/p1": 3,
  "m.h2.cont.ivt/p2": [
    "닫힌구간 [−1, 1] 에서 연속이 아니라서"
  ],
  "m.h2.cont.ivt/r1": 9,
  "m.h2.cont.ivt/r2": 11,
  "m.h2.cont.ivt/r3": 1,
  "m.h2.cont.ivt/a1": 3,
  "m.h2.cont.ivt/a2": 4,
  "m.h2.cont.ivt/a3": 2,
  "m.h2.cont.ivt/a4": 5,
  "m.h2.cont.ivt/a5": 2,
  "m.h2.cont.ivt/d1": 1,
  "m.h2.cont.ivt/d2": 0,
  "m.h2.cont.ivt/g1-1": 3,
  "m.h2.cont.ivt/g1-2": 4,
  "m.h2.cont.ivt/g1-3": 8,
  "m.h2.cont.ivt/g2-1": 5,
  "m.h2.cont.ivt/g2-2": -2,
  "m.h2.cont.ivt/g2-3": 1,
  "m.h2.cont.ivt/g3-1": -4,
  "m.h2.cont.ivt/g3-2": 5,
  "m.h2.cont.ivt/g3-3": 2,
  "m.h2.cont.ivt/g4-1": 3,
  "m.h2.cont.ivt/g4-2": -5,
  "m.h2.cont.ivt/g4-3": 5,
  "m.h2.ut.continuity/r1-01": 1,
  "m.h2.ut.continuity/r1-02": 2,
  "m.h2.ut.continuity/r1-03": 2,
  "m.h2.ut.continuity/r1-04": 1,
  "m.h2.ut.continuity/r1-05": [
    "극한값은 3 이지만 불연속이다"
  ],
  "m.h2.ut.continuity/r1-06": 10,
  "m.h2.ut.continuity/r1-07": 1,
  "m.h2.ut.continuity/r1-08": -1,
  "m.h2.ut.continuity/r1-09": 4,
  "m.h2.ut.continuity/r1-10": [
    1,
    2
  ],
  "m.h2.ut.continuity/r1-11": 2,
  "m.h2.ut.continuity/r1-12": 2,
  "m.h2.ut.continuity/r1-13": 2,
  "m.h2.ut.continuity/r1-14": 4,
  "m.h2.ut.continuity/r1-15": 4,
  "m.h2.ut.continuity/r1-16": 6,
  "m.h2.ut.continuity/r1-17": -1,
  "m.h2.ut.continuity/r1-18": 16,
  "m.h2.ut.continuity/r1-19": 5,
  "m.h2.ut.continuity/r1-20": 0,
  "m.h2.ut.continuity/r1-21": 6,
  "m.h2.ut.continuity/r1-22": 4,
  "m.h2.ut.continuity/r1-23": 1,
  "m.h2.ut.continuity/r1-24": 4,
  "m.h2.ut.continuity/r1-25": 6,
  "m.h2.ut.continuity/r2-01": -3,
  "m.h2.ut.continuity/r2-02": 2,
  "m.h2.ut.continuity/r2-03": 2,
  "m.h2.ut.continuity/r2-04": 5,
  "m.h2.ut.continuity/r2-05": [
    "연속이다"
  ],
  "m.h2.ut.continuity/r2-06": 2,
  "m.h2.ut.continuity/r2-07": 1,
  "m.h2.ut.continuity/r2-08": 3,
  "m.h2.ut.continuity/r2-09": -4,
  "m.h2.ut.continuity/r2-10": [
    1,
    6
  ],
  "m.h2.ut.continuity/r2-11": 2,
  "m.h2.ut.continuity/r2-12": 10,
  "m.h2.ut.continuity/r2-13": 1,
  "m.h2.ut.continuity/r2-14": 4,
  "m.h2.ut.continuity/r2-15": [
    7,
    2
  ],
  "m.h2.ut.continuity/r2-16": 15,
  "m.h2.ut.continuity/r2-17": 5,
  "m.h2.ut.continuity/r2-18": 24,
  "m.h2.ut.continuity/r2-19": 0,
  "m.h2.ut.continuity/r2-20": 2,
  "m.h2.ut.continuity/r2-21": 1,
  "m.h2.ut.continuity/r2-22": -18,
  "m.h2.ut.continuity/r2-23": -2,
  "m.h2.ut.continuity/r2-24": 12,
  "m.h2.ut.continuity/r2-25": -6,
  "m.h2.ut.continuity/r3-01": 5,
  "m.h2.ut.continuity/r3-02": 2,
  "m.h2.ut.continuity/r3-03": 1,
  "m.h2.ut.continuity/r3-04": 4,
  "m.h2.ut.continuity/r3-05": [
    "연속이다"
  ],
  "m.h2.ut.continuity/r3-06": 4,
  "m.h2.ut.continuity/r3-07": 1,
  "m.h2.ut.continuity/r3-08": 3,
  "m.h2.ut.continuity/r3-09": -6,
  "m.h2.ut.continuity/r3-10": [
    1,
    8
  ],
  "m.h2.ut.continuity/r3-11": 2,
  "m.h2.ut.continuity/r3-12": 5,
  "m.h2.ut.continuity/r3-13": 2,
  "m.h2.ut.continuity/r3-14": 2,
  "m.h2.ut.continuity/r3-15": 3,
  "m.h2.ut.continuity/r3-16": 6,
  "m.h2.ut.continuity/r3-17": 4,
  "m.h2.ut.continuity/r3-18": 4,
  "m.h2.ut.continuity/r3-19": 3,
  "m.h2.ut.continuity/r3-20": [
    4,
    3
  ],
  "m.h2.ut.continuity/r3-21": 2,
  "m.h2.ut.continuity/r3-22": 1,
  "m.h2.ut.continuity/r3-23": -1,
  "m.h2.ut.continuity/r3-24": 3,
  "m.h2.ut.continuity/r3-25": 6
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
for (const id of ["m.h2.cont.meaning", "m.h2.cont.props", "m.h2.cont.ivt"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.continuity");
if (!ut) throw new Error("m.h2.ut.continuity 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 함수의 연속 (T326) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

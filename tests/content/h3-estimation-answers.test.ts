import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 통계적 추정 (T336) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.est.sample/c1": [
    "공장에서 만든 전구의 수명 조사"
  ],
  "m.h3.est.sample/c2": 25,
  "m.h3.est.sample/c3": 20,
  "m.h3.est.sample/p1": [
    "모집단의 각 대상이 뽑힐 가능성이 모두 같도록 뽑는 것"
  ],
  "m.h3.est.sample/p3": [
    "전교생 명단에서 번호를 무작위로 50 개 뽑아 그 학생들을 조사한다"
  ],
  "m.h3.est.sample/r1": [
    1,
    10
  ],
  "m.h3.est.sample/r2": [
    1,
    25
  ],
  "m.h3.est.sample/r3": [
    1,
    4
  ],
  "m.h3.est.sample/a1": 216,
  "m.h3.est.sample/a2": 120,
  "m.h3.est.sample/a3": 20,
  "m.h3.est.sample/a4": [
    7,
    20
  ],
  "m.h3.est.sample/a5": [
    1,
    3
  ],
  "m.h3.est.sample/d1": [
    5,
    8
  ],
  "m.h3.est.sample/d2": [
    1,
    4
  ],
  "m.h3.est.sample/g1-1": [
    3,
    5
  ],
  "m.h3.est.sample/g1-2": [
    3,
    8
  ],
  "m.h3.est.sample/g1-3": [
    9,
    10
  ],
  "m.h3.est.sample/g2-1": 20,
  "m.h3.est.sample/g2-2": [
    1,
    10
  ],
  "m.h3.est.sample/g2-3": [
    "학년별 학생 수의 비율대로 1 학년 30 명, 2 학년 20 명, 3 학년 10 명을 각각 임의추출한다"
  ],
  "m.h3.est.sample/g3-1": [
    7,
    27
  ],
  "m.h3.est.sample/g3-2": [
    3,
    8
  ],
  "m.h3.est.sample/g3-3": [
    1,
    3
  ],
  "m.h3.est.mean/c1": 50,
  "m.h3.est.mean/c2": 2,
  "m.h3.est.mean/c3": 1,
  "m.h3.est.mean/p1": 5,
  "m.h3.est.mean/p3": [
    1,
    3
  ],
  "m.h3.est.mean/r1": 0.1587,
  "m.h3.est.mean/r2": 0.8185,
  "m.h3.est.mean/r3": 36,
  "m.h3.est.mean/a1": 0.0228,
  "m.h3.est.mean/a2": 25,
  "m.h3.est.mean/a3": [
    1,
    2
  ],
  "m.h3.est.mean/a4": 0.7745,
  "m.h3.est.mean/a5": 4,
  "m.h3.est.mean/d1": 10,
  "m.h3.est.mean/d2": 0.8664,
  "m.h3.est.mean/g1-1": [
    4,
    3
  ],
  "m.h3.est.mean/g1-2": [
    5,
    2
  ],
  "m.h3.est.mean/g1-3": [
    3,
    64
  ],
  "m.h3.est.mean/g2-1": 400,
  "m.h3.est.mean/g2-2": 64,
  "m.h3.est.mean/g2-3": [
    1,
    3
  ],
  "m.h3.est.mean/g3-1": 0.0668,
  "m.h3.est.mean/g3-2": 52,
  "m.h3.est.mean/g3-3": 68,
  "m.h3.est.mean/g4-1": 1,
  "m.h3.est.mean/g4-2": [
    35,
    36
  ],
  "m.h3.est.mean/g4-3": [
    1,
    6
  ],
  "m.h3.est.ratio/c1": [
    3,
    10
  ],
  "m.h3.est.ratio/c2": [
    1,
    5
  ],
  "m.h3.est.ratio/c3": [
    1,
    400
  ],
  "m.h3.est.ratio/p1": [
    1,
    20
  ],
  "m.h3.est.ratio/p3": [
    1,
    100
  ],
  "m.h3.est.ratio/r1": [
    3,
    10
  ],
  "m.h3.est.ratio/r2": 0.015,
  "m.h3.est.ratio/r3": 0.0228,
  "m.h3.est.ratio/a1": 70,
  "m.h3.est.ratio/a2": 100,
  "m.h3.est.ratio/a3": 0.0668,
  "m.h3.est.ratio/a4": [
    1,
    225
  ],
  "m.h3.est.ratio/a5": 400,
  "m.h3.est.ratio/d1": 0.8185,
  "m.h3.est.ratio/d2": [
    1,
    4
  ],
  "m.h3.est.ratio/g1-1": [
    4,
    625
  ],
  "m.h3.est.ratio/g1-2": [
    13,
    50
  ],
  "m.h3.est.ratio/g1-3": [
    63,
    256
  ],
  "m.h3.est.ratio/g2-1": 100,
  "m.h3.est.ratio/g2-2": 900,
  "m.h3.est.ratio/g2-3": [
    1,
    4
  ],
  "m.h3.est.ratio/g3-1": 0.1587,
  "m.h3.est.ratio/g3-2": 0.9332,
  "m.h3.est.ratio/g3-3": 0.24,
  "m.h3.est.interval/c1": 48.04,
  "m.h3.est.interval/c2": 51.96,
  "m.h3.est.interval/c3": [
    "같은 방법으로 신뢰구간을 여러 번 만들면 그중 약 95 % 가 모평균을 포함한다"
  ],
  "m.h3.est.interval/p1": 3.92,
  "m.h3.est.interval/p3": 5.16,
  "m.h3.est.interval/r1": 144.12,
  "m.h3.est.interval/r2": 0.6392,
  "m.h3.est.interval/r3": 1012.9,
  "m.h3.est.interval/a1": 100,
  "m.h3.est.interval/a2": 50,
  "m.h3.est.interval/a3": 25,
  "m.h3.est.interval/a4": 0.402,
  "m.h3.est.interval/a5": 1.24,
  "m.h3.est.interval/d1": 400,
  "m.h3.est.interval/d2": 36,
  "m.h3.est.interval/g1-1": 52.58,
  "m.h3.est.interval/g1-2": 144,
  "m.h3.est.interval/g1-3": [
    1,
    3
  ],
  "m.h3.est.interval/g2-1": 0.4196,
  "m.h3.est.interval/g2-2": 0.1742,
  "m.h3.est.interval/g2-3": 2500,
  "m.h3.est.interval/g3-1": [
    "B"
  ],
  "m.h3.est.interval/g3-2": [
    "길어진다"
  ],
  "m.h3.est.interval/g3-3": 49.08,
  "m.h3.ut.est/r1-01": 49,
  "m.h3.ut.est/r1-02": 42,
  "m.h3.ut.est/r1-03": 30,
  "m.h3.ut.est/r1-04": 3,
  "m.h3.ut.est/r1-05": 2,
  "m.h3.ut.est/r1-06": [
    7,
    10
  ],
  "m.h3.ut.est/r1-07": [
    1,
    625
  ],
  "m.h3.ut.est/r1-08": 68.04,
  "m.h3.ut.est/r1-09": [
    14,
    95
  ],
  "m.h3.ut.est/r1-10": [
    1,
    5
  ],
  "m.h3.ut.est/r1-11": 0.8413,
  "m.h3.ut.est/r1-12": 49,
  "m.h3.ut.est/r1-13": 0.03,
  "m.h3.ut.est/r1-14": 10.32,
  "m.h3.ut.est/r1-15": 0.2804,
  "m.h3.ut.est/r1-16": 3,
  "m.h3.ut.est/r1-17": 0.9104,
  "m.h3.ut.est/r1-18": 0.6687,
  "m.h3.ut.est/r1-19": 64,
  "m.h3.ut.est/r1-20": 16,
  "m.h3.ut.est/r1-21": [
    2,
    25
  ],
  "m.h3.ut.est/r1-22": 196,
  "m.h3.ut.est/r1-23": 400,
  "m.h3.ut.est/r1-24": [
    5,
    12
  ],
  "m.h3.ut.est/r1-25": 100,
  "m.h3.ut.est/r2-01": 64,
  "m.h3.ut.est/r2-02": 28,
  "m.h3.ut.est/r2-03": 72,
  "m.h3.ut.est/r2-04": 3,
  "m.h3.ut.est/r2-05": 5,
  "m.h3.ut.est/r2-06": [
    3,
    20
  ],
  "m.h3.ut.est/r2-07": [
    1,
    100
  ],
  "m.h3.ut.est/r2-08": 41.96,
  "m.h3.ut.est/r2-09": [
    1,
    3
  ],
  "m.h3.ut.est/r2-10": [
    1,
    8
  ],
  "m.h3.ut.est/r2-11": 0.6915,
  "m.h3.ut.est/r2-12": 256,
  "m.h3.ut.est/r2-13": 0.05,
  "m.h3.ut.est/r2-14": 5.88,
  "m.h3.ut.est/r2-15": 0.4516,
  "m.h3.ut.est/r2-16": [
    45,
    8
  ],
  "m.h3.ut.est/r2-17": 0.2857,
  "m.h3.ut.est/r2-18": 0.3085,
  "m.h3.ut.est/r2-19": 225,
  "m.h3.ut.est/r2-20": [
    1,
    4
  ],
  "m.h3.ut.est/r2-21": [
    3,
    4
  ],
  "m.h3.ut.est/r2-22": 625,
  "m.h3.ut.est/r2-23": 8,
  "m.h3.ut.est/r2-24": [
    3,
    4
  ],
  "m.h3.ut.est/r2-25": 0.9025,
  "m.h3.ut.est/r3-01": 81,
  "m.h3.ut.est/r3-02": 72,
  "m.h3.ut.est/r3-03": 15,
  "m.h3.ut.est/r3-04": 6,
  "m.h3.ut.est/r3-05": 9,
  "m.h3.ut.est/r3-06": [
    4,
    25
  ],
  "m.h3.ut.est/r3-07": [
    1,
    250
  ],
  "m.h3.ut.est/r3-08": 17.42,
  "m.h3.ut.est/r3-09": [
    27,
    125
  ],
  "m.h3.ut.est/r3-10": 4,
  "m.h3.ut.est/r3-11": 0.5328,
  "m.h3.ut.est/r3-12": 64,
  "m.h3.ut.est/r3-13": 0.05,
  "m.h3.ut.est/r3-14": 7.84,
  "m.h3.ut.est/r3-15": 0.9196,
  "m.h3.ut.est/r3-16": 2,
  "m.h3.ut.est/r3-17": 0.6247,
  "m.h3.ut.est/r3-18": 0.0668,
  "m.h3.ut.est/r3-19": 400,
  "m.h3.ut.est/r3-20": 3.92,
  "m.h3.ut.est/r3-21": [
    3,
    8
  ],
  "m.h3.ut.est/r3-22": 10000,
  "m.h3.ut.est/r3-23": 59,
  "m.h3.ut.est/r3-24": [
    7,
    6
  ],
  "m.h3.ut.est/r3-25": 0.135375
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
for (const id of ["m.h3.est.sample", "m.h3.est.mean", "m.h3.est.ratio", "m.h3.est.interval"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.est");
if (!ut) throw new Error("m.h3.ut.est 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 통계적 추정 (T336) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

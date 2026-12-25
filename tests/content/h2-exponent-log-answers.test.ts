import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고2 지수와 로그 (T318) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h2.exp.root/c1": [
    "2"
  ],
  "m.h2.exp.root/c2": 0,
  "m.h2.exp.root/c3": 2,
  "m.h2.exp.root/p1": 4,
  "m.h2.exp.root/p2": 3,
  "m.h2.exp.root/r1": 5,
  "m.h2.exp.root/r2": 2,
  "m.h2.exp.root/r3": 880,
  "m.h2.exp.root/a1": -4,
  "m.h2.exp.root/a2": 3,
  "m.h2.exp.root/a3": 4,
  "m.h2.exp.root/a4": 2,
  "m.h2.exp.root/a5": 12,
  "m.h2.exp.root/d1": 4,
  "m.h2.exp.root/d2": 5,
  "m.h2.exp.root/g1-1": 9,
  "m.h2.exp.root/g1-2": 18,
  "m.h2.exp.root/g1-3": 4096,
  "m.h2.exp.root/g2-1": 4,
  "m.h2.exp.root/g2-2": 12,
  "m.h2.exp.root/g2-3": 64,
  "m.h2.exp.root/g3-1": 33,
  "m.h2.exp.root/g3-2": 9,
  "m.h2.exp.root/g3-3": 3,
  "m.h2.exp.law/c1": 4,
  "m.h2.exp.law/c2": 9,
  "m.h2.exp.law/c3": [
    3,
    2
  ],
  "m.h2.exp.law/p1": 9,
  "m.h2.exp.law/p2": 3,
  "m.h2.exp.law/r1": 3200,
  "m.h2.exp.law/r2": 10,
  "m.h2.exp.law/r3": 8,
  "m.h2.exp.law/a1": 7,
  "m.h2.exp.law/a2": 12,
  "m.h2.exp.law/a3": [
    2,
    3
  ],
  "m.h2.exp.law/a4": 6,
  "m.h2.exp.law/a5": 8,
  "m.h2.exp.law/d1": [
    7,
    3
  ],
  "m.h2.exp.law/d2": [
    "$3^{20}$"
  ],
  "m.h2.exp.law/g1-1": 3,
  "m.h2.exp.law/g1-2": 3,
  "m.h2.exp.law/g1-3": 400,
  "m.h2.exp.law/g2-1": 0,
  "m.h2.exp.law/g2-2": 4,
  "m.h2.exp.law/g2-3": 5,
  "m.h2.exp.law/g3-1": 30,
  "m.h2.exp.law/g3-2": 3,
  "m.h2.exp.law/g3-3": 27,
  "m.h2.exp.log/c1": 5,
  "m.h2.exp.log/c2": -2,
  "m.h2.exp.log/c3": 2,
  "m.h2.exp.log/p1": 2,
  "m.h2.exp.log/p2": [
    "log_a MN = log_a M + log_a N"
  ],
  "m.h2.exp.log/r1": 30,
  "m.h2.exp.log/r2": 3,
  "m.h2.exp.log/r3": 6,
  "m.h2.exp.log/a1": 3,
  "m.h2.exp.log/a2": 3,
  "m.h2.exp.log/a3": 3,
  "m.h2.exp.log/a4": [
    3,
    2
  ],
  "m.h2.exp.log/a5": 12,
  "m.h2.exp.log/d1": 9,
  "m.h2.exp.log/d2": [
    3,
    2
  ],
  "m.h2.exp.log/g1-1": 6,
  "m.h2.exp.log/g1-2": 1,
  "m.h2.exp.log/g1-3": 4,
  "m.h2.exp.log/g2-1": 1,
  "m.h2.exp.log/g2-2": 5,
  "m.h2.exp.log/g2-3": 1,
  "m.h2.exp.log/g3-1": 10,
  "m.h2.exp.log/g3-2": 4,
  "m.h2.exp.log/g3-3": 5,
  "m.h2.exp.log/g4-1": 1023,
  "m.h2.exp.log/g4-2": 16,
  "m.h2.exp.log/g4-3": 7,
  "m.h2.ut.explog/r1-01": -4,
  "m.h2.ut.explog/r1-02": 1,
  "m.h2.ut.explog/r1-03": 8,
  "m.h2.ut.explog/r1-04": 4,
  "m.h2.ut.explog/r1-05": 4,
  "m.h2.ut.explog/r1-06": 3,
  "m.h2.ut.explog/r1-07": 7,
  "m.h2.ut.explog/r1-08": 7,
  "m.h2.ut.explog/r1-09": 4,
  "m.h2.ut.explog/r1-10": 7,
  "m.h2.ut.explog/r1-11": [
    91,
    9
  ],
  "m.h2.ut.explog/r1-12": [
    4,
    3
  ],
  "m.h2.ut.explog/r1-13": 5,
  "m.h2.ut.explog/r1-14": 27,
  "m.h2.ut.explog/r1-15": 12,
  "m.h2.ut.explog/r1-16": 4,
  "m.h2.ut.explog/r1-17": [
    1,
    2
  ],
  "m.h2.ut.explog/r1-18": 6,
  "m.h2.ut.explog/r1-19": 6,
  "m.h2.ut.explog/r1-20": 6,
  "m.h2.ut.explog/r1-21": 34,
  "m.h2.ut.explog/r1-22": 8,
  "m.h2.ut.explog/r1-23": 2,
  "m.h2.ut.explog/r1-24": 7,
  "m.h2.ut.explog/r1-25": 50,
  "m.h2.ut.explog/r2-01": 3,
  "m.h2.ut.explog/r2-02": 0,
  "m.h2.ut.explog/r2-03": 4,
  "m.h2.ut.explog/r2-04": 25,
  "m.h2.ut.explog/r2-05": -3,
  "m.h2.ut.explog/r2-06": 3,
  "m.h2.ut.explog/r2-07": 6,
  "m.h2.ut.explog/r2-08": 4,
  "m.h2.ut.explog/r2-09": 6,
  "m.h2.ut.explog/r2-10": 14,
  "m.h2.ut.explog/r2-11": [
    21,
    4
  ],
  "m.h2.ut.explog/r2-12": [
    3,
    2
  ],
  "m.h2.ut.explog/r2-13": 4,
  "m.h2.ut.explog/r2-14": 36,
  "m.h2.ut.explog/r2-15": 3,
  "m.h2.ut.explog/r2-16": 2,
  "m.h2.ut.explog/r2-17": [
    1,
    2
  ],
  "m.h2.ut.explog/r2-18": 3,
  "m.h2.ut.explog/r2-19": 8,
  "m.h2.ut.explog/r2-20": 3,
  "m.h2.ut.explog/r2-21": 42,
  "m.h2.ut.explog/r2-22": 27,
  "m.h2.ut.explog/r2-23": 5,
  "m.h2.ut.explog/r2-24": 5,
  "m.h2.ut.explog/r2-25": 23,
  "m.h2.ut.explog/r3-01": -2,
  "m.h2.ut.explog/r3-02": 1,
  "m.h2.ut.explog/r3-03": 4,
  "m.h2.ut.explog/r3-04": 9,
  "m.h2.ut.explog/r3-05": [
    1,
    2
  ],
  "m.h2.ut.explog/r3-06": 2,
  "m.h2.ut.explog/r3-07": 7,
  "m.h2.ut.explog/r3-08": 9,
  "m.h2.ut.explog/r3-09": 4,
  "m.h2.ut.explog/r3-10": 23,
  "m.h2.ut.explog/r3-11": [
    273,
    16
  ],
  "m.h2.ut.explog/r3-12": [
    1,
    2
  ],
  "m.h2.ut.explog/r3-13": 3,
  "m.h2.ut.explog/r3-14": 216,
  "m.h2.ut.explog/r3-15": 2,
  "m.h2.ut.explog/r3-16": 3,
  "m.h2.ut.explog/r3-17": 2,
  "m.h2.ut.explog/r3-18": 5,
  "m.h2.ut.explog/r3-19": 26,
  "m.h2.ut.explog/r3-20": 5,
  "m.h2.ut.explog/r3-21": 258,
  "m.h2.ut.explog/r3-22": 16,
  "m.h2.ut.explog/r3-23": 5,
  "m.h2.ut.explog/r3-24": 9,
  "m.h2.ut.explog/r3-25": 119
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
for (const id of ["m.h2.exp.root", "m.h2.exp.law", "m.h2.exp.log"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h2.ut.explog");
if (!ut) throw new Error("m.h2.ut.explog 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 지수와 로그 (T318) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

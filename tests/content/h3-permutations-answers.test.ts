import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고3 여러 가지 순열 (T331) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h3.perm.repeat/c1": 9,
  "m.h3.perm.repeat/c2": 16,
  "m.h3.perm.repeat/c3": 32,
  "m.h3.perm.repeat/p1": 64,
  "m.h3.perm.repeat/p2": [
    "r 이 n 보다 커도 된다"
  ],
  "m.h3.perm.repeat/r1": 10000,
  "m.h3.perm.repeat/r2": 81,
  "m.h3.perm.repeat/r3": 243,
  "m.h3.perm.repeat/a1": 48,
  "m.h3.perm.repeat/a2": 75,
  "m.h3.perm.repeat/a3": 8,
  "m.h3.perm.repeat/a4": 65,
  "m.h3.perm.repeat/a5": 32,
  "m.h3.perm.repeat/d1": 36,
  "m.h3.perm.repeat/d2": 54,
  "m.h3.perm.repeat/g1-1": 36,
  "m.h3.perm.repeat/g1-2": 122,
  "m.h3.perm.repeat/g1-3": 30,
  "m.h3.perm.repeat/g2-1": 64,
  "m.h3.perm.repeat/g2-2": 36,
  "m.h3.perm.repeat/g2-3": 6,
  "m.h3.perm.repeat/g3-1": 30,
  "m.h3.perm.repeat/g3-2": 40,
  "m.h3.perm.repeat/g3-3": 42,
  "m.h3.perm.same/c1": 3,
  "m.h3.perm.same/c2": 30,
  "m.h3.perm.same/c3": 60,
  "m.h3.perm.same/p1": 10,
  "m.h3.perm.same/p2": [
    "두 a 를 서로 바꾼 나열이 같은 것으로 보이기 때문"
  ],
  "m.h3.perm.same/r1": 15,
  "m.h3.perm.same/r2": 60,
  "m.h3.perm.same/r3": 210,
  "m.h3.perm.same/a1": 18,
  "m.h3.perm.same/a2": 60,
  "m.h3.perm.same/a3": 6,
  "m.h3.perm.same/a4": 24,
  "m.h3.perm.same/a5": 60,
  "m.h3.perm.same/d1": 60,
  "m.h3.perm.same/d2": 120,
  "m.h3.perm.same/g1-1": 34650,
  "m.h3.perm.same/g1-2": 40,
  "m.h3.perm.same/g1-3": 12,
  "m.h3.perm.same/g2-1": 420,
  "m.h3.perm.same/g2-2": 20,
  "m.h3.perm.same/g2-3": 20,
  "m.h3.perm.same/g3-1": 30,
  "m.h3.perm.same/g3-2": 18,
  "m.h3.perm.same/g3-3": 16,
  "m.h3.perm.path/c1": 6,
  "m.h3.perm.path/c2": 10,
  "m.h3.perm.path/c3": 5,
  "m.h3.perm.path/p1": 12,
  "m.h3.perm.path/p2": 8,
  "m.h3.perm.path/r1": 35,
  "m.h3.perm.path/r2": 6,
  "m.h3.perm.path/r3": 10,
  "m.h3.perm.path/a1": 8,
  "m.h3.perm.path/a2": 9,
  "m.h3.perm.path/a3": 11,
  "m.h3.perm.path/a4": 12,
  "m.h3.perm.path/a5": 15,
  "m.h3.perm.path/d1": 21,
  "m.h3.perm.path/d2": 34,
  "m.h3.perm.path/g1-1": 12,
  "m.h3.perm.path/g1-2": 4,
  "m.h3.perm.path/g1-3": 30,
  "m.h3.perm.path/g2-1": 19,
  "m.h3.perm.path/g2-2": 10,
  "m.h3.perm.path/g2-3": 70,
  "m.h3.perm.path/g3-1": 12,
  "m.h3.perm.path/g3-2": 5,
  "m.h3.perm.path/g3-3": 3,
  "m.h3.perm.path/g4-1": 14,
  "m.h3.perm.path/g4-2": 89,
  "m.h3.perm.path/g4-3": 30,
  "m.h3.ut.perm/r1-01": 16,
  "m.h3.ut.perm/r1-02": 9,
  "m.h3.ut.perm/r1-03": 6,
  "m.h3.ut.perm/r1-04": 20,
  "m.h3.ut.perm/r1-05": 21,
  "m.h3.ut.perm/r1-06": 8,
  "m.h3.ut.perm/r1-07": 25,
  "m.h3.ut.perm/r1-08": 10,
  "m.h3.ut.perm/r1-09": 60,
  "m.h3.ut.perm/r1-10": 180,
  "m.h3.ut.perm/r1-11": 6,
  "m.h3.ut.perm/r1-12": 7,
  "m.h3.ut.perm/r1-13": 6,
  "m.h3.ut.perm/r1-14": 15,
  "m.h3.ut.perm/r1-15": 12,
  "m.h3.ut.perm/r1-16": 4,
  "m.h3.ut.perm/r1-17": 10,
  "m.h3.ut.perm/r1-18": 17,
  "m.h3.ut.perm/r1-19": 14,
  "m.h3.ut.perm/r1-20": 151200,
  "m.h3.ut.perm/r1-21": 15,
  "m.h3.ut.perm/r1-22": 40,
  "m.h3.ut.perm/r1-23": 24,
  "m.h3.ut.perm/r1-24": 44,
  "m.h3.ut.perm/r1-25": 150,
  "m.h3.ut.perm/r2-01": 25,
  "m.h3.ut.perm/r2-02": 64,
  "m.h3.ut.perm/r2-03": 4,
  "m.h3.ut.perm/r2-04": 180,
  "m.h3.ut.perm/r2-05": 20,
  "m.h3.ut.perm/r2-06": 216,
  "m.h3.ut.perm/r2-07": 10,
  "m.h3.ut.perm/r2-08": 81,
  "m.h3.ut.perm/r2-09": 8,
  "m.h3.ut.perm/r2-10": 420,
  "m.h3.ut.perm/r2-11": 3,
  "m.h3.ut.perm/r2-12": 7,
  "m.h3.ut.perm/r2-13": 7,
  "m.h3.ut.perm/r2-14": 125,
  "m.h3.ut.perm/r2-15": 20,
  "m.h3.ut.perm/r2-16": 18,
  "m.h3.ut.perm/r2-17": 7,
  "m.h3.ut.perm/r2-18": 4,
  "m.h3.ut.perm/r2-19": 50,
  "m.h3.ut.perm/r2-20": 34,
  "m.h3.ut.perm/r2-21": 110,
  "m.h3.ut.perm/r2-22": 120,
  "m.h3.ut.perm/r2-23": 90,
  "m.h3.ut.perm/r2-24": 144,
  "m.h3.ut.perm/r2-25": 4,
  "m.h3.ut.perm/r3-01": 64,
  "m.h3.ut.perm/r3-02": 25,
  "m.h3.ut.perm/r3-03": 15,
  "m.h3.ut.perm/r3-04": 6,
  "m.h3.ut.perm/r3-05": 70,
  "m.h3.ut.perm/r3-06": 16,
  "m.h3.ut.perm/r3-07": 60,
  "m.h3.ut.perm/r3-08": 4,
  "m.h3.ut.perm/r3-09": 25,
  "m.h3.ut.perm/r3-10": 1260,
  "m.h3.ut.perm/r3-11": 30,
  "m.h3.ut.perm/r3-12": 4,
  "m.h3.ut.perm/r3-13": 18,
  "m.h3.ut.perm/r3-14": 6,
  "m.h3.ut.perm/r3-15": 120,
  "m.h3.ut.perm/r3-16": 56,
  "m.h3.ut.perm/r3-17": 360,
  "m.h3.ut.perm/r3-18": 14,
  "m.h3.ut.perm/r3-19": 192,
  "m.h3.ut.perm/r3-20": 55,
  "m.h3.ut.perm/r3-21": 24,
  "m.h3.ut.perm/r3-22": 4,
  "m.h3.ut.perm/r3-23": 10,
  "m.h3.ut.perm/r3-24": 864,
  "m.h3.ut.perm/r3-25": 408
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
for (const id of ["m.h3.perm.repeat", "m.h3.perm.same", "m.h3.perm.path"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h3.ut.perm");
if (!ut) throw new Error("m.h3.ut.perm 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 여러 가지 순열 (T331) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

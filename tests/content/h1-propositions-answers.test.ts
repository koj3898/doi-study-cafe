import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { correctResponse } from "./unit-test-helpers";

/**
 * 고1 명제 (T315) 정답 검증.
 * 정답은 생성기(/mnt/project-files/gen/hm/)가 sympy 로 식을 전개·나눗셈·대입해 계산한 값이고, 낱말 문제는 다른 방법(직접 대입·완전 탐색)으로 한 번 더 맞춰 본 값이다.
 * 이 표는 그 값을 고정한다: 고르기 문제는 번호가 아닌 보기 글로 적어 두어, 보기 자리를 바꾸면 실패한다.
 * 채점 엔진이 정답을 정답으로 받는지도 확인한다.
 */
const EXPECTED: Record<string, unknown> = {
  "m.h1.prop.truth/c1": [
    "3 은 짝수이다"
  ],
  "m.h1.prop.truth/c2": 3,
  "m.h1.prop.truth/c3": [
    "어떤 실수 x 에 대하여 x² = 4 이다"
  ],
  "m.h1.prop.truth/p1": [
    "어떤 실수 x 에 대하여 x² < 0 이다"
  ],
  "m.h1.prop.truth/p2": 6,
  "m.h1.prop.truth/r1": [
    "이 영화는 감동적이다"
  ],
  "m.h1.prop.truth/r2": 1,
  "m.h1.prop.truth/r3": 1,
  "m.h1.prop.truth/a1": 2,
  "m.h1.prop.truth/a2": 3,
  "m.h1.prop.truth/a3": 1,
  "m.h1.prop.truth/a4": 0,
  "m.h1.prop.truth/a5": 7,
  "m.h1.prop.truth/d1": 3,
  "m.h1.prop.truth/d2": 2,
  "m.h1.prop.truth/g1-1": 5,
  "m.h1.prop.truth/g1-2": 40,
  "m.h1.prop.truth/g1-3": 3,
  "m.h1.prop.truth/g2-1": 5,
  "m.h1.prop.truth/g2-2": 10,
  "m.h1.prop.truth/g2-3": 3,
  "m.h1.prop.truth/g3-1": 3,
  "m.h1.prop.truth/g3-2": 4,
  "m.h1.prop.truth/g3-3": 3,
  "m.h1.prop.converse/c1": [
    "x² ≠ 4 이면 x ≠ 2 이다"
  ],
  "m.h1.prop.converse/c2": [
    "거짓"
  ],
  "m.h1.prop.converse/c3": [
    "~q → ~p"
  ],
  "m.h1.prop.converse/p1": 2,
  "m.h1.prop.converse/p2": [
    "귀류법"
  ],
  "m.h1.prop.converse/r1": [
    "땅이 젖지 않으면 비가 오지 않았다"
  ],
  "m.h1.prop.converse/r2": [
    "우리 반 학생이 아니다"
  ],
  "m.h1.prop.converse/r3": [
    "앞면 8 과 뒷면 파랑"
  ],
  "m.h1.prop.converse/a1": 3,
  "m.h1.prop.converse/a2": 4,
  "m.h1.prop.converse/a3": 1,
  "m.h1.prop.converse/a4": 1,
  "m.h1.prop.converse/a5": 3,
  "m.h1.prop.converse/d1": [
    "~r → ~p"
  ],
  "m.h1.prop.converse/d2": [
    "p → ~r"
  ],
  "m.h1.prop.converse/g1-1": 5,
  "m.h1.prop.converse/g1-2": 2,
  "m.h1.prop.converse/g1-3": [
    "m, n 중 적어도 하나가 짝수이면 mn 은 짝수이다"
  ],
  "m.h1.prop.converse/g2-1": 4,
  "m.h1.prop.converse/g2-2": 6,
  "m.h1.prop.converse/g2-3": 6,
  "m.h1.prop.converse/g3-1": [
    "p → r"
  ],
  "m.h1.prop.converse/g3-2": 2,
  "m.h1.prop.converse/g3-3": 2,
  "m.h1.prop.condition/c1": [
    "충분조건이지만 필요조건은 아니야"
  ],
  "m.h1.prop.condition/c2": [
    "필요조건이지만 충분조건은 아니야"
  ],
  "m.h1.prop.condition/c3": [
    "필요충분조건이야"
  ],
  "m.h1.prop.condition/p1": 3,
  "m.h1.prop.condition/p2": 3,
  "m.h1.prop.condition/r1": [
    "충분조건이지만 필요조건은 아니야"
  ],
  "m.h1.prop.condition/r2": [
    "필요조건이지만 충분조건은 아니야"
  ],
  "m.h1.prop.condition/r3": [
    "필요조건이지만 충분조건은 아니야"
  ],
  "m.h1.prop.condition/a1": 5,
  "m.h1.prop.condition/a2": 4,
  "m.h1.prop.condition/a3": 5,
  "m.h1.prop.condition/a4": 3,
  "m.h1.prop.condition/a5": -1,
  "m.h1.prop.condition/d1": [
    "충분조건이지만 필요조건은 아니야"
  ],
  "m.h1.prop.condition/d2": 2,
  "m.h1.prop.condition/g1-1": [
    "충분조건이지만 필요조건은 아니야"
  ],
  "m.h1.prop.condition/g1-2": [
    3,
    2
  ],
  "m.h1.prop.condition/g1-3": 2,
  "m.h1.prop.condition/g2-1": 3,
  "m.h1.prop.condition/g2-2": 3,
  "m.h1.prop.condition/g2-3": 3,
  "m.h1.prop.condition/g3-1": [
    "필요조건이지만 충분조건은 아니야"
  ],
  "m.h1.prop.condition/g3-2": 1,
  "m.h1.prop.condition/g3-3": 4,
  "m.h1.prop.absineq/c1": 6,
  "m.h1.prop.absineq/c2": 4,
  "m.h1.prop.absineq/c3": [
    "x² + 1 > 0"
  ],
  "m.h1.prop.absineq/p1": 25,
  "m.h1.prop.absineq/p2": 7,
  "m.h1.prop.absineq/r1": 25,
  "m.h1.prop.absineq/r2": 24,
  "m.h1.prop.absineq/r3": 200,
  "m.h1.prop.absineq/a1": 9,
  "m.h1.prop.absineq/a2": 6,
  "m.h1.prop.absineq/a3": 8,
  "m.h1.prop.absineq/a4": 6,
  "m.h1.prop.absineq/a5": 9,
  "m.h1.prop.absineq/d1": 9,
  "m.h1.prop.absineq/d2": 4,
  "m.h1.prop.absineq/g1-1": 8,
  "m.h1.prop.absineq/g1-2": 9,
  "m.h1.prop.absineq/g1-3": 6,
  "m.h1.prop.absineq/g2-1": 6,
  "m.h1.prop.absineq/g2-2": 4,
  "m.h1.prop.absineq/g2-3": 9,
  "m.h1.prop.absineq/g3-1": 2,
  "m.h1.prop.absineq/g3-2": 9,
  "m.h1.prop.absineq/g3-3": 4,
  "m.h1.prop.absineq/g4-1": 9,
  "m.h1.prop.absineq/g4-2": 4,
  "m.h1.prop.absineq/g4-3": 18,
  "m.h1.ut.propositions/r1-01": 5,
  "m.h1.ut.propositions/r1-02": [
    "x² ≠ 9 이면 x ≠ 3 이다"
  ],
  "m.h1.ut.propositions/r1-03": [
    "충분조건이지만 필요조건은 아니야"
  ],
  "m.h1.ut.propositions/r1-04": 6,
  "m.h1.ut.propositions/r1-05": 16,
  "m.h1.ut.propositions/r1-06": [
    "어떤 실수 x 에 대하여 x² + 1 ≤ 0 이다"
  ],
  "m.h1.ut.propositions/r1-07": 3,
  "m.h1.ut.propositions/r1-08": 4,
  "m.h1.ut.propositions/r1-09": 3,
  "m.h1.ut.propositions/r1-10": 3,
  "m.h1.ut.propositions/r1-11": -5,
  "m.h1.ut.propositions/r1-12": 8,
  "m.h1.ut.propositions/r1-13": 16,
  "m.h1.ut.propositions/r1-14": 18,
  "m.h1.ut.propositions/r1-15": 1,
  "m.h1.ut.propositions/r1-16": 7,
  "m.h1.ut.propositions/r1-17": 1,
  "m.h1.ut.propositions/r1-18": 9,
  "m.h1.ut.propositions/r1-19": 6,
  "m.h1.ut.propositions/r1-20": 16,
  "m.h1.ut.propositions/r1-21": 3,
  "m.h1.ut.propositions/r1-22": 4,
  "m.h1.ut.propositions/r1-23": 3,
  "m.h1.ut.propositions/r1-24": 6,
  "m.h1.ut.propositions/r1-25": 1,
  "m.h1.ut.propositions/r2-01": 6,
  "m.h1.ut.propositions/r2-02": [
    "x² ≤ 1 이면 x ≤ 1 이다"
  ],
  "m.h1.ut.propositions/r2-03": [
    "필요조건이지만 충분조건은 아니야"
  ],
  "m.h1.ut.propositions/r2-04": 10,
  "m.h1.ut.propositions/r2-05": 36,
  "m.h1.ut.propositions/r2-06": [
    "모든 자연수 n 에 대하여 n² ≠ 2n 이다"
  ],
  "m.h1.ut.propositions/r2-07": 3,
  "m.h1.ut.propositions/r2-08": 5,
  "m.h1.ut.propositions/r2-09": 5,
  "m.h1.ut.propositions/r2-10": 3,
  "m.h1.ut.propositions/r2-11": -2,
  "m.h1.ut.propositions/r2-12": 16,
  "m.h1.ut.propositions/r2-13": 25,
  "m.h1.ut.propositions/r2-14": 32,
  "m.h1.ut.propositions/r2-15": 2,
  "m.h1.ut.propositions/r2-16": 9,
  "m.h1.ut.propositions/r2-17": 5,
  "m.h1.ut.propositions/r2-18": 16,
  "m.h1.ut.propositions/r2-19": 6,
  "m.h1.ut.propositions/r2-20": 16,
  "m.h1.ut.propositions/r2-21": 5,
  "m.h1.ut.propositions/r2-22": 9,
  "m.h1.ut.propositions/r2-23": 8,
  "m.h1.ut.propositions/r2-24": 9,
  "m.h1.ut.propositions/r2-25": 4,
  "m.h1.ut.propositions/r3-01": 8,
  "m.h1.ut.propositions/r3-02": [
    "ab ≠ 0 이면 a ≠ 0 이다"
  ],
  "m.h1.ut.propositions/r3-03": [
    "필요충분조건이야"
  ],
  "m.h1.ut.propositions/r3-04": 14,
  "m.h1.ut.propositions/r3-05": 49,
  "m.h1.ut.propositions/r3-06": [
    "어떤 정수 n 에 대하여 n² < n 이다"
  ],
  "m.h1.ut.propositions/r3-07": 5,
  "m.h1.ut.propositions/r3-08": -2,
  "m.h1.ut.propositions/r3-09": 5,
  "m.h1.ut.propositions/r3-10": 6,
  "m.h1.ut.propositions/r3-11": -8,
  "m.h1.ut.propositions/r3-12": 27,
  "m.h1.ut.propositions/r3-13": 25,
  "m.h1.ut.propositions/r3-14": 50,
  "m.h1.ut.propositions/r3-15": 2,
  "m.h1.ut.propositions/r3-16": 12,
  "m.h1.ut.propositions/r3-17": -1,
  "m.h1.ut.propositions/r3-18": 25,
  "m.h1.ut.propositions/r3-19": 8,
  "m.h1.ut.propositions/r3-20": 128,
  "m.h1.ut.propositions/r3-21": 3,
  "m.h1.ut.propositions/r3-22": 16,
  "m.h1.ut.propositions/r3-23": 15,
  "m.h1.ut.propositions/r3-24": [
    166,
    9
  ],
  "m.h1.ut.propositions/r3-25": 1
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
for (const id of ["m.h1.prop.truth", "m.h1.prop.converse", "m.h1.prop.absineq", "m.h1.prop.condition"]) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("m.h1.ut.propositions");
if (!ut) throw new Error("m.h1.ut.propositions 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 명제 (T315) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(value(p), `${key} 정답 표`).toEqual(EXPECTED[key]);
    expect(grade(p, correctResponse(p as never)).status, key).toBe("correct");
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });
});

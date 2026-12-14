import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.cuboid");
if (!test) throw new Error("직육면체 단원 평가 없음");

function expected(r: number): number[] {
  const a = 4 + r, b = 6 + r, c = 8 + r, s = 3 + r;
  const edgeSum = 4 * (a + b + c);
  const directions = Array.from({ length: 3 }, () => 4);
  const parallelPairs = directions.reduce((sum, edges) => sum + edges * (edges - 1) / 2, 0);
  return [
    6, 12, 8, 6, 3, 4, 3, 6, edgeSum, edgeSum / 4 - a - b, 3,
    6 * 4 / 2, 6 * 4, 6 * 4 - 2 * 5, 12 * s,
    edgeSum * (2 + r), 6 + 12 + 8, (edgeSum + 8) / 4 - (a + 1) - (b + 1), edgeSum + 12 * s,
    (12 - (3 + r)) * s, 8 - 12 + 6, parallelPairs, 8 * 3, 11, 7 * 3,
  ];
}

describe("T70 직육면체 단원 평가", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 모서리·면 관계로 다시 계산한다`, () => {
      const actual = round.problems.map((p) => p.answer.kind === "number" ? p.answer.value : NaN);
      expect(actual).toEqual(expected(round.round));
    });
  }
  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });
  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(loadAllNodes().filter((n) => test.nodes.includes(n.id)).flatMap((n) => Object.values(n.stages).flatMap((s) => s.problems)).map((p) => p.prompt));
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});

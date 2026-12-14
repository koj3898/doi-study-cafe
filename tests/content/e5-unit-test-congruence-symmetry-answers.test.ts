import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.congruence-symmetry");
if (!test) throw new Error("합동과 대칭 단원 평가 없음");
const reflectX = (x: number, axis: number) => 2 * axis - x;
const reflectY = (y: number, axis: number) => 2 * axis - y;
const pointX = (x: number, center: number) => 2 * center - x;
const pointY = (y: number, center: number) => 2 * center - y;

function expected(r: number): number[] {
  const side1 = 5 + r, side2 = 7 + r, side3 = 9 + r;
  const angle1 = 45 + 5 * r, angle2 = 55 + 5 * r;
  const axisX = 4 + r, px = 1 + r, axisY = 5 + r, py = 2 + r;
  const cx = 6 + r, cy = 5 + r, qx = 2 + r, qy = 1 + r;
  return [
    side1, 70 + 5 * r, 3 + r, reflectX(px, axisX), reflectY(py, axisY), pointX(qx, cx), pointY(qy, cy), 2 * (24 + 6 * r),
    side1 + side2 + side3, 180 - angle1 - angle2, px + reflectX(px, axisX), cx + cy, 2, 5 + r, 6 + r,
    2 * ([3, 4, 5, 6, 7].reduce((sum, n) => sum + n + r, 0)),
    reflectX(px, axisX) + reflectY(py, axisY),
    (px + reflectX(px, axisX)) / 2,
    2 * ((qx + pointX(qx, cx)) / 2) + 3 * ((qy + pointY(qy, cy)) / 2),
    6 + r, px + py, 2 ** (4 + r), 2 ** (5 + r), 2 * (px + py),
    2 * pointX(reflectX(px, axisX), cx) + pointY(py, cy),
  ];
}

describe("T68 합동과 대칭 단원 평가", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 대응 관계와 좌표 변환으로 다시 계산한다`, () => {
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

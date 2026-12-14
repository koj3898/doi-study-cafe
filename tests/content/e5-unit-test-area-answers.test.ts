import { describe, expect, it } from "vitest";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.area");
if (!test) throw new Error("도형의 넓이 단원 평가 없음");

function expected(r: number): number[] {
  const d = r * 2;
  const rw = 9 + r, rh = 5 + r;
  const pb = 11 + r, ph = 4 + r;
  const tb = 12 + r * 2, th = 5 + r;
  const q1 = 10 + r * 2, q2 = 8 + r * 2;
  const per = 40 + r * 4, side = 7 + r;
  const ow = 18 + r, oh = 14 + r, iw = 10 + r, ih = 6 + r;
  const b1 = 6 + r, b2 = b1 * 2, h1 = 8;
  const x = 5 + r, y = 13 + r, hh = 8 + r;
  const cw = 12 + r, ch = 8 + r, cb = 6 + r, ct = 4 + r;
  const half = 10 + r;
  const area = 24 + r * 12;
  let pairs = 0;
  for (let h = 1; h * h <= area; h++) if (area % h === 0) pairs++;
  const gw = 5 + r, gh = 4 + r;
  let squares = 0;
  for (let k = 1; k <= Math.min(gw, gh); k++) squares += (gw - k + 1) * (gh - k + 1);
  const big = 16 + r, cut = 4 + r, sum = 18 + r * 2;
  const w = 9 + r, h = 5 + r;
  return [
    (7 + d) * (4 + r), (5 + r) ** 2, (8 + d) * (3 + r), ((10 + d) * (4 + r)) / 2,
    ((4 + r + 10 + r) * 6) / 2, ((8 + d) * (6 + r * 2)) / 2, 2 * (9 + r + 5 + r), (6 + d) ** 2,
    (rw * rh) / rw, (pb * ph) / pb, (tb * th) / tb, (14 + r) * (10 + r) - (4 + r) * (3 + r),
    ((5 + r + 13 + r) * (7 + r)) / 2, (q1 * q2 * 2) / (2 * q1), per / 2 - side,
    ow * oh - iw * ih, (b1 * h1) / b2, ((x + y) * hh * 2) / (2 * (x + y)), cw * ch + (cb * ct) / 2,
    Math.floor(half / 2) * Math.ceil(half / 2), pairs, squares, big ** 2 - 4 * cut ** 2,
    (Math.floor(sum / 2) * Math.ceil(sum / 2)) / 2, 2 * (w + h),
  ];
}

describe("T65 도형의 넓이 단원 평가 정답", () => {
  for (const round of test.rounds) {
    it(`${round.round}회 25문항을 공식과 탐색으로 다시 계산한다`, () => {
      const actual = round.problems.map((p) => {
        expect(p.answer.kind, p.id).toBe("number");
        return p.answer.kind === "number" ? p.answer.value : NaN;
      });
      expect(actual).toEqual(expected(round.round));
    });
  }

  it("75문항의 정답을 채점 엔진이 모두 정답 처리한다", () => {
    for (const p of allProblems(test)) expect(grade(p, correctResponse(p)).status, p.id).toBe("correct");
  });
});

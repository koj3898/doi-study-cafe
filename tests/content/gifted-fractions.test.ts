import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Fraction, Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { tierData } from "@/lib/learn/gifted";

/** 분수 단원 영재 트랙 정답을 컴퓨터로 다시 센다 (T14 §3) */
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const count = (xs: number[], f: (x: number) => boolean) => xs.filter(f).length;
/** a/b < c/d */
const lt = ([a, b]: Fraction, [c, d]: Fraction) => a * d < c * b;
const eq = ([a, b]: Fraction, [c, d]: Fraction) => a * d === c * b;

const problemOf = (nodeId: string) => (tier: 1 | 2 | 3, id: string): Problem => {
  const p = tierData(loadNode(nodeId), tier)?.problems.find((x) => x.id === id);
  if (!p) throw new Error(`${nodeId} ${tier}층 ${id} 없음`);
  return p;
};
const numberOf = (p: Problem) => (p.answer.kind === "number" ? p.answer.value : NaN);
const fractionOf = (p: Problem) => (p.answer.kind === "fraction" ? p.answer.value : [NaN, NaN]);
const sortF = (xs: Fraction[]) => [...xs].sort((x, y) => x[1] - y[1] || x[0] - y[0]);
const fsetOf = (p: Problem) => (p.answer.kind === "fraction-set" ? sortF(p.answer.values) : []);
const setOf = (p: Problem) => (p.answer.kind === "number-set" ? [...p.answer.values].sort((a, b) => a - b) : []);
const pairs = (maxD: number, ok: (n: number, d: number) => boolean): Fraction[] =>
  range(1, maxD).flatMap((d) => range(1, 200).filter((n) => ok(n, d)).map((n) => [n, d] as Fraction));

describe("크기가 같은 분수 영재 트랙", () => {
  const p = problemOf("m.e5.frac.equivalent");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(10, 99), (d) => d % 7 === 0));
    expect(pairs(200, (n, d) => eq([n, d], [3, 8]) && d - n === 25)).toEqual([fractionOf(p(1, "g1-2"))]);
    expect(pairs(200, (n, d) => eq([n, d], [4, 9]) && n + d === 65)).toEqual([fractionOf(p(1, "g1-3"))]);
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe(pairs(20, (n, d) => n <= 20 && eq([n, d], [3, 4])).length);
    expect(fsetOf(p(2, "g2-2"))).toEqual(range(1, 11).filter((n) => gcd(n, 12) === 1 && lt([1, 3], [n, 12]) && lt([n, 12], [3, 4])).map((n) => [n, 12]));
    expect(range(1, 100).filter((x) => eq([2 + x, 5 + x], [3, 4]))).toEqual([numberOf(p(2, "g2-3"))]);
  });
  it("3층", () => {
    expect(numberOf(p(3, "g3-1"))).toBe(count(range(10, 99), (n) => 2 * n <= 99));
    expect(pairs(200, (n, d) => eq([n, d], [3, 4]) && n * d === 108)).toEqual([fractionOf(p(3, "g3-2"))]);
    expect(range(1, 50).every((n) => lt([n, n + 1], [n + 1, n + 2]))).toBe(true);
  });
});

describe("통분 영재 트랙", () => {
  const p = problemOf("m.e5.frac.common-denominator");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(10, 99), (n) => n % 4 === 0 && n % 6 === 0));
    expect(fractionOf(p(1, "g1-2"))).toEqual([3 * (60 / 4), 60]);
    expect(range(1, 5).filter((x) => 3 * x + 8 === 23)).toEqual([numberOf(p(1, "g1-3"))]);
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe([2, 3, 4, 5, 6].reduce(lcm, 1));
    expect(fsetOf(p(2, "g2-2"))).toEqual(range(1, 23).filter((n) => lt([1, 3], [n, 24]) && lt([n, 24], [1, 2])).map((n) => [n, 24]));
    const d = [2, 3, 5].reduce(lcm, 1);
    expect(numberOf(p(2, "g2-3"))).toBe((d / 2) * 1 + (d / 3) * 2 + (d / 5) * 3);
  });
  it("3층", () => {
    const ways = range(2, 12).flatMap((a) => range(a + 1, 12).filter((b) => lcm(a, b) === 12));
    expect(numberOf(p(3, "g3-1"))).toBe(ways.length);
    const divs = [2, 3, 4, 6, 12];
    const triples = divs.flatMap((a) => divs.flatMap((b) => divs.filter((c) => a < b && b < c && 12 / a + 12 / b + 12 / c === 12).map((c) => [a, b, c])));
    expect(triples).toEqual([setOf(p(3, "g3-2"))]);
    expect(range(2, 30).every((a) => range(2, 30).every((b) => (lcm(a, b) === a * b) === (gcd(a, b) === 1)))).toBe(true);
  });
});

describe("분수 크기 비교 영재 트랙", () => {
  const p = problemOf("m.e5.frac.compare");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(1, 7), (n) => lt([3, 5], [n, 8])));
    expect(range(1, 50).filter((d) => lt([1, 3], [2, d]) && lt([2, d], [1, 2])).map((d) => [2, d])).toEqual([fractionOf(p(1, "g1-2"))]);
    expect(numberOf(p(1, "g1-3"))).toBe(Math.max(...range(1, 30).filter((n) => lt([n, 12], [3, 4]))));
  });
  it("2층", () => {
    const fs: Fraction[] = [[4, 7], [5, 9], [6, 11]];
    expect(fractionOf(p(2, "g2-1"))).toEqual(fs.reduce((m, f) => (lt(m, f) ? f : m)));
    expect(numberOf(p(2, "g2-2"))).toBe(pairs(10, (n, d) => n < d && gcd(n, d) === 1 && lt([1, 2], [n, d]) && lt([n, d], [3, 5])).length);
    expect(range(1, 19).filter((n) => lt([1, 3], [n, 20]) && lt([n, 20], [2, 5]))).toEqual([numberOf(p(2, "g2-3"))]);
  });
  it("3층", () => {
    expect(numberOf(p(3, "g3-1"))).toBe(pairs(15, (n, d) => d >= 2 && n < d && gcd(n, d) === 1 && lt([2, 5], [n, d]) && lt([n, d], [1, 2])).length);
    const m = fractionOf(p(3, "g3-2")) as Fraction;
    expect(m).toEqual([2 + 3, 5 + 7]);
    expect(lt([2, 5], m) && lt(m, [3, 7])).toBe(true);
    // 분자끼리·분모끼리 더한 분수는 늘 두 분수 사이 (작은 수로 모두 확인)
    for (const a of range(1, 8)) for (const b of range(a + 1, 9)) for (const c of range(1, 8)) for (const d of range(c + 1, 9))
      if (lt([a, b], [c, d])) expect(lt([a, b], [a + c, b + d]) && lt([a + c, b + d], [c, d])).toBe(true);
    expect(grade(p(3, "g3-2"), { kind: "fraction", value: [5, 12] }).status).toBe("correct");
  });
});

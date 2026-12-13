import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

const IDS = ["m.m2.rational.decimal", "m.m2.rational.repeat", "m.m2.rational.to-frac"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (node: ConceptNode): Problem[] => [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const num = (node: string, id: string) => {
  const answer = all(nodes[node]).find((p) => p.id === id)?.answer;
  if (answer?.kind !== "number") throw new Error(`${node} ${id} number 아님`);
  return answer.value;
};
const digit = (block: string, position: number) => Number(block[(position - 1) % block.length]);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const reducedDenominator = (a: number, b: number) => b / gcd(a, b);
const finiteDigits = (denominator: number) => {
  let twos = 0, fives = 0;
  while (denominator % 2 === 0) { denominator /= 2; twos++; }
  while (denominator % 5 === 0) { denominator /= 5; fives++; }
  return denominator === 1 ? Math.max(twos, fives) : null;
};

describe("T51 유리수의 소수 표현", () => {
  const N = IDS[0];
  it("나눗셈과 순환 주기로 정답을 다시 계산한다", () => {
    expect(num(N, "c1")).toBe(3 / 4);
    expect(num(N, "p1")).toBe(5 / 8);
    expect(num(N, "r1")).toBe(3 / 8);
    expect(num(N, "a1")).toBe(7 / 16);
    expect(num(N, "a5")).toBe(digit("142857", 8));
    expect(num(N, "d1")).toBe(digit("285714", 20));
    expect(num(N, "d2")).toBe(digit("076923", 31));
    expect(num(N, "g2-1")).toBe(digit("142857", 100));
    expect(num(N, "g2-3")).toBe(digit("428571", 50));
    expect(num(N, "g3-2")).toBe(digit("142857", 2022));
    expect(num(N, "g3-3")).toBe(33 * (1 + 2 + 3) + 1);
  });
});

describe("T51 유한소수와 순환소수", () => {
  const N = IDS[1];
  it("약분한 분모의 소인수로 정답을 다시 계산한다", () => {
    expect(num(N, "p1")).toBe(reducedDenominator(6, 15));
    expect(num(N, "a1")).toBe(finiteDigits(2 ** 3 * 5 ** 2));
    expect(num(N, "a2")).toBe(finiteDigits(2 * 5 ** 4));
    expect(num(N, "a5")).toBe(21 / 70);
    expect(num(N, "d1")).toBe(3);
    expect(finiteDigits(reducedDenominator(7 * num(N, "d1"), 30))).not.toBeNull();
    expect(num(N, "d2")).toBe(21);
    expect(finiteDigits(reducedDenominator(11 * num(N, "d2"), 42))).not.toBeNull();
    const candidates = Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => finiteDigits(n) !== null && n > 10);
    expect(num(N, "g3-2")).toBe(candidates.length);
  });
});

describe("T51 순환소수를 분수로 나타내기", () => {
  const N = IDS[2];
  it("순환 블록을 분수로 바꾸어 정답을 다시 계산한다", () => {
    expect(num(N, "c3") / 9).toBeCloseTo(5 / 9);
    expect(num(N, "p1") / 99).toBeCloseTo(27 / 99);
    expect(num(N, "a1") / 11).toBeCloseTo(45 / 99);
    expect(num(N, "a3") / 18).toBeCloseTo(25 / 90);
    expect(num(N, "a5") / 33).toBeCloseTo(2 + 12 / 99);
    expect(num(N, "d1")).toBeCloseTo(1 / 3 + 2 / 3);
    expect(num(N, "g1-2") / 333).toBeCloseTo(123 / 999);
    expect(num(N, "g3-2")).toBeCloseTo((10 / 99) * 99);
    expect(num(N, "g3-3")).toBe((37 * 999) / 111);
  });
});

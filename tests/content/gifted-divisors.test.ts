import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { tierData } from "@/lib/learn/gifted";

/** 약수와 배수 단원 영재 트랙 정답을 컴퓨터로 다시 센다 (T14 §3) */
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const count = (xs: number[], f: (x: number) => boolean) => xs.filter(f).length;
const divisors = (n: number) => range(1, n).filter((d) => n % d === 0);
const digitSum = (n: number) => String(n).split("").reduce((s, c) => s + Number(c), 0);

const problemOf = (nodeId: string) => (tier: 1 | 2 | 3, id: string): Problem => {
  const p = tierData(loadNode(nodeId), tier)?.problems.find((x) => x.id === id);
  if (!p) throw new Error(`${nodeId} ${tier}층 ${id} 없음`);
  return p;
};
const numberOf = (p: Problem) => (p.answer.kind === "number" ? p.answer.value : NaN);
const setOf = (p: Problem) => (p.answer.kind === "number-set" ? [...p.answer.values].sort((a, b) => a - b) : []);
const expectSet = (p: Problem, want: number[]) => {
  expect(setOf(p)).toEqual(want);
  expect(grade(p, { kind: "number-set", values: want }).status).toBe("correct");
  if (want.length > 1) expect(grade(p, { kind: "number-set", values: want.slice(1) }).status).toBe("wrong");
};

/** 1~n 에서 어떤 두 수도 약수·배수 관계가 아닌 집합의 최대 크기 (완전 탐색) */
function maxAntichain(n: number): number {
  const xs = range(1, n);
  let best = 0;
  const go = (i: number, chosen: number[]) => {
    if (chosen.length + (xs.length - i) <= best) return;
    if (i === xs.length) {
      best = Math.max(best, chosen.length);
      return;
    }
    const x = xs[i];
    if (chosen.every((c) => x % c !== 0)) go(i + 1, [...chosen, x]);
    go(i + 1, chosen);
  };
  go(0, []);
  return best;
}

describe("약수 영재 트랙", () => {
  const p = problemOf("m.e5.divisor.meaning");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(1, 50), (n) => divisors(n).length % 2 === 1));
    const sigma28 = range(1, 100).filter((n) => divisors(n).reduce((s, d) => s + d, 0) === 28);
    expect(sigma28).toEqual([numberOf(p(1, "g1-2"))]);
    expectSet(p(1, "g1-3"), range(10, 99).filter((n) => divisors(n).length === 3));
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe(count(range(1, 30), (n) => divisors(n).length === 4));
    expect(numberOf(p(2, "g2-2"))).toBe(range(1, 100).find((n) => divisors(n).length === 6));
    const lockers = range(1, 20).map((k) => count(range(1, 20), (s) => k % s === 0) % 2 === 1);
    expect(numberOf(p(2, "g2-3"))).toBe(lockers.filter(Boolean).length);
  });
  it("3층", () => {
    const most = Math.max(...range(1, 100).map((n) => divisors(n).length));
    expectSet(p(3, "g3-1"), range(1, 100).filter((n) => divisors(n).length === most));
    const product = (n: number) => divisors(n).reduce((s, d) => s * d, 1);
    expectSet(p(3, "g3-2"), range(2, 19).filter((n) => product(n) === n ** 3));
    expect(count(range(1, 50), (n) => Number.isInteger(Math.sqrt(n)))).toBe(7);
  });
});

describe("배수 영재 트랙", () => {
  const p = problemOf("m.e5.multiple.meaning");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(1, 100), (n) => n % 3 !== 0 && n % 4 !== 0));
    expect(numberOf(p(1, "g1-2"))).toBe(count(range(0, 9), (d) => (500 + d * 10 + 8) % 4 === 0));
    const rem = new Set(range(1, 100).filter((n) => n % 6 === 2).map((n) => (n + 10) % 6));
    expect([...rem]).toEqual([numberOf(p(1, "g1-3"))]);
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe(count(range(1, 200), (n) => n % 6 === 0 && n % 9 !== 0));
    expect(numberOf(p(2, "g2-2"))).toBe(range(10, 99).find((n) => n % 3 === 1 && n % 4 === 1 && n % 5 === 1));
    const perms = (xs: number[]): number[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
    expect(numberOf(p(2, "g2-3"))).toBe(count(perms([1, 2, 3, 4]).map((d) => Number(d.join(""))), (n) => n % 4 === 0));
  });
  it("3층", () => {
    expect(numberOf(p(3, "g3-1"))).toBe(count(range(1, 1000), (n) => n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0));
    expect(numberOf(p(3, "g3-2"))).toBe(range(1, 1000).find((n) => n % 4 === 3 && n % 5 === 4 && n % 6 === 5));
    expect(range(100, 999).every((n) => (digitSum(n) % 3 === 0) === (n % 3 === 0))).toBe(true);
  });
});

describe("약수와 배수의 관계 영재 트랙", () => {
  const p = problemOf("m.e5.divisor.relation");
  it("1층", () => {
    const pairs = range(1, 12).flatMap((a) => range(a + 1, 12).filter((b) => b % a === 0));
    expect(numberOf(p(1, "g1-1"))).toBe(pairs.length);
    expect(numberOf(p(1, "g1-2"))).toBe(count(divisors(24), (b) => b % 2 === 0 && b !== 2 && b !== 24));
    expect(numberOf(p(1, "g1-3"))).toBe(34 / 2);
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe(maxAntichain(10));
    const longest = (n: number): number => Math.max(...range(1, 30).filter((m) => m > n && m % n === 0).map((m) => 1 + longest(m)), 1);
    expect(numberOf(p(2, "g2-2"))).toBe(longest(1));
    expect(numberOf(p(2, "g2-3"))).toBe(count(range(10, 30), (n) => n % digitSum(n) === 0));
  });
  it("3층", () => {
    expect(numberOf(p(3, "g3-1"))).toBe(maxAntichain(20));
    const oddPart = (n: number): number => (n % 2 === 0 ? oddPart(n / 2) : n);
    expect(new Set(range(1, 20).map(oddPart)).size).toBe(10);
    expectSet(p(3, "g3-3"), range(10, 99).filter((n) => n % digitSum(n) === 0 && n / digitSum(n) === 7));
  });
});

describe("최대공약수 영재 트랙", () => {
  const p = problemOf("m.e5.divisor.gcd");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(1, 99), (n) => gcd(n, 36) === 12));
    expect(numberOf(p(1, "g1-2"))).toBe(Math.max(...range(1, 70).filter((d) => 70 % d === 4 && 52 % d === 8)));
    const small = range(1, 59).filter((a) => a < 60 - a && gcd(a, 60 - a) === 12);
    expectSet(p(1, "g1-3"), small);
  });
  it("2층", () => {
    const g = gcd(84, 60);
    expect(numberOf(p(2, "g2-1"))).toBe((2 * (84 + 60)) / g);
    expect(numberOf(p(2, "g2-2"))).toBe(count(range(1, 50), (n) => gcd(n, 48) === 1));
    const pairs = range(10, 99).flatMap((a) => range(a, 99).filter((b) => gcd(a, b) === 8 && a * b === 768).map((b) => [a, b]));
    expect(pairs).toEqual([[24, numberOf(p(2, "g2-3"))]]);
  });
  it("3층", () => {
    const pairs = range(1, 30).flatMap((a) => range(a + 1, 30).filter((b) => gcd(a, b) === 5));
    expect(numberOf(p(3, "g3-1"))).toBe(pairs.length);
    expect(range(1, 100).every((n) => gcd(n, n + 1) === 1)).toBe(true);
    expect(numberOf(p(3, "g3-3"))).toBe(count(range(1, 50), (n) => gcd(n, n + 4) === 4));
  });
});

describe("최소공배수 영재 트랙", () => {
  const p = problemOf("m.e5.multiple.lcm");
  it("1층", () => {
    expect(numberOf(p(1, "g1-1"))).toBe(count(range(1, 100), (n) => n % 4 === 0 && n % 6 === 0));
    const other = range(1, 100).filter((b) => gcd(12, b) === 6 && lcm(12, b) === 36);
    expect(other).toEqual([numberOf(p(1, "g1-2"))]);
    expect(numberOf(p(1, "g1-3"))).toBe(1 + lcm(lcm(3, 4), 6));
  });
  it("2층", () => {
    expect(numberOf(p(2, "g2-1"))).toBe(range(100, 999).find((n) => n % 3 === 2 && n % 4 === 3 && n % 5 === 4));
    expectSet(p(2, "g2-2"), range(1, 24).filter((b) => lcm(8, b) === 24));
    const side = lcm(lcm(12, 18), 8);
    expect(numberOf(p(2, "g2-3"))).toBe((side / 12) * (side / 18) * (side / 8));
  });
  it("3층", () => {
    expect(numberOf(p(3, "g3-1"))).toBe(range(1, 10).reduce(lcm, 1));
    expectSet(p(3, "g3-2"), range(2, 199).filter((n) => [2, 3, 4, 5, 6].every((d) => n % d === 1)));
    expect(range(1, 30).every((a) => range(1, 30).every((b) => a * b === gcd(a, b) * lcm(a, b)))).toBe(true);
  });
});

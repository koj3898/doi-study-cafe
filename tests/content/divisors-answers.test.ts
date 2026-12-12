import { describe, expect, it } from "vitest";
import { correctChoice, count, divisors, gcd, numberOf, optionsOf, problemFinder, range, setOf, status } from "./helpers";

const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));
const properSum = (n: number) => divisors(n).reduce((s, d) => s + d, 0) - n;

describe("약수 (m.e5.divisor.meaning)", () => {
  const { p } = problemFinder("m.e5.divisor.meaning");
  it("교과 5단계", () => {
    expect(numberOf(p("c1"))).toBe(12 / 3);
    expect(optionsOf(p("c2")).filter((_, i) => correctChoice(p("c2")).includes(i)).map(Number).every((x) => 12 % x === 0)).toBe(true);
    expect(optionsOf(p("c2")).map(Number).filter((x) => 12 % x === 0)).toEqual([6]);
    expect(setOf(p("c3"))).toEqual(divisors(8));
    expect(setOf(p("p1"))).toEqual(divisors(18));
    expect(numberOf(p("p2"))).toBe(divisors(24).length);
    expect(numberOf(p("r1"))).toBe(count(divisors(20), (d) => d >= 2 && d <= 10));
    expect(setOf(p("r2"))).toEqual(divisors(36).filter((d) => d >= 5 && d <= 10));
    expect(numberOf(p("r3"))).toBe(Math.max(...divisors(30).filter((d) => 30 / d >= 2)));
    expect(setOf(p("a1"))).toEqual(divisors(30));
    expect(numberOf(p("a2"))).toBe(divisors(36).length);
    expect(numberOf(p("a3"))).toBe(divisors(40).reduce((s, d) => s + d, 0));
    expect(optionsOf(p("a4")).map(Number).filter((x) => divisors(x).length === 2)).toEqual([Number(optionsOf(p("a4"))[correctChoice(p("a4"))[0]!])]);
    const a5 = range(2, 200).filter((n) => divisors(n).slice(0, 5).join() === "1,2,4,7,14" && divisors(n).length === 6);
    expect(a5).toEqual([numberOf(p("a5"))]);
    expect(setOf(p("d1"))).toEqual(range(1, 20).filter((n) => divisors(n).length % 2 === 1));
  });
  it("오답 → 오개념 연결", () => {
    expect(status(p("c3"), { kind: "number-set", values: [2, 4] })).toBe("wrong");
    expect(status(p("c3"), { kind: "number-set", values: [8, 4, 2, 1] })).toBe("correct");
  });
  it("영재 트랙", () => {
    expect(numberOf(p("g1-1"))).toBe(count(range(1, 30), (n) => divisors(n).length === 2));
    expect(numberOf(p("g1-2"))).toBe(range(1, 100).filter((n) => divisors(n).length === 3)[2]);
    expect(range(20, 30).filter((n) => properSum(n) === n)).toEqual([numberOf(p("g1-3"))]);
    const best = Math.max(...range(1, 50).map((n) => divisors(n).length));
    expect(range(1, 50).filter((n) => divisors(n).length === best)).toEqual([numberOf(p("g2-1"))]);
    expect(numberOf(p("g2-2"))).toBe(count(range(1, 19), (n) => divisors(n).length === 4));
    expect(setOf(p("g2-3"))).toEqual(range(10, 99).filter((n) => n % 2 === 0 && divisors(n).length % 2 === 1));
    // 사물함 문제는 실제로 100명이 문을 바꾸는 과정을 흉내 낸다
    const open = Array<boolean>(101).fill(false);
    for (const s of range(1, 100)) for (let k = s; k <= 100; k += s) open[k] = !open[k];
    expect(numberOf(p("g3-1"))).toBe(count(range(1, 100), (k) => open[k]!));
    expect(range(1, 100).filter((k) => open[k]).every(isSquare)).toBe(true);
    const cube = range(2, 1000).find((n) => divisors(n).reduce((s, d) => s * d, 1) === n ** 3);
    expect(numberOf(p("g3-2"))).toBe(cube);
  });
});

describe("배수 (m.e5.multiple.meaning)", () => {
  const { p } = problemFinder("m.e5.multiple.meaning");
  const multiples = (k: number, from: number, to: number) => range(from, to).filter((n) => n % k === 0);
  it("교과 5단계", () => {
    expect(setOf(p("c1"))).toEqual([3, 6, 9, 12]);
    expect(optionsOf(p("c2")).map(Number).filter((x) => x % 4 === 0)).toEqual([Number(optionsOf(p("c2"))[correctChoice(p("c2"))[0]!])]);
    expect(numberOf(p("c3"))).toBe(7 * 5);
    expect(numberOf(p("p1"))).toBe(Math.max(...multiples(9, 1, 99)));
    expect(numberOf(p("p2"))).toBe(multiples(8, 1, 50).length);
    expect(numberOf(p("r1"))).toBe(multiples(8, 0, 59).length);
    expect(numberOf(p("r2"))).toBe(multiples(6, 41, 100)[0]);
    expect(numberOf(p("r3"))).toBe(Math.max(...range(1, 31).filter((d) => (d - 2) % 7 === 0)));
    expect(numberOf(p("a1"))).toBe(multiples(7, 10, 99)[0]);
    expect(numberOf(p("a2"))).toBe(multiples(12, 51, 99).length);
    expect(setOf(p("a3"))).toEqual(multiples(9, 40, 60));
    expect(optionsOf(p("a4")).map(Number).filter((x) => x % 3 !== 0)).toEqual([Number(optionsOf(p("a4"))[correctChoice(p("a4"))[0]!])]);
    expect(numberOf(p("a5"))).toBe(11 * 10);
    expect(numberOf(p("d1"))).toBe(count(range(1, 100), (n) => n % 4 === 0 && n % 6 !== 0));
  });
  it("영재 트랙", () => {
    expect(numberOf(p("g1-1"))).toBe(count(range(1, 100), (n) => n % 3 !== 0 && n % 5 !== 0));
    expect(numberOf(p("g1-2"))).toBe(range(10, 99).find((n) => n % 4 === 1 && n % 5 === 1));
    const cards = [1, 3, 5, 6];
    const made = new Set<number>();
    for (const a of cards) for (const b of cards) for (const c of cards) if (new Set([a, b, c]).size === 3) made.add(a * 100 + b * 10 + c);
    expect(numberOf(p("g1-3"))).toBe([...made].filter((n) => n % 5 === 0).length);
    const g21 = range(1000, 9999).filter((n) => Math.floor(n / 10) % 100 === 37 && n % 36 === 0);
    expect(numberOf(p("g2-1"))).toBe(Math.max(...g21));
    expect(numberOf(p("g2-2"))).toBe(count(range(10, 200), (n) => n % 6 === 2 && n % 8 === 2));
    const sums = range(1, 200).map((n) => 3 * n + 3);
    expect(numberOf(p("g2-3"))).toBe(sums.reduce(gcd));
    expect(numberOf(p("g3-1"))).toBe(count(range(1, 1000), (n) => n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0));
    expect(numberOf(p("g3-2"))).toBe(range(100, 999).find((n) => n % 7 === 3 && n % 9 === 5));
    expect(range(1, 200).every((n) => (n * (n + 1) * (n + 2)) % 6 === 0)).toBe(true);
  });
});

describe("약수와 배수의 관계 (m.e5.divisor.relation)", () => {
  const { p } = problemFinder("m.e5.divisor.relation");
  it("교과 5단계", () => {
    expect(setOf(p("c3"))).toEqual(divisors(20));
    const pairs = optionsOf(p("p1")).map((o) => o.match(/\d+/g)!.map(Number));
    expect(pairs.map(([a, b]) => b! % a! === 0)).toEqual(pairs.map((_, i) => correctChoice(p("p1")).includes(i)));
    expect(divisors(48).filter((d) => d > 6 && d < 10)).toEqual([numberOf(p("p2"))]);
    expect(numberOf(p("r1"))).toBe(count(divisors(24), (d) => d <= 24 / d));
    expect(numberOf(p("r2"))).toBe((8 * 9) / 12);
    const r3 = optionsOf(p("r3")).map((o) => Number.parseInt(o, 10));
    expect(r3.map((x) => 30 % x !== 0)).toEqual(r3.map((_, i) => correctChoice(p("r3")).includes(i)));
    expect(range(1, 100).filter((n) => divisors(n).join() === "1,3,9,27")).toEqual([numberOf(p("a1"))]);
    expect(numberOf(p("a2"))).toBe(count(divisors(64), (d) => d % 16 === 0));
    expect(setOf(p("a3"))).toEqual(divisors(36).filter((d) => d % 4 === 0));
    expect(numberOf(p("a4"))).toBe(count(divisors(30), (d) => d % 3 === 0));
    expect(setOf(p("d1"))).toEqual(divisors(90).filter((d) => d >= 10 && d <= 99 && d % 6 === 0));
  });
  it("영재 트랙", () => {
    expect(numberOf(p("g1-1"))).toBe(count(divisors(60), (d) => d % 5 === 0));
    expect(range(1, 42).filter((b) => b * 7 === 42).map((b) => b * 6)).toEqual([numberOf(p("g1-2"))]);
    expect(numberOf(p("g1-3"))).toBe(count(range(1, 12), (n) => 12 % n !== 0 && n % 12 !== 0));
    let pairs = 0;
    for (const a of range(1, 30)) for (const b of range(a + 1, 30)) if (b % a === 0) pairs++;
    expect(numberOf(p("g2-1"))).toBe(pairs);
    expect(numberOf(p("g2-2"))).toBe(count(divisors(100), (d) => d <= 100 / d));
    expect(numberOf(p("g2-3"))).toBe(count(range(1, 50), (n) => properSum(n) > n));
    // 1~20 에서 서로 약수 관계가 없는 가장 큰 모음: 되돌아가기로 모두 찾아본다
    let best = 0;
    const pick = (start: number, chosen: number[]) => {
      best = Math.max(best, chosen.length);
      for (let n = start; n <= 20; n++) if (chosen.every((c) => n % c !== 0)) pick(n + 1, [...chosen, n]);
    };
    pick(1, []);
    expect(numberOf(p("g3-1"))).toBe(best);
    const g32 = range(2, 2000).filter((n) => { const d = divisors(n); return d.length === 6 && d[d.length - 2] === n - 10; });
    expect(g32).toEqual([numberOf(p("g3-2"))]);
  });
});

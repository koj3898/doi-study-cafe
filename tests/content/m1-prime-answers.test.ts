import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T40 중1 소인수분해: 모든 정답을 약수·소수 판정과 완전 탐색으로 다시 구한다. */
const IDS = ["m.m1.prime.prime-composite", "m.m1.prime.factorize", "m.m1.prime.divisors", "m.m1.prime.gcd-lcm"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[node]).find((x) => x.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const num = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const divisors = (n: number) => {
  const ds: number[] = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) ds.push(d, n / d);
  return [...new Set(ds)].sort((x, y) => x - y);
};
const isPrime = (n: number) => n > 1 && divisors(n).length === 2;
const primes = (a: number, b: number) => range(a, b).filter(isPrime);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);
/** n 을 소인수분해했을 때 p 의 지수 */
const expo = (n: number, p: number) => {
  let e = 0;
  while (n % p === 0) {
    n /= p;
    e++;
  }
  return e;
};
/** 1 × 2 × … × n 에서 p 의 지수 */
const factExpo = (n: number, p: number) => sum(range(1, n).map((k) => expo(k, p)));
/** 소인수 개수(중복 포함) */
const bigOmega = (n: number) => primes(2, n).reduce((s, p) => s + expo(n, p), 0);
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));
const isCube = (n: number) => Math.round(Math.cbrt(n)) ** 3 === n;
const smallestWith = (k: number) => range(1, 2000).find((n) => divisors(n).length === k);

describe("T40 소수와 합성수", () => {
  const N = "m.m1.prime.prime-composite";
  it("교과 단계", () => {
    expect(set(N, "c1")).toEqual(primes(1, 10));
    expect(choice(N, "c3")).toEqual([0]);
    expect(isPrime(9)).toBe(false);
    expect(num(N, "p1")).toBe(primes(1, 20).length);
    expect(wrong(N, "p1")).toContain(primes(1, 20).length + 1);
    expect([91, 57, 53].map(isPrime)).toEqual([false, false, true]);
    expect(choice(N, "p2")).toEqual([2]);
    expect(num(N, "r1")).toBe(primes(1, 30).length);
    expect(isPrime(29)).toBe(true);
    // 10 < 나이 < 20, 나이와 나이 + 2 가 모두 소수인 가장 작은 나이
    expect(num(N, "r3")).toBe(range(11, 19).find((a) => isPrime(a) && isPrime(a + 2)));
    const pair = primes(2, 15).filter((p) => isPrime(15 - p));
    expect(new Set(pair.map((p) => p * (15 - p)))).toEqual(new Set([num(N, "a1")]));
    expect(num(N, "a2")).toBe(primes(31, 49).length);
    expect(num(N, "a4")).toBe(range(1, 50).filter((n) => divisors(n).length === 3).length);
    const rev = (n: number) => Number(String(n).split("").reverse().join(""));
    expect(num(N, "a5")).toBe(primes(10, 99).filter((p) => isPrime(rev(p))).length);
    expect(num(N, "d1")).toBe(primes(1, 100).length);
    // 1 을 지우고, 2 와 3 은 남기고 그 배수를 지운 뒤 남은 수
    expect(num(N, "d2")).toBe(range(2, 50).filter((n) => n === 2 || n === 3 || (n % 2 !== 0 && n % 3 !== 0)).length);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(primes(1, 50).filter((p) => isPrime(p + 2) && p + 2 <= 50).length);
    const P = primes(2, 20);
    const prods = P.flatMap((a) => P.flatMap((b) => P.filter((c) => a < b && b < c && a + b + c === 20).map((c) => a * b * c)));
    expect(num(N, "g1-2")).toBe(Math.max(...prods));
    expect(num(N, "g1-3")).toBe(sum([...new Set(primes(10, 99).map((p) => p % 10))]));
    const two = primes(2, 30).filter((p) => p <= 30 - p && isPrime(30 - p));
    expect(num(N, "g2-1")).toBe(two.length);
    expect(num(N, "g2-2")).toBe(primes(2, 100).find((p) => isPrime(p + 10) && isPrime(p + 20)));
    expect(num(N, "g2-3")).toBe(Math.max(...range(2, 99).filter((n) => bigOmega(n) === 3)));
    expect(num(N, "g3-1")).toBe((2 * 3 * 5 * 7 + 1) % 7);
    expect(num(N, "g3-2")).toBe(sum([...new Set(primes(6, 1000).map((p) => p % 6))]));
    expect(num(N, "g3-3")).toBe(range(1, 1000).filter((p) => isPrime(p) && isPrime(p + 2) && isPrime(p + 4)).length);
  });
});

describe("T40 거듭제곱과 소인수분해", () => {
  const N = "m.m1.prime.factorize";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(2 ** 4);
    expect(wrong(N, "c1")).toEqual([2 * 4]);
    expect(num(N, "c2")).toBe(4);
    expect(set(N, "c3")).toEqual(divisors(18).filter(isPrime));
    expect(num(N, "p1")).toBe(expo(60, 2));
    expect(2 ** 2 * 3 ** 2).toBe(36);
    expect(num(N, "r1")).toBe(2 ** 5);
    expect(num(N, "r2")).toBe(2 ** 6);
    expect(num(N, "r3")).toBe(2 ** 3 * 3 ** 2 * 5);
    expect(num(N, "a1")).toBe(expo(540, 2) + expo(540, 3) + expo(540, 5));
    expect(2 ** expo(540, 2) * 3 ** expo(540, 3) * 5 ** expo(540, 5)).toBe(540);
    expect(2 ** num(N, "a2")).toBe(128);
    expect(num(N, "a3")).toBe(range(1, 100).find((k) => isSquare(48 * k)));
    expect(num(N, "a4")).toBe(divisors(90).find((k) => isSquare(90 / k)));
    expect(num(N, "a5")).toBe(sum(divisors(210).filter(isPrime)));
    expect(num(N, "d1")).toBe(2 ** 10);
    expect(num(N, "d2")).toBe(factExpo(10, 2));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(2 ** 10 % 10);
    expect(num(N, "g1-2")).toBe(Number(BigInt(3) ** BigInt(20) % BigInt(10)));
    expect(num(N, "g1-3")).toBe(Math.min(factExpo(10, 2), factExpo(10, 5)));
    expect(num(N, "g2-1")).toBe(factExpo(20, 2));
    expect(num(N, "g2-2")).toBe(range(2, 1000).find((n) => divisors(n).filter(isPrime).length === 3));
    expect(num(N, "g2-3")).toBe(expo(288, 2) + expo(288, 3));
    expect(2 ** expo(288, 2) * 3 ** expo(288, 3)).toBe(288);
    expect(num(N, "g3-1")).toBe(Math.min(factExpo(25, 2), factExpo(25, 5)));
    expect(num(N, "g3-2")).toBe(range(2, 10000).find((n) => isSquare(n) && isCube(n)));
    expect(num(N, "g3-3")).toBe(range(1, 20).find((n) => factExpo(n, 2) >= 4));
  });
});

describe("T40 약수 구하기", () => {
  const N = "m.m1.prime.divisors";
  it("교과 단계", () => {
    expect(set(N, "c1")).toEqual(divisors(12));
    expect(num(N, "c2")).toBe(divisors(8).length);
    expect(20 % 8 === 0).toBe(false);
    expect(num(N, "p1")).toBe(divisors(72).length);
    expect(wrong(N, "p1")).toEqual([3 * 2]);
    expect(num(N, "p2")).toBe(divisors(180).length);
    expect(wrong(N, "p2")).toEqual([2 * 2 * 1]);
    expect(num(N, "r1")).toBe(divisors(72).length);
    expect(num(N, "r2")).toBe(divisors(36).filter((d) => d * d <= 36).length);
    expect(num(N, "r3")).toBe(divisors(60).filter((d) => d >= 2).length);
    expect(divisors(2 ** num(N, "a1") * 9).length).toBe(15);
    expect(wrong(N, "a1")).toEqual([15 / 3]);
    expect(num(N, "a2")).toBe(range(1, 50).filter((n) => divisors(n).length % 2 === 1).length);
    expect(num(N, "a3")).toBe(divisors(72).filter((d) => d % 2 === 0).length);
    expect(num(N, "a4")).toBe(smallestWith(6));
    expect(num(N, "a5")).toBe(sum(divisors(100)));
    expect(num(N, "d1")).toBe(sum(divisors(12)));
    expect(num(N, "d2")).toBe(range(1, 20).filter((n) => divisors(n).length === 4).length);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(smallestWith(9));
    expect(num(N, "g1-2")).toBe(Math.max(...range(1, 100).filter((n) => divisors(n).length === 3)));
    expect(num(N, "g1-3")).toBe(divisors(360).length);
    expect(set(N, "g2-1")).toEqual(range(1, 30).filter((n) => sum(divisors(n)) - n === n));
    expect(num(N, "g2-2")).toBe(smallestWith(10));
    // 사물함: k 번 학생이 k 의 배수 사물함을 바꾼다
    const open = range(1, 100).map(() => false);
    for (const k of range(1, 100)) for (let i = k; i <= 100; i += k) open[i - 1] = !open[i - 1];
    expect(num(N, "g2-3")).toBe(open.filter(Boolean).length);
    expect(num(N, "g3-1")).toBe(divisors(12).reduce((s, d) => s * d, 1));
    expect(num(N, "g3-2")).toBe(range(1, 100).filter((n) => n % 2 === 0 && divisors(n).length === 4).length);
    const cand = range(1, 6).flatMap((a) => range(1, 6).map((b) => 2 ** a * 3 ** b)).filter((n) => divisors(n).length === 12);
    expect(num(N, "g3-3")).toBe(Math.min(...cand));
  });
});

describe("T40 최대공약수와 최소공배수", () => {
  const N = "m.m1.prime.gcd-lcm";
  it("교과 단계", () => {
    const a = 2 ** 3 * 3, b = 2 ** 2 * 3 ** 2;
    expect(num(N, "c1")).toBe(gcd(a, b));
    expect(wrong(N, "c1")).toEqual([lcm(a, b)]);
    expect(num(N, "c2")).toBe(lcm(a, b));
    expect(gcd(20, 50)).toBe(2 * 5);
    expect(num(N, "p1")).toBe(gcd(72, 108));
    expect(num(N, "p2")).toBe(lcm(72, 108));
    expect(wrong(N, "p2")).toEqual([72 * 108, gcd(72, 108)]);
    expect(num(N, "r1")).toBe(gcd(48, 60));
    expect(wrong(N, "r1")).toEqual([lcm(48, 60)]);
    expect(num(N, "r2")).toBe(lcm(12, 18));
    expect(wrong(N, "r2")).toEqual([gcd(12, 18), 12 * 18]);
    const t = gcd(84, 60);
    expect(num(N, "r3")).toBe((84 / t) * (60 / t));
    expect(gcd(2 ** num(N, "a1") * 3, 2 ** 3 * 9)).toBe(12);
    expect(num(N, "a2")).toBe(lcm(lcm(12, 18), 30));
    expect(wrong(N, "a2")).toEqual([gcd(gcd(12, 18), 30)]);
    const other = num(N, "a3");
    expect([gcd(18, other), lcm(18, other)]).toEqual([6, 72]);
    expect(num(N, "a4")).toBe(Math.max(...range(3, 74).filter((d) => 50 % d === 2 && 74 % d === 2)));
    expect(num(N, "a5")).toBe(range(100, 999).find((n) => n % 4 === 1 && n % 6 === 1 && n % 9 === 1));
    expect(num(N, "d1")).toBe(lcm(24, 36) / 24);
    const s = lcm(15, 12);
    expect(num(N, "d2")).toBe((s / 15) * (s / 12));
  });
  it("영재 트랙", () => {
    expect(set(N, "g1-1")).toEqual(range(1, 50).filter((n) => gcd(n, 24) === 8));
    const pairs = range(1, 432).filter((x) => 432 % x === 0 && gcd(x, 432 / x) === 6);
    expect(new Set(pairs.map((x) => lcm(x, 432 / x)))).toEqual(new Set([num(N, "g1-2")]));
    expect(num(N, "g1-3")).toBe(range(1, 10).reduce(lcm, 1));
    const ab = range(10, 99).flatMap((x) => range(x + 1, 99).filter((y) => gcd(x, y) === 12 && lcm(x, y) === 72).map((y) => x + y));
    expect(num(N, "g2-1")).toBe(Math.min(...ab));
    const days = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"];
    const opts = (find(N, "g2-2").answer as { options: string[] }).options;
    expect(opts[choice(N, "g2-2")[0]]).toBe(days[lcm(lcm(4, 6), 10) % 7]);
    expect(num(N, "g2-3")).toBe(range(1, 100).filter((n) => gcd(n, 12) === 1).length);
    // 분수 g3-1: 분자 = lcm(15, 10), 분모 = gcd(14, 21)
    const f = find(N, "g3-1").answer;
    if (f.kind !== "fraction") throw new Error("fraction 아님");
    expect(f.value).toEqual([lcm(15, 10), gcd(14, 21)]);
    const D = divisors(12);
    let cnt = 0;
    for (const x of D) for (const y of D) for (const z of D) if (x < y && y < z && lcm(lcm(x, y), z) === 12) cnt++;
    expect(num(N, "g3-2")).toBe(cnt);
    expect(num(N, "g3-3")).toBe(range(1, 1000).filter((n) => lcm(n, 18) === 90).length);
  });
});

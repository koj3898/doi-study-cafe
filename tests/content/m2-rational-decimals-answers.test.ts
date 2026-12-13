import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T51 중2 유리수와 순환소수: 긴 나눗셈으로 소수 자리를 직접 만들고,
 * 순환소수 → 분수는 (전체 − 순환하지 않는 부분) / (9…90…) 공식과 x 로 놓고 빼는 방법 두 가지로 다시 구한다.
 */
const IDS = ["m.m2.rational.decimal", "m.m2.rational.repeat", "m.m2.rational.to-frac"] as const;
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
const frac = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "fraction") throw new Error(`${id} fraction 아님`);
  return a.value;
};
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const reduce = (n: number, d: number): [number, number] => [n / gcd(n, d), d / gcd(n, d)];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
/** 긴 나눗셈: 소수점 아래 숫자 count 개 */
const digits = (n: number, d: number, count: number) => {
  const out: number[] = [];
  let r = n % d;
  for (let i = 0; i < count; i++) {
    r *= 10;
    out.push(Math.floor(r / d));
    r %= d;
  }
  return out;
};
/** 순환소수 분석: 순환하지 않는 자리 수 pre 와 순환마디 길이 len (유한소수면 len 0) */
const analyze = (n: number, d: number) => {
  const seen = new Map<number, number>();
  let r = n % d;
  let i = 0;
  while (r !== 0 && !seen.has(r)) {
    seen.set(r, i);
    r = (r * 10) % d;
    i++;
  }
  if (r === 0) return { pre: i, len: 0 };
  const pre = seen.get(r)!;
  return { pre, len: i - pre };
};
const period = (n: number, d: number) => {
  const { pre, len } = analyze(n, d);
  return Number(digits(n, d, pre + len).slice(pre).join(""));
};
const isFinite10 = (n: number, d: number) => analyze(n, d).len === 0;
/** 0.(pre)(rep 순환) → 기약분수 */
const rep = (whole: number, pre: string, cycle: string): [number, number] => {
  const all = Number(`${pre}${cycle}`);
  const head = pre === "" ? 0 : Number(pre);
  const den = Number("9".repeat(cycle.length) + "0".repeat(pre.length));
  return reduce(whole * den + all - head, den);
};
/** 순환소수 소수점 아래 k 번째 숫자 */
const nth = (pre: string, cycle: string, k: number) => (k <= pre.length ? Number(pre[k - 1]) : Number(cycle[(k - pre.length - 1) % cycle.length]));

describe("T51 유리수의 소수 표현", () => {
  const N = IDS[0];
  it("나눗셈과 순환마디로 정답을 다시 구한다", () => {
    expect(num(N, "c1")).toBe(2 / 5);
    expect(wrong(N, "c1")).toContain(5 / 2);
    expect(choice(N, "c2")).toEqual([0]);
    expect(num(N, "c3")).toBe(period(27, 99));
    expect(choice(N, "p1")).toEqual([1]); // 0.4777… = 0.4(7)
    expect(analyze(43, 90)).toEqual({ pre: 1, len: 1 }); // 0.4777… = 43/90
    expect(num(N, "p2")).toBe(period(5, 11));
    expect(num(N, "r1")).toBe(3 / 8);
    expect(num(N, "r2")).toBe(((50 - 1) % 4) + 1);
    expect(num(N, "r3")).toBe(digits(3, 7, 20)[19]);
    expect(num(N, "a1")).toBe(nth("", "35", 25));
    expect(num(N, "a2")).toBe(nth("1", "234", 30));
    expect(wrong(N, "a2")).toContain(Number("234"[(30 - 1) % 3]));
    expect(num(N, "a3")).toBe(analyze(4, 13).len);
    expect(num(N, "a4")).toBe(digits(1, 7, 50).reduce((s, x) => s + x, 0));
    expect(num(N, "a5")).toBe(analyze(5, 6).pre);
    expect(num(N, "d1")).toBe(period(7, 11));
    expect(num(N, "d2")).toBe(nth("2", "18", 100));
    expect(wrong(N, "d2")).toContain(Number("18"[(100 - 1) % 2]));
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(digits(1, 37, 3).reduce((s, x) => s + x, 0));
    expect(num(N, "g1-2")).toBe(digits(5, 9, 1)[0]);
    expect(num(N, "g1-3")).toBe(analyze(14, 33).len);
    // 0.(abc) 30 자리 합 = 10(a+b+c) = 150
    expect(10 * num(N, "g2-1")).toBe(150);
    expect(num(N, "g2-2")).toBe(period(3, 7));
    expect(num(N, "g2-3")).toBe(digits(1, 7, 2026)[2025]);
    const firstOver = (n: number, d: number, limit: number) => {
      const ds = digits(n, d, 1000);
      let s = 0;
      for (let i = 0; i < ds.length; i++) if ((s += ds[i]) > limit) return i + 1;
      return -1;
    };
    expect(num(N, "g3-1")).toBe(firstOver(1, 13, 150));
    expect(num(N, "g3-2")).toBe(firstOver(22, 7, 100));
    expect(digits(1, num(N, "g3-3"), 6)).toEqual([0, 0, 1, 0, 0, 1]);
  });
});

describe("T51 유한소수와 순환소수", () => {
  const N = IDS[1];
  it("기약분수 분모의 소인수로 다시 판단한다", () => {
    expect(num(N, "c1")).toBe(analyze(3, 8).pre);
    expect(choice(N, "c2")).toEqual([isFinite10(2, 3) ? 0 : 1]);
    expect(num(N, "c3")).toBe(3);
    const opts: [number, number][] = [[7, 12], [9, 12], [5, 6]];
    expect(choice(N, "p1")).toEqual(opts.flatMap(([n, d], i) => (isFinite10(n, d) ? [i] : [])));
    expect(num(N, "p2")).toBe(range(1, 100).find((k) => isFinite10(3 * k, 140)));
    expect(num(N, "r1")).toBe(range(2, 10).filter((n) => isFinite10(1, n)).length);
    expect(num(N, "r2")).toBe(3 / 16);
    expect(num(N, "a1")).toBe(range(10, 99).find((a) => isFinite10(a, 30)));
    expect(num(N, "a2")).toBe(range(1, 100).find((a) => isFinite10(a, 42)));
    expect(num(N, "a3")).toBe(range(1, 59).filter((a) => isFinite10(a, 60)).length);
    expect(choice(N, "a4")).toEqual([1]);
    const a5 = range(21, 49).filter((x) => isFinite10(x, 56) && reduce(x, 56)[0] === 1);
    expect(a5).toHaveLength(1);
    expect(num(N, "a5")).toBe(a5[0] + reduce(a5[0], 56)[1]);
    expect(num(N, "d1")).toBe(analyze(1, 400).pre);
    expect(num(N, "d2")).toBe(range(1, 10000).find((k) => (80 * k) % 10 === 0 && /^10+$/.test(String(80 * k))));
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(range(2, 50).filter((n) => isFinite10(1, n)).length);
    const d = digits(1, 32, analyze(1, 32).pre);
    expect(num(N, "g1-2")).toBe(d[d.length - 1]);
    expect(num(N, "g1-3")).toBe(range(1, 11).filter((a) => isFinite10(a, 12)).reduce((s, x) => s + x, 0));
    expect(num(N, "g2-1")).toBe(range(1, 100).filter((n) => isFinite10(n, 90)).length);
    expect(num(N, "g2-2")).toBe(range(1, 9).filter((a) => isFinite10(21, 4 * a)).reduce((s, x) => s + x, 0));
    expect(set(N, "g2-3")).toEqual(range(10, 99).filter((a) => isFinite10(a, 150) && reduce(a, 150)[0] === 7));
    expect(num(N, "g3-1")).toBe(range(1, 1000).filter((n) => isFinite10(1, n) && analyze(1, n).pre === 3).length);
    expect(num(N, "g3-2")).toBe(digits(1, 1024, 10).findIndex((x) => x !== 0) + 1);
    expect(num(N, "g3-3")).toBe(range(2, 100).filter((n) => !isFinite10(1, n)).length);
  });
});

describe("T51 순환소수를 분수로", () => {
  const N = IDS[2];
  it("공식으로 다시 구하고 긴 나눗셈으로 되돌려 확인한다", () => {
    expect(frac(N, "c1")).toEqual(rep(0, "", "7"));
    expect(frac(N, "c2")).toEqual(rep(0, "", "12"));
    expect(choice(N, "c3")).toEqual([2]);
    expect(choice(N, "p1")).toEqual([0]);
    expect(frac(N, "p2")).toEqual(rep(0, "1", "2"));
    expect(wrong(N, "p2")).toEqual([reduce(12, 99), reduce(12, 90)]);
    expect(frac(N, "r1")).toEqual(rep(0, "", "6"));
    const [n3, d3] = rep(0, "", "3");
    expect(num(N, "r2")).toBe((3 * n3) / d3);
    expect(frac(N, "r3")).toEqual(rep(0, "", "18"));
    expect(wrong(N, "r3")).toEqual([reduce(18, 90)]);
    const [a, b] = rep(0, "2", "3");
    const [c, d] = rep(0, "", "7");
    expect(frac(N, "a1")).toEqual(reduce(a * d + c * b, b * d));
    expect(frac(N, "a2")).toEqual(rep(1, "", "2"));
    expect(wrong(N, "a2")).toEqual([reduce(12, 9)]);
    expect(num(N, "a3")).toBe(range(10, 99).find((x) => (x * n3) % d3 === 0));
    expect(choice(N, "a4")).toEqual([1]);
    const [p, q] = rep(0, "", "15");
    expect(num(N, "a5")).toBe((p * 33) / q);
    expect(frac(N, "d1")).toEqual(rep(0, "", "123"));
    expect(frac(N, "d2")).toEqual(rep(0, "12", "3"));
    expect(wrong(N, "d2")).toEqual([reduce(123, 999)]);
    // 되돌리기: 분수를 나누면 그 순환소수가 나온다
    expect(digits(11, 90, 4)).toEqual([1, 2, 2, 2]);
    expect(digits(37, 300, 5)).toEqual([1, 2, 3, 3, 3]);
    expect(digits(41, 333, 6)).toEqual([1, 2, 3, 1, 2, 3]);
  });
  it("영재 문제", () => {
    const [n9, d9] = rep(0, "", "9");
    expect(num(N, "g1-1")).toBe(n9 / d9);
    const [x1, y1] = rep(0, "", "1");
    const [x3, y3] = rep(0, "", "3");
    expect(frac(N, "g1-2")).toEqual(reduce(x1 * x3, y1 * y3));
    let pairs = 0;
    for (let i = 1; i <= 9; i++) for (let j = i + 1; j <= 9; j++) if (i + j === 8) pairs++;
    expect(num(N, "g1-3")).toBe(pairs);
    expect(num(N, "g2-1")).toBe(12 / 4);
    // x(14/9 − 3/2) = 1/2
    const xs = range(1, 100).filter((x) => Math.abs(x * (14 / 9 - 3 / 2) - 0.5) < 1e-9);
    expect(xs).toEqual([num(N, "g2-2")]);
    const [, bb] = rep(0, "", "36");
    const [aa] = rep(0, "4", "2");
    expect(num(N, "g2-3")).toBe(aa + bb);
    const cnt = range(0, 9).flatMap((A) => range(0, 9).filter((B) => B !== A).map((B) => 10 * A + B)).filter((n) => n > 0 && reduce(n, 99)[1] === 99).length;
    expect(num(N, "g3-1")).toBe(cnt);
    const [r18, s18] = rep(0, "", "18");
    expect(num(N, "g3-2")).toBe(range(1, 100).find((n) => (n * r18) % s18 === 0));
    const sum = range(1, 9).reduce((s, k) => s + 9 * k, 0);
    expect(frac(N, "g3-3")).toEqual(reduce(sum, 99));
  });
});

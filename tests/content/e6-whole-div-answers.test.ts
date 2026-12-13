import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Fraction, Problem } from "@/lib/content/types";

/** T29 (자연수) ÷ (자연수)의 몫을 분수로: 몫을 기약분수로 다시 구하고, 영재 조건은 완전 탐색한다. */
const node = loadNode("m.e6.fdiv.whole-whole");
const all: Problem[] = [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (id: string) => {
  const p = all.find((x) => x.id === id);
  if (!p) throw new Error(`${id} 없음`);
  return p;
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d);
  return [n / g, d / g];
};
const add = (a: Fraction, b: Fraction) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const frac = (id: string) => {
  const a = find(id).answer;
  if (a.kind !== "fraction") throw new Error(`${id} fraction 아님`);
  return R(a.value[0], a.value[1]);
};
const num = (id: string) => {
  const a = find(id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const wrong = (id: string) => (find(id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const lt = (a: Fraction, b: Fraction) => a[0] * b[1] < b[0] * a[1];

describe("T29 (자연수) ÷ (자연수)", () => {
  it("교과 문제의 몫", () => {
    const cases: [string, number, number][] = [
      ["c1", 1, 5], ["c2", 2, 7], ["c3", 3, 4], ["p1", 7, 3], ["p2", 5, 8], ["r1", 2, 5], ["r2", 9, 4], ["r3", 6, 8],
      ["a1", 4, 9], ["a2", 11, 4], ["a3", 10, 15], ["d1", 5, 3],
    ];
    for (const [id, a, b] of cases) expect(frac(id), id).toEqual(R(a, b));
    // 거꾸로 쓴 오답은 나누는 수/나누어지는 수
    for (const [id, a, b] of [["c1", 1, 5], ["c2", 2, 7], ["c3", 3, 4], ["p1", 7, 3], ["p2", 5, 8], ["r1", 2, 5], ["r3", 6, 8]] as const)
      expect(wrong(id), id).toContainEqual([b, a]);
    expect(num("a4")).toBe(range(1, 50).find((x) => R(x, 7).join() === "5,7"));
    expect(frac("a5")).toEqual(R(30 / 6, 6));
    expect(num("d2")).toBe(range(1, 50).filter((x) => lt([1, 6], [1, x]) && lt([1, x], [1, 3])).length);
  });
  it("영재 트랙", () => {
    const qs: [number, number][] = [[3, 5], [4, 7], [5, 9]];
    const best = qs.reduce((m, q) => (lt(R(m[0], m[1]), R(q[0], q[1])) ? q : m));
    expect(num("g1-1")).toBe(best[0]);
    expect(num("g1-2")).toBe(range(1, 11).filter((x) => gcd(x, 12) === 1).length);
    expect(frac("g1-3")).toEqual(add(add([1, 2], [1, 4]), [1, 8]));
    const unit = (q: Fraction, first: Fraction) => {
      const r = sub(q, first);
      expect(r[0]).toBe(1);
      return r[1];
    };
    expect(num("g2-1")).toBe(unit([2, 5], [1, 3]));
    expect(num("g2-2")).toBe(unit([3, 4], [1, 2]));
    expect(num("g2-3")).toBe(unit([5, 6], [1, 2]));
    // 1 ÷ 7 긴 나눗셈으로 소수점 아래 20째 자리
    let r = 1;
    let digit = 0;
    for (let k = 0; k < 20; k++) {
      r *= 10;
      digit = Math.floor(r / 7);
      r %= 7;
    }
    expect(num("g3-1")).toBe(digit);
    expect(num("g3-2")).toBe(range(1, 23).filter((x) => gcd(x, 24) === 1).length);
    const prod = range(1, 9).reduce((p, k) => R(p[0] * k, p[1] * (k + 1)), [1, 1] as Fraction);
    expect(prod[0]).toBe(1);
    expect(num("g3-3")).toBe(prod[1]);
  });
});

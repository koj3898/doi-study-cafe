import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Fraction, Problem } from "@/lib/content/types";

/** T20 분수의 곱셈: 유리수 계산(기약분수)으로 모든 정답과 오답 연결 값을 다시 구한다. */
const IDS = ["m.e5.fmul.frac-whole", "m.e5.fmul.whole-frac", "m.e5.fmul.proper", "m.e5.fmul.mixed"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? []),
];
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
const frac = (node: string, id: string): Fraction => {
  const a = find(node, id).answer;
  if (a.kind !== "fraction") throw new Error(`${id} fraction 아님`);
  return a.value;
};
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** 기약분수 */
const R = (n: number, d = 1): Fraction => { const g = gcd(n, d); return [n / g, d / g]; };
const mul = (...xs: Fraction[]): Fraction => R(xs.reduce((s, x) => s * x[0], 1), xs.reduce((s, x) => s * x[1], 1));
const add = (a: Fraction, b: Fraction): Fraction => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction): Fraction => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mix = (w: number, n: number, d: number): Fraction => R(w * d + n, d);
const W = (n: number): Fraction => [n, 1];
const val = (f: Fraction) => f[0] / f[1];
const isInt = (f: Fraction) => R(...f)[1] === 1;
const lt = (a: Fraction, b: Fraction) => a[0] * b[1] < b[0] * a[1];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const asInt = (f: Fraction) => { const r = R(...f); if (r[1] !== 1) throw new Error(`${f} 자연수 아님`); return r[0]; };

describe("(분수) × (자연수)", () => {
  const N = "m.e5.fmul.frac-whole";
  it("교과 문제", () => {
    expect(mul([1, 7], W(3))).toEqual(frac(N, "c1"));
    expect(wrong(N, "c1")).toEqual([[3, 21]]);
    expect(mul([2, 9], W(4))).toEqual(frac(N, "c2"));
    expect(mul([3, 4], W(2))).toEqual(frac(N, "c3"));
    expect(wrong(N, "c3")).toEqual([[6, 8]]);
    expect(mul([5, 8], W(6))).toEqual(frac(N, "p1"));
    expect(mul(mix(2, 1, 3), W(2))).toEqual(frac(N, "p2"));
    expect(wrong(N, "p2")).toEqual([add(W(4), [1, 3])]); // 자연수만 곱한 실수
    expect(mul([3, 4], W(5))).toEqual(frac(N, "r1"));
    expect(mul([2, 9], W(3))).toEqual(frac(N, "r2"));
    expect(asInt(mul(mix(1, 1, 2), W(4)))).toBe(num(N, "r3"));
    expect(mul([7, 12], W(8))).toEqual(frac(N, "a1"));
    expect(mul([5, 6], W(3))).toEqual(frac(N, "a2"));
    expect(asInt(mul(mix(3, 3, 5), W(5)))).toBe(num(N, "a3"));
    expect(mul([4, 15], W(10))).toEqual(frac(N, "a4"));
    expect(Math.max(...range(1, 100).filter((b) => lt(mul([2, 7], W(b)), W(3))))).toBe(num(N, "a5"));
    expect(mul(mix(1, 3, 8), W(4))).toEqual(frac(N, "d1"));
    expect(mul(sub(mix(3, 2, 5), W(3)), W(3))).toEqual(frac(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(range(1, 100).filter((b) => isInt(mul([2, 7], W(b)))).length).toBe(num(N, "g1-1"));
    expect(range(1, 100).find((b) => isInt(mul([5, 12], W(b))))).toBe(num(N, "g1-2"));
    expect(range(1, 100).filter((b) => { const v = val(mul([3, 8], W(b))); return v > 2 && v < 4; }).length).toBe(num(N, "g1-3"));
    expect(range(1, 5).map((k) => mul([1, 6], W(k))).reduce(add)).toEqual(frac(N, "g2-1"));
    expect(range(1, 6).filter((b) => mul([b, 7], W(3)).join() === mix(2, 1, 7).join())).toEqual([num(N, "g2-2")]);
    expect(range(1, 8).filter((a) => isInt(mul([a, 9], W(3)))).length).toBe(num(N, "g2-3"));
    expect(range(1, 20).find((n) => val(mul([2, 3], W(2 ** n))) > 10)).toBe(num(N, "g3-1"));
    expect(range(1, 11).filter((a) => isInt(mul([a, 12], W(8))))).toEqual(set(N, "g3-2"));
    expect(range(1, 1000).find((x) => isInt(mul([4, 9], W(x))) && isInt(mul([6, 15], W(x))))).toBe(num(N, "g3-3"));
  });
});

describe("(자연수) × (분수)", () => {
  const N = "m.e5.fmul.whole-frac";
  it("교과 문제", () => {
    expect(asInt(mul(W(10), [1, 5]))).toBe(num(N, "c1"));
    expect(asInt(mul(W(8), [3, 4]))).toBe(num(N, "c2"));
    expect(mul(W(3), [2, 7])).toEqual(frac(N, "c3"));
    expect(wrong(N, "c3")).toEqual([[2, 21]]);
    expect(mul(W(4), mix(2, 1, 3))).toEqual(frac(N, "p1"));
    expect(lt(mul(W(9), [4, 5]), W(9))).toBe(true);
    expect(asInt(mul(W(30), [2, 5]))).toBe(num(N, "r1"));
    expect(asInt(mul(W(100), [3, 4]))).toBe(num(N, "r2"));
    expect(asInt(mul(W(24), [1, 3]))).toBe(num(N, "r3"));
    expect(asInt(mul(W(60), [5, 12]))).toBe(num(N, "a1"));
    expect(asInt(mul(W(15), mix(1, 2, 5)))).toBe(num(N, "a2"));
    expect(mul(W(7), [5, 14])).toEqual(frac(N, "a3"));
    expect(range(1, 200).find((x) => mul(W(x), [3, 8]).join() === "15,1")).toBe(num(N, "a4"));
    const left = 36 - asInt(mul(W(36), [1, 4]));
    expect(left - asInt(mul(W(left), [2, 3]))).toBe(num(N, "a5"));
    expect(asInt(mul(W(200), [3, 5]))).toBe(num(N, "d1"));
    expect(asInt(mul(W(2400), [5, 8]))).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(range(10, 99).filter((x) => isInt(mul(W(x), [2, 3]))).length).toBe(num(N, "g1-1"));
    expect(asInt(mul(W(48), [3, 4], [5, 6]))).toBe(num(N, "g1-2"));
    expect(range(1, 200).filter((x) => x - val(mul(W(x), [3, 5])) === 6)).toEqual([num(N, "g1-3")]);
    expect(range(1, 200).find((x) => mul(W(x), [3, 5], [1, 3]).join() === "4,1")).toBe(num(N, "g2-1"));
    expect(asInt(mul(W(64), [3, 4], [3, 4], [3, 4]))).toBe(num(N, "g2-2"));
    expect(range(1, 200).find((x) => sub(mul(W(x), mix(1, 1, 2)), mul(W(x), [2, 3])).join() === "25,1")).toBe(num(N, "g2-3"));
    expect(asInt(mul(W(120), [1, 2], [2, 3], [3, 4]))).toBe(num(N, "g3-1"));
    expect(range(1, 100).filter((x) => isInt(mul(W(x), [5, 8])) && isInt(mul(W(x), [3, 4]))).length).toBe(num(N, "g3-2"));
    expect(range(1, 500).find((x) => sub(mul(W(x), [1, 3]), mul(W(x), [1, 4])).join() === "5,1")).toBe(num(N, "g3-3"));
  });
});

describe("진분수의 곱셈", () => {
  const N = "m.e5.fmul.proper";
  it("교과 문제", () => {
    expect(3 * 2).toBe(num(N, "c1")); // 가로 4칸 중 3칸 × 세로 3칸 중 2칸
    expect(lt(mul([1, 3], [1, 5]), [1, 3])).toBe(true);
    expect(mul([2, 5], [3, 7])).toEqual(frac(N, "c3"));
    expect(mul([4, 9], [3, 8])).toEqual(frac(N, "p1"));
    expect(mul([1, 2], [1, 3], [1, 4])).toEqual(frac(N, "p2"));
    expect(mul([3, 4], [2, 3])).toEqual(frac(N, "r1"));
    expect(mul([4, 5], [3, 8])).toEqual(frac(N, "r2"));
    expect(mul([5, 6], [3, 4])).toEqual(frac(N, "r3"));
    expect(mul([7, 10], [5, 14])).toEqual(frac(N, "a1"));
    expect(mul([2, 3], [3, 4], [4, 5])).toEqual(frac(N, "a2"));
    expect(Math.max(...range(1, 100).filter((b) => lt([1, 30], mul([1, b], [1, 4]))))).toBe(num(N, "a3"));
    expect(range(1, 100).find((x) => mul(W(x), [2, 3], [3, 4]).join() === "6,1")).toBe(num(N, "a4"));
    const opts = [mul([1, 2], [1, 3]), mul([1, 2], [2, 3]), mul([1, 2], [1, 2])];
    const smallest = opts.reduce((m, x, i) => (lt(x, opts[m]) ? i : m), 0);
    const a5 = find(N, "a5").answer;
    expect(a5.kind === "choice" && a5.correct).toEqual([smallest]);
    expect(mul([2, 3], [2, 3])).toEqual(frac(N, "d1"));
    expect(mul([1, 2], [2, 3], [3, 4], [4, 5])).toEqual(frac(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(range(1, 50).filter((b) => b * b === 36)).toEqual([num(N, "g1-1")]);
    let pairs = 0;
    for (const a of range(1, 12)) for (const b of range(1, 12)) if (mul([1, a], [1, b]).join() === "1,12") pairs++;
    expect(pairs).toBe(num(N, "g1-2"));
    expect(mul(...range(2, 9).map((k) => [k, k + 1] as Fraction))).toEqual(frac(N, "g1-3"));
    expect(mul(...range(2, 10).map((k) => sub(W(1), [1, k])))).toEqual(frac(N, "g2-1"));
    let p2 = 0;
    for (const a of range(2, 24)) for (const b of range(a + 1, 24)) if (a * b === 24) p2++;
    expect(p2).toBe(num(N, "g2-2"));
    const x = frac(N, "g2-3");
    expect(mul(x, [3, 4], [2, 3])).toEqual([1, 5]);
    expect(mul([2, 3], [2, 3], [2, 3], [2, 3])).toEqual(frac(N, "g3-1"));
    expect(range(1, 20).filter((b) => lt([1, 4], mul([b, 4], [b, 9])) && lt(mul([b, 4], [b, 9]), [1, 2]))).toEqual([num(N, "g3-2")]);
    expect(mul([1, 6], [1, 6], [1, 6])).toEqual(frac(N, "g3-3"));
  });
});

describe("대분수의 곱셈", () => {
  const N = "m.e5.fmul.mixed";
  it("교과 문제", () => {
    expect(asInt(mul(mix(1, 1, 3), mix(1, 1, 2)))).toBe(num(N, "c1"));
    expect(mul(mix(1, 2, 3), mix(2, 1, 4))).toEqual(frac(N, "c2"));
    expect(wrong(N, "c2")).toEqual([add(W(1 * 2), mul([2, 3], [1, 4]))]);
    expect(asInt(mul([3, 4], mix(1, 1, 3)))).toBe(num(N, "c3"));
    expect(mul(mix(1, 3, 4), mix(2, 2, 3))).toEqual(frac(N, "p1"));
    expect(wrong(N, "p1")).toEqual([add(W(1 * 2), mul([3, 4], [2, 3]))]);
    expect(asInt(mul(mix(3, 1, 3), W(6)))).toBe(num(N, "p2"));
    expect(mul(mix(1, 1, 2), mix(2, 1, 3))).toEqual(frac(N, "r1"));
    expect(asInt(mul(mix(2, 1, 4), mix(1, 1, 3)))).toBe(num(N, "r2"));
    expect(asInt(mul(mix(4, 1, 2), mix(1, 1, 3)))).toBe(num(N, "r3"));
    expect(mul(mix(1, 1, 2), mix(1, 1, 2))).toEqual(frac(N, "a1"));
    expect(wrong(N, "a1")).toEqual([add(W(1), mul([1, 2], [1, 2]))]);
    expect(mul(mix(1, 2, 3), mix(1, 2, 3))).toEqual(frac(N, "a2"));
    expect(wrong(N, "a2")).toEqual([add(W(1), mul([2, 3], [2, 3]))]);
    expect(asInt(mul(mix(2, 1, 2), mix(1, 1, 3), [3, 5]))).toBe(num(N, "a3"));
    expect(mul(sub(mix(3, 1, 2), mix(1, 1, 4)), mix(1, 1, 4))).toEqual(frac(N, "a4"));
    expect(lt(W(3), mul(W(3), mix(1, 1, 5)))).toBe(true);
    const h = mul(mix(3, 1, 2), [4, 7]);
    expect(asInt(mul(mix(3, 1, 2), h))).toBe(num(N, "d1"));
    expect(asInt(mul(mix(1, 1, 2), mix(1, 1, 3), mix(1, 1, 4), mix(1, 1, 5)))).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(asInt(mul(...range(2, 9).map((k) => mix(1, 1, k))))).toBe(num(N, "g1-1"));
    expect(val(sub(mul(mix(2, 1, 2), mix(1, 3, 5)), W(4)))).toBe(num(N, "g1-2"));
    expect(range(1, 100).find((b) => isInt(mul(mix(2, 1, 4), W(b))))).toBe(num(N, "g1-3"));
    expect(range(1, 20).find((n) => val(mul(...Array.from({ length: n }, () => mix(1, 1, 2)))) > 5)).toBe(num(N, "g2-1"));
    expect(range(1, 50).filter((w) => mul(mix(w, 1, 3), W(3)).join() === "13,1")).toEqual([num(N, "g2-2")]);
    expect(mul(mix(3, 1, 3), mix(2, 1, 4), [3, 5])).toEqual(frac(N, "g2-3"));
    const sols: number[] = [];
    for (const a of range(1, 50)) for (const b of range(a + 1, 50)) if (mul(mix(1, 1, a), mix(1, 1, b)).join() === "2,1") sols.push(a + b);
    expect(sols).toEqual([num(N, "g3-1")]);
    expect(range(2, 200).find((n) => val(mul(...range(2, n).map((k) => mix(1, 1, k)))) >= 20)).toBe(num(N, "g3-2"));
    expect(mul(add(mix(1, 1, 6), mix(1, 2, 3)), mix(1, 2, 3))).toEqual(frac(N, "g3-3"));
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T37 비례식과 비례배분: 분수 [분자, 분모] 로 정확히 계산하고, 영재 조건은 완전 탐색한다. */
const IDS = ["m.e6.prop.ratio-property", "m.e6.prop.proportion", "m.e6.prop.distribute"];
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
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
type Q = [number, number];
const q = (n: number, d = 1): Q => {
  const g = gcd(Math.abs(n), Math.abs(d));
  return [n / g, d / g];
};
/** 소수를 분수로 (소수 넷째 자리까지) */
const dec = (x: number): Q => q(Math.round(x * 10000), 10000);
/** 두 양수(분수)의 가장 간단한 자연수의 비 */
function simplest(a: Q, b: Q): [number, number] {
  const x = a[0] * b[1], y = b[0] * a[1];
  const g = gcd(x, y);
  return [x / g, y / g];
}
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);
/** 비례배분: total 을 parts 로 나눈 각 몫 */
const share = (total: number, parts: number[]) => parts.map((p) => (total * p) / sum(parts));
const divisors = (n: number) => range(1, n).filter((d) => n % d === 0);
const sameRatio = (a: number, b: number, c: number, d: number) => a * d === b * c;

describe("T37 비례식과 비례배분 정답", () => {
  it("비의 성질과 간단한 자연수의 비", () => {
    const N = "m.e6.prop.ratio-property";
    expect(num(N, "c1")).toBe(3 * 4);
    expect(wrong(N, "c1")).toEqual([3 + 4]);
    expect(num(N, "c2")).toBe(18 / 6);
    expect(wrong(N, "c2")).toEqual([18 - 6]);
    expect(choice(N, "c3")).toEqual([[8, 10], [6, 7], [5, 4]].flatMap(([a, b], i) => (sameRatio(4, 5, a, b) ? [i] : [])));
    expect(wrong(N, "c3")).toEqual([1]); // 6 : 7 = 4 + 2 : 5 + 2
    const cases: [string, Q, Q, number][] = [
      ["p1", dec(0.4), dec(1.2), 1], ["p2", q(1, 2), q(1, 3), 3], ["r1", q(300), q(450), 2], ["r2", dec(1.5), dec(0.9), 5],
      ["r3", q(3, 4), q(1, 2), 3], ["a1", q(45), q(60), 3], ["a2", dec(0.6), q(3, 4), 4], ["a3", dec(2.5), dec(1.5), 5],
    ];
    for (const [id, a, b, first] of cases) {
      const [x, y] = simplest(a, b);
      expect(x, id).toBe(first);
      expect(num(N, id), id).toBe(y);
    }
    expect(choice(N, "a4")).toEqual([[6, 9], [10, 15], [8, 14]].flatMap(([a, b], i) => (sameRatio(2, 3, a, b) ? [] : [i])));
    expect(range(1, 100).filter((x) => sameRatio(x, 35, 3, 7))).toEqual([num(N, "a5")]);
    // 가 : 나 = 3 : 4, 나 : 다 = 2 : 5 → 나를 4 로 맞추면 다 = 10
    expect(num(N, "d1")).toBe((5 * 4) / 2);
    expect(simplest(q(1, 3), q(1, 5))).toEqual([5, num(N, "d2")]);
    expect(share(40, [3, 5])[1]).toBe(num(N, "g1-1"));
    const [w, h] = share(56 / 2, [4, 3]);
    expect(num(N, "g1-2")).toBe(w * h);
    expect(num(N, "g1-3")).toBe(range(10, 99).filter((a) => range(10, 99).some((b) => sameRatio(a, b, 2, 3))).length);
    expect(simplest(q(2, 3), q(3, 4))).toEqual([8, num(N, "g2-1")]);
    expect(simplest(q(2 * 4), q(5 * 3))).toEqual([8, num(N, "g2-2")]);
    expect(range(1, 50).filter((k) => sameRatio(5 * k + 6, 7 * k + 6, 3, 4)).map((k) => 5 * k)).toEqual([num(N, "g2-3")]);
    expect(range(1, 50).filter((k) => sameRatio(5 * k + 4, 3 * k + 4, 3, 2)).map((k) => 5 * k)).toEqual([num(N, "g3-1")]);
    expect(range(1, 50).filter((k) => 2 * k * 3 * k * 4 * k === 192).map((k) => 4 * k)).toEqual([num(N, "g3-2")]);
    expect(num(N, "g3-3")).toBe(range(1, 50).filter((n) => gcd(n, 36) === 1).length);
  });

  it("비례식", () => {
    const N = "m.e6.prop.proportion";
    expect(num(N, "c1")).toBe(2 * 6);
    expect(num(N, "c2")).toBe(5 * 9);
    expect(choice(N, "c3")).toEqual([[2, 5, 4, 10], [3, 4, 4, 3], [2, 3, 3, 4]].flatMap(([a, b, c, d], i) => (sameRatio(a, b, c, d) ? [i] : [])));
    expect(range(1, 100).filter((x) => sameRatio(3, 4, x, 20))).toEqual([num(N, "p1")]);
    expect(wrong(N, "p1")).toEqual([3 + (20 - 4)]);
    expect(range(1, 100).filter((x) => sameRatio(5, x, 15, 24))).toEqual([num(N, "p2")]);
    expect(wrong(N, "p2")).toEqual([24 - (15 - 5), (15 * 24) / 5]);
    expect(num(N, "r1")).toBe((6 * 0.5) / 2);
    expect(num(N, "r2")).toBe(7 * 500);
    expect(num(N, "r3")).toBe((240 / 3) * 10);
    expect(num(N, "a1")).toBe((5 * 1.2) / 3);
    // 1/3 : 1/4 = 8 : □ → □ = 8 × (1/4) ÷ (1/3)
    expect(num(N, "a2")).toBe((8 * 3) / 4);
    expect(num(N, "a3")).toBe((84 * 5) / 60);
    const xs = [[2, 3, 9], [4, 5, 10], [3, 7, 14]].map(([a, b, d]) => (a * d) / b);
    expect(choice(N, "a4")).toEqual([xs.indexOf(Math.max(...xs))]);
    expect(num(N, "a5")).toBe((6 * 8) / 4);
    expect(range(1, 50).filter((x) => x * x === 36)).toEqual([num(N, "d1")]);
    expect(num(N, "d2")).toBe((24 * 15) / 36);
    expect(num(N, "g1-1")).toBe(60 / 12);
    expect(num(N, "g1-2")).toBe(4 / 0.8);
    expect(num(N, "g1-3")).toBe(divisors(60).length);
    expect(num(N, "g2-1")).toBe((30 * 9) / 18);
    expect(num(N, "g2-2")).toBe((3 * 50000) / 100 / 1000);
    expect(range(0, 50).filter((x) => sameRatio(2, 3, x + 4, 15))).toEqual([num(N, "g2-3")]);
    const b = (70 * 2) / 7;
    expect(num(N, "g3-1")).toBe((b * 3) / 5);
    expect(num(N, "g3-2")).toBe(divisors(144).filter((d) => d !== 144 / d).length);
    expect(num(N, "g3-3")).toBe((24 * 6) / 36);
  });

  it("비례배분", () => {
    const N = "m.e6.prop.distribute";
    expect(num(N, "c1")).toBe(share(20, [3, 2])[0]);
    expect(wrong(N, "c1")).toEqual([(20 * 3) / 2]);
    expect(num(N, "c2")).toBe(share(35, [2, 5])[1]);
    expect(wrong(N, "c2")).toEqual([(35 * 2) / 5]);
    expect(num(N, "c3")).toBe(share(48, [1, 3])[0]);
    expect(wrong(N, "c3")).toEqual([48 / 3]);
    expect(num(N, "p1")).toBe(share(60, [7, 5])[0]);
    expect(wrong(N, "p1")).toEqual([(60 * 7) / 5]);
    expect(num(N, "p2")).toBe(Math.max(...share(90, [2, 3, 4])));
    expect(num(N, "r1")).toBe(share(15000, [3, 2])[0]);
    expect(num(N, "r2")).toBe(share(24, [5, 3])[0]);
    expect(num(N, "r3")).toBe(share(30, [4000, 6000])[1]);
    expect(num(N, "a1")).toBe(share(72, simplest(dec(0.5), dec(0.7)))[0]);
    expect(num(N, "a2")).toBe(share(56, simplest(q(1, 3), q(1, 4)))[0]);
    expect(num(N, "a3")).toBe(share(120, [3, 5])[1]);
    expect(choice(N, "a4")).toEqual([0]);
    expect(wrong(N, "a4")).toEqual([1]); // 200 × 3/2: 후항으로 나눈 식
    expect(num(N, "a5")).toBe(share(66, [4, 7])[1]);
    expect(num(N, "d1")).toBe(share(245, [8, 12, 15])[2]);
    expect(range(1, 500).filter((n) => { const [a, c] = share(n, [5, 3]); return Number.isInteger(a) && a - c === 18; })).toEqual([num(N, "d2")]);
    expect(range(1, 10000).filter((n) => { const [a, c] = share(n, [5, 3]); return a - c === 600; })).toEqual([num(N, "g1-1")]);
    expect(num(N, "g1-2")).toBe(Math.max(...share(180, [2, 3, 4])));
    expect(num(N, "g1-3")).toBe(range(1, 100).filter((n) => share(n, [3, 5]).every(Number.isInteger)).length);
    expect(num(N, "g2-1")).toBe(share(40000, [3, 5])[1]);
    expect(range(1, 1000).filter((n) => { const [, b, c] = share(n, [1, 2, 3]); return Number.isInteger(b) && b + 10 === c - 10; })).toEqual([num(N, "g2-2")]);
    const [w, h] = share(30, [3, 2]);
    expect(num(N, "g2-3")).toBe(w * h);
    expect(range(1, 1000).filter((n) => share(n, [4, 3])[0] - share(n, [3, 4])[0] === 6)).toEqual([num(N, "g3-1")]);
    expect(range(1, 10000).filter((k) => sameRatio(5 * k + 2000, 3 * k + 2000, 3, 2)).map((k) => 8 * k)).toEqual([num(N, "g3-2")]);
    expect(range(1, 1000).filter((n) => { const s = share(n, [2, 3, 5]); return s[2] - s[0] === 36; })).toEqual([num(N, "g3-3")]);
  });
});

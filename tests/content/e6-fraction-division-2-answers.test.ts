import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T34 분수의 나눗셈 확장: 분수를 [분자, 분모] 정수 쌍으로 다시 계산하고, 영재 조건은 완전 탐색한다. */
type Q = [number, number];
const IDS = ["m.e6.fdiv.same-denom", "m.e6.fdiv.whole-by-frac"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[`m.e6.fdiv.${node}`]).find((x) => x.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const red = ([n, d]: Q): Q => [n / gcd(n, d), d / gcd(n, d)];
const div = (a: Q, b: Q): Q => red([a[0] * b[1], a[1] * b[0]]);
const mul = (a: Q, b: Q): Q => red([a[0] * b[0], a[1] * b[1]]);
const w = (n: number): Q => [n, 1];
/** 정답을 분수 쌍으로 */
const ans = (node: string, id: string): Q => {
  const a = find(node, id).answer;
  if (a.kind === "number") return red([Math.round(a.value * 1000), 1000]);
  if (a.kind === "fraction") return red(a.value as Q);
  throw new Error(`${id} 수 아님`);
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((x) => x.value);
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const isWhole = (q: Q) => red(q)[1] === 1;

describe("분모가 같은 (분수) ÷ (분수)", () => {
  const n = "same-denom";
  it("교과 문제", () => {
    const cases: [string, Q, Q][] = [
      ["c1", [6, 7], [2, 7]], ["c2", [5, 9], [2, 9]], ["c3", [8, 11], [4, 11]],
      ["p1", [7, 10], [3, 10]], ["p2", [3, 4], [1, 6]],
      ["r1", [9, 10], [3, 10]], ["r2", [4, 5], [1, 5]], ["r3", [5, 7], [2, 7]],
      ["a1", [11, 12], [5, 12]], ["a2", [2, 3], [1, 4]], ["a3", [5, 6], [5, 12]], ["a4", [6, 8], [3, 8]],
      ["d1", [7, 8], [1, 8]], ["d2", [3, 4], [2, 3]],
    ];
    for (const [id, a, b] of cases) expect(ans(n, id), id).toEqual(div(a, b));
    // 분모를 그대로 둔 오답: (분자 ÷ 분자) / 분모
    for (const [id, a, b] of [["c2", [5, 9], [2, 9]], ["p1", [7, 10], [3, 10]], ["r3", [5, 7], [2, 7]], ["a1", [11, 12], [5, 12]]] as [string, Q, Q][]) {
      expect(wrong(n, id)).toContainEqual([a[0], b[0] * a[1]]);
    }
    // 나누어지는 수를 뒤집은 오답
    expect(wrong(n, "p2")).toContainEqual(mul([4, 3], [1, 6]));
    expect(wrong(n, "a2")).toContainEqual(mul([3, 2], [1, 4]));
    const a5: Q[] = [div([3, 5], [4, 5]), div([4, 5], [3, 5]), div([2, 5], [2, 5])];
    expect(choice(n, "a5")).toEqual([a5.findIndex(([p, q]) => p > q)]);
    expect(a5[0][0]).toBeGreaterThan(0);
  });
  it("영재 트랙", () => {
    const pairs = range(1, 8).flatMap((a) => range(1, 8).map((b) => [a, b] as const));
    expect(ans(n, "g1-1")).toEqual(w(pairs.filter(([a, b]) => isWhole(div([a, 9], [b, 9]))).length));
    expect(ans(n, "g1-2")).toEqual(w(range(1, 11).find((x) => div([x, 12], [5, 12])[0] === 2 && div([x, 12], [5, 12])[1] === 1)!));
    expect(ans(n, "g1-3")).toEqual(w(range(1, 7).filter((x) => isWhole(div([7, 8], [x, 8]))).length));
    const cards = range(1, 6).flatMap((a) => range(1, 6).filter((b) => b !== a).map((b) => div([a, 7], [b, 7])));
    expect(ans(n, "g2-1")).toEqual(cards.reduce((m, q) => (q[0] / q[1] > m[0] / m[1] ? q : m)));
    expect(ans(n, "g2-2")).toEqual(w(range(1, 9).filter((x) => x / 3 > 1 && x / 3 < 3).length));
    const orig = div([9, 25], [3, 5]);
    expect(ans(n, "g2-3")).toEqual(div(orig, [3, 5]));
    expect(ans(n, "g3-1")).toEqual(div(div([1, 2], [1, 3]), [1, 4]));
    expect(ans(n, "g3-2")).toEqual(w(range(1, 8).find((x) => x === 3 * (8 - x))!));
    const terms = range(1, 9).map((k) => div([1, 2 ** k], [1, 2 ** (k + 1)]));
    expect(ans(n, "g3-3")).toEqual(w(terms.reduce((s, q) => s + q[0] / q[1], 0)));
  });
});

describe("(자연수) ÷ (분수)", () => {
  const n = "whole-by-frac";
  it("교과 문제", () => {
    const cases: [string, Q, Q][] = [
      ["c1", w(6), [2, 3]], ["c2", w(4), [1, 5]], ["c3", w(10), [5, 6]],
      ["p1", w(8), [1, 3]], ["p2", w(5), [3, 4]],
      ["r1", w(3), [3, 4]], ["r2", w(2), [2, 5]], ["r3", w(6), [3, 4]],
      ["a1", w(12), [4, 5]], ["a2", w(7), [2, 3]], ["a3", w(9), [3, 4]],
      ["d2", w(10), [5, 6]],
    ];
    for (const [id, a, b] of cases) expect(ans(n, id), id).toEqual(div(a, b));
    expect(ans(n, "a4")).toEqual(mul(w(15), [2, 5]));
    expect(ans(n, "d1")).toEqual(div(div(w(1), [1, 7]), [1, 7]));
    // 곱셈으로 계산한 오답
    expect(wrong(n, "c1")).toContain(6 * (2 / 3));
    expect(wrong(n, "p2")).toContainEqual([5 * 3, 4]);
    expect(wrong(n, "a2")).toContainEqual([7 * 2, 3]);
    const a5 = [div(w(6), [3, 2]), div(w(6), [2, 3]), div(w(6), w(1))];
    expect(choice(n, "a5")).toEqual([a5.findIndex((q) => q[0] / q[1] > 6)]);
  });
  it("영재 트랙", () => {
    expect(ans(n, "g1-1")).toEqual(w(Math.max(...range(1, 100).filter((x) => 12 * x <= 100))));
    expect(ans(n, "g1-2")).toEqual(w(range(1, 20).filter((x) => isWhole(div(w(x), [3, 4]))).length));
    expect(ans(n, "g1-3")).toEqual(w(range(1, 9).filter((x) => isWhole(div(w(24), [x, 5]))).length));
    expect(ans(n, "g2-1")).toEqual(w(Math.ceil(9 / 2)));
    const perms = [[2, 3, 5], [2, 5, 3], [3, 2, 5], [3, 5, 2], [5, 2, 3], [5, 3, 2]];
    expect(ans(n, "g2-2")).toEqual(red([Math.max(...perms.map(([a, b, c]) => (a * c) / b)) * 10, 10]));
    expect(ans(n, "g2-3")).toEqual(div(w(10), [2, 3]));
    expect(ans(n, "g3-1")).toEqual(div(div(div(w(6), [1, 2]), [1, 3]), [1, 4]));
    expect(ans(n, "g3-2")).toEqual(w(range(10, 99).find((x) => isWhole(div(w(x), [3, 7])))!));
    expect(ans(n, "g3-3")).toEqual(div(w(1), red([1 * 6 + 1 * 3, 18])));
  });
});

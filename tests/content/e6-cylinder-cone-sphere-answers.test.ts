import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T39 원기둥, 원뿔, 구: 원주율 3.14 를 정수 314 로 두고 10000 배 정수로 계산해 정답을 다시 구한다. */
const IDS = ["m.e6.round.cylinder", "m.e6.round.cone-sphere"];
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
const U = (x: number) => Math.round(x * 10000);
const B = (u: number) => Number((u / 10000).toFixed(6));
const PI = 314; // × 100
const circ = (d: number) => B(d * PI * 100); // 원주
const area = (r: number) => B(r * r * PI * 100); // 원 넓이
const plus = (...xs: number[]) => B(xs.reduce((s, x) => s + U(x), 0));
const minus = (a: number, b: number) => B(U(a) - U(b));
const times = (x: number, k: number) => B(U(x) * k);
const side = (d: number, h: number) => times(circ(d), h); // 원기둥 옆면 넓이

describe("T39 원기둥, 원뿔, 구 정답", () => {
  it("원기둥", () => {
    const N = "m.e6.round.cylinder";
    expect([num(N, "c1"), choice(N, "c2"), choice(N, "c3")]).toEqual([2, [0], [0]]);
    expect(num(N, "p1")).toBe(circ(10));
    expect(wrong(N, "p1")).toEqual([10, 5]); // 지름, 반지름
    expect(num(N, "p2")).toBe(side(6, 8));
    expect(wrong(N, "p2")).toEqual([6 * 8]);
    expect(num(N, "r1")).toBe(side(8, 12));
    expect(num(N, "r2")).toBe(side(20, 30));
    expect(num(N, "r3")).toBe(B(U(side(20, 30)) * 5 / 10000));
    expect(range(1, 50).filter((rr) => circ(2 * rr) === 37.68)).toEqual([num(N, "a1")]);
    expect(range(1, 50).filter((d) => side(d, 5) === 94.2)).toEqual([num(N, "a2")]);
    expect(num(N, "a3")).toBe(plus(area(3), area(3), side(6, 10)));
    const opts = [10, 20, 5].map(circ); // 반지름 5, 반지름 10, 지름 5 의 둘레
    expect(choice(N, "a4")).toEqual(opts.flatMap((c, i) => (c === 31.4 ? [i] : [])));
    expect(num(N, "a5")).toBe(6 * 2);
    expect(num(N, "d1")).toBe(Math.round((10 / 3.14) * 10) / 10);
    expect(num(N, "d2")).toBe(side(6, 16) / side(6, 8));
    expect(num(N, "g1-1")).toBe(8 * 10);
    expect(num(N, "g1-2")).toBe(area(4));
    expect(range(1, 50).filter((rr) => circ(2 * rr) === 31.4)).toEqual([num(N, "g1-3")]);
    expect(num(N, "g2-1")).toBe(plus(2 * 20, 2 * 10, circ(10)));
    expect(num(N, "g2-2")).toBe(side(4, 1) / side(2, 2));
    expect(num(N, "g2-3")).toBe(Math.sqrt(24 * 24 + 7 * 7));
    expect(num(N, "g3-1")).toBe(minus(side(8, 6), side(12, 4)));
    expect(num(N, "g3-2")).toBe(times(area(2), 4));
    expect(range(1, 50).filter((h) => side(12, h) === times(area(6), 2))).toEqual([num(N, "g3-3")]);
  });

  it("원뿔과 구", () => {
    const N = "m.e6.round.cone-sphere";
    expect([num(N, "c1"), choice(N, "c2"), num(N, "c3")]).toEqual([1, [0], 8]);
    expect([num(N, "p1"), num(N, "p2")]).toEqual([4, 5]);
    expect([wrong(N, "p1"), wrong(N, "p2")]).toEqual([[5], [4]]);
    expect(num(N, "r1")).toBe(circ(20));
    expect(num(N, "r2")).toBe(30 / 2);
    expect(num(N, "r3")).toBe(7 * 2);
    expect(choice(N, "a1")).toEqual([0]);
    expect(num(N, "a2")).toBe(10 + 13 + 13);
    expect(num(N, "a3")).toBe((10 * 12) / 2);
    expect(choice(N, "a4")).toEqual([0]);
    expect(num(N, "a5")).toBe(3);
    expect(num(N, "d1")).toBe(area(5));
    expect(num(N, "d2")).toBe(10);
    expect(range(1, 50).filter((d) => (d * 12) / 2 === 60)).toEqual([num(N, "g1-1")]);
    expect(range(1, 50).filter((d) => circ(d) === 31.4)).toEqual([num(N, "g1-2")]);
    expect(num(N, "g1-3")).toBe(3 * 4 * (2 * 4) * (2 * 4));
    expect(num(N, "g2-1")).toBe(minus(circ(16), circ(12)));
    expect(num(N, "g2-2")).toBe(10);
    expect(num(N, "g2-3")).toBe(minus(area(5), area(3)));
    expect(num(N, "g3-1")).toBe(3 * 6 + 6);
    expect(num(N, "g3-2")).toBe((3 * 4) / 5); // 넓이 6 = 5 × 반지름 ÷ 2
    const pieces = (n: number) => (n ** 3 + 5 * n + 6) / 6; // 평면 n 개로 입체를 나눈 최대 조각 수
    expect(num(N, "g3-3")).toBe(pieces(3));
  });
});

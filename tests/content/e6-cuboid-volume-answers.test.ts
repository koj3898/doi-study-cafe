import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T33 직육면체의 부피와 겉넓이: 공식과 쌓기나무 모형(칸 세기)으로 정답을 다시 구한다. */
const IDS = ["m.e6.cuboid.surface", "m.e6.cuboid.volume", "m.e6.cuboid.unit"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[`m.e6.cuboid.${node}`]).find((x) => x.id === id);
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
const S = (a: number, b: number, c: number) => 2 * (a * b + b * c + c * a);
const V = (a: number, b: number, c: number) => a * b * c;
const r = (x: number) => Number(x.toFixed(10));

/** 쌓기나무 모형: 칸 집합의 겉넓이(밖으로 드러난 면의 수) */
type Cell = [number, number, number];
const key = (c: Cell) => c.join(",");
function surface(cells: Cell[]) {
  const set = new Set(cells.map(key));
  const dirs: Cell[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  return cells.reduce((s, [x, y, z]) => s + dirs.filter(([dx, dy, dz]) => !set.has(key([x + dx, y + dy, z + dz]))).length, 0);
}
const cube = (n: number): Cell[] => range(0, n - 1).flatMap((x) => range(0, n - 1).flatMap((y) => range(0, n - 1).map((z) => [x, y, z] as Cell)));
/** 겉면을 칠한 n×n×n 정육면체를 잘랐을 때 칠해진 면이 k 개인 쌓기나무 수 */
const painted = (n: number, k: number) =>
  cube(n).filter((c) => c.filter((v) => v === 0 || v === n - 1).length === k).length;
/** 곱이 v 인 자연수 세 쌍(a ≤ b ≤ c) */
const triples = (pred: (a: number, b: number, c: number) => boolean, max: number) =>
  range(1, max).flatMap((a) => range(a, max).flatMap((b) => range(b, max).filter((c) => pred(a, b, c)).map((c) => [a, b, c])));

describe("겉넓이", () => {
  it("교과 문제", () => {
    expect(num("surface", "c1")).toBe(S(4, 3, 2));
    expect(wrong("surface", "c1")).toContain(S(4, 3, 2) / 2);
    expect(num("surface", "c2")).toBe(S(3, 3, 3));
    expect(num("surface", "c3")).toBe(S(5, 2, 1));
    expect(num("surface", "p1")).toBe(3);
    expect(num("surface", "p2")).toBe((6 + 4) * 2 * 5);
    expect(num("surface", "r1")).toBe(S(20, 10, 8));
    expect(num("surface", "r2")).toBe(S(10, 10, 5) - 10 * 10);
    expect(num("surface", "r3")).toBe(S(5, 5, 5));
    expect(num("surface", "a1")).toBe(range(1, 20).find((s) => 6 * s * s === 96));
    expect(num("surface", "a2")).toBe(range(1, 50).find((h) => S(8, 5, h) === 158));
    expect(num("surface", "a3")).toBe(S(4, 2, 2));
    expect(num("surface", "a4")).toBe(2 * S(3, 4, 3) - S(6, 4, 3));
    expect(num("surface", "a5")).toBe(surface(cube(2)));
    expect(num("surface", "d1")).toBe(S(2, 2, 2) / S(1, 1, 1));
    expect(num("surface", "d2")).toBe(range(1, 50).find((h) => S(2, 2, h) === S(4, 4, 4)));
  });
  it("영재 트랙 (쌓기나무 칸 세기)", () => {
    expect(num("surface", "g1-1")).toBe(surface([[0, 0, 0], [1, 0, 0], [2, 0, 0]]));
    expect(num("surface", "g1-2")).toBe(Math.min(...triples((a, b, c) => a * b * c === 4, 4).map(([a, b, c]) => S(a, b, c))));
    expect(num("surface", "g1-3")).toBe(triples((a, b, c) => S(a, b, c) === 22, 11).length);
    expect(num("surface", "g2-1")).toBe(Math.min(...triples((a, b, c) => a * b * c === 12, 12).map(([a, b, c]) => S(a, b, c))));
    expect(num("surface", "g2-2")).toBe(painted(3, 2));
    expect(num("surface", "g2-3")).toBe(painted(4, 0));
    // 3 cm 정육면체에서 1 cm 꼭짓점 하나를 뺀 모양 = 쌓기나무 26개
    expect(num("surface", "g3-1")).toBe(surface(cube(3).filter((c) => key(c) !== "0,0,0")));
    const line = (n: number) => range(0, n - 1).map((x) => [x, 0, 0] as Cell);
    expect(num("surface", "g3-2")).toBe(range(1, 100).find((n) => surface(line(n)) === 82));
    const center = (c: Cell) => c.filter((v) => v === 1).length >= 2;
    expect(num("surface", "g3-3")).toBe(surface(cube(3).filter((c) => !center(c))));
    expect(cube(3).filter((c) => center(c)).length).toBe(7);
  });
});

describe("부피", () => {
  it("교과 문제", () => {
    expect(num("volume", "c1")).toBe(V(4, 3, 2));
    expect(wrong("volume", "c1")).toContain(4 + 3 + 2);
    expect(num("volume", "c2")).toBe(V(5, 5, 5));
    expect(num("volume", "c3")).toBe(V(3, 2, 4));
    expect(num("volume", "p1")).toBe(120 / (6 * 5));
    expect(num("volume", "p2")).toBe(18 * 7);
    expect(num("volume", "r1")).toBe(V(40, 25, 30));
    expect(num("volume", "r2")).toBe(V(20, 10, 5));
    expect(choice("volume", "r3")).toEqual([V(4, 4, 3) > V(9, 2, 2) ? 1 : 0]);
    // 오답 A 는 모서리를 더했을 때 더 커 보이는 상자
    expect(9 + 2 + 2).toBeGreaterThan(4 + 4 + 3);
    expect(wrong("volume", "r3")).toEqual([0]);
    expect(num("volume", "a1")).toBe(V(30, 20, 2));
    expect(num("volume", "a2")).toBe(range(1, 10).find((s) => s ** 3 === 64));
    expect(num("volume", "a3")).toBe(V(10, 6, 5));
    expect(num("volume", "a4")).toBe(V(2, 2, 2));
    expect(num("volume", "a5")).toBe(V(6, 4, 5) - V(2, 4, 2));
    expect(num("volume", "d1")).toBe(range(1, 20).find((s) => 6 * s * s === 150)! ** 3);
    expect(num("volume", "d2")).toBe((12 / 2) * (8 / 2) * (6 / 2));
  });
  it("영재 트랙", () => {
    expect(num("volume", "g1-1")).toBe(triples((a, b, c) => a * b * c === 36, 36).length);
    expect(num("volume", "g1-2")).toBe(V(4, 3, 5) / (6 * 5));
    expect(num("volume", "g1-3")).toBe((V(20, 15, 10) - 1200) / (20 * 15));
    expect(num("volume", "g2-1")).toBe(painted(4, 1));
    expect(num("volume", "g2-2")).toBe(Math.max(...triples((a, b, c) => a + b + c === 12, 12).map(([a, b, c]) => V(a, b, c))));
    const g23 = triples((a, b, c) => V(a, b, c) === 60 && S(a, b, c) === 94, 60);
    expect(g23).toHaveLength(1);
    expect(num("volume", "g2-3")).toBe(g23[0][2]);
    expect(num("volume", "g3-1")).toBe(cube(3).filter(([x, , z]) => !(x === 1 && z === 1)).length);
    expect(num("volume", "g3-2")).toBe((48 / 12) ** 3);
    expect(num("volume", "g3-3")).toBe(range(1, 100).find((s) => 6 * s * s === s ** 3));
  });
});

describe("1 m³ 와 단위", () => {
  it("교과 문제", () => {
    expect(num("unit", "c1")).toBe(100 ** 3);
    expect(wrong("unit", "c1")).toEqual(expect.arrayContaining([100, 100 ** 2]));
    expect(num("unit", "c2")).toBe(V(2, 3, 1));
    expect(num("unit", "c3")).toBe(3 * 100 ** 3);
    expect(num("unit", "p1")).toBe(5000000 / 100 ** 3);
    expect(num("unit", "p2")).toBe(V(200, 100, 50) / 100 ** 3);
    expect(num("unit", "r1")).toBe(V(5, 4, 3));
    expect(num("unit", "r2")).toBe(V(4, 2, 1.5));
    expect(num("unit", "r3")).toBe(V(25, 10, 2));
    expect(num("unit", "a1")).toBe(r(V(150, 80, 50) / 100 ** 3));
    expect(num("unit", "a2")).toBe((100 / 10) ** 3);
    expect(num("unit", "a3")).toBe(0.25 * 100 ** 3);
    expect(num("unit", "a4")).toBe(V(3, 2, 0.5));
    const a5 = [2 * 100 ** 3, 1500000, 100 ** 3];
    expect(choice("unit", "a5")).toEqual([a5.indexOf(Math.max(...a5))]);
    expect(num("unit", "d1")).toBe(100 ** 3 / 1000);
    expect(num("unit", "d2")).toBe((V(2, 1, 1) * 1000) / 50);
  });
  it("영재 트랙", () => {
    expect(num("unit", "g1-1")).toBe((100 / 20) ** 3);
    expect(num("unit", "g1-2")).toBe(Math.floor(300 / 50) * Math.floor(200 / 50) * Math.floor(200 / 50));
    expect(num("unit", "g1-3")).toBe(range(1, 100).find((s) => s ** 3 === 0.008 * 100 ** 3));
    expect(num("unit", "g2-1")).toBe(r(V(2, 1.5, 0.4) * 1000));
    expect(num("unit", "g2-2")).toBe(painted(10, 0));
    expect(num("unit", "g2-3")).toBe((6 / (4 * 3)) * 100);
    expect(num("unit", "g3-1")).toBe(10 ** 3);
    expect(num("unit", "g3-2")).toBe(100 ** 3 / 100000);
    expect(num("unit", "g3-3")).toBe(100 ** 3 / 50 ** 3);
  });
});

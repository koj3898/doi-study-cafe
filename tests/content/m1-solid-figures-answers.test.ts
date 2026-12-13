import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T48 중1 입체도형의 성질: 꼭짓점·면 세기는 좌표·쌓기나무로 완전 탐색, 겉넓이·부피는 공식으로 π 의 계수를 다시 계산한다. */
const IDS = ["m.m1.solid.polyhedron", "m.m1.solid.rotation", "m.m1.solid.prism-measure", "m.m1.solid.pyramid-sphere"];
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

const prism = (n: number) => ({ f: n + 2, e: 3 * n, v: 2 * n });
const pyramid = (n: number) => ({ f: n + 1, e: 2 * n, v: n + 1 });
type P3 = [number, number, number];
const cube: P3[] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) cube.push([x, y, z]);
const d2 = (p: P3, q: P3) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
const det3 = (a: P3, b: P3, c: P3) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const minus = (p: P3, q: P3): P3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
function* combos<T>(xs: T[], k: number, start = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === k) { yield acc; return; }
  for (let i = start; i < xs.length; i++) yield* combos(xs, k, i + 1, [...acc, xs[i]]);
}

describe("T48 다면체", () => {
  const N = "m.m1.solid.polyhedron";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(prism(5).f);
    expect(num(N, "c2")).toBe(pyramid(6).e);
    expect(wrong(N, "c2")).toEqual([prism(6).e]);
    expect(choice(N, "c3")).toEqual([0]);
    expect(num(N, "p1")).toBe(prism(7).v); // 각뿔대 꼭짓점 = 2n
    expect(wrong(N, "p1")).toEqual([pyramid(7).v]);
    // 정다면체: 한 꼭짓점에 정p각형 q 개(q ≥ 3), 모인 각의 합 < 360
    const regular = range(3, 10).flatMap((p) => range(3, 10).filter((q) => (q * 180 * (p - 2)) / p < 360).map((q) => [p, q]));
    expect(num(N, "p2")).toBe(regular.length);
    expect(num(N, "r1")).toBe(prism(4).e);
    expect(num(N, "r2")).toBe(pyramid(4).e);
    expect(wrong(N, "r2")).toEqual([prism(4).e]);
    expect(num(N, "r3")).toBe(prism(6).v);
    expect(num(N, "a1")).toBe(prism(range(3, 50).find((n) => prism(n).e === 24)!).f);
    expect(num(N, "a2")).toBe(pyramid(range(3, 50).find((n) => pyramid(n).f === 9)!).v);
    expect(num(N, "a3")).toBe((20 * 3) / 5);
    expect(choice(N, "a4")).toEqual([0]);
    expect(num(N, "a5")).toBe(prism(5).v - prism(5).e + prism(5).f);
    expect(num(N, "d1")).toBe(range(3, 50).find((n) => prism(n).v === 10 && prism(n).e === 15));
    expect(num(N, "d2")).toBe((8 * 3) / 2);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe((12 * 5) / 2);
    expect(num(N, "g1-2")).toBe(2 - 12 + 30);
    // 오각기둥: 위 0..4, 아래 5..9 로 번호를 붙이고 같은 면에 있는지 직접 판정
    const faces: number[][] = [range(0, 4), range(5, 9), ...range(0, 4).map((k) => [k, (k + 1) % 5, k + 5, ((k + 1) % 5) + 5])];
    const edges = new Set<string>();
    for (let k = 0; k < 5; k++) for (const [a, b] of [[k, (k + 1) % 5], [k + 5, ((k + 1) % 5) + 5], [k, k + 5]]) edges.add([a, b].sort((x, y) => x - y).join("-"));
    let space = 0;
    for (const [a, b] of combos(range(0, 9), 2)) if (!edges.has(`${a}-${b}`) && !faces.some((f) => f.includes(a) && f.includes(b))) space++;
    expect(num(N, "g1-3")).toBe(space);
    expect(num(N, "g2-1")).toBe(12 + 8 * 3);
    expect(num(N, "g2-2")).toBe((12 * 5 + 20 * 6) / 2);
    expect(num(N, "g2-3")).toBe((12 * 5 + 20 * 6) / 3);
    // 오일러 확인
    expect(num(N, "g2-3") - num(N, "g2-2") + 32).toBe(2);
    expect(num(N, "g3-1")).toBe([...combos(cube, 3)].filter(([a, b, c]) => d2(a, b) === d2(b, c) && d2(b, c) === d2(a, c)).length);
    expect(num(N, "g3-2")).toBe([...combos(cube, 4)].filter(([a, b, c, d]) => det3(minus(b, a), minus(c, a), minus(d, a)) === 0).length);
    // 4×4×4 조각 중 칠해진 면이 정확히 하나
    let one = 0;
    for (const x of range(0, 3)) for (const y of range(0, 3)) for (const z of range(0, 3)) if ([x, y, z].filter((t) => t === 0 || t === 3).length === 1) one++;
    expect(num(N, "g3-3")).toBe(one);
  });
});

describe("T48 회전체", () => {
  const N = "m.m1.solid.rotation";
  it("교과 단계", () => {
    for (const id of ["c1", "c2", "c3", "p1", "p2", "a4", "d2"]) expect(choice(N, id), id).toEqual([0]);
    expect(wrong(N, "p1")).toEqual([1]);
    expect(num(N, "r1")).toBe(3);
    expect(num(N, "r2")).toBe((2 * 4 * 6) / 2);
    expect(wrong(N, "r2")).toEqual([(4 * 6) / 2]);
    expect(num(N, "r3")).toBe(2 * 3 * 5);
    expect(wrong(N, "r3")).toEqual([3 * 5]);
    expect(num(N, "a1")).toBe(5);
    expect(num(N, "a2")).toBe((2 * 3 * 4) / 2);
    expect(wrong(N, "a2")).toEqual([(3 * 4) / 2]);
    expect(num(N, "a3")).toBe(((2 * 2 + 2 * 5) * 4) / 2);
    expect(wrong(N, "a3")).toEqual([((2 + 5) * 4) / 2]);
    expect(num(N, "a5")).toBe(6 * 6);
    expect(num(N, "d1")).toBe(3 * 3);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(6 * 6 - 4 * 4);
    expect(num(N, "g1-2")).toBe((2 * 4 * 3) / 2);
    expect(num(N, "g1-3")).toBe(3 * 3);
    expect(num(N, "g2-1")).toBe((6 * (4 / 8)) ** 2);
    expect(num(N, "g2-2")).toBe(5 * 5);
    expect(num(N, "g2-3")).toBe(2 * 2);
    expect(num(N, "g3-1")).toBe(3 * 3 - 1 * 1);
    expect(num(N, "g3-2")).toBe(2 * (2 * 3));
    const r = range(1, 20).find((x) => x * x === 16)!;
    expect(num(N, "g3-3")).toBe(48 / (2 * r));
  });
});

describe("T48 기둥의 겉넓이와 부피 (π 의 계수)", () => {
  const N = "m.m1.solid.prism-measure";
  const cylV = (r: number, h: number) => r * r * h;
  const cylS = (r: number, h: number) => 2 * r * r + 2 * r * h;
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(((3 * 4) / 2) * 10);
    expect(num(N, "c2")).toBe((3 + 4 + 5) * 10);
    expect(num(N, "c3")).toBe(2 * 6 + 120);
    expect(wrong(N, "c3")).toEqual([6 + 120]);
    expect(num(N, "p1")).toBe(cylV(3, 5));
    expect(num(N, "p2")).toBe(2 * 3 * 5);
    expect(wrong(N, "p2")).toEqual([3 * 5]);
    expect(num(N, "r1")).toBe(cylV(4, 10));
    expect(num(N, "r2")).toBe(2 * 4 * 10);
    expect(wrong(N, "r2")).toEqual([4 * 10]);
    expect(num(N, "r3")).toBe(6000 / (30 * 20));
    expect(num(N, "a1")).toBe(cylS(2, 6));
    expect(wrong(N, "a1")).toEqual([cylS(2, 6) - 2 * 2]);
    expect(num(N, "a2")).toBe(72 / 9);
    expect(num(N, "a3")).toBe(range(1, 50).find((h) => 2 * 16 + 16 * h === 96));
    expect(num(N, "a4")).toBe(cylV(3, 5) - cylV(1, 5));
    expect(num(N, "a5")).toBe((cylV(4, 10) * 90) / 360);
    // 부채꼴 기둥 겉넓이: π 계수 2·(16/4) + (2π·4/4)·10, 상수 2·4·10
    expect(num(N, "d1")).toBe(2 * (16 / 4) + 2 * 10 + 8 * 10);
    expect(num(N, "d2")).toBe(4 + 10 + 4 * 5);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(2 ** 3);
    expect(num(N, "g1-2")).toBe(2 ** 2);
    expect(num(N, "g1-3")).toBe(2 ** 2 / 2);
    expect(num(N, "g2-1")).toBe(cylV(4, 3) - cylV(3, 4));
    let best = Infinity;
    for (const a of range(1, 24)) for (const b of range(a, 24)) for (const c of range(b, 24)) if (a * b * c === 24) best = Math.min(best, 2 * (a * b + b * c + a * c));
    expect(num(N, "g2-2")).toBe(best);
    expect(num(N, "g2-3")).toBe(25 * 3);
    expect(num(N, "g3-1")).toBe(cylS(4, 3) - cylS(3, 4));
    // 한 변 2 cm 조각 3×3×3 에서 가운데 십자 7 개를 뺀 쌓기나무
    const key = (p: number[]) => p.join(",");
    const solid = new Set<string>();
    for (const x of range(0, 2)) for (const y of range(0, 2)) for (const z of range(0, 2)) if ([x, y, z].filter((t) => t === 1).length < 2) solid.add(key([x, y, z]));
    expect(num(N, "g3-2")).toBe(solid.size * 8);
    let faces = 0;
    for (const s of solid) {
      const p = s.split(",").map(Number);
      for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!solid.has(key(p.map((v, i) => v + d[i])))) faces++;
    }
    expect(num(N, "g3-3")).toBe(faces * 4);
  });
});

describe("T48 뿔과 구의 겉넓이와 부피 (π 의 계수)", () => {
  const N = "m.m1.solid.pyramid-sphere";
  const coneV = (r: number, h: number) => (r * r * h) / 3;
  const sphV = (r: number) => (4 * r ** 3) / 3;
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe((36 * 5) / 3);
    expect(wrong(N, "c1")).toEqual([36 * 5]);
    expect(num(N, "c2")).toBe(coneV(3, 4));
    expect(wrong(N, "c2")).toEqual([9 * 4]);
    expect(num(N, "c3")).toBe(4 * 9);
    expect(wrong(N, "c3")).toEqual([9]);
    expect(num(N, "p1")).toBe(3 * 5);
    expect(wrong(N, "p1")).toEqual([3 * 4]);
    expect(num(N, "p2")).toBe(sphV(3));
    expect(num(N, "r1")).toBe(coneV(3, 10));
    expect(wrong(N, "r1")).toEqual([9 * 10]);
    expect(num(N, "r2")).toBe(4 * 100);
    expect(wrong(N, "r2")).toEqual([100]);
    expect(num(N, "r3")).toBe(sphV(6) / 2);
    expect(num(N, "a1")).toBe(9 + 3 * 5);
    expect(wrong(N, "a1")).toEqual([9 + 3 * 4]);
    expect(num(N, "a2")).toBe((4 * 9) / 2 + 9);
    expect(num(N, "a3")).toBe(9 * 6 - sphV(3));
    expect(num(N, "a4")).toBe(range(1, 50).find((h) => coneV(5, h) === 50));
    expect(num(N, "a5")).toBe((((6 * 6) / 2) * 6) / 3);
    expect(wrong(N, "a5")).toEqual([((6 * 6) / 2) * 6]);
    expect(num(N, "d1")).toBe(coneV(6, 8) - coneV(3, 4));
    expect(num(N, "d2")).toBe(sphV(2) / sphV(1));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(sphV(3) / sphV(1));
    expect(num(N, "g1-2")).toBe((360 * (2 * 4)) / (2 * 10));
    expect(num(N, "g1-3")).toBe((2 * 12 * (120 / 360)) / 2);
    expect(num(N, "g2-1")).toBe((2 * 6) / (2 * 2));
    expect(num(N, "g2-2")).toBe(2 * (((6 * 6) / 2) * 3) / 3);
    expect(num(N, "g2-3")).toBe(sphV(3) + coneV(3, 6));
    expect(num(N, "g3-1")).toBe(216 - 8 * (((3 * 3) / 2) * 3) / 3);
    expect(num(N, "g3-2")).toBe(sphV(6) / 2 - coneV(6, 6));
    const r = (3 * 4) / 5;
    expect(num(N, "g3-3")).toBeCloseTo(coneV(r, 5), 10);
  });
});

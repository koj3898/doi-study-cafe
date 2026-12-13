import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T44 중1 좌표평면과 그래프: 그래프는 콘텐츠의 꺾은선 좌표에서 직접 읽고, 개수 문제는 완전 탐색으로 확인한다. */
const IDS = ["m.m1.coord.plane", "m.m1.coord.graph", "m.m1.coord.direct", "m.m1.coord.inverse"];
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
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
type Pt = { x: number; y: number; label?: string };
type Cfg = { points?: Pt[]; polylines?: { points: [number, number][] }[]; curves?: { kind: string; a: number }[] };
const cfg = (node: string, id: string): Cfg => {
  const v = find(node, id).visual;
  if (!v || v.tool !== "coord-plane") throw new Error(`${id} 좌표평면 없음`);
  return v.config as Cfg;
};
const pts = (node: string, id: string) => Object.fromEntries((cfg(node, id).points ?? []).map((p) => [p.label ?? "", p]));
/** 꺾은선에서 x 일 때 y */
const at = (line: [number, number][], x: number) => {
  for (let i = 0; i + 1 < line.length; i++) {
    const [x1, y1] = line[i];
    const [x2, y2] = line[i + 1];
    if (x >= x1 && x <= x2) return x1 === x2 ? y2 : y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  }
  throw new Error("범위 밖");
};
const quadrant = (x: number, y: number) => (x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0);
/** 다각형 넓이(신발끈 공식) */
const area = (ps: [number, number][]) => Math.abs(ps.reduce((s, [x, y], i) => s + x * ps[(i + 1) % ps.length][1] - ps[(i + 1) % ps.length][0] * y, 0)) / 2;

describe("T44 순서쌍과 좌표", () => {
  const N = "m.m1.coord.plane";
  it("교과 단계", () => {
    const A = pts(N, "c1").A;
    expect(find(N, "c1").answer).toMatchObject({ options: expect.arrayContaining([`(${A.x}, ${A.y})`]) });
    expect(choice(N, "c1")).toEqual([0]);
    expect(num(N, "c2")).toBe(pts(N, "c2").B.x);
    for (const id of ["c3", "p1", "r1", "a2", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect(quadrant(-2, 5)).toBe(2);
    expect(num(N, "p2")).toBe(quadrant(3, -2)); // a, b < 0 → (−a, b) = (+, −)
    expect(num(N, "r2")).toBe(-3 + -2);
    expect(range(1, 8).filter((a) => 9 - a >= 1 && 9 - a <= 8).length).toBe(num(N, "r3"));
    const p = pts(N, "a1");
    expect(num(N, "a1")).toBe(area([[p.A.x, p.A.y], [p.B.x, p.B.y], [p.C.x, p.C.y], [p.D.x, p.D.y]]));
    expect(-2 * 3).toBe(num(N, "a3"));
    expect(num(N, "a4")).toBe(area([[0, 0], [6, 0], [2, 5]]));
    // a < 0 < b 일 때 (b, a) 는 제4사분면, (−b, a) 는 제3사분면
    expect([quadrant(5, -1), quadrant(-5, -1)]).toEqual([4, 3]);
    expect(num(N, "d1")).toBe(2 - 5 + (3 + 4));
    expect(range(-2, 2).flatMap((x) => range(-2, 2).filter((y) => quadrant(x, y) === 1)).length).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    const g = range(-3, 3).flatMap((x) => range(-3, 3).map((y) => [x, y]));
    expect(g.filter(([x, y]) => quadrant(x, y) === 0).length).toBe(num(N, "g1-1"));
    const onRect = range(1, 5).flatMap((x) => range(1, 4).map((y) => [x, y])).filter(([x, y]) => x === 1 || x === 5 || y === 1 || y === 4);
    expect(onRect.length).toBe(num(N, "g1-2"));
    expect(-3 + 3).toBe(num(N, "g1-3"));
    expect(num(N, "g2-1")).toBe(area([[-3, -2], [3, -2], [1, 4]]));
    expect(num(N, "g2-2")).toBe(area([[0, 0], [4, 0], [6, 3], [2, 3]]));
    let x = 0, y = 0;
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let k = 1; k <= 10; k++) { x += dirs[(k - 1) % 4][0] * k; y += dirs[(k - 1) % 4][1] * k; }
    expect(x + y).toBe(num(N, "g2-3"));
    expect(range(-5, 5).flatMap((a) => range(-5, 5).filter((b) => Math.abs(a) + Math.abs(b) === 3)).length).toBe(num(N, "g3-1"));
    // 삼각형 (0,0), (8,0), (3,6) 안쪽 격자점: 세 변의 같은 쪽에 엄격히 있는 점
    const tri: [number, number][] = [[0, 0], [8, 0], [3, 6]];
    const cross = (o: [number, number], a: [number, number], px: number, py: number) => (a[0] - o[0]) * (py - o[1]) - (a[1] - o[1]) * (px - o[0]);
    let inside = 0;
    for (const px of range(0, 8)) for (const py of range(0, 6)) {
      const s = [0, 1, 2].map((i) => cross(tri[i], tri[(i + 1) % 3], px, py));
      if (s.every((v) => v > 0) || s.every((v) => v < 0)) inside++;
    }
    expect(inside).toBe(num(N, "g3-2"));
    expect(range(2, 20).filter((k) => 5 * (k - 1) === 30)).toEqual([num(N, "g3-3")]);
  });
});

describe("T44 그래프의 해석", () => {
  const N = "m.m1.coord.graph";
  const line = (id: string, i = 0) => cfg(N, id).polylines![i].points;
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(at(line("c1"), 20));
    expect(at(line("c2"), 20)).toBe(at(line("c2"), 30));
    expect(choice(N, "c2")).toEqual([0]);
    const flat = line("c3").slice(1).filter(([, yy], i) => yy === line("c3")[i][1]);
    expect(flat.length).toBe(1);
    expect(num(N, "c3")).toBe(30 - 20);
    const t = line("p1");
    const rises = t.slice(1).map(([x2, y2], i) => (y2 - t[i][1]) / (x2 - t[i][0]));
    expect(rises.indexOf(Math.max(...rises))).toBe(0);
    expect(choice(N, "p1")).toEqual([0]);
    expect(num(N, "p2")).toBe(t.find(([, yy], i) => i + 1 < t.length && t[i + 1][1] < yy)![0]);
    for (const id of ["r1", "r2", "a5"]) expect(choice(N, id), id).toEqual([0]);
    const temp = line("r3");
    expect(num(N, "r3")).toBe(temp.reduce((m, p) => (p[1] < m[1] ? p : m))[0]);
    expect(num(N, "a1")).toBe(at(line("a1", 0), 30) - at(line("a1", 1), 30));
    expect(num(N, "a2")).toBe(at(line("a2", 0), 30) / 30);
    const car = line("a3");
    expect(num(N, "a3")).toBe((at(car, 3) - at(car, 5)) / 2);
    expect(num(N, "a4")).toBe(car.slice(1).reduce((s, [, yy], i) => s + Math.abs(yy - car[i][1]), 0));
    const gap = (at(line("d1", 0), 30) - at(line("d1", 1), 30)) / 30;
    expect(num(N, "d1")).toBe(1200 / gap);
    expect(num(N, "d2")).toBe(at(line("d2"), 4));
  });
  it("영재 트랙", () => {
    const park = cfg(N, "g1-1").polylines!.find((pl) => pl.points[0][0] <= 75 && pl.points[1][0] >= 75)!;
    expect(num(N, "g1-1")).toBe(park.points[0][1]);
    expect(num(N, "g1-2")).toBe(9 * 2 + 6 + 9 * 1.5);
    expect(range(0, 60).find((t) => (t <= 10 ? 4 * t : 40 + 6 * (t - 10)) === 100)).toBe(num(N, "g1-3"));
    expect(range(5, 100).find((t) => 60 * t === 90 * (t - 5))).toBe(num(N, "g2-1"));
    expect(range(0, 100).find((t) => 50 - 3 * t === 10 + 5 * t)).toBe(num(N, "g2-2"));
    expect(num(N, "g2-3")).toBe((20 * 10 + 10 * 5) / 40);
    expect(Math.floor((30 * (200 + 150)) / 1200)).toBe(num(N, "g3-1"));
    let cnt = 0;
    for (let s = 1; s <= 3600; s++) {
      const ang = ((5.5 * s) / 60) % 360;
      const prev = ((5.5 * (s - 1)) / 60) % 360;
      for (const target of [90, 270]) if (prev < target && ang >= target) cnt++;
    }
    expect(cnt).toBe(num(N, "g3-2"));
    expect(8 + 60 / 40 + 0.5 + 60 / 60).toBe(num(N, "g3-3"));
  });
});

describe("T44 정비례", () => {
  const N = "m.m1.coord.direct";
  it("교과 단계", () => {
    for (const id of ["c1", "p1", "p2", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "c2")).toBe((10 / 2) * 5);
    expect(num(N, "c3")).toBe(-4 * -3);
    const c = cfg(N, "p1");
    expect(c.curves![0]).toEqual({ kind: "direct", a: c.points![0].y / c.points![0].x });
    expect(num(N, "r1")).toBe(15);
    expect(num(N, "r2")).toBe(70 * 40);
    expect(num(N, "r3")).toBe((120 / 3) * 7);
    expect(frac(N, "a1")).toEqual([-2, 3]);
    expect(-4 / 6).toBeCloseTo(-2 / 3, 12);
    expect(num(N, "a2")).toBe(12 / 4);
    expect(num(N, "a3")).toBe(8 / -2);
    expect(num(N, "a4")).toBe(54 / 6);
    expect(num(N, "d1")).toBe(15 / (6 / 2));
    expect(num(N, "d2")).toBe(-9 / (6 / -2));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe((3 * 6) / 2);
    expect(num(N, "g1-2")).toBe(98 / (35 / 5));
    expect(range(1, 20).filter((a) => 2 * a >= 3 && 2 * a <= 9).length).toBe(num(N, "g1-3"));
    expect(num(N, "g2-1")).toBe(area([[0, 0], [4, 12], [4, 4]]));
    const sq: [number, number][] = [[1, 1], [4, 1], [4, 4], [1, 4]];
    expect(Math.max(...sq.map(([x, y]) => y / x))).toBe(num(N, "g2-2"));
    // (6, 4) 를 지나면 삼각형 O-A-(6,4) 넓이가 전체의 절반
    expect(area([[0, 0], [6, 0], [6, 4]])).toBe(area([[0, 0], [6, 0], [6, 8]]) / 2);
    expect(frac(N, "g2-3")).toEqual([2, 3]);
    expect(range(-30, 30).filter((x) => (2 * x) % 3 === 0 && Math.abs((2 * x) / 3) <= 30).length).toBe(num(N, "g3-1"));
    expect(area([[0, 0], [12, 0], [12, 4]])).toBe(96 / 4);
    expect(frac(N, "g3-2")).toEqual([1, 3]);
    const sq2: [number, number][] = [[2, 2], [6, 2], [6, 6], [2, 6]];
    const slopes = sq2.map(([x, y]) => y / x);
    expect(Math.min(...slopes) * Math.max(...slopes)).toBeCloseTo(num(N, "g3-3"), 12);
  });
});

describe("T44 반비례", () => {
  const N = "m.m1.coord.inverse";
  it("교과 단계", () => {
    for (const id of ["c1", "p1", "p2", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "c2")).toBe((2 * 12) / 6);
    expect(num(N, "c3")).toBe(-12 / -4);
    const c = cfg(N, "p1");
    expect(c.curves![0]).toEqual({ kind: "inverse", a: c.points![0].x * c.points![0].y });
    expect(num(N, "r1")).toBe(36 / 9);
    expect(num(N, "r2")).toBe(240 / 80);
    expect(num(N, "r3")).toBe((30 * 8) / 20);
    expect(num(N, "a1")).toBe(3 * 4);
    expect(num(N, "a2")).toBe(-18 / 6);
    expect(range(1, 24).filter((x) => 24 % x === 0).length).toBe(num(N, "a3"));
    expect(num(N, "a4")).toBe((20 * 12) / 8);
    expect(num(N, "d1")).toBe((2 * 9) / 3);
    expect(num(N, "d2")).toBe(12);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(3 * (2 * 3));
    expect(range(-36, 36).filter((x) => x !== 0 && 36 % x === 0).length).toBe(num(N, "g1-2"));
    expect(num(N, "g1-3")).toBe((2 * 6) / 4);
    expect(num(N, "g2-1")).toBe(area([[0, 0], [2, 4], [4, 2]]));
    expect(num(N, "g2-2")).toBe(12 / 2);
    expect(range(1, 20).filter((a) => a >= 1 * 1 && a <= 3 * 3).length).toBe(num(N, "g2-3"));
    expect(Math.min(...range(1, 60).filter((x) => 60 % x === 0).map((x) => x + 60 / x))).toBe(num(N, "g3-1"));
    const lattice = (k: number) => range(-6, 6).filter((x) => x !== 0 && k % x === 0).length;
    expect(lattice(6) + lattice(-6)).toBe(num(N, "g3-2"));
    expect(range(2, 20).filter((k) => area([[0, 0], [1, k], [k, 1]]) === 12)).toEqual([num(N, "g3-3")]);
  });
});

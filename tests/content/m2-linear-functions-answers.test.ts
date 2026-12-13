import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T55 중2 일차함수: 직선은 두 점에서 기울기·절편을 다시 계산하고, 교점은 크라메르 공식,
 * 넓이는 꼭짓점 좌표의 신발끈 공식으로 구한다. 그림이 있는 문제는 그림 속 직선 끝점이 문장의 식 위에 있는지도 확인한다.
 */
const IDS = ["m.m2.func.meaning", "m.m2.func.graph", "m.m2.func.equation", "m.m2.func.relation"] as const;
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
  return a.value[0] / a.value[1];
};
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
type Pt = [number, number];
const slope = ([x1, y1]: Pt, [x2, y2]: Pt) => (y2 - y1) / (x2 - x1);
const line = (p: Pt, q: Pt) => {
  const a = slope(p, q);
  return { a, b: p[1] - a * p[0] };
};
const meet = (a1: number, b1: number, a2: number, b2: number): Pt => {
  const x = (b2 - b1) / (a1 - a2);
  return [x, a1 * x + b1];
};
const area = (...ps: Pt[]) => Math.abs(ps.reduce((s, [x, y], i) => s + x * ps[(i + 1) % ps.length][1] - ps[(i + 1) % ps.length][0] * y, 0)) / 2;
/** 그림 속 꺾은선 끝점이 모두 y = ax + b 위에 있는 선이 있는지 */
const drawn = (node: string, id: string, a: number, b: number) => {
  const v = find(node, id).visual;
  if (!v || v.type !== "visual") throw new Error(`${id} 그림 없음`);
  const cfg = v.config as { polylines?: { points: Pt[] }[] };
  return (cfg.polylines ?? []).some((pl) => pl.points.every(([x, y]) => Math.abs(a * x + b - y) < 1e-3));
};

describe("T55 함수와 일차함수", () => {
  const N = IDS[0];
  it("함숫값을 다시 계산한다", () => {
    expect(choice(N, "c1")).toEqual([2]);
    const f = (x: number) => -2 * x + 5;
    expect(num(N, "c2")).toBe(f(-3));
    expect(wrong(N, "c2")).toContain(-2 * 3 * -1 * -1 + 5); // (−2)(−3) 의 부호를 틀림 → −6 + 5
    expect(choice(N, "c3")).toEqual([1]);
    expect(num(N, "p1")).toBe((7 - 1) / 2);
    for (const x of [-2, 0, 3]) expect(2 * (x - 1) - 2 * x + 3).toBe(1);
    expect(choice(N, "p2")).toEqual([1]);
    expect(num(N, "r1")).toBe(20 - 2 * 6);
    expect(num(N, "r2")).toBe(20 - 6 * 5);
    expect(num(N, "r3")).toBe((100 - 20) / 8);
    const g = (x: number) => -3 * x + 2;
    expect(num(N, "a1")).toBe(g(1) + g(-1));
    const a = (2 + 4) / -2;
    expect(num(N, "a2")).toBe(a * 3 - 4);
    const b = 5 - 2;
    expect(num(N, "a3")).toBe(2 * b + b);
    expect(num(N, "a4")).toBe(2);
    expect(num(N, "a5")).toBe((11 + 1) / 4);
    expect(num(N, "d1")).toBe(2 * (-1 * 1 + 4) + 1);
    expect(num(N, "d2")).toBe(((-1 - 3) / 2) * 5 + 3);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe([1, 2, 3, 4, 5].reduce((s, x) => s + (x % 3), 0));
    expect(3 * frac(N, "g1-2") - 5).toBeCloseTo(frac(N, "g1-2"), 9);
    const l = line([1, 2], [3, 8]);
    expect(num(N, "g1-3")).toBe(l.a * 10 + l.b);
    expect(num(N, "g2-1")).toBe(2 * 2 + 5);
    expect(num(N, "g2-2")).toBe((9 / 3) * -2 - 4);
    expect(num(N, "g2-3")).toBe(range(1, 10).reduce((s, x) => s + 2 * x - 3, 0));
    // f(x) = 4x + b, f(f(0)) = f(b) = 5b = 15
    const bs = range(-20, 20).filter((bb) => 4 * bb + bb === 15);
    expect(bs).toEqual([num(N, "g3-1")]);
    expect(num(N, "g3-2")).toBe(range(1, 50).reduce((s, x) => s + (x % 4), 0));
    const l3 = line([1, 3], [3, 7]);
    expect(num(N, "g3-3")).toBe(l3.a * 5 + l3.b);
  });
});

describe("T55 일차함수의 그래프", () => {
  const N = IDS[1];
  it("기울기·절편·넓이를 다시 구한다", () => {
    expect(num(N, "c1")).toBe(-3);
    expect(num(N, "c2")).toBe(6 / 3);
    expect(wrong(N, "c2")).toContain(6);
    expect(frac(N, "c3")).toBe(0.5);
    expect(near(frac(N, "p1"), slope([0, -1], [3, 1]))).toBe(true);
    expect(drawn(N, "p1", 2 / 3, -1)).toBe(true);
    expect(num(N, "p2")).toBe(slope([1, 3], [4, -3]));
    expect(wrong(N, "p2")).toContain((-3 - 3) / (1 - 4));
    expect(num(N, "r1")).toBe(-slope([0, 20], [40, 0]));
    expect(drawn(N, "r1", -0.5, 20)).toBe(true);
    expect(num(N, "r2")).toBe(40);
    expect(choice(N, "r3")).toEqual([0]);
    expect(choice(N, "a1")).toEqual([1]);
    expect(choice(N, "a2")).toEqual([1]);
    expect(num(N, "a3")).toBe(area([0, 0], [4, 0], [0, 4]));
    expect(num(N, "a4")).toBe((-4 - 2) / 3);
    // a = −1, b = 2: 사분면 3 의 점이 그래프 위에 없는지
    const hits = range(-100, 100).map((k) => k / 10).filter((x) => x < 0 && -x + 2 < 0);
    expect(hits).toHaveLength(0);
    expect(choice(N, "a5")).toEqual([2]);
    expect(num(N, "d1")).toBe(3 - (2 - 4));
    expect(num(N, "d2")).toBe(-2 + 4);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(area([-2, 0], [4, 0], meet(2, 4, -1, 4)));
    expect(drawn(N, "g1-1", 2, 4) && drawn(N, "g1-1", -1, 4)).toBe(true);
    const l = line([-1, 1], [1, 5]);
    expect(num(N, "g1-2")).toBe((9 - l.b) / l.a);
    expect(num(N, "g1-3")).toBe(3 + 5);
    expect(num(N, "g2-1")).toBe(range(1, 20).filter((x) => -x / 2 + 3 > 0 && Number.isInteger(-x / 2 + 3)).length);
    expect(num(N, "g2-2")).toBe(area([0, 0], [4, 0], [0, -6]));
    // (0,1) 을 지나 선분 AB 와 만나는 기울기 범위의 최댓값
    const ks = range(-300, 300).map((k) => k / 100).filter((a) => range(0, 100).some((t) => {
      const x = 2 + 2 * (t / 100);
      const y = 3 - 2 * (t / 100);
      return Math.abs(a * x + 1 - y) < 1e-9;
    }));
    expect(Math.max(...ks)).toBe(num(N, "g2-3"));
    expect(num(N, "g3-1")).toBe(area([0, 0], [6, 0], meet(1, 0, -1, 6)));
    expect(num(N, "g3-2")).toBe(2 * 1 - 6);
    expect(num(N, "g3-3")).toBe(range(1, 100).filter((a) => Number.isInteger(2 / a)).length);
  });
});

describe("T55 일차함수의 식 구하기", () => {
  const N = IDS[2];
  it("두 점에서 식을 다시 구한다", () => {
    expect(num(N, "c1")).toBe(3 - 2);
    expect(num(N, "c2")).toBe(5 + 2);
    expect(num(N, "c3")).toBe(slope([0, 1], [2, 7]));
    expect(num(N, "p1")).toBe(line([1, 2], [3, 8]).b);
    const bad = (8 - 2) / (1 - 3);
    expect(wrong(N, "p1")).toContain(2 - bad * 1);
    expect(num(N, "p2")).toBe(slope([2, 0], [0, -4]));
    const r1 = line([0, 10], [20, 14]);
    expect(near(num(N, "r1"), r1.a * 50 + r1.b)).toBe(true);
    const r2 = line([2, 5000], [6, 9000]);
    expect(num(N, "r2")).toBe(r2.a * 10 + r2.b);
    expect(num(N, "r3")).toBe(line([2, 30], [5, 48]).b);
    expect(num(N, "a1")).toBe(1 - 2 * 2);
    expect(num(N, "a2")).toBe(slope([0, 5], [-5, 0]));
    const a3 = line([-2, 0], [0, 4]);
    expect(num(N, "a3")).toBe(a3.a * a3.b);
    expect(drawn(N, "a3", a3.a, a3.b)).toBe(true);
    expect(near(num(N, "a4"), (30 - 10) / (2 / 5))).toBe(true);
    const a5 = line([1, 2], [3, 6]);
    expect(num(N, "a5")).toBe(a5.a * -1 + a5.b);
    expect(num(N, "d1")).toBe(400 / (60 + 40));
    const d2 = line([3, 27], [7, 15]);
    expect(num(N, "d2")).toBe(-d2.b / d2.a);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(1 - slope([-1, 4], [2, -2]) * 3);
    expect(near(frac(N, "g1-2"), slope([0, 0], [3, 2]))).toBe(true);
    const g13 = line([-3, 0], [2, 5]);
    expect(num(N, "g1-3")).toBe(g13.a + g13.b);
    expect(num(N, "g2-1")).toBe(line([100, 23000], [300, 29000]).b);
    const g22 = line([1, 14], [3, 2]);
    expect(num(N, "g2-2")).toBe((-10 - g22.b) / g22.a);
    expect(near(frac(N, "g2-3"), slope([2, 0], [0, 1]))).toBe(true);
    const mid: Pt = [(1 + 5) / 2, (1 + 3) / 2];
    expect(near(frac(N, "g3-1"), line([1, 7], mid).b)).toBe(true);
    // 넓이 이등분 확인: C 와 중점이 나눈 두 삼각형 넓이가 같다
    expect(area([1, 1], mid, [1, 7])).toBeCloseTo(area(mid, [5, 3], [1, 7]), 9);
    // b = 2a − 1, a = −b + 7
    const a = 8 / 3;
    const b = 2 * a - 1;
    expect(near(a, -b + 7)).toBe(true);
    expect(near(num(N, "g3-2"), a + b)).toBe(true);
    expect(num(N, "g3-3")).toBe(range(1, 10).filter((s) => 3 - 2 * s < 0).length);
  });
});

describe("T55 일차함수와 일차방정식", () => {
  const N = IDS[3];
  it("교점과 넓이를 다시 구한다", () => {
    expect(num(N, "c1")).toBe(2 + 3);
    expect(choice(N, "c2")).toEqual([0]);
    const c3 = meet(1, 1, -1, 3);
    expect(num(N, "c3")).toBe(c3[1]);
    expect(drawn(N, "c3", 1, 1) && drawn(N, "c3", -1, 3)).toBe(true);
    expect(choice(N, "p1")).toEqual([0]);
    expect(choice(N, "p2")).toEqual([2]);
    expect(num(N, "r1")).toBe(meet(1000, 10000, 2000, 0)[0]);
    expect(num(N, "r2")).toBe(meet(60, 0, 40, 200)[0]);
    expect(num(N, "r3")).toBe(meet(-2, 50, 1, 20)[0]);
    expect(drawn(N, "r3", -2, 50) && drawn(N, "r3", 1, 20)).toBe(true);
    const a1 = meet(-1, 5, 2, -1);
    expect(num(N, "a1")).toBe(a1[0] - a1[1]);
    expect(num(N, "a2")).toBe(2 * 2);
    expect(num(N, "a3")).toBe(area([-2, 0], [4, 0], meet(1, 2, -2, 8)));
    expect(num(N, "a4")).toBe(-3 + 2);
    // ax − y = 2 ↔ y = ax − 2, 3x + y = b ↔ y = −3x + b 가 일치
    expect(num(N, "a5")).toBe(-3 + -2);
    const top: Pt = [1, 1 + 2];
    const left: Pt = [-1 - 2, -1];
    expect(num(N, "d1")).toBe(area([1, -1], top, left));
    const d2 = meet(-1, 3, 2, 0);
    expect(num(N, "d2")).toBe(5 - d2[1]);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(area([2, 0], [5, 0], [5, 4], [2, 4]));
    const g12 = meet(1, 0, -1, 4);
    expect(num(N, "g1-2")).toBe(2 * g12[0] + g12[1]);
    expect(num(N, "g1-3")).toBe(4);
    expect(num(N, "g2-1")).toBe(area([0, 4], [0, 7], meet(2, 4, -1, 7)));
    expect(num(N, "g2-2")).toBe((1 + 1) / 2 + (2 + 1));
    for (const x of [1, 2.5, 4]) expect(2 * (x + (-x + 6))).toBe(num(N, "g2-3"));
    expect(near(frac(N, "g3-1"), slope([0, 0], [2, 6]) + slope([0, 0], [6, 2]))).toBe(true);
    expect(num(N, "g3-2")).toBe(area([0, 0], [4, 4], [-4, 4]));
    const half = area([0, 0], [4, 0], [0, 8]) / 2;
    const a = num(N, "g3-3");
    const p = meet(a, 0, -2, 8);
    expect(area([0, 0], [4, 0], p)).toBeCloseTo(half, 9);
  });
});

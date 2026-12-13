import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T54 중2 연립일차방정식: 2×2 연립방정식은 크라메르 공식으로 정확히 풀고(풀이 방법과 독립),
 * 자연수 해·조건 문제는 완전 탐색으로, 활용 문제는 구한 해를 처음 조건에 다시 넣어 확인한다.
 */
const IDS = ["m.m2.system.meaning", "m.m2.system.solve", "m.m2.system.apply"] as const;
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
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** a1 x + b1 y = c1, a2 x + b2 y = c2 */
const solve = (a1: number, b1: number, c1: number, a2: number, b2: number, c2: number) => {
  const d = a1 * b2 - a2 * b1;
  if (d === 0) throw new Error("해가 한 쌍이 아님");
  return { x: (c1 * b2 - c2 * b1) / d, y: (a1 * c2 - a2 * c1) / d };
};
const natCount = (f: (x: number, y: number) => boolean, max = 200) => {
  let c = 0;
  for (const x of range(1, max)) for (const y of range(1, max)) if (f(x, y)) c++;
  return c;
};

describe("T54 미지수가 두 개인 일차방정식", () => {
  const N = IDS[0];
  it("정답을 다시 구한다", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(num(N, "c2")).toBe(natCount((x, y) => x + 2 * y === 9));
    expect(wrong(N, "c2")).toContain(natCount((x, y) => x + 2 * y === 9) + 1); // y = 0 포함
    const opts = [[1, 1, 3, 1, -1, 1], [1, 1, 3, 1, -1, -1], [2, 1, 4, 1, 1, 3]];
    expect(choice(N, "c3")).toEqual(opts.flatMap((o, i) => (o[0] * 2 + o[1] === o[2] && o[3] * 2 + o[4] === o[5] ? [i] : [])));
    expect(num(N, "p1")).toBe(solve(1, 1, 6, 2, 1, 10).x);
    expect(3 * num(N, "p2") + 2 * -1).toBe(7);
    const r2 = solve(1, 1, 10, 2, 4, 28);
    expect(num(N, "r2")).toBe(r2.y);
    expect(num(N, "r3")).toBe(solve(1, 1, 7, 3000, 2000, 17000).y);
    expect(choice(N, "r1")).toEqual([0]);
    expect(num(N, "a1")).toBe(natCount((x, y) => 3 * x + 2 * y === 20));
    expect(wrong(N, "a1")).toContain(natCount((x, y) => 3 * x + 2 * y === 20) + 1); // x = 0 포함
    expect(num(N, "a2")).toBe(3 + (2 * 3 - 7));
    expect(num(N, "a3")).toBe(5 - 2 + (7 - 1) / 2);
    const a4: number[] = [];
    for (const x of range(1, 9)) for (const y of range(1, 9)) if (2 * x + y === 9) a4.push(x - y);
    expect(num(N, "a4")).toBe(Math.max(...a4));
    expect(3 * 2 - 2 * num(N, "a5")).toBe(10);
    expect(num(N, "d1")).toBe(natCount((x, y) => 2 * x - y === 3, 10));
    expect(num(N, "d2")).toBe((5 - 3) / 2 + (5 + 2));
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(natCount((x, y) => x + 3 * y === 20));
    let g12 = 0;
    for (const x of range(0, 10)) for (const y of range(0, 30)) if (500 * x + 100 * y === 2000) g12++;
    expect(num(N, "g1-2")).toBe(g12);
    expect(num(N, "g1-3")).toBe(natCount((x, y) => 4 * x + 7 * y === 50));
    expect(num(N, "g2-1")).toBe(natCount((x, y) => 3 * x + 5 * y === 100));
    expect(num(N, "g2-2")).toBe(natCount((x, y) => 4 * x + 2 * y === 30));
    expect(num(N, "g2-3")).toBe(new Set(range(0, 20).map((a) => 100 * a + 50 * (20 - a))).size);
    expect(num(N, "g3-1")).toBe(Math.max(...range(1, 40).filter((x) => range(1, 40).some((y) => 2 * x + 3 * y === 31))));
    expect(num(N, "g3-2")).toBe(range(1, 100).filter((n) => n % 7 === 3 && n % 5 === 2).length);
    expect(num(N, "g3-3")).toBe(range(10, 99).filter((n) => n === 4 * (Math.floor(n / 10) + (n % 10))).length);
  });
});

describe("T54 연립일차방정식의 풀이", () => {
  const N = IDS[1];
  it("크라메르 공식으로 다시 푼다", () => {
    expect(num(N, "c1")).toBe(solve(1, 1, 7, 1, -1, 3).x);
    expect(num(N, "c2")).toBe(solve(-2, 1, 0, 1, 1, 9).y);
    expect(num(N, "c3")).toBe(solve(2, 1, 8, 3, -1, 7).x);
    expect(num(N, "p1")).toBe(solve(2, 3, 13, 2, -1, 1).y);
    expect(wrong(N, "p1")).toContain(12 / (3 - 1)); // −y 의 부호를 안 바꿈
    expect(num(N, "p2")).toBe(solve(1, 2, 7, 3, -1, 0).y);
    expect(wrong(N, "p2")).toContain(solve(3, 6, 7, 3, -1, 0).y); // 7 에 3 을 안 곱함
    expect(num(N, "r1")).toBe(solve(2, 1, 3200, 1, 1, 2200).x);
    expect(num(N, "r2")).toBe(solve(3, 2, 4100, 1, 2, 2700).y);
    expect(num(N, "r3")).toBe(solve(1, 1, 30, 2, 4, 100).x);
    const a1 = solve(2, 1, 7, 1, 2, 8);
    expect(2 * (a1.x + a1.y) - a1.y).toBe(7);
    expect(3 * a1.x - 2 * (a1.x - a1.y)).toBe(8);
    expect(num(N, "a1")).toBe(a1.x * a1.y);
    const a2 = solve(1 / 2, 1 / 3, 2, 1 / 4, -1 / 6, 0);
    expect(near(num(N, "a2"), a2.y)).toBe(true);
    const a3 = solve(0.2, 0.3, 1.3, 0.5, -0.1, 0.7);
    expect(near(num(N, "a3"), a3.y)).toBe(true);
    const a4 = solve(1, 1, 6, 2, -1, 6);
    expect(num(N, "a4")).toBe(a4.x - a4.y);
    const ab = solve(2, 1, 7, 1, 2, 8); // 2a + b = 7, a + 2b = 8
    expect(num(N, "a5")).toBe(ab.x - ab.y);
    expect(choice(N, "d1")).toEqual([1]);
    expect(choice(N, "d2")).toEqual([2]);
  });
  it("영재 문제", () => {
    const g11 = solve(1, 1, 10, 1, -1, 4);
    expect(num(N, "g1-1")).toBe(g11.x ** 2 - g11.y ** 2);
    const g12 = solve(1, 1, 5, 2, -1, 4);
    expect(num(N, "g1-2")).toBe((7 + g12.y) / g12.x + (1 - g12.x) / g12.y);
    const g13 = solve(3, -2, 0, 1, 1, 15);
    expect(num(N, "g1-3")).toBe(g13.x * g13.y);
    expect(num(N, "g2-1")).toBe(7 - 2 + (8 - 6) / 1);
    const s = 10;
    expect(num(N, "g2-2")).toBe((s - 7) * (s - 8) * (s - 5));
    const g23 = solve(2, 3, 10, 3, 2, 10);
    expect(num(N, "g2-3")).toBe(g23.x + g23.y);
    // 2x + ay = 6 이 x + 2y = 5 와 평행(해 없음)이 되는 a
    const g31 = range(-10, 10).filter((a) => 1 * a - 2 * 2 === 0 && 2 * 5 !== 6);
    expect(g31).toEqual([num(N, "g3-1")]);
    const a = frac(N, "g3-2");
    const g32 = solve(2, 1, a + 1, 1, -1, -a);
    expect(near(g32.y, 2 * g32.x)).toBe(true);
    const g33 = range(10, 99).filter((n) => Math.floor(n / 10) + (n % 10) === 11 && (n % 10) * 10 + Math.floor(n / 10) - n === 27);
    expect(g33).toEqual([num(N, "g3-3")]);
  });
});

describe("T54 연립일차방정식의 활용", () => {
  const N = IDS[2];
  it("해를 처음 조건에 넣어 확인한다", () => {
    expect(num(N, "c1")).toBe(solve(1, 1, 40, 1, -1, 12).x);
    expect(num(N, "c2")).toBe(solve(1, 1, 10, 5000, 3000, 38000).y);
    expect(num(N, "c3")).toBe(solve(1, 1, 15, 2, 4, 46).y);
    const p1 = range(10, 99).filter((n) => Math.floor(n / 10) + (n % 10) === 9 && (n % 10) * 10 + Math.floor(n / 10) - n === 45);
    expect(p1).toEqual([num(N, "p1")]);
    const p2 = solve(1, 1, 12, 1 / 4, 1 / 8, 2);
    expect(num(N, "p2")).toBe(p2.x);
    const r1 = solve(1, 1, 500, 0.1, -0.05, 14);
    expect(near(num(N, "r1"), r1.x * 1.1)).toBe(true);
    expect(near(r1.x * 1.1 + r1.y * 0.95, 514)).toBe(true);
    expect(near(num(N, "r2"), solve(1, 1, 500, 0.05, 0.1, 40).x)).toBe(true);
    expect(num(N, "r3")).toBe(solve(1, 1, 12, 1, -1, 8).y);
    const a1 = solve(6, 6, 1, 4, 9, 1);
    expect(near(num(N, "a1"), 1 / a1.x)).toBe(true);
    expect(num(N, "a2")).toBe(solve(40, 40, 400, 200, -200, 400).x);
    expect(near(num(N, "a3"), solve(1, 1, 15000, 0.8, 0.9, 12600).x)).toBe(true);
    const a4 = solve(1, -20, -300, 1, -45, -800);
    expect(num(N, "a4")).toBe(a4.x);
    const a5 = range(10, 99).filter((n) => Math.floor(n / 10) + (n % 10) === 10 && n - ((n % 10) * 10 + Math.floor(n / 10)) === 36);
    expect(a5).toEqual([num(N, "a5")]);
    expect(num(N, "d1")).toBe(solve(100, 200, 300 * 8, 200, 100, 300 * 10).x);
    const d2 = solve(1, -4, 0, 1, -2, 20);
    expect(num(N, "d2")).toBe(d2.x);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(solve(1, 1, 15, 100, 500, 4300).y);
    const g12 = solve(1, 1, 17, 1, -1, -5);
    expect(num(N, "g1-2")).toBe(g12.x * g12.y);
    const chairs = range(1, 100).find((x) => 4 * x + 3 === 5 * (x - 1))!;
    expect(num(N, "g1-3")).toBe(4 * chairs + 3);
    const g21 = solve(2, 3, 1, 4, 1, 1);
    expect(near(num(N, "g2-1"), 1 / g21.y)).toBe(true);
    const g22 = solve(1 / 3, 1 / 5, 72 / 60, 1 / 5, 1 / 3, 56 / 60);
    expect(near(num(N, "g2-2"), g22.x + g22.y)).toBe(true);
    const g23 = solve(1, -3, 2, 1, 1, 50);
    expect(num(N, "g2-3")).toBe(g23.x);
    expect(g23.x % g23.y).toBe(2);
    expect(near(num(N, "g3-1"), solve(1, 1, 60, 1 / 3, 1 / 4, 17).x)).toBe(true);
    const g32 = solve(1, -1, 10, 1, 1, 15);
    expect(near(num(N, "g3-2"), (30 / (2 * g32.x - g32.y)) * 60)).toBe(true);
    expect(num(N, "g3-3")).toBe(solve(3, 2, 4000, 5, 4, 7400).y);
  });
});

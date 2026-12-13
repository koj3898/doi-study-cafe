import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T53 중2 일차부등식: 해의 범위는 촘촘한 격자(0.25 간격)에서 원래 부등식을 직접 계산해 확인하고,
 * 활용 문제는 자연수를 차례로 넣어 조건을 만족하는 가장 크거나 작은 값을 다시 찾는다.
 */
const IDS = ["m.m2.ineq.meaning", "m.m2.ineq.solve", "m.m2.ineq.apply"] as const;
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
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const GRID = range(-400, 400).map((k) => k / 4);
type Cmp = "<" | "<=" | ">" | ">=";
const holds = (x: number, cmp: Cmp, a: number) => (cmp === "<" ? x < a : cmp === "<=" ? x <= a : cmp === ">" ? x > a : x >= a);
/** 원래 부등식 f 의 해가 'x cmp a' 와 격자 위에서 똑같은지 */
const sameSolution = (f: (x: number) => boolean, cmp: Cmp, a: number) => {
  for (const x of GRID) expect(f(x), `x=${x}`).toBe(holds(x, cmp, a));
};
const maxNat = (f: (x: number) => boolean) => Math.max(...range(1, 5000).filter(f));
const minNat = (f: (x: number) => boolean) => range(1, 5000).find(f);

describe("T53 부등식과 그 해", () => {
  const N = IDS[0];
  it("정답을 다시 구한다", () => {
    expect(choice(N, "c1")).toEqual([1]);
    expect(choice(N, "c2")).toEqual([1]);
    expect(set(N, "c3")).toEqual([1, 2, 3, 4, 5].filter((x) => 2 * x - 1 > 5));
    // a < b 인 여러 쌍에서 보기 판정
    const pairs: [number, number][] = [[1, 2], [-3, 0.5], [-5, -1]];
    const p1 = [(a: number, b: number) => a - 5 < b - 5, (a: number, b: number) => -2 * a < -2 * b, (a: number, b: number) => a / 3 > b / 3];
    expect(choice(N, "p1")).toEqual(p1.flatMap((f, i) => (pairs.every(([a, b]) => f(a, b)) ? [i] : [])));
    const vals = GRID.filter((x) => -1 <= x && x < 2).map((x) => -2 * x + 1);
    expect(Math.max(...vals)).toBe(3); // x = −1 일 때 3 포함
    expect(Math.min(...vals)).toBeGreaterThan(-3); // x = 2 는 빠지므로 −3 미포함
    expect(choice(N, "p2")).toEqual([0]);
    expect(num(N, "r3")).toBe(maxNat((x) => 700 * x + 1000 <= 5000));
    expect(num(N, "a1")).toBe([-2, -1, 0, 1, 2].filter((x) => 3 - 2 * x >= 1).length);
    expect(wrong(N, "a1")).toContain([-2, -1, 0, 1, 2].filter((x) => 3 - 2 * x > 1).length);
    expect(choice(N, "a3")).toEqual([1]);
    expect(num(N, "a4")).toBe(3 * 2 - 4 + (3 * 5 - 4));
    const A = GRID.filter((x) => -3 < x && x <= 1).map((x) => 2 - x);
    expect(Math.min(...A) + 5).toBe(num(N, "a5")); // 1 ≤ A < 5
    expect(num(N, "d1")).toBe(range(1, 100).filter((x) => 5 - x > 2 * x - 7).length);
    const a = -0.5;
    expect([a, a * a, 1 / a].indexOf(Math.max(a, a * a, 1 / a))).toBe(choice(N, "d2")[0]);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(range(-10, 10).filter((x) => -3 <= x && x < 2).length);
    expect(num(N, "g1-2")).toBe(Math.min(...range(-10, 10).filter((x) => x >= -2)) + Math.max(...range(-10, 10).filter((x) => x < 4)));
    expect(choice(N, "g1-3")).toEqual([1]);
    const xs = range(1, 3);
    const ys = range(2, 5);
    const diffs = xs.flatMap((x) => ys.map((y) => x - y));
    expect(num(N, "g2-1")).toBe(Math.max(...diffs));
    expect(num(N, "g2-2")).toBe(Math.min(...diffs));
    expect(num(N, "g2-3")).toBe(Math.max(...GRID.filter((x) => -2 <= x && x <= 3).map((x) => x * x)));
    const ab = range(1, 4).flatMap((p) => range(-3, 2).map((q) => p * q));
    expect(num(N, "g3-1")).toBe(Math.min(...ab));
    expect(num(N, "g3-2")).toBe(range(-20, 20).filter((x) => 3 < 2 * x - 1 && 2 * x - 1 < 11).reduce((s, x) => s + x, 0));
    let c = 0;
    for (const x of range(1, 10)) for (const y of range(1, 10)) if (x + 2 * y <= 7) c++;
    expect(num(N, "g3-3")).toBe(c);
  });
});

describe("T53 일차부등식의 풀이", () => {
  const N = IDS[1];
  it("격자 위에서 원래 부등식과 해가 같다", () => {
    sameSolution((x) => x + 3 > 7, ">", num(N, "c1"));
    expect(choice(N, "c2")).toEqual([1]);
    sameSolution((x) => -2 * x < 6, ">", -3);
    sameSolution((x) => 3 * x - 5 <= 7, "<=", num(N, "c3"));
    expect(choice(N, "p1")).toEqual([1]);
    sameSolution((x) => 5 - 3 * x >= 2 * x - 10, "<=", 3);
    sameSolution((x) => 2 * (x - 3) > 5 * x + 3, "<", num(N, "p2"));
    sameSolution((x) => 60 + 20 * x <= 500, "<=", num(N, "r1"));
    sameSolution((x) => 10000 + 2000 * x <= 30000, "<=", num(N, "r2"));
    sameSolution((x) => 80 - 3 * x >= 20, "<=", num(N, "r3"));
    sameSolution((x) => 0.3 * x - 1.2 < 0.5 * x + 0.4 - 1e-12, ">", num(N, "a1"));
    sameSolution((x) => x / 2 - (x - 1) / 3 >= 1 - 1e-12, ">=", num(N, "a2"));
    // 오른쪽 1 에 6 을 안 곱한 실수: 3x − 2(x − 1) ≥ 1
    sameSolution((x) => 3 * x - 2 * (x - 1) >= 1, ">=", wrong(N, "a2")[0] as number);
    sameSolution((x) => 2 * x - 3 > 5 * x + 6, "<", -3);
    expect(choice(N, "a3")).toEqual([0]);
    expect(num(N, "a4")).toBe(range(1, 100).filter((x) => 3 * x + 2 < 20).length);
    const a5 = num(N, "a5");
    sameSolution((x) => a5 * x + 3 > 7, "<", -2);
    const d1 = num(N, "d1");
    expect(Math.max(...GRID.filter((x) => 2 * x - d1 <= 3))).toBe(4);
    const d2 = num(N, "d2");
    for (const x of GRID) expect(3 * x - 1 > 2 * x + 4).toBe(x + d2 < 3 * x);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(range(1, 100).filter((x) => 4 * (x - 1) <= 2 * x + 10).reduce((s, x) => s + x, 0));
    expect(num(N, "g1-2")).toBe(Math.max(...range(-50, 50).filter((x) => -x / 3 + 2 > (x - 4) / 2)));
    // (a − 3)x > a − 3 의 해가 x < 1 이 되는 정수 a 중 가장 큰 것
    const okA = range(-20, 20).filter((a) => GRID.every((x) => ((a - 3) * x > a - 3) === x < 1));
    expect(num(N, "g1-3")).toBe(Math.max(...okA));
    const g21 = range(1, 100).filter((a) => {
      const sol = range(1, 100).filter((x) => 3 * x - a < 0);
      return sol.length === 2 && sol[0] === 1 && sol[1] === 2;
    });
    expect(num(N, "g2-1")).toBe(g21.length);
    const aa = range(-20, 20).filter((a) => GRID.every((x) => (5 * x - 2 > 3 * x + a) === x > 4));
    expect(aa).toEqual([6]);
    sameSolution((x) => aa[0] * x - 1 <= 5, "<=", num(N, "g2-2"));
    const a23 = num(N, "g2-3");
    sameSolution((x) => (2 - a23) * x < 4, ">", -2);
    expect(num(N, "g3-1")).toBe(range(1, 100).filter((x) => x / 3 + x / 4 < 7 - 1e-12).length);
    expect(num(N, "g3-2")).toBe(range(1, 100).filter((n) => 2 * n - 5 < n + 3 && n + 3 < 3 * n - 1).length);
    // a < 0, b = 3a 인 여러 경우에서 bx + a < 0 의 해가 x > k
    const k = frac(N, "g3-3");
    for (const a of [-1, -2, -0.5]) {
      const b = 3 * a;
      sameSolution((x) => a * x > b, "<", 3);
      for (const x of GRID) expect(b * x + a < 0).toBe(x > k); // k = −1/3 은 격자 위에 없음
    }
  });
});

describe("T53 일차부등식의 활용", () => {
  const N = IDS[2];
  it("자연수를 차례로 넣어 다시 구한다", () => {
    expect(num(N, "c1")).toBe(maxNat((x) => 800 * x <= 5000));
    const c2 = maxNat((x) => x + (x + 1) + (x + 2) < 45);
    expect(num(N, "c2")).toBe(c2 + 2);
    expect(wrong(N, "c2")).toContain(c2);
    expect(num(N, "c3")).toBe(minNat((x) => 6 * x >= 40));
    expect(num(N, "p1")).toBe(minNat((x) => 12000 + 5000 * x > 30000 + 2000 * x));
    expect(num(N, "p2")).toBe(minNat((x) => 5000 * x > 4000 * 30));
    expect(num(N, "r1")).toBe(Math.max(...GRID.filter((x) => x >= 0 && x / 3 + x / 4 <= 7 / 4 + 1e-12)));
    expect(num(N, "r2")).toBe(minNat((x) => 25000 + 60 * x < 15000 + 100 * x));
    expect(num(N, "r3")).toBe(range(11, 5000).find((x) => 4000 + 300 * (x - 10) <= 350 * x));
    expect(num(N, "a1")).toBe(maxNat((x) => 3 * x - 5 <= 2 * x + 4));
    expect(wrong(N, "a1")).toContain(maxNat((x) => 3 * x - 5 < 2 * x + 4));
    expect(num(N, "a2")).toBe(minNat((x) => ((4 + x) * 6) / 2 >= 39));
    expect(num(N, "a3")).toBe(minNat((x) => 42 + x <= 2 * (12 + x)));
    expect(num(N, "a4")).toBe(maxNat((x) => 13000 - x >= 11000));
    expect(num(N, "a5")).toBe(minNat((x) => 800 * x + 2500 < 1000 * x));
    expect(num(N, "d1")).toBe(minNat((x) => 24 / (300 + x) <= 0.05 + 1e-12));
    const d2 = frac(N, "d2");
    expect(Math.abs((10 - d2) / 4 + d2 / 10 - 1.5)).toBeLessThan(1e-9);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(Math.max(...range(0, 10).filter((x) => 500 * (10 - x) + 700 * x <= 6000)));
    // 의자 x 개, 학생 4x + 7 명, 5 명씩 앉으면 (x − 2) 개 사용, 마지막 의자 1~5 명
    const chairs = range(3, 100).filter((x) => {
      const s = 4 * x + 7;
      const last = s - 5 * (x - 3);
      return last >= 1 && last <= 5;
    });
    expect(num(N, "g1-2")).toBe(chairs.length);
    expect(num(N, "g1-3")).toBe(minNat((x) => 80000 - 6000 * x < 20000 + 4000 * x));
    expect(num(N, "g2-1")).toBe(minNat((x) => x < 20 && 1000 * x > 20000 * 0.85));
    expect(num(N, "g2-2")).toBeCloseTo(3.5 / (1 / 2 + 1 / 3), 9);
    expect(num(N, "g2-3")).toBe(range(0, 100).find((x) => (82 * 3 + x) / 4 >= 85));
    expect(num(N, "g3-1")).toBe(minNat((x) => 8 + 0.1 * x >= 0.07 * (200 + x) - 1e-9));
    expect(num(N, "g3-2")).toBe(Math.max(...range(0, 100).map((n) => 7 * n + 3).filter((v) => 5 * v <= 200)));
    expect(num(N, "g3-3")).toBe(minNat((x) => 200 + 20 * x > 500 - 30 * x));
  });
});

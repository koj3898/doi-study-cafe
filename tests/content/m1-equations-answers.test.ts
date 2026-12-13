import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T43 중1 일차방정식: 양변을 [x 의 계수, 상수항] 분수 쌍으로 두고 정확히 풀어 정답·오답을 확인한다. */
const IDS = ["m.m1.eq.meaning", "m.m1.eq.properties", "m.m1.eq.solve", "m.m1.eq.apply"];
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
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
type Q = [number, number];
const q = (n: number, d = 1): Q => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, Math.abs(d) / g];
};
const qa = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qm = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const qd = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const val = (x: Q) => x[0] / x[1];
/** 일차식 ax + b */
type L = { a: Q; b: Q };
const L = (a: number | Q, b: number | Q = 0): L => ({ a: typeof a === "number" ? q(a) : a, b: typeof b === "number" ? q(b) : b });
const add = (...xs: L[]): L => xs.reduce((s, x) => ({ a: qa(s.a, x.a), b: qa(s.b, x.b) }), L(0, 0));
const scale = (k: number | Q, x: L): L => {
  const kq = typeof k === "number" ? q(k) : k;
  return { a: qm(kq, x.a), b: qm(kq, x.b) };
};
const sub = (x: L, y: L) => add(x, scale(-1, y));
/** 좌변 = 우변 인 일차방정식의 해 */
const solve = (lhs: L, rhs: L): number => {
  const d = sub(lhs, rhs);
  if (d.a[0] === 0) throw new Error("일차방정식 아님");
  return val(qd(q(-d.b[0], d.b[1]), d.a));
};
const solveQ = (lhs: L, rhs: L): Q => {
  const d = sub(lhs, rhs);
  return qd(q(-d.b[0], d.b[1]), d.a);
};
const x = L(1, 0);
const c = (n: number | Q) => L(0, n);

describe("T43 방정식과 항등식", () => {
  const N = "m.m1.eq.meaning";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect([-1, 0, 1, 2].filter((v) => 3 * v - 1 === 5)).toEqual([num(N, "c2")]);
    const isId = (f: (v: number) => boolean) => range(-5, 5).every(f);
    expect(isId((v) => 2 * (v + 1) === 2 * v + 2)).toBe(true);
    expect(isId((v) => 2 * v + 1 === 5)).toBe(false);
    expect(isId((v) => v + 1 === v)).toBe(false);
    expect(choice(N, "c3")).toEqual([0]);
    // 항등식 계수 비교: ax + 6 = 3x + 3b
    expect(num(N, "p1")).toBe(3 + 2);
    expect(num(N, "p2")).toBe(4 * -2);
    expect(num(N, "r1")).toBe(solve(add(c(5000), L(-500)), c(1500)));
    expect(choice(N, "r2")).toEqual([0]);
    expect([1, 2, 3, 4].filter((v) => 2 * v + 3 === 11)).toEqual([num(N, "r3")]);
    expect(2 * 3 - 1).toBe(5);
    expect(choice(N, "a1")).toEqual([0]);
    expect(num(N, "a2") * -2 + 4).toBe(0);
    expect(isId((v) => 3 * v - v === 2 * v)).toBe(true);
    expect(isId((v) => v + v === v * v)).toBe(false);
    expect(choice(N, "a3")).toEqual([0]);
    // 2(x − 3) + a = bx − 1 → b = 2, a = 5
    expect(num(N, "a4")).toBe(5 + 2);
    expect([-1, 0, 1, 2, 3].filter((v) => v * v === 2 * v + 3).reduce((s, v) => s + v, 0)).toBe(num(N, "a5"));
    expect(num(N, "d1")).toBe(2 * 6);
    expect((num(N, "d2") - 2) * -3).toBe(3);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(4 * 3);
    expect(range(1, 20).filter((v) => v * v === 7 * v - 12).reduce((s, v) => s + v, 0)).toBe(num(N, "g1-2"));
    expect(range(1, 20).filter((v) => 5 * v - 2 === 3 * v + 8)).toEqual([num(N, "g1-3")]);
    // a(x − 1) + 3 = 2x + b → a = 2, b = 1
    const ok = (a: number, b: number) => range(-5, 5).every((v) => a * (v - 1) + 3 === 2 * v + b);
    const pairs = range(-10, 10).flatMap((a) => range(-10, 10).filter((b) => ok(a, b)).map((b) => a + b));
    expect(pairs).toEqual([num(N, "g2-1")]);
    expect(range(0, 10).filter((v) => v * (v - 5) === 0).length).toBe(num(N, "g2-2"));
    expect(range(10, 99).filter((v) => Math.floor(v / 10) + (v % 10) === 9 && v % 4 === 0).length).toBe(num(N, "g2-3"));
    const ok31 = (a: number, b: number) => range(-5, 5).every((v) => (a + 1) * v - 4 === 3 * v + (b - 2));
    expect(range(-10, 10).flatMap((a) => range(-10, 10).filter((b) => ok31(a, b)).map((b) => a * b))).toEqual([num(N, "g3-1")]);
    const ok32 = (a: number, b: number) => range(-5, 5).every((v) => a * v + 3 === 2 * v + b);
    expect(range(-10, 10).flatMap((a) => range(-10, 10).filter((b) => ok32(a, b)).map((b) => a + b))).toEqual([num(N, "g3-2")]);
    expect(range(-10, 10).filter((v) => v * v + v === 12).reduce((s, v) => s + v, 0)).toBe(num(N, "g3-3"));
  });
});

describe("T43 등식의 성질", () => {
  const N = "m.m1.eq.properties";
  it("교과 단계", () => {
    for (const id of ["c1", "c2", "d2"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "c3")).toBe(11 - 7);
    expect(num(N, "p1")).toBe(12 / 4);
    expect(num(N, "p2")).toBe(solve(scale(q(1, 2), x), c(-5)));
    expect(num(N, "r1")).toBe(solve(add(L(3), c(2)), c(14)));
    expect(num(N, "r2")).toBe(solve(L(4), c(3600)));
    expect(num(N, "r3")).toBe(solve(add(x, c(250)), c(1000)));
    expect(num(N, "a1")).toBe(solve(L(2, 5), c(17)));
    expect(num(N, "a2")).toBe(solve(L(q(1, 3), -2), c(-4)));
    expect(num(N, "a3")).toBe(solve(L(-2, 5), c(11)));
    expect(wrong(N, "a3")).toEqual([6 / 2]);
    expect(num(N, "a4")).toBe(solve(L(1, 7), c(3)));
    expect(wrong(N, "a4")).toEqual([3 + 7]);
    expect(frac(N, "a5")).toEqual(solveQ(L(4), c(6)));
    expect(num(N, "d1")).toBeCloseTo(solve(L(q(1, 5), 1), c(q(3, 5))), 10);
    // a = 2b 대입: a − 2 = 2b − 2 = 2(b − 1)
    expect(range(-5, 5).every((b) => 2 * b - 2 === 2 * (b - 1))).toBe(true);
    expect(range(-5, 5).every((b) => 2 * b + 2 === 2 * (b + 2))).toBe(false);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(solve(L(3, 5), L(1, 17)));
    expect(num(N, "g1-2")).toBe((12 * 2) / 3);
    expect(num(N, "g1-3")).toBe(solve(scale(3, L(1, 5)), L(5)));
    expect(num(N, "g2-1")).toBe(solve(L(3, 2), L(4, -5)));
    // 3a − 3 = 2a + 3 (a 가 미지수)
    expect(num(N, "g2-2")).toBe(solve(L(3, -3), L(2, 3)));
    // ★ = s▲, ● = t▲: 2s = 3t, 2t = 4
    const t = 4 / 2;
    expect(num(N, "g2-3")).toBe((3 * t) / 2);
    let cnt = 0;
    for (const a of range(1, 9)) for (const b of range(1, 9)) if (a !== b && b % a === 0) cnt++;
    expect(num(N, "g3-1")).toBe(cnt);
    const m = (v: number) => 3 * v - 4;
    expect(range(-50, 50).filter((v) => m(m(v)) === 29)).toEqual([num(N, "g3-2")]);
    const sols = range(-20, 20).flatMap((a) => range(-20, 20).flatMap((b) => range(-20, 20).filter((cc) => a + b === 7 && b + cc === 3 && cc + a === -2).map(() => a)));
    expect(sols).toEqual([num(N, "g3-3")]);
  });
});

describe("T43 일차방정식의 풀이", () => {
  const N = "m.m1.eq.solve";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(choice(N, "c2")).toEqual([0]);
    expect(sub(L(2, -1), L(2, 3)).a).toEqual(q(0));
    expect(num(N, "c3")).toBe(solve(L(3, -7), c(2)));
    expect(num(N, "p1")).toBe(solve(scale(2, L(1, -3)), L(1, 1)));
    expect(wrong(N, "p1")).toEqual([solve(L(2, -3), L(1, 1))]);
    expect(num(N, "p2")).toBe(solve(L(q(3, 10), q(-1, 2)), L(q(1, 10), q(3, 10))));
    expect(num(N, "r1")).toBe(solve(L(q(9, 5), 32), c(50)));
    expect(num(N, "r2")).toBe(solve(add(x, c(3000 * 4)), c(20000)));
    expect(num(N, "r3")).toBe(solve(add(x, c(-15 * 3)), c(-80)));
    expect(num(N, "a1")).toBe(solve(L(5, 3), L(2, -9)));
    expect(wrong(N, "a1")).toEqual([solve(L(3), c(-9 + 3))]);
    expect(num(N, "a2")).toBe(solve(L(q(1, 2), -1), L(q(1, 3))));
    expect(wrong(N, "a2")).toEqual([solve(L(3, -1), L(2))]);
    expect(num(N, "a3")).toBe(solve(sub(scale(3, L(1, 2)), L(1, -4)), c(0)));
    expect(wrong(N, "a3")).toEqual([solve(add(scale(3, L(1, 2)), L(-1, -4)), c(0))]);
    expect(num(N, "a4")).toBe(solve(scale(q(1, 5), L(1, -1)), L(q(1, 4))));
    expect(frac(N, "a5")).toEqual(solveQ(L(4, -3), L(6, 2)));
    // 3x − a = x + 4, x = −1 → a 에 대한 방정식 −3 − a = 3
    expect(num(N, "d1")).toBe(solve(L(-1, -3), c(3)));
    const s = solve(L(2, 1), c(7));
    expect(num(N, "d2")).toBe(solve(L(s, -5), c(1)));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(solve(sub(scale(q(1, 3), L(2, -1)), scale(q(1, 2), L(1, -2))), c(1)));
    expect(num(N, "g1-2")).toBe(solve(sub(x, sub(L(2), sub(c(3), x))), c(7)));
    expect(num(N, "g1-3")).toBe(solve(L(q(6, 5), q(-2, 5)), scale(q(4, 5), L(1, 1))));
    const s2 = solve(L(2, 1), L(3, -4));
    expect(num(N, "g2-1")).toBe(solve(L(-2, 2 * s2), c(3)));
    expect(range(-50, 50).filter((a) => { const v = a + 5; return v >= 1 && v <= 9; }).length).toBe(num(N, "g2-2"));
    expect(num(N, "g2-3")).toBe(solve(scale(q(1, 4), L(1, 1)), add(scale(q(1, 6), L(2, -3)), c(q(1, 3)))));
    expect(range(1, 12).filter((a) => 12 % a === 0).length).toBe(num(N, "g3-1"));
    expect(num(N, "g3-2")).toBe(solve(L(qa(qa(q(1, 2), q(1, 3)), q(1, 4))), c(13)));
    const op = (a: L, b: L) => sub(scale(2, a), b);
    expect(num(N, "g3-3")).toBe(solve(op(op(x, c(3)), c(5)), c(11)));
  });
});

describe("T43 일차방정식의 활용", () => {
  const N = "m.m1.eq.apply";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    const mid = solve(L(3), c(48));
    expect(num(N, "c2")).toBe(mid + 1);
    expect(wrong(N, "c2")).toEqual([mid]);
    expect(num(N, "c3")).toBe(solve(L(2, 7), L(3, -2)));
    expect(num(N, "p1")).toBe(solve(L(1, 42), scale(3, L(1, 12))));
    expect(num(N, "p2")).toBe(solve(add(L(q(1, 4)), L(q(1, 6))), c(q(5, 2))));
    expect(wrong(N, "p2")).toEqual([solve(L(4 + 6), c(2.5))]);
    const snack = solve(add(L(800), scale(1200, L(-1, 10))), c(9600));
    expect(num(N, "r1")).toBe(snack);
    expect(wrong(N, "r1")).toEqual([10 - snack]);
    const st = solve(L(4, 5), L(5, -3));
    expect(num(N, "r2")).toBe(st);
    expect(wrong(N, "r2")).toEqual([4 * st + 5]);
    const h = solve(scale(2, L(2, 5)), c(34));
    expect(num(N, "r3")).toBe(h + 5);
    expect(wrong(N, "r3")).toEqual([h]);
    expect(num(N, "a1")).toBe(solve(L(70 + 50), c(1200)));
    const t = solve(L(80), scale(60, L(1, 10)));
    expect(num(N, "a2")).toBe(t);
    expect(wrong(N, "a2")).toEqual([t + 10]);
    expect(num(N, "a3")).toBe(solve(L(3 - 5, 40), c(16)));
    expect(num(N, "a4")).toBe(solve(L(qa(q(1, 6), q(1, 12))), c(1)));
    const cost = solve(L(q(13, 10), -400), L(q(6, 5)));
    expect(num(N, "a5")).toBe(cost);
    expect(wrong(N, "a5")).toEqual([1.3 * cost]);
    expect(num(N, "d1")).toBe(solve(L(70 - 50), c(600)));
    expect(num(N, "d2")).toBe((1000 + 200) / 40);
  });
  it("영재 트랙", () => {
    const life = add(L(q(1, 6)), L(q(1, 12)), L(q(1, 7)), c(5), L(q(1, 2)), c(4));
    expect(num(N, "g1-1")).toBe(solve(life, x));
    expect(range(0, 20).filter((r) => 4 * r + 2 * (20 - r) === 56)).toEqual([num(N, "g1-2")]);
    expect(range(0, 100).filter((v) => v % 2 === 0 && 3 * v + 6 === 78)).toEqual([num(N, "g1-3")]);
    expect(frac(N, "g2-1")).toEqual(solveQ(L(6), L(q(1, 2), 90)));
    expect(range(1, 50).filter((v) => 2 * (4 * v + 6) === 5 * (v + 6))).toEqual([num(N, "g2-2")]);
    expect(num(N, "g2-3")).toBe(solve(scale(q(6, 100), L(1, 300)), c(24)));
    const twoDigit = range(1, 9).filter((a) => 40 + a === 3 * (10 * a + 4) - 1).map((a) => 10 * a + 4);
    expect(twoDigit).toEqual([num(N, "g3-1")]);
    expect(num(N, "g3-2")).toBeCloseTo(solve(L(q(-1, 4), 1), scale(2, L(q(-1, 3), 1))), 10);
    expect(num(N, "g3-3")).toBe(solve(scale(46, L(1, 600)), scale(30, L(1, 1000))));
  });
});

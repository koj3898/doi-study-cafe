import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { answerOf, range, combinations, product } from "./olympiad-helpers";

/** T260 중3 올림피아드 4층 정답 검증: 손으로 믿지 않고 계산·완전 탐색·좌표로 다시 구한다 */
const node = (id: string) => loadNode(id);
const a = (id: string, pid: string) => answerOf(node(id), pid);
type Pt = [number, number];
const close = (x: number, y: number) => Math.abs(x - y) < 1e-9;
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const angle = (v: Pt, p: Pt, q: Pt) => {
  const u = [p[0] - v[0], p[1] - v[1]];
  const w = [q[0] - v[0], q[1] - v[1]];
  return deg(Math.acos((u[0]! * w[0]! + u[1]! * w[1]!) / (Math.hypot(u[0]!, u[1]!) * Math.hypot(w[0]!, w[1]!))));
};
const isSquare = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((p) => n % p !== 0);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const variance = (xs: number[]) => mean(xs.map((x) => (x - mean(xs)) ** 2));
/** 4층 고르기 문제의 보기 */
const optionsOf = (id: string, pid: string) => {
  const p = node(id).gifted!.tiers.find((t) => t.tier === 4)!.problems.find((x) => x.id === pid)!;
  if (p.answer.kind !== "choice") throw new Error("고르기 문제가 아님");
  return p.answer.options;
};

describe("중3 올림피아드 4층", () => {
  it("1 제곱근과 실수", () => {
    expect(a("m.m3.root.calc", "g4-1")).toBe(range(1, 239).filter((n) => isSquare(240 - n) && 240 - n > 0).length);
    expect(a("m.m3.root.calc", "g4-2")).toBe(range(1, 50).reduce((s, k) => s + Math.floor(Math.sqrt(k) + 1e-12), 0));
    const pairs = combinations(range(1, 98), 2).filter(([x, y]) => Math.abs(Math.sqrt(x!) + Math.sqrt(y!) - Math.sqrt(98)) < 1e-9);
    expect(a("m.m3.root.calc", "g4-3")).toBe(pairs.length);
  });

  it("2 다항식의 곱셈과 인수분해", () => {
    let count = 0;
    for (const x of range(1, 2026)) for (const y of range(1, x - 1)) if (x * x - y * y === 2026) count++;
    expect(a("m.m3.poly.factor-apply", "g4-1")).toBe(count);
    expect(a("m.m3.poly.factor-apply", "g4-2")).toEqual(range(1, 500).filter((n) => isPrime(n * n - 20 * n + 91)));
    // 식이 (x − 2)² + (y + 3)² 와 같은지 여러 점에서 확인하고, 값이 0 인 점을 찾는다
    const f = (x: number, y: number) => x * x + y * y - 4 * x + 6 * y + 13;
    for (const [x, y] of product(range(-5, 5), 2)) expect(f(x!, y!)).toBe((x! - 2) ** 2 + (y! + 3) ** 2);
    const zeros = product(range(-20, 20), 2).filter(([x, y]) => f(x!, y!) === 0);
    expect(zeros).toEqual([[2, -3]]);
    expect(a("m.m3.poly.factor-apply", "g4-3")).toBe(zeros[0]![0]! + zeros[0]![1]!);
  });

  it("3 이차방정식", () => {
    const ks = range(-50, 50).filter((k) => {
      const roots = range(1, 10).filter((x) => x * x - 6 * x + k === 0);
      return roots.length === 2;
    });
    expect(a("m.m3.quad.apply", "g4-1")).toEqual(ks);
    expect(a("m.m3.quad.apply", "g4-2")).toBe(range(2, 50).find((n) => (n - 1) ** 2 + n ** 2 + (n + 1) ** 2 === 245)! + 1);
    const sides = range(1, 16).filter((x) => x * (17 - x) === 60);
    expect(a("m.m3.quad.apply", "g4-3")).toBe(Math.hypot(sides[0]!, 17 - sides[0]!));
  });

  it("4 이차함수", () => {
    const k = (5 + 3) / 4;
    const f = (x: number) => k * (x - 2) ** 2 - 3;
    expect(f(0)).toBe(5);
    // 근을 이분법으로 찾는다
    const root = (lo: number, hi: number) => {
      for (let i = 0; i < 200; i++) {
        const m = (lo + hi) / 2;
        if (Math.sign(f(m)) === Math.sign(f(lo))) lo = m;
        else hi = m;
      }
      return lo;
    };
    expect(a("m.m3.qfunc.expression", "g4-1")).toBeCloseTo((root(2, 10) - root(-10, 2)) ** 2, 9);
    const as = range(-20, 20).filter((t) => {
      const g = (x: number) => x * x - 2 * t * x + t * t + 2 * t - 6;
      const vx = range(-100, 100).reduce((best, x) => (g(x) < g(best) ? x : best), -100);
      return vx === t && g(vx) === -vx;
    });
    expect(as).toEqual([a("m.m3.qfunc.expression", "g4-2")]);
    const areas = range(1, 1999).map((s) => (s / 100) * (40 - (2 * s) / 100));
    expect(a("m.m3.qfunc.expression", "g4-3")).toBeCloseTo(Math.max(...areas), 9);
  });

  it("5 삼각비", () => {
    const sides = range(1, 40).flatMap((p) => range(1, 40).filter((q) => close(p / q, 3 / 4) && close(Math.hypot(p, q), 20)).map((q) => [p, q]));
    expect(a("m.m3.trig.apply", "g4-1")).toBe((sides[0]![0]! * sides[0]![1]!) / 2);
    const h = 20 / (1 / Math.tan(rad(30)) - 1 / Math.tan(rad(60)));
    const values = optionsOf("m.m3.trig.apply", "g4-2").map((o) => (o.includes("sqrt") ? Number(o.match(/\d+/)![0]) * Math.sqrt(3) : Number(o)));
    expect(a("m.m3.trig.apply", "g4-2")).toEqual([values.findIndex((v) => Math.abs(v - h) < 1e-9)]);
    // 평행사변형 꼭짓점을 좌표로 그려 넓이를 잰다
    const A: Pt = [0, 0];
    const B: Pt = [12, 0];
    const D: Pt = [8 * Math.cos(rad(150)), 8 * Math.sin(rad(150))];
    expect(angle(A, B, D)).toBeCloseTo(150);
    expect(a("m.m3.trig.apply", "g4-3")).toBeCloseTo(B[0] * D[1], 9);
  });

  it("6 원의 성질 (좌표로 그려 확인)", () => {
    // 단위원, 접점 A, B 는 ∠AOB = 130°, P 는 x 축 위
    const A: Pt = [Math.cos(rad(65)), Math.sin(rad(65))];
    const B: Pt = [Math.cos(rad(65)), -Math.sin(rad(65))];
    const P: Pt = [1 / Math.cos(rad(65)), 0];
    expect(angle(A, [0, 0], P)).toBeCloseTo(90);
    expect(angle(P, A, B)).toBeCloseTo(50);
    for (const t of [150, 180, 210]) {
      const C: Pt = [Math.cos(rad(t)), Math.sin(rad(t))];
      expect(a("m.m3.circle.apply", "g4-1")).toBeCloseTo(angle(C, A, B), 9);
    }
    const d1 = Math.sqrt(25 ** 2 - 24 ** 2);
    const d2 = Math.sqrt(25 ** 2 - 7 ** 2);
    expect(a("m.m3.circle.apply", "g4-2")).toEqual([Math.abs(d1 - d2), d1 + d2].sort((x, y) => x - y));
    // AB = 9, BC = 11, CA = 8 인 삼각형의 내심을 BC 에 내린 발
    const Bp: Pt = [0, 0];
    const Cp: Pt = [11, 0];
    const ax = (9 ** 2 - 8 ** 2 + 11 ** 2) / (2 * 11);
    const Ap: Pt = [ax, Math.sqrt(81 - ax * ax)];
    expect(dist(Ap, Cp)).toBeCloseTo(8);
    const [la, lb, lc] = [11, 8, 9];
    const ix = (la * Ap[0] + lb * Bp[0] + lc * Cp[0]) / (la + lb + lc);
    expect(a("m.m3.circle.apply", "g4-3")).toBeCloseTo(ix, 9);
  });

  it("7 대푯값과 산포도", () => {
    const v = variance(range(1, 9));
    const want = a("m.m3.stat.standard", "g4-1") as { n: number; d: number };
    expect(v).toBeCloseTo(want.n / want.d, 9);
    // 조건에 맞는 실제 자료를 만들어 합친 분산을 잰다
    const classA = [...Array(5).fill(66), ...Array(5).fill(74)];
    const classB = [...Array(5).fill(74), ...Array(5).fill(86)];
    expect([mean(classA), variance(classA), mean(classB), variance(classB)]).toEqual([70, 16, 80, 36]);
    expect(a("m.m3.stat.standard", "g4-2")).toBe(variance([...classA, ...classB]));
    // 합 50, 제곱의 합 545 인 자료를 실제로 만든다 (정수 자료는 홀짝 때문에 불가능해서 실수로): 10 ± 3, 10 ± √13.5, 10
    const t = Math.sqrt(13.5);
    const found = [13, 7, 10 + t, 10 - t, 10];
    expect(found.reduce((s, x) => s + x, 0)).toBeCloseTo(50, 9);
    expect(found.reduce((s, x) => s + x * x, 0)).toBeCloseTo(545, 9);
    expect(a("m.m3.stat.standard", "g4-3")).toBeCloseTo(Math.sqrt(variance(found)), 9);
  });

  it("8 상관관계", () => {
    const opts = optionsOf("m.m3.corr.interpret", "g4-1");
    expect(a("m.m3.corr.interpret", "g4-1")).toEqual([opts.findIndex((o) => o.includes("원인이라고 말할 수 없다"))]);
    const ys = [2, 4, 5, 7];
    const av = range(-50, 50).filter((t) => t > 7 && mean([...ys, t]) === 2 * mean(range(1, 5)));
    expect(av).toEqual([a("m.m3.corr.interpret", "g4-2")]);
    const pts: Pt[] = [[1, 2], [2, 5], [3, 3], [4, 6], [5, 4], [6, 7]];
    expect(a("m.m3.corr.interpret", "g4-3")).toBe(combinations(pts, 2).filter(([p, q]) => (q![1] - p![1]) / (q![0] - p![0]) > 0).length);
  });
});

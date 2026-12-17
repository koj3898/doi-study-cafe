import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { answerOf, fr, range, permutations, product } from "./olympiad-helpers";

/** T260 중2 올림피아드 4층 정답 검증: 손으로 믿지 않고 계산·완전 탐색·좌표로 다시 구한다 */
const a = (node: string, id: string) => answerOf(loadNode(node), id);
type Pt = [number, number];
const close = (x: number, y: number) => Math.abs(x - y) < 1e-6;
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const triArea = (p: Pt, q: Pt, r: Pt) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
/** 꼭짓점 v 에서 p, q 로 가는 두 선분이 이루는 각 (도) */
const angle = (v: Pt, p: Pt, q: Pt) => {
  const u = [p[0] - v[0], p[1] - v[1]];
  const w = [q[0] - v[0], q[1] - v[1]];
  return (Math.acos((u[0]! * w[0]! + u[1]! * w[1]!) / (Math.hypot(u[0]!, u[1]!) * Math.hypot(w[0]!, w[1]!))) * 180) / Math.PI;
};
/** 직선 p1p2 와 q1q2 의 교점 */
const meet = (p1: Pt, p2: Pt, q1: Pt, q2: Pt): Pt => {
  const d = (p2[0] - p1[0]) * (q2[1] - q1[1]) - (p2[1] - p1[1]) * (q2[0] - q1[0]);
  const t = ((q1[0] - p1[0]) * (q2[1] - q1[1]) - (q1[1] - p1[1]) * (q2[0] - q1[0])) / d;
  return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
};
/** 분모가 2·5 뿐인지 (기약분수 기준) */
const terminates = (n: number, d: number) => {
  let k = fr(n, d).d;
  for (const p of [2, 5]) while (k % p === 0) k /= p;
  return k === 1;
};

describe("중2 올림피아드 4층", () => {
  it("1 유리수와 순환소수", () => {
    expect(a("m.m2.rational.to-frac", "g4-1")).toBe(range(10, 99).filter((x) => terminates(x, 150)).length);
    expect(a("m.m2.rational.to-frac", "g4-2")).toBe(range(2, 50).filter((n) => terminates(1, n)).length);
    // 1 ÷ 7 을 나눗셈으로 100 자리까지 구한다
    let r = 1;
    let sum = 0;
    for (let k = 0; k < 100; k++) {
      r *= 10;
      sum += Math.floor(r / 7);
      r %= 7;
    }
    expect(a("m.m2.rational.to-frac", "g4-3")).toBe(sum);
  });

  it("2 식의 계산", () => {
    expect(a("m.m2.expr.mixed", "g4-1")).toBe((BigInt(2) ** BigInt(10) * BigInt(5) ** BigInt(13)).toString().length);
    let last = 1;
    for (let k = 0; k < 2026; k++) last = (last * 3) % 10;
    expect(a("m.m2.expr.mixed", "g4-2")).toBe(last);
    expect(a("m.m2.expr.mixed", "g4-3")).toBe(range(1, 30).find((x) => 2 ** x + 2 ** (x + 1) + 2 ** (x + 2) === 448));
  });

  it("3 일차부등식", () => {
    const as = range(-30, 30).filter((k) => range(1, 100).filter((x) => 2 * x - k <= 5).length === 3);
    expect(a("m.m2.ineq.apply", "g4-1")).toEqual(as);
    expect(a("m.m2.ineq.apply", "g4-2")).toBe(range(0, 10).find((x) => 5 * x - 2 * (10 - x) >= 30));
    const taxiA = (x: number) => 3000 + 1200 * (x - 2);
    const taxiB = (x: number) => 4800 + 900 * (x - 3);
    expect(taxiA(5)).toBe(taxiB(5));
    expect(a("m.m2.ineq.apply", "g4-3")).toBe(range(4, 100).find((x) => taxiB(x) < taxiA(x)));
  });

  it("4 연립일차방정식", () => {
    const triples = product(range(-30, 30), 3).filter(([p, q, s]) => {
      const sums = [p! + q!, q! + s!, s! + p!].sort((x, y) => x - y);
      return sums[0] === 17 && sums[1] === 21 && sums[2] === 24;
    });
    expect(new Set(triples.map((t) => Math.max(...t))).size).toBe(1);
    expect(a("m.m2.system.apply", "g4-1")).toBe(Math.max(...triples[0]!));
    // 바꾼 식 bx + ay = 8, ax − by = 1 에 (2, 1)
    const ab = product(range(-20, 20), 2).filter(([p, q]) => 2 * q! + p! === 8 && 2 * p! - q! === 1);
    expect(ab).toEqual([[2, 3]]);
    const [p, q] = ab[0]!;
    // 처음 식 px + qy = 8, qx − py = 1 을 크라메르 공식으로
    const det = p! * -p! - q! * q!;
    const x = fr(8 * -p! - q! * 1, det);
    const y = fr(p! * 1 - q! * 8, det);
    expect(p! * (x.n / x.d) + q! * (y.n / y.d)).toBeCloseTo(8);
    expect(q! * (x.n / x.d) - p! * (y.n / y.d)).toBeCloseTo(1);
    expect(a("m.m2.system.apply", "g4-2")).toEqual(fr(x.n * y.d + y.n * x.d, x.d * y.d));
    expect(a("m.m2.system.apply", "g4-3")).toBe(product(range(1, 100), 2).filter(([u, v]) => 3 * u! + 5 * v! === 100).length);
  });

  it("5 일차함수", () => {
    expect(a("m.m2.func.relation", "g4-1")).toBe(product(range(-5, 15), 2).filter(([x, y]) => x! >= 0 && y! >= 0 && x! + 2 * y! <= 12).length);
    const as = range(-30, 30).filter((k) => k !== 0 && k !== -1 && Number.isInteger(6 / (k + 1)) && 6 / (k + 1) > 0);
    expect(a("m.m2.func.relation", "g4-2")).toEqual(as);
    // ax − y = 3 의 기울기 a. 앞 두 직선 기울기 2, −1, 교점 (2, 3)
    const cross = meet([0, -1], [1, 1], [0, 5], [1, 4]);
    expect(cross).toEqual([2, 3]);
    const bad = range(-20, 20).filter((k) => k === 2 || k === -1 || k * cross[0] - cross[1] === 3);
    expect(a("m.m2.func.relation", "g4-3")).toEqual(bad);
  });

  it("6 삼각형과 사각형의 성질 (좌표로 그려 확인)", () => {
    // AB = AC = 1, 꼭지각 x°. AC 위 D 를 AD = BD 가 되게 잡고 BD = BC 인 x 를 찾는다
    const apex = range(1, 179).filter((x) => {
      const t = (x * Math.PI) / 180;
      const A: Pt = [0, 0];
      const B: Pt = [Math.sin(t / 2), -Math.cos(t / 2)];
      const C: Pt = [-Math.sin(t / 2), -Math.cos(t / 2)];
      // D = A + s(C − A), |D − A| = |D − B| 에서 s = 1 / (2 cos x)
      const s = 1 / (2 * Math.cos(t));
      // D 는 꼭짓점 C 가 아닌 점이라 s < 1 (정삼각형이면 D = C)
      if (s <= 0 || s >= 1 - 1e-9) return false;
      const D: Pt = [s * C[0], s * C[1]];
      return close(dist(A, D), dist(B, D)) && close(dist(B, D), dist(B, C));
    });
    expect(apex).toEqual([a("m.m2.quad.properties", "g4-1")]);
    // ∠A = 70°, ∠B = 50°, ∠C = 60° 인 삼각형
    const B: Pt = [0, 0];
    const C: Pt = [1, 0];
    const A = meet(B, [Math.cos((50 * Math.PI) / 180), Math.sin((50 * Math.PI) / 180)], C, [1 - Math.cos((60 * Math.PI) / 180), Math.sin((60 * Math.PI) / 180)]);
    expect(angle(A, B, C)).toBeCloseTo(70);
    const [la, lb, lc] = [dist(B, C), dist(C, A), dist(A, B)];
    const I: Pt = [(la * A[0] + lb * B[0] + lc * C[0]) / (la + lb + lc), (la * A[1] + lb * B[1] + lc * C[1]) / (la + lb + lc)];
    // 외심: BC 의 수직이등분선 x = 0.5 위에서 OA = OB
    const oy = (A[0] ** 2 + A[1] ** 2 - A[0]) / (2 * A[1]);
    const O: Pt = [0.5, oy];
    expect(dist(O, A)).toBeCloseTo(dist(O, B));
    expect(a("m.m2.quad.properties", "g4-2")).toBe(Math.round(angle(O, B, C) - angle(I, B, C)));
    // 넓이 60 인 평행사변형, △PAB = 13, △PBC = 19 인 P
    const [PA, PB, PC, PD]: Pt[] = [[0, 0], [10, 0], [13, 6], [3, 6]];
    const py = 2.6;
    let lo = py / 2;
    let hi = 10 + py / 2;
    for (let k = 0; k < 100; k++) {
      const mid = (lo + hi) / 2;
      if (triArea([mid, py], PB, PC) > 19) lo = mid;
      else hi = mid;
    }
    const P: Pt = [lo, py];
    expect(triArea(P, PA, PB)).toBeCloseTo(13);
    expect(triArea(P, PB, PC)).toBeCloseTo(19);
    expect(a("m.m2.quad.properties", "g4-3")).toBe(Math.round(triArea(P, PC, PD)));
  });

  it("7 도형의 닮음 (좌표로 그려 확인)", () => {
    const [A, D, B, C]: Pt[] = [[1, 4], [7, 4], [0, 0], [14, 0]];
    const O = meet(A, C, B, D);
    const P = meet(A, B, O, [O[0] + 1, O[1]]);
    const Q = meet(D, C, O, [O[0] + 1, O[1]]);
    const pq = a("m.m2.sim.apply", "g4-1") as { n: number; d: number };
    expect(dist(P, Q)).toBeCloseTo(pq.n / pq.d);
    const ad = range(1, 11).find((d) => 5 * d * d === 4 * (144 - d * d))!;
    expect(a("m.m2.sim.apply", "g4-2")).toBe(12 - ad);
    // 꼭짓점 (0, 0), (10, 0), (0, 15). 정사각형 맞은 꼭짓점 (x, x) 가 빗변 x/10 + y/15 = 1 위
    const side = range(1, 100).map((k) => k / 10).find((x) => close(x / 10 + x / 15, 1));
    expect(a("m.m2.sim.apply", "g4-3")).toBe(side);
  });

  it("8 피타고라스 정리", () => {
    const tris = new Set<string>();
    for (const x of range(1, 200)) for (const y of range(x, 200)) {
      const z = Math.round(Math.hypot(x, y));
      if (z * z === x * x + y * y && [x, y, z].includes(12)) tris.add(`${x},${y},${z}`);
    }
    expect(a("m.m2.pyth.distance", "g4-1")).toBe(tris.size);
    // PA = 3, PB = 4, PC = 5 가 되는 직사각형을 실제로 만든다: P(√5, 2)
    const P: Pt = [Math.sqrt(5), 2];
    const A: Pt = [0, 0];
    const B: Pt = [Math.sqrt(5) + Math.sqrt(12), 0];
    const top = 2 + Math.sqrt(13);
    const C: Pt = [B[0], top];
    const D: Pt = [0, top];
    expect([dist(P, A), dist(P, B), dist(P, C)].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([3, 4, 5]);
    expect(a("m.m2.pyth.distance", "g4-2")).toBe(Math.round(dist(P, D) ** 2));
    // 10, 17, 21: 헤론 공식
    const s = (10 + 17 + 21) / 2;
    expect(a("m.m2.pyth.distance", "g4-3")).toBe(Math.sqrt(s * (s - 10) * (s - 17) * (s - 21)));
  });

  it("9 경우의 수와 확률", () => {
    const dice = product(range(1, 6), 2);
    expect(a("m.m2.prob.calc", "g4-1")).toEqual(fr(dice.filter(([x, y]) => Math.abs(x! - y!) >= 2).length, 36));
    const nums = permutations(range(0, 4), 3).filter((d) => d[0] !== 0).map((d) => d[0]! * 100 + d[1]! * 10 + d[2]!);
    expect(new Set(nums).size).toBe(48);
    expect(a("m.m2.prob.calc", "g4-2")).toBe(nums.filter((n) => n % 3 === 0).length);
    const coins = product(["H", "T"], 4).map((s) => s.join(""));
    expect(a("m.m2.prob.calc", "g4-3")).toEqual(fr(coins.filter((s) => s.includes("HH")).length, 16));
  });
});

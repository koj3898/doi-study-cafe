import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { answerOf, fr, Fr, range, combinations, divisorCount, gcd } from "./olympiad-helpers";

/** T60 중1 올림피아드 4층 정답 검증 */
const a = (node: string, id: string) => answerOf(loadNode(node), id);

describe("중1 올림피아드 4층", () => {
  it("1 소인수분해", () => {
    expect(a("m.m1.prime.gcd-lcm", "g4-1")).toBe(range(1, 5000).find((n) => divisorCount(n) === 12));
    const pairs = range(1, 180).flatMap((x) => range(x, 180).filter((y) => gcd(x, y) === 12 && (x * y) / 12 === 180).map((y) => x + y));
    expect(a("m.m1.prime.gcd-lcm", "g4-2")).toBe(Math.min(...pairs));
    let f = BigInt(1);
    for (const k of range(1, 30)) f *= BigInt(k);
    const s = f.toString();
    expect(a("m.m1.prime.gcd-lcm", "g4-3")).toBe(s.length - s.replace(/0+$/, "").length);
  });

  it("2 정수와 유리수", () => {
    expect(a("m.m1.int.mixed", "g4-1")).toBe(range(1, 100).reduce((s, k) => s + (k % 2 ? k : -k), 0));
    expect(a("m.m1.int.mixed", "g4-2")).toBe(Math.min(...range(-50, 50).map((x) => Math.abs(x - 3) + Math.abs(x + 5))));
    const sums = combinations(range(-12, 12), 3).filter(([x, y, z]) => x! * y! * z! === -12).map((t) => t[0]! + t[1]! + t[2]!);
    expect(a("m.m1.int.mixed", "g4-3")).toBe(Math.max(...sums) - Math.min(...sums));
  });

  it("3 문자의 사용과 식", () => {
    // 일차식을 [계수, 상수] 로 계산
    type L = [number, number];
    const sub = (p: L, q: L): L => [p[0] - q[0], p[1] - q[1]];
    const r = sub([3, 0], sub([2, 0], sub([1, 0], [4, -5])));
    expect(a("m.m1.expr.linear-calc", "g4-1")).toBe(r[0] + r[1]);
    const orig: L = [5 + 2, 1 - 3];
    const right: L = [orig[0] + 2, orig[1] - 3];
    expect(a("m.m1.expr.linear-calc", "g4-2")).toBe(right[0] * right[1]);
    expect(a("m.m1.expr.linear-calc", "g4-3")).toBe(range(-99, 199).filter((n) => n % 2 !== 0 && 3 * n + 6 === 159).map((n) => n + 4)[0]);
  });

  it("4 일차방정식", () => {
    expect(a("m.m1.eq.apply", "g4-1")).toBe(range(1, 2000).find((L) => 40 * (L + 300) === 20 * (L + 800)));
    // 4시 x분: 6x − (120 + x/2) = 180 → x = 300 ÷ 5.5
    expect(a("m.m1.eq.apply", "g4-2")).toEqual(Fr.div(fr(300), fr(11, 2)));
    const rate = Fr.sub(Fr.add(fr(1, 3), fr(1, 6)), fr(1, 4));
    expect(a("m.m1.eq.apply", "g4-3")).toEqual(Fr.div(fr(1), rate).n);
  });

  it("5 좌표평면과 그래프", () => {
    expect(a("m.m1.coord.inverse", "g4-1")).toBe(range(-30, 30).filter((x) => x !== 0 && 24 % x === 0).length);
    const tri = (p: number[], q: number[], r: number[]) => Math.abs((q[0]! - p[0]!) * (r[1]! - p[1]!) - (r[0]! - p[0]!) * (q[1]! - p[1]!)) / 2;
    expect(a("m.m1.coord.inverse", "g4-2")).toBe(tri([0, 0], [2, 6], [4, 12 / 4]));
    const xs = range(-10, 10).filter((x) => x !== 0 && 2 * x * x === 18);
    expect(xs).toEqual([-3, 3]);
    expect(a("m.m1.coord.inverse", "g4-3")).toBe(tri([3, 6], [-3, -6], [3, 0]));
  });

  it("6 기본 도형", () => {
    const lines = combinations(range(0, 5), 2).filter(([i, j]) => !(i! < 3 && j! < 3)).length;
    expect(a("m.m1.fig.parallel", "g4-1")).toBe(lines);
    expect(a("m.m1.fig.parallel", "g4-2")).toBe(Math.abs(20 * 6 - (2 * 30 + 20 * 0.5)));
    // 직선 4개 → 반직선 8개. 일직선이 아닌 두 반직선이 180° 미만 각 하나, 맞꼭지각끼리 둘씩 짝
    const dirs = [0, 50, 110, 150].flatMap((d) => [d, d + 180]);
    const angles = combinations(dirs, 2).filter(([p, q]) => Math.abs(q! - p!) % 360 !== 180).length;
    expect(a("m.m1.fig.parallel", "g4-3")).toBe(angles / 2);
  });

  it("7 작도와 합동", () => {
    const tris = range(1, 15).flatMap((x) => range(x, 15).flatMap((y) => range(y, 15).filter((z) => x + y + z === 15 && x + y > z)));
    expect(a("m.m1.cong.congruence", "g4-1")).toBe(tris.length);
    expect(a("m.m1.cong.congruence", "g4-2")).toBe(combinations(range(1, 7), 3).filter(([x, y, z]) => x! + y! > z!).length);
    // 좌표로 확인: A(0,4) B(0,0) C(4,0) D(4,4), BE = CF = t → AE·BF = 0
    for (const t of [1, 2, 3]) {
      const AE = [t - 0, 0 - 4];
      const BF = [4 - 0, t - 0];
      expect(AE[0]! * BF[0]! + AE[1]! * BF[1]!).toBe(0);
    }
    expect(a("m.m1.cong.congruence", "g4-3")).toBe(90);
  });

  it("8 평면도형의 성질", () => {
    const n = range(3, 100).find((k) => 180 * (k - 2) === 1980)!;
    expect(a("m.m1.poly.angles", "g4-1")).toBe((n * (n - 3)) / 2);
    expect(a("m.m1.poly.angles", "g4-2")).toBe(range(3, 100).find((k) => 4 * (360 / k) === 180 - 360 / k));
    // 정오각별: 꼭짓점 각 = 180 − 2 × (정오각형 외각 72°) = 36°
    expect(a("m.m1.poly.angles", "g4-3")).toBe(5 * (180 - 2 * 72));
  });

  it("9 입체도형의 성질 (π 의 계수)", () => {
    expect(a("m.m1.solid.pyramid-sphere", "g4-1")).toBe(9 * 6 - (4 / 3) * 27);
    const count = (6 / 2) ** 3;
    expect(a("m.m1.solid.pyramid-sphere", "g4-2")).toBe(count * 4 * 2 * 2 - 4 * 6 * 6);
    expect(a("m.m1.solid.pyramid-sphere", "g4-3")).toBe(6 ** 3 - 8 * ((1 / 3) * ((3 * 3) / 2) * 3));
  });

  it("10 자료의 정리와 해석", () => {
    expect(a("m.m1.stat.relative", "g4-1")).toBe((30 * 0.4 + 20 * 0.35) / 50);
    let best = 0;
    for (const x1 of range(1, 30)) for (const x2 of range(x1, 30)) for (const x4 of range(7, 30)) for (const x5 of range(x4, 30)) {
      const d = [x1, x2, 7, x4, x5];
      if (x2 > 7 || d.reduce((s, x) => s + x, 0) !== 30) continue;
      const freq = new Map<number, number>();
      for (const x of d) freq.set(x, (freq.get(x) ?? 0) + 1);
      const top = Math.max(...freq.values());
      const modes = [...freq].filter(([, c]) => c === top).map(([v]) => v);
      if (top >= 2 && modes.length === 1 && modes[0] === 8) best = Math.max(best, x1);
    }
    expect(a("m.m1.stat.relative", "g4-2")).toBe(best);
    const xs = range(-500, 1000).map((k) => k / 10).filter((x) => {
      const med = [3, 5, 7, 9, x].sort((p, q) => p - q)[2]!;
      return Math.abs((24 + x) / 5 - med) < 1e-9;
    });
    expect(a("m.m1.stat.relative", "g4-3")).toEqual(xs);
  });
});

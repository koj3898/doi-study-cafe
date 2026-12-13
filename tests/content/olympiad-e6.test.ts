import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { answerOf, fr, Fr, range, permutations, product, gcd } from "./olympiad-helpers";

/** T60 초6 올림피아드 4층 정답 검증 */
const a = (node: string, id: string) => answerOf(loadNode(node), id);
/** p/q 를 소수로 나타낼 때 소수점 아래 숫자들 */
const decimals = (p: number, q: number, k: number) => {
  let r = p % q;
  return range(1, k).map(() => { r *= 10; const d = Math.floor(r / q); r %= q; return d; });
};

describe("초6 올림피아드 4층", () => {
  it("1 분수의 나눗셈", () => {
    expect(a("m.e6.fdiv.by-whole", "g4-1")).toBe(range(1, 100).filter((n) => Fr.div(fr(7, 8), fr(n)).n === 1).length);
    expect(a("m.e6.fdiv.by-whole", "g4-2")).toEqual(Fr.div(Fr.div(fr(24, 5), fr(6)), fr(6)));
    const x = Fr.div(fr(13, 18), Fr.add(Fr.add(fr(1, 2), fr(1, 3)), fr(1, 4)));
    expect(a("m.e6.fdiv.by-whole", "g4-3")).toEqual(x);
  });

  it("2 각기둥과 각뿔", () => {
    expect(a("m.e6.solid.nets", "g4-1")).toBe(range(3, 50).filter((n) => 3 * n + 2 * n === 50).map((n) => n + 2)[0]);
    const sols = product(range(3, 30), 2).filter(([n, m]) => n! + 2 + m! + 1 === 20 && 2 * n! + m! + 1 === 27);
    expect(sols.length).toBe(1);
    expect(a("m.e6.solid.nets", "g4-2")).toBe(3 * sols[0]![0]! + 2 * sols[0]![1]!);
    // 최단 경로: 가로 2, 세로 1, 높이 1 칸 이동 순서의 가짓수
    const orders = new Set(permutations(["x", "x", "y", "z"]).map((p) => p.join("")));
    expect(a("m.e6.solid.nets", "g4-3")).toBe(orders.size);
  });

  it("3 소수의 나눗셈", () => {
    const d = decimals(1, 7, 50);
    expect(a("m.e6.ddiv.whole-whole", "g4-1")).toBe(d[49]);
    expect(a("m.e6.ddiv.whole-whole", "g4-2")).toBe(d.reduce((s, x) => s + x, 0));
    const places = (n: number) => range(0, 10).find((k) => (n * 10 ** k) % 40 === 0)!;
    expect(a("m.e6.ddiv.whole-whole", "g4-3")).toBe(range(1, 100).filter((n) => places(n) === 3).length);
  });

  it("4 비와 비율", () => {
    expect(a("m.e6.ratio.percent", "g4-1")).toBe(range(1, 100000).find((c) => (c * 130 * 80) / 10000 - c === 400));
    expect(a("m.e6.ratio.percent", "g4-2")).toBe(range(0, 2000).find((w) => 30 * 100 === 6 * (300 + w)));
    expect(a("m.e6.ratio.percent", "g4-3")).toBe((100 * 125 * 80) / 10000);
  });

  it("5 여러 가지 그래프", () => {
    expect(a("m.e6.graph.choose", "g4-1")).toBe(range(1, 2000).find((t) => (t * 40 * 60) / 10000 === 48));
    expect(a("m.e6.graph.choose", "g4-2")).toBe((76 * 50 - 70 * 30) / 20);
    const boys = range(0, 600).find((b) => 110 * b + 95 * (600 - b) === 61500)!;
    expect(a("m.e6.graph.choose", "g4-3")).toBe((boys * 110) / 100);
  });

  it("6 직육면체의 부피와 겉넓이", () => {
    const g = gcd(gcd(12, 18), 30);
    expect(a("m.e6.cuboid.unit", "g4-1")).toBe((12 / g) * (18 / g) * (30 / g));
    const l = range(1, 1000).find((k) => k % 6 === 0 && k % 4 === 0 && k % 9 === 0)!;
    expect(a("m.e6.cuboid.unit", "g4-2")).toBe((l / 6) * (l / 4) * (l / 9));
    const areas = product(range(1, 24), 3).filter(([x, y, z]) => x! * y! * z! === 24).map(([x, y, z]) => 2 * (x! * y! + y! * z! + x! * z!));
    expect(a("m.e6.cuboid.unit", "g4-3")).toBe(Math.min(...areas));
  });

  it("7 분수의 나눗셈 확장", () => {
    const v = Fr.add(fr(1), Fr.div(fr(1), Fr.add(fr(2), Fr.div(fr(1), Fr.add(fr(3), fr(1, 4))))));
    expect(a("m.e6.fdiv.by-fraction", "g4-1")).toEqual(v);
    const left = Fr.sub(fr(1), Fr.mul(fr(2), Fr.add(fr(1, 6), fr(1, 9))));
    expect(a("m.e6.fdiv.by-fraction", "g4-2")).toBe(Fr.div(left, fr(1, 9)).n);
    let best: Fr | undefined;
    for (const d of range(1, 60)) for (const n of range(1, 300)) {
      const x = fr(n, d);
      if (Fr.div(x, fr(3, 4)).d === 1 && Fr.div(x, fr(5, 6)).d === 1 && (!best || Fr.lt(x, best))) best = x;
    }
    expect(a("m.e6.fdiv.by-fraction", "g4-3")).toEqual(best);
  });

  it("8 소수의 나눗셈 확장", () => {
    // 10배 해서 정수로: 157 ÷ 12
    expect(a("m.e6.ddiv.round-remainder", "g4-1")).toBe((157 % 12) / 10);
    expect(a("m.e6.ddiv.round-remainder", "g4-2")).toBe(range(1, 99).filter((k) => 2 * k >= 17 * 7 && 2 * k < 19 * 7).length);
    expect(a("m.e6.ddiv.round-remainder", "g4-3")).toBe(decimals(20, 7, 2026)[2025]);
  });

  it("9 공간과 입체", () => {
    const views = (h: number[], n: number) => ({
      front: range(0, n - 1).map((c) => Math.max(...range(0, n - 1).map((r) => h[r * n + c]!))),
      side: range(0, n - 1).map((r) => Math.max(...range(0, n - 1).map((c) => h[r * n + c]!))),
    });
    const full3 = product([1, 2, 3], 9).filter((h) => { const v = views(h, 3); return v.front.every((x) => x === 3) && v.side.every((x) => x === 3); });
    expect(a("m.e6.space.from-views", "g4-1")).toBe(Math.min(...full3.map((h) => h.reduce((s, x) => s + x, 0))));
    const full2 = product([1, 2], 16).filter((h) => { const v = views(h, 4); return v.front.every((x) => x === 2) && v.side.every((x) => x === 2); });
    const sums = full2.map((h) => h.reduce((s, x) => s + x, 0));
    expect(a("m.e6.space.from-views", "g4-2")).toBe(Math.max(...sums) - Math.min(...sums));
    const left = product([0, 1, 2], 3).filter(([x, y, z]) => !((x === 1 && y === 1) || (y === 1 && z === 1) || (x === 1 && z === 1))).length;
    expect(a("m.e6.space.from-views", "g4-3")).toBe(left);
  });

  it("10 비례식과 비례배분", () => {
    expect(a("m.e6.prop.distribute", "g4-1")).toBe((7000 * 15) / (8 + 12 + 15));
    expect(8 / 12).toBeCloseTo(2 / 3);
    expect(12 / 15).toBeCloseTo(4 / 5);
    expect(a("m.e6.prop.distribute", "g4-2")).toBe(range(1, 10000).filter((k) => 5 * (5 * k - 1200) === 3 * (3 * k + 1200)).map((k) => 5 * k)[0]);
    // 3시 m분: 긴바늘 6m°, 짧은바늘 90 + m/2 °
    expect(a("m.e6.prop.distribute", "g4-3")).toEqual(Fr.div(fr(90), fr(11, 2)));
  });

  it("11 원의 넓이", () => {
    expect(a("m.e6.circle.composite", "g4-1")).toBeCloseTo(10 * 10 * 3.14 - (20 * 20) / 2, 9);
    expect(a("m.e6.circle.composite", "g4-2")).toBeCloseTo((2 * (10 * 10 * 3.14)) / 4 - 100, 9);
    expect(a("m.e6.circle.composite", "g4-3")).toBeCloseTo(2 * 6 + 2 * 1 * 3.14, 9);
  });

  it("12 원기둥, 원뿔, 구", () => {
    const surface = (r: number, h: number) => 2 * r * r * 3.14 + 2 * r * 3.14 * h;
    expect(a("m.e6.round.cone-sphere", "g4-1")).toBeCloseTo(Math.abs(surface(12, 8) - surface(8, 12)), 9);
    expect(a("m.e6.round.cone-sphere", "g4-2")).toBe((360 * (2 * 5)) / (2 * 15));
    expect(a("m.e6.round.cone-sphere", "g4-3")).toBeCloseTo(6 * 3.14 * 18, 9);
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T47 중1 평면도형의 성질: 대각선·교점·삼각형은 완전 탐색, 각은 좌표로 다시 재고, 길이·넓이는 π 의 계수로 다시 계산한다. */
const IDS = ["m.m1.poly.diagonal", "m.m1.poly.angles", "m.m1.circle.sector", "m.m1.circle.measure"];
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
const C = (n: number, k: number): number => (k === 0 ? 1 : (C(n - 1, k - 1) * n) / k);
const diag = (n: number) => (n * (n - 3)) / 2;
const interior = (n: number) => 180 * (n - 2);
const findN = (ok: (n: number) => boolean) => range(3, 100).filter(ok);

type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const len = (a: V) => Math.hypot(a[0], a[1]);
const ang = (p: V, o: V, q: V) => {
  const u = sub(p, o), v = sub(q, o);
  return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v))) * 180) / Math.PI;
};
const onCircle = (deg: number, r = 1): V => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
/** 두 직선 p1p2, p3p4 의 교점 */
const meet = (p1: V, p2: V, p3: V, p4: V): V => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
/** 정n각형 꼭짓점 (볼록 다각형 대표) */
const regular = (n: number): V[] => range(0, n - 1).map((k) => onCircle(90 + (360 * k) / n));
/** 볼록 다각형(세 대각선이 한 점에서 만나지 않음)의 대각선과 안쪽 교점을 꼭짓점 번호로 직접 센다. */
const crossings = (n: number) => {
  let k = 0;
  const ds: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) ds.push([i, j]);
  const inside = (a: number, b: number, x: number) => (a < x && x < b);
  for (let s = 0; s < ds.length; s++) for (let t = s + 1; t < ds.length; t++) {
    const [a, b] = ds[s], [c, d] = ds[t];
    // 볼록 다각형에서 두 대각선은 끝점이 번갈아 놓일 때 안쪽에서 만난다
    if (inside(a, b, c) !== inside(a, b, d) && ![a, b].includes(c) && ![a, b].includes(d)) k++;
  }
  return { diagonals: ds.length, crossings: k };
};

describe("T47 다각형과 대각선", () => {
  const N = "m.m1.poly.diagonal";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(6 - 3);
    expect(num(N, "c2")).toBe(diag(6));
    expect(wrong(N, "c2")).toEqual([6 * 3, C(6, 2)]);
    expect(num(N, "c3")).toBe(180 - 110);
    expect(num(N, "p1")).toBe(diag(8));
    expect(wrong(N, "p1")).toEqual([8 * 5, C(8, 2)]);
    expect(num(N, "p2")).toBe(findN((n) => n - 3 === 7)[0]);
    expect(num(N, "r1")).toBe(diag(7));
    expect(num(N, "r2")).toBe(diag(5));
    expect(num(N, "r3")).toBe(diag(6));
    expect([num(N, "a1")]).toEqual(findN((n) => diag(n) === 35));
    expect(num(N, "a2")).toBe(12 - 2);
    expect([num(N, "a3")]).toEqual(findN((n) => diag(n) === 2 * n));
    expect(num(N, "a4")).toBe(diag(9));
    expect(choice(N, "a5")).toEqual([0]);
    expect([num(N, "d1")]).toEqual(findN((n) => n - 3 + (n - 2) === 13));
    expect(num(N, "d2")).toBe(crossings(7).crossings);
  });
  it("영재 트랙", () => {
    expect([num(N, "g1-1")]).toEqual(findN((n) => diag(n) === 44));
    expect(num(N, "g1-2")).toBe(C(6, 3));
    expect([num(N, "g1-3")]).toEqual(findN((n) => diag(n) === n));
    expect(num(N, "g2-1")).toBe(crossings(6).crossings);
    expect(crossings(6).crossings).toBe(C(6, 4));
    // 볼록 n각형 안의 부분 수 = 1 + 대각선 수 + 교점 수 (오일러 공식)
    const regions = (n: number) => 1 + crossings(n).diagonals + crossings(n).crossings;
    expect(num(N, "g2-2")).toBe(regions(5));
    expect([num(N, "g2-3")]).toEqual(findN((n) => diag(n) - n === 25));
    // 십각형 꼭짓점 삼각형 중 변(이웃 꼭짓점)을 하나도 안 가진 것
    let noSide = 0;
    const adj = (i: number, j: number) => Math.abs(i - j) === 1 || Math.abs(i - j) === 9;
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) if (!adj(i, j) && !adj(j, k) && !adj(i, k)) noSide++;
    expect(num(N, "g3-1")).toBe(noSide);
    expect(num(N, "g3-2")).toBe(regions(6));
    expect(num(N, "g3-3")).toBe(crossings(8).crossings);
  });
});

describe("T47 다각형의 내각과 외각", () => {
  const N = "m.m1.poly.angles";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(180 - 50 - 60);
    expect(num(N, "c2")).toBe(40 + 75);
    expect(num(N, "c3")).toBe(interior(5));
    expect(wrong(N, "c3")).toEqual([180 * 5]);
    expect(num(N, "p1")).toBe(interior(6) / 6);
    expect(num(N, "p2")).toBe(interior(10) + 360 - interior(10));
    expect(wrong(N, "p2")).toEqual([interior(10), 180 * 10]);
    expect(num(N, "r1")).toBe(interior(5) / 5);
    expect(num(N, "r2")).toBe(360 / (interior(6) / 6));
    expect(num(N, "r3")).toBe(360 / 8);
    expect([num(N, "a1")]).toEqual(findN((n) => interior(n) === 1260));
    expect(num(N, "a2")).toBe(360 / 24);
    expect([num(N, "a3")]).toEqual(findN((n) => interior(n) / n === 4 * (360 / n)));
    expect(num(N, "a4")).toBe(360 - 80 - 95 - 110);
    expect(num(N, "a5")).toBe(120 - 45);
    // 별(오각형 대각선)의 꼭짓점 각: 정오각형으로 재기
    const p = regular(5);
    const star = range(0, 4).reduce((s, k) => s + ang(p[(k + 2) % 5], p[k], p[(k + 3) % 5]), 0);
    expect(num(N, "d1")).toBeCloseTo(star, 6);
    const n140 = findN((n) => interior(n) / n === 140)[0];
    expect(num(N, "d2")).toBe(diag(n140));
  });
  it("영재 트랙", () => {
    expect([num(N, "g1-1")]).toEqual(findN((n) => interior(n) + 360 === 1800));
    expect(num(N, "g1-2")).toBe(diag(findN((n) => interior(n) / n === 150)[0]));
    expect(num(N, "g1-3")).toBe((180 / 9) * 4);
    // 정오각형 ABCDE 에서 AC 와 BD 가 만나는 작은 각
    const [A, B, Cc, D] = regular(5);
    const X = meet(A, Cc, B, D);
    const t = ang(A, X, B);
    expect(num(N, "g2-1")).toBeCloseTo(Math.min(t, 180 - t), 6);
    expect([num(N, "g2-2")]).toEqual(findN((n) => interior(n) / n - 360 / n === 100));
    expect(num(N, "g2-3")).toBe(findN((n) => 360 % (180 - 360 / n) === 0).length);
    // 삼각형 A=60°, B=70°, C=50° 를 좌표로 그려 이등분선 교점을 잰다
    const Bp: V = [0, 0], Cp: V = [1, 0];
    const Ap = meet(Bp, onCircle(70), Cp, [1 + Math.cos((130 * Math.PI) / 180), Math.sin((130 * Math.PI) / 180)]);
    expect(ang(Bp, Ap, Cp)).toBeCloseTo(60, 6);
    const I = meet(Bp, onCircle(35), Cp, [1 + Math.cos((155 * Math.PI) / 180), Math.sin((155 * Math.PI) / 180)]);
    expect(num(N, "g3-1")).toBeCloseTo(ang(Bp, I, Cp), 6);
    // 외각 이등분선: B 의 외각(180° 방향과 BA 70° 사이) → 125°, C 의 외각(0° 방향과 CA 130° 사이) → 65°
    const E = meet(Bp, onCircle(125), Cp, [1 + Math.cos((65 * Math.PI) / 180), Math.sin((65 * Math.PI) / 180)]);
    expect(num(N, "g3-2")).toBeCloseTo(ang(Bp, E, Cp), 6);
    expect(num(N, "g3-3")).toBe(range(3, 360).filter((n) => 360 % n === 0).length);
  });
});

describe("T47 원과 부채꼴", () => {
  const N = "m.m1.circle.sector";
  it("교과 단계", () => {
    for (const id of ["c1", "c2", "c3"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "p1")).toBe((4 * 90) / 30);
    expect(num(N, "p2")).toBe((6 * 120) / 40);
    expect(num(N, "r1")).toBe(360 / 8);
    expect(num(N, "r2")).toBe((72 / 360) * 100);
    expect(num(N, "r3")).toBe(20 * 6);
    // 현의 길이: 중심각 60° → 120° 일 때 2 배보다 작다
    const chord = (deg: number) => 2 * Math.sin((deg * Math.PI) / 360);
    expect(chord(120) < 2 * chord(60)).toBe(true);
    expect(choice(N, "a1")).toEqual([0]);
    expect(wrong(N, "a1")).toEqual([1]);
    expect(num(N, "a2")).toBe((360 * 3) / 6);
    expect(num(N, "a3")).toBe((48 * 45) / 360);
    expect(num(N, "a4")).toBe((5 * 360) / 60);
    expect(num(N, "a5")).toBe(7);
    expect(num(N, "d1")).toBe((40 * 15) / 6);
    expect(num(N, "d2")).toBe((360 * 3) / 12);
  });
  it("영재 트랙", () => {
    // 지름 AB 수평, C 는 ∠AOC = 40° 인 위쪽 점, D 는 CD // AB 인 원 위 다른 점
    const O: V = [0, 0], Cp = onCircle(180 - 40), Dp = onCircle(40);
    expect(ang(onCircle(180), O, Cp)).toBeCloseTo(40, 6);
    expect(num(N, "g1-1")).toBeCloseTo(ang(Cp, O, Dp), 6);
    expect(num(N, "g1-2")).toBe(360 / 6);
    expect(num(N, "g1-3")).toBe((360 * 3) / 8);
    expect(num(N, "g2-1")).toBe(30 * 3 + 0.5 * 20);
    let same = 0;
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.min(j - i, 12 - (j - i)) === 4) same++;
    expect(num(N, "g2-2")).toBe(same);
    expect(num(N, "g2-3")).toBe(360 / 8);
    // ∠CAB = 25° 인 C: A=(-1,0), B=(1,0), 원주각 → ∠BOC 를 좌표로
    const A: V = [-1, 0], B: V = [1, 0];
    const Cg = range(1, 17999).map((k) => onCircle(k / 100)).find((p) => Math.abs(ang(B, A, p) - 25) < 0.005)!;
    expect(num(N, "g3-1")).toBeCloseTo(ang(B, O, Cg), 1);
    expect(num(N, "g3-2")).toBe((180 - 80) / 2);
    // 12 등분점 삼각형 중 중심을 안쪽에 둔 것: 세 호가 모두 6 칸 미만
    let center = 0;
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
      const arcs = [j - i, k - j, 12 - (k - i)];
      if (arcs.every((x) => x < 6)) center++;
    }
    expect(num(N, "g3-3")).toBe(center);
  });
});

describe("T47 부채꼴의 호의 길이와 넓이 (π 의 계수)", () => {
  const N = "m.m1.circle.measure";
  const arc = (r: number, x: number) => (2 * r * x) / 360;
  const area = (r: number, x: number) => (r * r * x) / 360;
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(arc(3, 360));
    expect(wrong(N, "c1")).toEqual([area(3, 360), 3]);
    expect(num(N, "c2")).toBe(area(5, 360));
    expect(wrong(N, "c2")).toEqual([arc(5, 360)]);
    expect(num(N, "c3")).toBe(area(4, 360));
    expect(wrong(N, "c3")).toEqual([area(8, 360)]);
    expect(num(N, "p1")).toBe(arc(6, 60));
    expect(num(N, "p2")).toBe(area(6, 60));
    expect(num(N, "r1")).toBe(arc(45, 120));
    expect(num(N, "r2")).toBe(area(4, 90));
    expect(num(N, "r3")).toBe(area(12, 60));
    expect([num(N, "a1")]).toEqual(range(1, 359).filter((x) => arc(6, x) === 4));
    expect(num(N, "a2")).toBe((4 * 3) / 2);
    expect([num(N, "a3")]).toEqual(range(1, 50).filter((r) => area(r, 120) === 12));
    expect(num(N, "a4")).toBe(arc(6, 180) + 12);
    expect(wrong(N, "a4")).toEqual([arc(6, 180)]);
    expect(num(N, "a5")).toBe(arc(6, 90) + 12);
    expect(wrong(N, "a5")).toEqual([arc(6, 90)]);
    expect(num(N, "d1")).toBe(16 + area(4, 90));
    expect(num(N, "d2")).toBe(arc(6, 180) + 2 * arc(3, 180));
  });
  it("영재 트랙", () => {
    // 맞닿은 원기둥 3 개를 감은 끈: 곧은 부분 3 × 지름 + 곡선 부분 합 360°
    expect(num(N, "g1-1")).toBe(arc(3, 360) + 3 * 6);
    expect(num(N, "g1-2")).toBe(100 + 4 * area(5, 90));
    expect(num(N, "g1-3")).toBe(3 * arc(2, 60));
    expect(num(N, "g2-1")).toBe(2 * area(6, 90) + 36);
    expect([num(N, "g2-2")]).toEqual(range(1, 100).filter((l) => (9 * l) / 2 === 27));
    expect(num(N, "g2-3")).toBe(arc(6, 180) + arc(2, 180) + arc(4, 180));
    expect(num(N, "g3-1")).toBe(area(6, 180) - area(2, 180) - area(4, 180));
    // 창고 한 변 4 m, 줄 6 m: 270° 부채꼴 + 양쪽 모서리를 돌아 남은 2 m 줄의 사분원 2 개 (2 + 2 ≤ 4 라 겹치지 않음)
    expect(6 - 4 + (6 - 4)).toBeLessThanOrEqual(4);
    expect(num(N, "g3-2")).toBe(area(6, 270) + 2 * area(2, 90));
    expect(num(N, "g3-3")).toBe(4 * 4 + arc(1, 360));
  });
});

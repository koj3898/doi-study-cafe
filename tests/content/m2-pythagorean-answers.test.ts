import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T58 중2 피타고라스 정리: 길이는 좌표로 직접 재고(제곱으로 답하는 문제는 제곱값 비교),
 * 개수 문제는 완전 탐색, 최단 거리는 전개도 경우를 모두 펼쳐 가장 작은 값을 찾는다.
 */
const IDS = ["m.m2.pyth.theorem", "m.m2.pyth.converse", "m.m2.pyth.distance"];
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
type Pt = [number, number];
const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const dist = (a: Pt, b: Pt) => Math.sqrt(d2(a, b));
const close = (x: number, y: number) => expect(x).toBeCloseTo(y, 6);
const hyp = (a: number, b: number) => Math.hypot(a, b);
/** 삼각형 분류: 0 예각, 1 직각, 2 둔각 */
const kind = (...s: number[]) => {
  const [a, b, c] = [...s].sort((x, y) => x - y);
  const d = c * c - (a * a + b * b);
  return d < 0 ? 0 : d === 0 ? 1 : 2;
};
const isTri = (a: number, b: number, c: number) => a + b > c && b + c > a && c + a > b;
/** 빗변 ≤ max 인 자연수 직각삼각형 (a < b < c) */
const triples = (max: number) => {
  const out: [number, number, number][] = [];
  for (let c = 1; c <= max; c++) for (let a = 1; a < c; a++) for (let b = a; b < c; b++) if (a * a + b * b === c * c) out.push([a, b, c]);
  return out;
};
/** 직육면체 a×b×c 겉면 최단 거리 (먼 꼭짓점) */
const surface = (a: number, b: number, c: number) => Math.min(hyp(a + b, c), hyp(b + c, a), hyp(c + a, b));

describe("피타고라스 정리", () => {
  const n = "m.m2.pyth.theorem";
  it("기본", () => {
    close(hyp(3, 4), num(n, "c1"));
    close(13 ** 2 - 5 ** 2, num(n, "c2"));
    close(1 + 4, num(n, "c3"));
    close(9 + 16, num(n, "p1"));
    close(7 * 7 - 4 * (3 * 4) / 2, num(n, "p2"));
    close(hyp(48, 36), num(n, "r1"));
    close(Math.sqrt(2.5 ** 2 - 0.7 ** 2), num(n, "r2"));
    close(80 + 60 - hyp(80, 60), num(n, "r3"));
  });
  it("수선과 높이", () => {
    close(15 * Math.sqrt(17 ** 2 - 15 ** 2), num(n, "a1"));
    // 이등변삼각형: B(−5,0), C(5,0), A(0,h), AB = 13
    const h = Math.sqrt(13 ** 2 - 25);
    close(dist([0, h], [-5, 0]), 13);
    close((10 * h) / 2, num(n, "a2"));
    close(25 + 25, num(n, "a3"));
    close((7 * Math.sqrt(625 - 49)) / 2, num(n, "a4"));
    close((15 * 20) / hyp(15, 20), num(n, "a5"));
    // 직각사다리꼴 A(0,h), B(0,0), C(10,0), D(4,h): CD = 10
    const hh = num(n, "d1");
    close(dist([4, hh], [10, 0]), 10);
    // 초승달 = 작은 반원 둘 + 삼각형 − 큰 반원
    const semi = (d: number) => (Math.PI * (d / 2) ** 2) / 2;
    close(semi(6) + semi(8) + 24 - semi(10), num(n, "d2"));
  });
  it("영재", () => {
    let area = 0;
    for (let a = 1; a < 13; a++) for (let b = a; b < 13; b++) if (a * a + b * b === 169 && a + b + 13 === 30) area = (a * b) / 2;
    expect(area).toBe(num(n, "g1-1"));
    expect(triples(25).filter((t) => t[2] === 25).length).toBe(num(n, "g1-2"));
    const cons = triples(50).filter(([a, b, c]) => b === a + 1 && c === b + 1);
    expect(cons.length).toBe(1);
    expect(cons[0].reduce((s, x) => s + x, 0)).toBe(num(n, "g1-3"));
    close(2 ** 2 - 1 ** 2, num(n, "g2-1"));
    // 접기: A(0,6), B(0,0), C(10,0), D(10,6); E 는 BC 위 AE = 10, F(10, y), DF = EF
    const E: Pt = [Math.sqrt(100 - 36), 0];
    let lo = 0, hi = 6;
    for (let i = 0; i < 200; i++) {
      const y = (lo + hi) / 2;
      const F: Pt = [10, y];
      if (dist(F, [10, 6]) > dist(F, E)) lo = y;
      else hi = y;
    }
    close(6 - lo, frac(n, "g2-2"));
    // 13-14-15 삼각형의 높이
    const x = (13 ** 2 - 15 ** 2 + 14 ** 2) / 28;
    close(Math.sqrt(169 - x * x), num(n, "g2-3"));
    const hyps = new Set<number>();
    for (let c = 1; c <= 200; c++) for (let b = 1; b < c; b++) if (12 * 12 + b * b === c * c) hyps.add(c);
    for (let a = 1; a < 12; a++) for (let b = a; b < 12; b++) if (a * a + b * b === 144) hyps.add(12);
    expect(hyps.size).toBe(num(n, "g3-1"));
    const C: Pt = [0, 0], A: Pt = [0, 6], B: Pt = [16, 0];
    close(d2(A, [8, 0]) + d2(B, [0, 3]), num(n, "g3-2"));
    let h2 = 1;
    for (let k = 1; k <= 17; k++) h2 = h2 + 1;
    expect(h2).toBe(num(n, "g3-3"));
    void C;
  });
});

describe("피타고라스 정리의 역", () => {
  const n = "m.m2.pyth.converse";
  it("직각·예각·둔각 판별", () => {
    const opts = [[5, 12, 13], [4, 5, 6], [2, 3, 4]];
    expect(opts.map((o, i) => (kind(...o) === 1 ? i : -1)).filter((i) => i >= 0)).toEqual(choice(n, "c1"));
    expect(Math.max(7, 24, 25)).toBe(num(n, "c2"));
    close(hyp(8, 15), num(n, "c3"));
    expect([kind(4, 5, 6)]).toEqual(choice(n, "p1"));
    expect([kind(3, 5, 7)]).toEqual(choice(n, "p2"));
    expect(kind(3, 4, 5)).toBe(1);
    expect(num(n, "r1")).toBe(90);
    close(hyp(60, 80), num(n, "r2"));
    // r3: 51 > 빗변 50 → 둔각 (보기 0 = 90° 보다 크다)
    expect(kind(30, 40, 51)).toBe(2);
    expect(choice(n, "r3")).toEqual([0]);
  });
  it("개수 세기", () => {
    let obt = 0;
    for (let x = 9; x < 30; x++) if (x > 8 && isTri(6, 8, x) && kind(6, 8, x) === 2) obt++;
    expect(obt).toBe(num(n, "a1"));
    let acu = 0;
    for (let x = 12; x < 40; x++) if (isTri(5, 12, x) && kind(5, 12, x) === 0) acu++;
    expect(acu).toBe(num(n, "a2"));
    close((6 * 8) / 2, num(n, "a3"));
    for (let k = 2; k < 30; k++) expect(kind(k * k - 1, 2 * k, k * k + 1)).toBe(1);
    close(Math.sqrt(169 - 144) + Math.sqrt(225 - 144), num(n, "a5"));
    expect(kind(5, 12, 13)).toBe(1);
    close((3 * 4) / 2 + (5 * 12) / 2, num(n, "d1"));
    close((8 + 15 - 17) / 2, num(n, "d2"));
  });
  it("영재", () => {
    const p24 = triples(24).filter(([a, b, c]) => a + b + c === 24);
    expect(p24.length).toBe(1);
    expect((p24[0][0] * p24[0][1]) / 2).toBe(num(n, "g1-1"));
    const k = 3;
    expect(kind(2 * k + 1, 2 * k * k + 2 * k, 2 * k * k + 2 * k + 1)).toBe(1);
    expect(2 * k * k + 2 * k + 1).toBe(num(n, "g1-2"));
    let cnt = 0;
    for (let a = 1; a < 100; a++) if (isTri(a, a + 1, a + 2) && kind(a, a + 1, a + 2) === 2) cnt++;
    expect(cnt).toBe(num(n, "g1-3"));
    // 대각선이 수직인 사각형: O 원점, A(0,p), B(q,0), C(0,−r), D(−s,0)
    const p = 3, q = 4;
    const r = Math.sqrt(36 - q * q), s = Math.sqrt(49 - r * r);
    close(d2([0, p], [q, 0]), 25);
    close(d2([0, p], [-s, 0]), num(n, "g2-1"));
    // 직사각형 속 점: P(0,0), A(−x1, y1) …
    const x1 = 1.5, y1 = Math.sqrt(9 - x1 * x1), x2 = Math.sqrt(16 - y1 * y1), y2 = Math.sqrt(25 - x2 * x2);
    close(x1 * x1 + y2 * y2, num(n, "g2-2"));
    const t = triples(100).find(([a, b, c]) => a === 9 && c - b === 1);
    expect(t?.[2]).toBe(num(n, "g2-3"));
    expect(triples(20).length).toBe(num(n, "g3-1"));
    // 중선: B(0,0), C(8,0), AB = 7, AC = 9
    const ax = (49 - 81 + 64) / 16;
    const A: Pt = [ax, Math.sqrt(49 - ax * ax)];
    close(dist(A, [4, 0]), num(n, "g3-2"));
    expect(triples(100).filter(([a, b, c]) => (a * b) / 2 === a + b + c).length).toBe(num(n, "g3-3"));
  });
});

describe("피타고라스 정리의 활용", () => {
  const n = "m.m2.pyth.distance";
  it("두 점 사이의 거리", () => {
    close(dist([1, 2], [4, 6]), num(n, "c1"));
    close(dist([0, 0], [-6, 8]), num(n, "c2"));
    close(dist([-2, 1], [3, 13]), num(n, "c3"));
    close(dist([2, 3], [8, 11]) * 100, num(n, "r1"));
    close(dist([1, 1], [5, 4]) + dist([5, 4], [1, 4]) + dist([1, 4], [1, 1]), num(n, "a1"));
    const k = num(n, "a2");
    close(dist([2, k], [5, 1]), 5);
    expect(k).toBeGreaterThan(1);
  });
  it("입체", () => {
    close(Math.sqrt(4 + 9 + 36), num(n, "p1"));
    close(3 * 16, num(n, "p2"));
    close(Math.sqrt(144 + 16 + 9), num(n, "r2"));
    close(hyp(12, 5), num(n, "r3"));
    close(hyp(10 / 2, 12), num(n, "a3"));
    close(Math.sqrt(9 + 16 + 144), num(n, "a4"));
    close(Math.sqrt(25 - 9), num(n, "a5"));
    close(surface(3, 4, 24), num(n, "d1"));
    close(dist([1, -3], [7, 5]), num(n, "d2"));
    // 반사가 정말 최소인지 x 축 위 점을 훑어 확인
    let best = Infinity;
    for (let x = -10; x <= 20; x += 0.001) best = Math.min(best, dist([1, 3], [x, 0]) + dist([x, 0], [7, 5]));
    expect(best).toBeCloseTo(num(n, "d2"), 3);
  });
  it("영재", () => {
    close(36 - 9, num(n, "g1-1"));
    close(d2([1, 1], [4, 5]), num(n, "g1-2"));
    const P: Pt[] = [[0, 0], [4, 3], [4, 8], [0, 5]];
    close(P.reduce((s, p, i) => s + dist(p, P[(i + 1) % 4]), 0), num(n, "g1-3"));
    const y = num(n, "g2-1");
    close(d2([0, y], [2, 3]), d2([0, y], [6, 1]));
    close(hyp(3 * 3, 12), num(n, "g2-2"));
    close(surface(6, 6, 6) ** 2, num(n, "g2-3"));
    let cnt = 0;
    for (let x = -5; x <= 5; x++) for (let yy = -5; yy <= 5; yy++) if (x * x + yy * yy === 25) cnt++;
    expect(cnt).toBe(num(n, "g3-1"));
    let best = Infinity;
    for (let x = -5; x <= 20; x += 0.001) best = Math.min(best, dist([0, 4], [x, 0]) + dist([x, 0], [12, 1]));
    expect(best).toBeCloseTo(num(n, "g3-2"), 3);
    const cx = num(n, "g3-3");
    const cy = Math.sqrt(16 - cx * cx);
    close(dist([cx, cy], [5, 0]), 3);
  });
});

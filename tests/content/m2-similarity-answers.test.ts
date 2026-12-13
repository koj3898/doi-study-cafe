import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T57 중2 도형의 닮음: 길이 문제는 조건대로 좌표 위에 도형을 만들어 재고,
 * 넓이·부피 문제는 닮음비 k 를 직접 곱해(넓이 k², 부피 k³) 확인한다.
 */
const IDS = ["m.m2.sim.meaning", "m.m2.sim.triangle", "m.m2.sim.parallel", "m.m2.sim.apply"];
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

type Pt = [number, number];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => add(a, mul(sub(b, a), t));
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const meet = (p: Pt, u: Pt, q: Pt, v: Pt): Pt => add(p, mul(u, cross(sub(q, p), v) / cross(u, v)));
const area = (...ps: Pt[]) => Math.abs(ps.reduce((s, p, i) => s + cross(p, ps[(i + 1) % ps.length]), 0)) / 2;
/** 변 길이 a = BC, b = CA, c = AB 로 만든 삼각형 */
const tri = (a: number, b: number, c: number) => {
  const x = (c * c + a * a - b * b) / (2 * a);
  return { A: [x, Math.sqrt(c * c - x * x)] as Pt, B: [0, 0] as Pt, C: [a, 0] as Pt };
};
const close = (x: number, y: number) => expect(x).toBeCloseTo(y, 6);
/** 비례식 a : b = c : x 의 x */
const fourth = (a: number, b: number, c: number) => (b * c) / a;

describe("닮은 도형과 닮음비", () => {
  const n = "m.m2.sim.meaning";
  it("대응변·대응각", () => {
    close(fourth(2, 3, 6), num(n, "c1"));
    close(180 - 50 - 60, num(n, "c2"));
    close((8 + 10 + 12) * (6 / 8), num(n, "a1"));
  });
  it("넓이는 k², 부피는 k³", () => {
    close(12 * (3 / 2) ** 2, num(n, "p1"));
    close(5 * 2 ** 3, num(n, "p2"));
    close((30 / 20) ** 2, num(n, "r2"));
    close((3 * 20 ** 2) / 1000, num(n, "r3"));
    close((40 * (9 / 6) ** 2), num(n, "a2"));
    const k = Math.sqrt(16 / 9);
    close(54 * k ** 3, num(n, "a3"));
    close(15 * Math.sqrt(4 / 25), num(n, "a5"));
    close(12 * Math.cbrt(27 / 8) ** 2, num(n, "d1"));
    close((1 / 2) ** 3, frac(n, "d2"));
    close((4 * 50000) / 100000, num(n, "r1"));
  });
  it("영재", () => {
    const s = 72 / (9 - 1);
    close(Math.sqrt(s), num(n, "g1-1"));
    close(9 * (340 / (9 + 25)), num(n, "g1-2"));
    // a : b = b : (a/2) 를 만족하는 직사각형
    const b = 1, a = Math.SQRT2;
    close(a / b, b / (a / 2));
    close((a / b) ** 2, num(n, "g1-3"));
    close(64 * (3 / 4) ** 3, num(n, "g2-1"));
    let pours = 0, water = 0;
    while (water < 27 - 1e-9) {
      water += 8;
      pours++;
    }
    expect(pours).toBe(num(n, "g2-2"));
    close(3 ** 3 - 1, num(n, "g2-3"));
    const x = frac(n, "g3-1");
    close(6 * (2 * x) ** 2 - 6 * x * x, (2 * x) ** 3 - x ** 3);
    close(9 * (70 / 14), num(n, "g3-2"));
    close((9 / 12) ** 3, frac(n, "g3-3"));
  });
});

describe("삼각형의 닮음 조건", () => {
  const n = "m.m2.sim.triangle";
  it("SAS 닮음으로 DE (p1)", () => {
    const { A, B, C } = tri(15, 9, 12);
    const D = lerp(A, B, 6 / 12), E = lerp(A, C, 8 / 9);
    close(dist(D, E), num(n, "p1"));
  });
  it("직각삼각형의 닮음", () => {
    // ∠A = 90°: A 원점, 수선의 발 H
    const right = (bh: number, ch: number) => {
      const h = Math.sqrt(bh * ch);
      return { A: [0, h] as Pt, B: [-bh, 0] as Pt, C: [ch, 0] as Pt, H: [0, 0] as Pt };
    };
    const t = right(4, 9);
    close(dist(t.A, t.H), num(n, "p2"));
    // AB = 6, BC = 12 → BH = 3
    const u = right(3, 9);
    close(dist(u.A, u.B), 6);
    close(dist(u.B, u.H), num(n, "a3"));
    const v = right(2, 8);
    close(dist(v.A, v.H), num(n, "a4"));
    const w = right(4, 16);
    close(area(w.A, w.B, w.C), num(n, "g3-2"));
  });
  it("그림자·거울·바늘구멍", () => {
    close(fourth(2, 1.6, 15), num(n, "r1"));
    close(fourth(2, 1.5, 40), num(n, "r2"));
    close(fourth(30, 10, 12), num(n, "r3"));
  });
  it("공통각과 평행사변형", () => {
    // ∠ADE = ∠ACB → AD·AB = AE·AC
    close((6 * 8) / 4, num(n, "a1"));
    const B: Pt = [0, 0], C: Pt = [12, 0], A: Pt = [3, 3 * Math.sqrt(3)];
    close(dist(A, B), 6);
    const Dd = add(A, sub(C, B));
    const E: Pt = [4, 0];
    const F = meet(A, sub(E, A), Dd, sub(C, Dd));
    close(dist(C, F), num(n, "a5"));
  });
  it("SSA 는 닮음 조건이 아님 (a2)", () => {
    // 각의 이웃 변 adj, 맞은편 변 opp 로 만들 수 있는 삼각형의 다른 한 각(가능한 모든 값)
    const otherAngles = (adj: number, opp: number, deg: number) => {
      const s = (adj * Math.sin((deg * Math.PI) / 180)) / opp;
      if (s > 1 + 1e-9) return [];
      const c = (Math.asin(Math.min(1, s)) * 180) / Math.PI;
      return [c, 180 - c].filter((x, i, arr) => x + deg < 180 - 1e-9 && arr.findIndex((y) => Math.abs(y - x) < 1e-9) === i);
    };
    const p = find(n, "a2");
    expect(p.prompt).toContain("AB = 5, BC = 4, ∠A = 50°");
    expect(p.prompt).toContain("DE = 10, EF = 8, ∠D = 50°");
    // 두 삼각형 모두 모양이 두 가지 가능 → 서로 닮지 않은 짝을 만들 수 있음
    const abc = otherAngles(5, 4, 50), def = otherAngles(10, 8, 50);
    expect(abc.length).toBe(2);
    expect(def.length).toBe(2);
    expect(Math.abs(abc[0] - def[1])).toBeGreaterThan(1);
    expect(p.answer).toMatchObject({ kind: "choice", correct: [0] });
  });
  it("d1, d2", () => {
    close(Math.sqrt(4 * 9), num(n, "d1"));
    const A: Pt = [0, 2], B: Pt = [0, 0], C: Pt = [2, 0], D: Pt = [2, 2];
    const M = lerp(B, C, 0.5);
    const P = meet(A, sub(M, A), B, sub(D, B));
    close(dist(P, D) / dist(B, P), num(n, "d2"));
  });
  it("영재", () => {
    const t = tri(10, 8, 6);
    void t;
    const C: Pt = [0, 0], A: Pt = [0, 6], B: Pt = [8, 0];
    const H = meet(A, sub(B, A), C, [6, 8]);
    close(dist(C, H), num(n, "g1-1"));
    close(dist(A, H), num(n, "g1-2"));
    const s = tri(5, 4, 6);
    const D = lerp(s.B, s.C, 6 / 10);
    const angAt = (v: Pt, a: Pt, b: Pt) => {
      const u1 = sub(a, v), u2 = sub(b, v);
      return Math.acos((u1[0] * u2[0] + u1[1] * u2[1]) / (Math.hypot(...u1) * Math.hypot(...u2)));
    };
    close(angAt(s.A, s.B, D), angAt(s.A, D, s.C));
    close(dist(s.B, D), num(n, "g1-3"));
    // 밑변 12, 높이 8 삼각형에 넣은 정사각형
    const x = num(n, "g2-1");
    close(x / 12, (8 - x) / 8);
    // 두 기둥: 거리 d 와 상관없이 교점 높이 일정
    for (const d of [5, 10, 17]) {
      const P = meet([0, 6], [d, -6], [d, 3], [-d, -3]);
      close(P[1], num(n, "g2-2"));
    }
    const A2: Pt = [0, 6], B2: Pt = [0, 0], D2: Pt = [8, 6];
    const H2 = meet(A2, [-(D2[1] - B2[1]), D2[0] - B2[0]], B2, sub(D2, B2));
    close(dist(B2, H2), num(n, "g2-3"));
    const u = tri(7, 6, 8);
    // ∠A 외각 이등분선과 직선 BC 의 교점
    const ua = sub(u.B, u.A), ub = sub(u.C, u.A);
    const ext = sub(mul(ua, 1 / Math.hypot(...ua)), mul(ub, 1 / Math.hypot(...ub)));
    const Dx = meet(u.A, ext, u.B, sub(u.C, u.B));
    close(dist(u.C, Dx), num(n, "g3-1"));
    // 세 평행선으로 생긴 작은 삼각형 넓이 4, 9, 49 → 닮음비 합
    close((2 + 3 + 7) ** 2, num(n, "g3-3"));
  });
});

describe("평행선과 선분의 길이의 비", () => {
  const n = "m.m2.sim.parallel";
  it("DE // BC", () => {
    close(fourth(4, 2, 6), num(n, "c1"));
    close((9 * 4) / 6, num(n, "c2"));
    close(14 / 2, num(n, "c3"));
    close(fourth(2, 3, 4), num(n, "p1"));
    close((2.4 - 0.8) / 2.4 * 3, num(n, "r2"));
    close(fourth(120, 180, 160), num(n, "r3"));
  });
  it("사다리꼴", () => {
    const trap = (ad: number, bc: number) => {
      const B: Pt = [0, 0], C: Pt = [bc, 0], A: Pt = [1.3, 4], D: Pt = [1.3 + ad, 4];
      return { A, B, C, D };
    };
    const t = trap(6, 10);
    close(dist(lerp(t.A, t.B, 0.5), lerp(t.D, t.C, 0.5)), num(n, "p2"));
    close(dist(lerp(t.A, t.C, 0.5), lerp(t.B, t.D, 0.5)), num(n, "g1-2"));
    const r = trap(30, 50);
    close(dist(lerp(r.A, r.B, 0.5), lerp(r.D, r.C, 0.5)), num(n, "r1"));
    const u = trap(6, 15);
    close(dist(lerp(u.A, u.B, 1 / 3), lerp(u.D, u.C, 1 / 3)), num(n, "a3"));
    const v = trap(4, 12);
    const O = meet(v.A, sub(v.C, v.A), v.B, sub(v.D, v.B));
    const E = meet(O, [1, 0], v.A, sub(v.B, v.A)), F = meet(O, [1, 0], v.D, sub(v.C, v.D));
    close(dist(E, F), num(n, "g2-2"));
  });
  it("중점 연결·이등분선·넓이", () => {
    const { A, B, C } = tri(11, 12, 13);
    const per = dist(A, B) + dist(B, C) + dist(C, A);
    const M1 = lerp(A, B, 0.5), M2 = lerp(B, C, 0.5), M3 = lerp(C, A, 0.5);
    close((dist(M1, M2) + dist(M2, M3) + dist(M3, M1)) * (36 / per), num(n, "a1"));
    const s = tri(10, 6, 9);
    close(10 * 9 / 15, num(n, "a2"));
    void s;
    close(8 * (5 / 2) ** 2 - 8, num(n, "a4"));
    const Q = [[0, 0], [7, 1], [9, 6], [2, 5]] as Pt[];
    const ac = dist(Q[0], Q[2]), bd = dist(Q[1], Q[3]);
    const mids = Q.map((p, i) => lerp(p, Q[(i + 1) % 4], 0.5));
    const per2 = mids.reduce((s2, p, i) => s2 + dist(p, mids[(i + 1) % 4]), 0);
    close(per2, ac + bd);
    expect(num(n, "a5")).toBe(10 + 14);
  });
  it("d1, d2", () => {
    const { A, B, C } = tri(12, 10, 9);
    const Dd = lerp(A, B, 3 / 4);
    const E = meet(Dd, sub(C, B), A, sub(C, A));
    const F = meet(E, sub(B, A), B, sub(C, B));
    close(dist(B, F), num(n, "d1"));
    const M = lerp(B, C, 0.5), N = lerp(A, M, 0.5);
    const P = meet(B, sub(N, B), A, sub(C, A));
    close(dist(P, C) / dist(A, P), num(n, "d2"));
  });
  it("영재", () => {
    const A: Pt = [0, 0], B: Pt = [6, 0], D: Pt = [2, 9], C: Pt = [14, 9];
    const E = meet(A, sub(C, A), B, sub(D, B));
    const F = meet(E, [1, 0], B, sub(C, B));
    close(dist(E, F), num(n, "g1-1"));
    close(30 * 8 / 12, num(n, "g1-3"));
    const pieces = [1, 2, 3, 4].map((k, i) => k * k - i * i);
    close(3 * pieces[3] / pieces[0], num(n, "g2-1"));
    const T = { A: [0, 0] as Pt, B: [3, 0] as Pt, C: [1, 2.5] as Pt };
    const Dd = lerp(T.A, T.B, 1 / 3), Ee = lerp(T.A, T.C, 0.5);
    const P = meet(T.B, sub(Ee, T.B), T.C, sub(Dd, T.C));
    close(dist(T.B, P) / dist(P, Ee), num(n, "g2-3"));
    const S = { A: [0, 12] as Pt, B: [0, 0] as Pt, C: [12, 0] as Pt, D: [12, 12] as Pt };
    const P2 = meet(S.A, sub(lerp(S.B, S.C, 0.5), S.A), S.B, sub(S.D, S.B));
    close(area(S.A, S.B, P2), num(n, "g3-1"));
    const U = tri(10, 13, 9);
    const k = 60 / area(U.A, U.B, U.C);
    const D3 = lerp(U.A, U.B, 1 / 3), E3 = lerp(U.B, U.C, 1 / 3), F3 = lerp(U.C, U.A, 1 / 3);
    close(area(D3, E3, F3) * k, num(n, "g3-2"));
    const M = lerp(U.B, U.C, 0.5), P3 = lerp(U.A, M, 3 / 4);
    const Q3 = meet(U.B, sub(P3, U.B), U.A, sub(U.C, U.A));
    close(dist(U.A, Q3) / dist(Q3, U.C), num(n, "g3-3"));
  });
});

describe("닮음의 활용", () => {
  const n = "m.m2.sim.apply";
  it("축척", () => {
    close((6 * 25000) / 100000, num(n, "c1"));
    close((3 * 100000) / 50000, num(n, "c2"));
    close((6 * 200 ** 2) / 10000, num(n, "c3"));
    close(((2 * 50000) / 100000) ** 2, num(n, "r1"));
    close((12 * 500 ** 2) / 10000, num(n, "a2"));
    close((15 * 20000 ** 2) / 10000, num(n, "g1-2"));
  });
  it("간접 측정", () => {
    close(fourth(0.8, 1, 24), num(n, "p1"));
    close(fourth(30, 3, 5000) / 100, num(n, "p2"));
    close(fourth(2, 1.2, 3), num(n, "r3"));
    // 강 폭: A(0,0), 강가 x 축, P(0, w), C(30, 0), D(40, 0), E(40, −8)
    const C: Pt = [30, 0], E: Pt = [40, -8];
    const P = meet(E, sub(C, E), [0, 0], [0, 1]);
    close(P[1], num(n, "a1"));
    close(fourth(2.4, 1.6, 9), num(n, "g1-1"));
    // 땅에 눈: 눈 O(0,0), 막대 x = 3 높이 2, 깃대 x = 18
    close((2 / 3) * 18, num(n, "g3-1"));
  });
  it("그림자", () => {
    const shadow = (lamp: number, man: number, gap: number) => (man * gap) / (lamp - man);
    close(shadow(6, 1.5, 4.5), num(n, "a4"));
    close(shadow(4, 1.6, 3) + shadow(4, 1.6, 9), num(n, "g2-2"));
    const x = 7;
    close((x + shadow(6, 1.5, x)) / x, frac(n, "d1"));
  });
  it("부피의 비", () => {
    close(2 * (150 / 30) ** 3, num(n, "r2"));
    close(400 * (3 / 2) ** 3, num(n, "a3"));
    close(160 * (15 / 10) ** 3 - 160, num(n, "a5"));
    expect(Math.round(1.41 ** 4)).toBe(num(n, "d2"));
    close(32 * (3 / 2) ** 3, num(n, "g1-3"));
    close(4 * 2 ** 3, num(n, "g2-1"));
    close(2 ** 3 - 1 + (3 ** 3 - 2 ** 3), num(n, "g2-3"));
    close(130 * 4 / 13, num(n, "g3-2"));
    close(1 - 4 * (1 / 2) ** 3, frac(n, "g3-3"));
  });
});

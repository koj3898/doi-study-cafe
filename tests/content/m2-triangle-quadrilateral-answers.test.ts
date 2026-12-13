import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T56 중2 삼각형과 사각형의 성질: 정답을 공식으로 다시 쓰지 않고,
 * 문제 조건대로 좌표 위에 도형을 직접 만들어 각·길이·넓이를 재서 확인한다.
 */
const IDS = ["m.m2.tri.isosceles", "m.m2.tri.right", "m.m2.tri.center", "m.m2.quad.properties"];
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

type Pt = [number, number];
const R = Math.PI / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const dist = (a: Pt, b: Pt) => len(sub(a, b));
const unit = (a: Pt): Pt => mul(a, 1 / len(a));
const dir = (deg: number): Pt => [Math.cos(deg * R), Math.sin(deg * R)];
const mid = (a: Pt, b: Pt): Pt => mul(add(a, b), 0.5);
/** ∠APB (도) */
const ang = (p: Pt, a: Pt, b: Pt) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a, p)), unit(sub(b, p)))))) / R;
const area = (...ps: Pt[]) => Math.abs(ps.reduce((s, p, i) => s + cross(p, ps[(i + 1) % ps.length]), 0)) / 2;
/** 두 직선 p + t·u, q + s·v 의 교점 */
const meet = (p: Pt, u: Pt, q: Pt, v: Pt): Pt => add(p, mul(u, cross(sub(q, p), v) / cross(u, v)));
/** 점 p 에서 직선 ab 에 내린 수선의 발 */
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d = unit(sub(b, a));
  return add(a, mul(d, dot(sub(p, a), d)));
};
const lineDist = (p: Pt, a: Pt, b: Pt) => dist(p, foot(p, a, b));
/** 반직선 o + t·d (t > 0) 위에서 c 와의 거리가 r 인 점 중 t 가 가장 큰 점 */
const farOnRay = (o: Pt, d: Pt, c: Pt, r: number): Pt => {
  const u = unit(d);
  const w = sub(o, c);
  const b = dot(u, w);
  const t = -b + Math.sqrt(b * b - (dot(w, w) - r * r));
  return add(o, mul(u, t));
};
/** B(0,0), C(1,0), 두 밑각 b, c 로 만든 삼각형 */
const triAngles = (b: number, c: number): { A: Pt; B: Pt; C: Pt } => {
  const B: Pt = [0, 0];
  const C: Pt = [1, 0];
  return { A: meet(B, dir(b), C, dir(180 - c)), B, C };
};
/** 꼭짓점 v 에서 내각의 이등분선 방향 */
const bis = (v: Pt, a: Pt, b: Pt): Pt => add(unit(sub(a, v)), unit(sub(b, v)));
/** 꼭짓점 v 에서 외각(변 v→a 의 연장선 쪽과 v→b)의 이등분선 방향 */
const exBis = (v: Pt, a: Pt, b: Pt): Pt => add(unit(sub(v, a)), unit(sub(b, v)));
const circum = (A: Pt, B: Pt, C: Pt): Pt => meet(mid(A, B), [-(B[1] - A[1]), B[0] - A[0]], mid(B, C), [-(C[1] - B[1]), C[0] - B[0]]);
const incenter = (A: Pt, B: Pt, C: Pt): Pt => {
  const a = dist(B, C), b = dist(C, A), c = dist(A, B);
  return mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
};
/** 변 길이 a = BC, b = CA, c = AB 로 만든 삼각형 */
const triSides = (a: number, b: number, c: number): { A: Pt; B: Pt; C: Pt } => {
  const x = (c * c + a * a - b * b) / (2 * a);
  return { A: [x, Math.sqrt(c * c - x * x)], B: [0, 0], C: [a, 0] };
};
const close = (x: number, y: number) => expect(x).toBeCloseTo(y, 6);

describe("이등변삼각형의 성질", () => {
  const n = "m.m2.tri.isosceles";
  it("밑각·꼭지각·외각", () => {
    const t1 = triAngles(50, 50);
    close(ang(t1.A, t1.B, t1.C), num(n, "c1"));
    const t2 = triAngles(num(n, "c2"), num(n, "c2"));
    close(ang(t2.A, t2.B, t2.C), 40);
    const t3 = triAngles(70, 70);
    close(ang(t3.A, t3.B, t3.C), num(n, "r1"));
    const t4 = triAngles(72, 72);
    close(ang(t4.A, t4.B, t4.C), 36);
    close(180 - ang(t4.C, t4.A, t4.B), num(n, "a1"));
  });
  it("꼭지각의 이등분선과 넓이", () => {
    const A: Pt = [0, 8], B: Pt = [-6, 0], C: Pt = [6, 0];
    const D = meet(A, bis(A, B, C), B, sub(C, B));
    close(area(A, B, D), num(n, "p2"));
    expect(num(n, "p1")).toBe(7);
    expect(3 * num(n, "a3") - 1).toBe(num(n, "a3") + 7);
  });
  it("종이띠 접기: 겹친 삼각형의 가장 작은 각", () => {
    const P: Pt = [0, 0];
    const fold = dir(65);
    const Q = meet(P, fold, [0, 1], [1, 0]);
    const n2: Pt = [-fold[1], fold[0]];
    const e: Pt = [1, 0];
    const refl = sub(e, mul(n2, 2 * dot(e, n2)));
    const Rr = meet(P, refl, [0, 1], [1, 0]);
    const angles = [ang(P, Q, Rr), ang(Q, P, Rr), ang(Rr, P, Q)];
    close(Math.min(...angles), num(n, "r3"));
  });
  it("이어진 이등변삼각형 (a2)", () => {
    const c32 = Math.cos(32 * R), s32 = Math.sin(32 * R);
    const B: Pt = [0, 0], C: Pt = [4, 0], D: Pt = [8, 0];
    const A: Pt = [8 * c32 * c32, 8 * c32 * s32];
    close(dist(A, C), 4);
    close(ang(D, A, C), num(n, "a2"));
    void B;
  });
  it("꼭지각 후보와 넓이 활용", () => {
    const cands = new Set<number>([50, 180 - 2 * 50]);
    const a = find(n, "a5").answer;
    expect(a.kind === "number-set" ? [...a.values].sort((x, y) => x - y) : null).toEqual([...cands].sort((x, y) => x - y));
    const t = triAngles(72, 72);
    const D = meet(t.B, bis(t.B, t.A, t.C), t.A, sub(t.C, t.A));
    close(ang(D, t.B, t.C), num(n, "d1"));
    // AB = AC = 10, 넓이 40 인 이등변삼각형, 밑변 위 여러 점
    const s = Math.sqrt(180), d = Math.sqrt(20);
    const b = (s + d) / 2, h = (s - d) / 2;
    const A: Pt = [0, h], B: Pt = [-b, 0], C: Pt = [b, 0];
    close(dist(A, B), 10);
    close(area(A, B, C), 40);
    for (const x of [-b * 0.7, 0.1, b * 0.4]) close(lineDist([x, 0], A, B) + lineDist([x, 0], A, C), num(n, "d2"));
  });
  it("영재 1층", () => {
    const t = triAngles(70, 70);
    const D = farOnRay(t.C, sub(t.A, t.C), t.B, dist(t.B, t.C));
    close(ang(t.B, t.A, D), num(n, "g1-1"));
    const A: Pt = [0, 0];
    const X = dir(0), Y = dir(20);
    const B = X;
    const C = farOnRay(A, Y, B, 1);
    const D2 = farOnRay(A, X, C, 1);
    const E = farOnRay(A, Y, D2, 1);
    close(ang(E, D2, C), num(n, "g1-2"));
    expect(180 / 4 * 2 + 180 / 5).toBe(num(n, "g1-3"));
  });
  it("영재 2층", () => {
    const h = num(n, "g2-1");
    const a = (2 * h) / Math.sqrt(3);
    const A: Pt = [a / 2, h], B: Pt = [0, 0], C: Pt = [a, 0];
    for (const P of [[a / 2, h / 3], [a * 0.3, 1], [a * 0.6, h * 0.5]] as Pt[])
      close(lineDist(P, A, B) + lineDist(P, B, C) + lineDist(P, C, A), h);
    const t = triAngles(40, 40);
    const ab = dist(t.A, t.B);
    const D: Pt = [ab, 0], E: Pt = [1 - ab, 0];
    close(ang(t.A, D, E), num(n, "g2-2"));
    let cnt = 0;
    for (let x = 1; x < 20; x++) {
      const y = 20 - 2 * x;
      if (y > 0 && y < 2 * x) cnt++;
    }
    expect(cnt).toBe(num(n, "g2-3"));
  });
  it("영재 3층", () => {
    const t = triAngles(80, 80);
    const D = add(t.A, mul(unit(sub(t.C, t.A)), dist(t.B, t.C)));
    close(ang(t.B, t.A, D), num(n, "g3-1"));
    const A: Pt = [0.5, Math.sqrt(3) / 2], B: Pt = [0, 0], C: Pt = [1, 0];
    for (const s of [0.2, 0.5, 0.8]) {
      const Dd = add(B, mul(sub(C, B), s));
      const E = add(C, mul(sub(A, C), s));
      const P = meet(A, sub(Dd, A), B, sub(E, B));
      close(ang(P, A, E), num(n, "g3-2"));
    }
    const u = triAngles(64, 64);
    const Dx = meet(u.B, bis(u.B, u.A, u.C), u.C, exBis(u.C, u.B, u.A));
    close(ang(Dx, u.B, u.C), num(n, "g3-3"));
  });
});

describe("직각삼각형의 합동", () => {
  const n = "m.m2.tri.right";
  it("각의 이등분선 위의 점", () => {
    const th = Math.atan(5 / 12) / R;
    const O: Pt = [0, 0];
    const P = mul(dir(th), 13);
    const Rf = foot(P, O, dir(2 * th));
    close(dist(O, Rf), num(n, "p2"));
    close(dist(P, Rf), 5);
    expect(num(n, "a5")).toBe(64 / 2);
  });
  it("RHA·RHS 생활 문제", () => {
    const th = Math.acos(0.7 / 2.5);
    close(2.5 * Math.cos(th), num(n, "r2"));
    close(Math.sqrt(13 * 13 - 5 * 5), num(n, "r3"));
  });
  it("이등분선과 넓이 (a1, d1)", () => {
    const C: Pt = [0, 0], A: Pt = [0, 6], B: Pt = [8, 0];
    const D = meet(A, bis(A, B, C), C, [1, 0]);
    close(dist(C, D), 3);
    close(dist(C, D), num(n, "d1"));
    close(area(A, B, D), num(n, "a1"));
  });
  it("RHS 로 같은 길이 (a2)", () => {
    const DE = (a: number) => {
      const B: Pt = [0, 0], A: Pt = [0, a], C: Pt = [9, 0];
      const D = add(A, mul(unit(sub(C, A)), a));
      const E = meet(D, [-(C[1] - A[1]), C[0] - A[0]], B, [1, 0]);
      return { be: E[0], de: dist(D, E) };
    };
    let lo = 0.1, hi = 50;
    for (let i = 0; i < 200; i++) {
      const m = (lo + hi) / 2;
      if (DE(m).be < 4) lo = m;
      else hi = m;
    }
    close(DE(lo).de, num(n, "a2"));
  });
  it("직각이등변삼각형과 직선 (a4, g2-1)", () => {
    const A: Pt = [-4, 6], B: Pt = [6, 4];
    expect(dot(A, B)).toBe(0);
    close(len(A), len(B));
    close(B[0] - A[0], num(n, "a4"));
    const Bb: Pt = [-3, 5], Cc: Pt = [5, 3];
    expect(dot(Bb, Cc)).toBe(0);
    close(area(Bb, [-3, 0], [5, 0], Cc), num(n, "g2-1"));
    expect(num(n, "d2")).toBe(360 - 90 - 90 - 70);
  });
  it("영재 1층", () => {
    const k = 12 / Math.SQRT2;
    const A: Pt = [0, 0], B: Pt = [k, 0], C: Pt = [0, k];
    const D = meet(B, bis(B, A, C), A, [0, 1]);
    const E = foot(D, B, C);
    close(dist(D, E) + dist(E, C) + dist(C, D), num(n, "g1-1"));
    const C2: Pt = [0, 0], A2: Pt = [0, 9], B2: Pt = [12, 0];
    const D2 = meet(A2, bis(A2, B2, C2), C2, [1, 0]);
    close(dist(B2, D2), num(n, "g1-2"));
    const O: Pt = [0, 0], Aa = dir(0), Ba = dir(50);
    const P = meet(Aa, [0, 1], Ba, [-Ba[1], Ba[0]]);
    close(ang(P, Aa, Ba), num(n, "g1-3"));
    void O;
  });
  it("영재 2·3층", () => {
    const a = 14 / Math.SQRT2;
    const C: Pt = [0, 0], A: Pt = [0, a], B: Pt = [a, 0];
    const D = meet(A, bis(A, B, C), C, [1, 0]);
    close(dist(A, C) + dist(C, D), num(n, "g2-2"));
    close((60 / 2) * 2 / 12, num(n, "g2-3"));
    const A3: Pt = [0, 0], M: Pt = [4, 4];
    for (const t of [1, 3, 6]) {
      const Dd: Pt = [t, 0];
      const md = sub(Dd, M);
      const E = meet(M, [-md[1], md[0]], A3, [0, 1]);
      close(area(A3, Dd, M, E), num(n, "g3-1"));
    }
    const C4: Pt = [0, 0], A4: Pt = [0, 8], B4: Pt = [6, 0];
    const D4 = meet(B4, bis(B4, A4, C4), C4, [0, 1]);
    const E4 = foot(D4, A4, B4);
    close(area(A4, D4, E4), num(n, "g3-2"));
    const t = triAngles(70, 60);
    const P = meet(t.B, exBis(t.B, t.C, t.A), t.C, exBis(t.C, t.B, t.A));
    close(ang(t.A, t.B, t.C), 50);
    close(ang(P, t.B, t.C), num(n, "g3-3"));
  });
});

describe("외심과 내심", () => {
  const n = "m.m2.tri.center";
  it("외접원·내접원 반지름", () => {
    const { A, B, C } = triSides(8, 6, 10);
    close(dist(circum(A, B, C), A), num(n, "c2"));
    close(dist(circum(A, B, C), A), num(n, "r3"));
    const t = triSides(12, 5, 13);
    const I = incenter(t.A, t.B, t.C);
    close(lineDist(I, t.B, t.C), num(n, "a4"));
    const u = triSides(12, 9, 15);
    close(dist(u.A, u.B) + dist(u.B, u.C) + dist(u.C, u.A), 36);
    close(area(u.A, u.B, u.C), 54);
    close(lineDist(incenter(u.A, u.B, u.C), u.B, u.C), num(n, "g1-2"));
    const I8 = incenter(A, B, C);
    close(dist(circum(A, B, C), A) + lineDist(I8, B, C), num(n, "g1-1"));
    close((dist(circum(A, B, C), A) / lineDist(I8, B, C)) ** 2, 25 / 4);
  });
  it("∠BOC, ∠BIC", () => {
    const t = triAngles(60, 50);
    const O = circum(t.A, t.B, t.C), I = incenter(t.A, t.B, t.C);
    close(ang(O, t.B, t.C), num(n, "p1"));
    close(ang(I, t.B, t.C), num(n, "p2"));
    const u = triAngles(52, 52);
    close(ang(incenter(u.A, u.B, u.C), u.B, u.C), 128);
    close(ang(u.A, u.B, u.C), num(n, "a3"));
    const v = triAngles(65, 65);
    close(ang(circum(v.A, v.B, v.C), v.B, v.C), 100);
    close(ang(incenter(v.A, v.B, v.C), v.B, v.C), num(n, "d2"));
  });
  it("외심·내심과 나뉜 각", () => {
    const t = triAngles(55, 65);
    const O = circum(t.A, t.B, t.C);
    close(ang(t.A, O, t.B), 25);
    close(ang(t.B, O, t.C), 30);
    close(ang(t.C, O, t.A), num(n, "a1"));
    const u = triAngles(50, 70);
    const I = incenter(u.A, u.B, u.C);
    close(ang(u.A, I, u.B), 30);
    close(ang(u.B, I, u.C), 25);
    close(ang(u.C, I, u.A), num(n, "a2"));
    const C: Pt = [0, 0], A = mul(dir(0), Math.cos(34 * R) * 10), B = mul(dir(90), Math.sin(34 * R) * 10);
    close(ang(A, B, C), 34);
    close(ang(C, mid(A, B), B), num(n, "a5"));
  });
  it("내심을 지나는 평행선 (d1)", () => {
    const { A, B, C } = triSides(8, 7, 9);
    const I = incenter(A, B, C);
    const D = meet(I, sub(C, B), A, sub(B, A));
    const E = meet(I, sub(C, B), A, sub(C, A));
    close(dist(A, D) + dist(D, E) + dist(E, A), num(n, "d1"));
  });
  it("영재", () => {
    const t = triAngles(75, 45);
    const O = circum(t.A, t.B, t.C);
    const k = [ang(O, t.A, t.B), ang(O, t.B, t.C), ang(O, t.C, t.A)].map((x) => x / 30);
    k.forEach((x, i) => close(x, [3, 4, 5][i]));
    close(ang(t.A, t.B, t.C), num(n, "g1-3"));
    let per = 0;
    for (let a = 1; a < 13; a++) for (let b = a; b < 13; b++) if (a * a + b * b === 169 && (a + b - 13) / 2 === 2) per = a + b + 13;
    expect(per).toBe(num(n, "g2-1"));
    const s = triSides(9, 7, 8);
    const Is = incenter(s.A, s.B, s.C);
    close(dist(s.B, foot(Is, s.A, s.B)), num(n, "g2-2"));
    const r = triAngles(35, 55);
    const Or = circum(r.A, r.B, r.C);
    close(Or[1], 0);
    expect(55).toBe(num(n, "g2-3"));
    const u = triAngles(70, 70);
    close(ang(u.B, circum(u.A, u.B, u.C), incenter(u.A, u.B, u.C)), num(n, "g3-1"));
    const v = triAngles(90, 30);
    const I = incenter(v.A, v.B, v.C);
    const q = [ang(I, v.A, v.B), ang(I, v.B, v.C), ang(I, v.C, v.A)].map((x) => x / 15);
    q.forEach((x, i) => close(x, [7, 8, 9][i]));
    close(ang(v.C, v.A, v.B), num(n, "g3-3"));
  });
});

describe("평행사변형과 여러 사각형", () => {
  const n = "m.m2.quad.properties";
  /** 평행사변형 ABCD: B 원점, BC 는 x 축, ∠B = b */
  const para = (ab: number, bc: number, b: number) => {
    const B: Pt = [0, 0], C: Pt = [bc, 0], A = mul(dir(b), ab);
    return { A, B, C, D: add(A, C) };
  };
  it("각과 대각선", () => {
    const p = para(3, 5, 115);
    close(ang(p.A, p.B, p.D), 65);
    close(ang(p.B, p.A, p.C), num(n, "c1"));
    close(ang(p.C, p.B, p.D), num(n, "c2"));
    close(180 * 3 / 5, num(n, "a1"));
    const q = para(6, 9, 63);
    const E = meet(q.A, bis(q.A, q.B, q.D), q.B, [1, 0]);
    close(dist(E, q.C), num(n, "a2"));
    const O = mid(q.A, q.C);
    close(area(q.A, O, q.B) / area(q.A, q.B, q.C, q.D) * 60, num(n, "a3"));
  });
  it("평행선과 넓이", () => {
    const B: Pt = [0, 0], C: Pt = [10, 0], A: Pt = [1, 6], D: Pt = [1 + 20 / 3, 6];
    const O = meet(A, sub(C, A), B, sub(D, B));
    close(area(A, B, C), 30);
    close(area(O, B, C), 18);
    close(area(O, C, D), num(n, "a4"));
    const p = para(5, 10, 60);
    const S = area(p.A, p.B, p.C, p.D);
    for (const P of [[4, 2], [6, 3.5], [8, 1]] as Pt[]) close((area(P, p.A, p.B) + area(P, p.C, p.D)) / S, 0.5);
    expect(num(n, "d1")).toBe((14 + 11) * 2);
  });
  it("직사각형 대각선", () => {
    const B: Pt = [0, 0], C: Pt = [1, 0], A: Pt = [0, Math.sqrt(3)];
    const O = mid(A, C);
    close(ang(O, A, B), 120);
    close(ang(B, O, C), num(n, "d2"));
  });
  it("영재 1층", () => {
    const p = para(4, 7, 70);
    const P = meet(p.B, bis(p.B, p.A, p.C), p.C, bis(p.C, p.B, p.D));
    close(ang(P, p.B, p.C), num(n, "g1-1"));
    const q = para(5, 8, 75);
    const E = meet(q.A, bis(q.A, q.B, q.D), q.B, [1, 0]);
    const F = meet(q.D, bis(q.D, q.A, q.C), q.B, [1, 0]);
    close(dist(E, F), num(n, "g1-2"));
    const A: Pt = [0, 0], B: Pt = [4, 0], C: Pt = [5, 3];
    const Ds = new Set([add(A, sub(C, B)), add(A, sub(B, C)), sub(add(B, C), A)].map((d) => d.join(",")));
    expect(Ds.size).toBe(num(n, "g1-3"));
  });
  it("영재 2층", () => {
    const A: Pt = [0, 1], B: Pt = [0, 0], C: Pt = [1, 0], D: Pt = [1, 1];
    const P = meet(A, dir(-20), B, sub(D, B));
    close(ang(A, P, D), 20);
    close(ang(C, P, B), num(n, "g2-1"));
    const E: Pt = [0.5, Math.sqrt(3) / 2];
    close(ang(E, A, D), num(n, "g2-2"));
    const B2: Pt = [0, 0], C2: Pt = [3, 0], A2: Pt = [0.4, 10], D2: Pt = [2.4, 10];
    const O = meet(A2, sub(C2, A2), B2, sub(D2, B2));
    close(area(A2, O, D2), 4);
    close(area(B2, O, C2), 9);
    close(area(A2, B2, C2, D2), num(n, "g2-3"));
  });
  it("영재 3층", () => {
    const p = para(7, 11, 65);
    const lA = { o: p.A, d: bis(p.A, p.B, p.D) }, lB = { o: p.B, d: bis(p.B, p.A, p.C) };
    const lC = { o: p.C, d: bis(p.C, p.B, p.D) }, lD = { o: p.D, d: bis(p.D, p.A, p.C) };
    const X = meet(lA.o, lA.d, lB.o, lB.d), Y = meet(lC.o, lC.d, lD.o, lD.d);
    const Z = meet(lB.o, lB.d, lC.o, lC.d), W = meet(lD.o, lD.d, lA.o, lA.d);
    close(dist(X, Y), num(n, "g3-1"));
    close(dist(Z, W), num(n, "g3-1"));
    const q = para(6, 8, 70);
    const S = area(q.A, q.B, q.C, q.D);
    const M = mid(q.B, q.C), N = mid(q.C, q.D);
    close((area(q.A, M, N) / S) * 48, num(n, "g3-2"));
    const A: Pt = [0, 6], B: Pt = [0, 0], C: Pt = [6, 0], D: Pt = [6, 6];
    for (const e of [1, 2.5, 4]) {
      const E: Pt = [e, 0];
      const F = meet(A, dir(-90 + ang(A, B, E) + 45), D, [0, -1]);
      close(ang(A, E, F), 45);
      close(dist(C, E) + dist(E, F) + dist(F, C), num(n, "g3-3"));
    }
  });
});

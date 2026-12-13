import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T46 중1 작도와 합동: 삼각형 개수는 완전 탐색, 합동 문제는 좌표로 그려 길이·각을 다시 잰다. */
const IDS = ["m.m1.cong.construct", "m.m1.cong.triangle", "m.m1.cong.congruence"];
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
const choiceOptions = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.options;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const isTri = (a: number, b: number, c: number) => {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return x + y > z;
};
/** 둘레 n, 자연수 변 삼각형 (a ≤ b ≤ c) */
const byPerimeter = (n: number, ok: (a: number, b: number, c: number) => boolean = () => true) => {
  let k = 0;
  for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) {
    const c = n - a - b;
    if (c >= b && isTri(a, b, c) && ok(a, b, c)) k++;
  }
  return k;
};
const triples = (sticks: number[]) => {
  let k = 0;
  for (let i = 0; i < sticks.length; i++) for (let j = i + 1; j < sticks.length; j++) for (let l = j + 1; l < sticks.length; l++) if (isTri(sticks[i], sticks[j], sticks[l])) k++;
  return k;
};
type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const len = (a: V) => Math.hypot(a[0], a[1]);
const ang = (p: V, o: V, q: V) => {
  const u = sub(p, o), v = sub(q, o);
  return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v))) * 180) / Math.PI;
};
const rot = (p: V, c: V, deg: number): V => {
  const t = (deg * Math.PI) / 180, d = sub(p, c);
  return [c[0] + d[0] * Math.cos(t) - d[1] * Math.sin(t), c[1] + d[0] * Math.sin(t) + d[1] * Math.cos(t)];
};

describe("T46 간단한 도형의 작도", () => {
  const N = "m.m1.cong.construct";
  it("교과 단계", () => {
    for (const id of ["c1", "c2", "c3", "p1", "r1", "a1", "a2"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "p2")).toBe(3);
    expect(num(N, "r2")).toBe(5 * 3);
    expect(num(N, "r3")).toBe(360 / 60);
    expect(num(N, "a3")).toBe(60 * 2);
    expect(num(N, "a4")).toBe(90);
    expect(num(N, "a5")).toBe(8 / 2);
    expect(num(N, "d1")).toBe(90 / 4);
    expect(num(N, "d2")).toBe(60 / 4);
  });
  it("영재 트랙", () => {
    expect(range(0, 5).filter((k) => k % 2 === 0).length).toBe(num(N, "g1-1"));
    expect(num(N, "g1-2")).toBe(2);
    expect(num(N, "g1-3")).toBe(60 + 15);
    expect(num(N, "g2-1")).toBe(105 - 60);
    expect(num(N, "g2-2")).toBe(4 * 2);
    expect(num(N, "g2-3")).toBe(2 ** 3);
    expect(num(N, "g3-1")).toBe(360 / 8);
    expect(num(N, "g3-2")).toBe(6 * 2);
    const visited = new Set<number>();
    for (let p = 0; !visited.has(p); p = (p + 3) % 12) visited.add(p);
    expect(visited.size).toBe(num(N, "g3-3"));
  });
});

describe("T46 삼각형의 작도", () => {
  const N = "m.m1.cong.triangle";
  it("교과 단계", () => {
    for (const id of ["c1", "c2", "p1", "r2", "a3", "a4", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect([isTri(3, 4, 5), isTri(2, 3, 5), isTri(1, 2, 4)]).toEqual([true, false, false]);
    // 두 변과 끼인각이 아닌 각(SSA): 각의 이웃 변 adj, 맞은편 변 opp 로 만들 수 있는 삼각형 개수
    const ssaCount = (adj: number, opp: number, deg: number) => {
      const h = adj * Math.sin((deg * Math.PI) / 180);
      if (opp < h - 1e-9) return 0;
      if (Math.abs(opp - h) < 1e-9 || opp >= adj) return 1;
      return 2;
    };
    // p1 보기 2: AB = 6 (∠A 이웃), BC = 5 (∠A 맞은편) → 두 가지라 하나로 정해지지 않음
    expect(ssaCount(6, 5, 50)).toBe(2);
    expect(choiceOptions(N, "p1")[1]).toBe("AB = 6 cm, BC = 5 cm, ∠A = 50°");
    // a4 보기 1: AB = 6 (∠B 이웃), AC = 5 (∠B 맞은편) → 두 가지
    expect(ssaCount(6, 5, 40)).toBe(2);
    expect(choiceOptions(N, "a4")[0]).toBe("AB = 6 cm, AC = 5 cm, ∠B = 40°");
    // 예전 보기(맞은편 변이 더 긴 경우)는 하나로 정해짐을 확인
    expect(ssaCount(5, 6, 50)).toBe(1);
    expect(Math.max(...range(1, 30).filter((x) => isTri(4, 7, x)))).toBe(num(N, "c3"));
    expect(wrong(N, "c3")).toEqual([11]);
    expect(range(1, 30).filter((x) => isTri(3, 8, x)).length).toBe(num(N, "p2"));
    let best = 0;
    for (let a = 1; a < 12; a++) for (let b = 1; a + b < 12; b++) if (isTri(a, b, 12 - a - b)) best = Math.max(best, a, b, 12 - a - b);
    expect(best).toBe(num(N, "r1"));
    expect(range(1, 30).filter((x) => isTri(7, 3, x)).length).toBe(num(N, "r3"));
    expect(range(1, 30).filter((x) => isTri(4, 6, x)).length).toBe(num(N, "a1"));
    expect(triples([2, 3, 4, 5])).toBe(num(N, "a2"));
    expect(isTri(7, 3, 3)).toBe(false);
    expect(byPerimeter(15)).toBe(num(N, "d1"));
    expect(Math.min(...range(1, 30).filter((x) => isTri(x, x + 2, x + 5)))).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(byPerimeter(12)).toBe(num(N, "g1-1"));
    expect(triples(range(1, 6))).toBe(num(N, "g1-2"));
    const iso = [[3, 3, 7], [7, 7, 3]].filter(([a, b, c]) => isTri(a, b, c)).map(([a, b, c]) => a + b + c);
    expect(iso).toEqual([num(N, "g1-3")]);
    let k = 0;
    for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) if (isTri(a, b, 6)) k++;
    expect(k).toBe(num(N, "g2-1"));
    expect(byPerimeter(20, (a, b, c) => (a === b || b === c) && !(a === b && b === c))).toBe(num(N, "g2-2"));
    expect(range(1, 30).filter((x) => isTri(x, 2 * x, 10)).length).toBe(num(N, "g2-3"));
    expect(byPerimeter(24)).toBe(num(N, "g3-1"));
    expect(triples(range(1, 10))).toBe(num(N, "g3-2"));
    let m = 0;
    for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) if (isTri(a, b, 10)) m++;
    expect(m).toBe(num(N, "g3-3"));
  });
});

describe("T46 삼각형의 합동 조건", () => {
  const N = "m.m1.cong.congruence";
  it("교과 단계", () => {
    for (const id of ["c1", "c3", "p1", "p2", "r1", "a2", "a3", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "c2")).toBe(50);
    // 강 너비: B(0,0), A(0,h), C(20,0), D(40,0), E(40,-35) 에서 A, C, E 가 일직선이 되는 h
    const h = range(1, 100).find((y) => Math.abs((y - 0) / (0 - 20) - (0 - -35) / (20 - 40)) < 1e-9);
    expect(h).toBe(num(N, "r2"));
    expect(num(N, "r3")).toBe(5 + 7 + 6);
    expect(num(N, "a1")).toBe(180 - 70 - 45);
    expect(num(N, "a4")).toBe((24 * 2) / 8);
    // 정삼각형 ABC, BD = CE: △ABD ≡ △BCE 이면 ∠CBE = ∠BAD
    const A: V = [0, Math.sqrt(3)], B: V = [-1, 0], C: V = [1, 0];
    for (const t of [0.2, 0.5, 0.8]) {
      const D: V = [B[0] + 2 * t, 0];
      const E: V = [C[0] + (A[0] - C[0]) * t, C[1] + (A[1] - C[1]) * t];
      expect(ang(B, A, D)).toBeCloseTo(ang(C, B, E), 9);
    }
    expect(num(N, "d1")).toBe(20);
    const P: V = [0.3, 2], M: V = [0.3, 0];
    expect(ang(P, M, [-1, 0])).toBeCloseTo(num(N, "d2"), 9);
  });
  it("영재 트랙", () => {
    // 정사각형 A(0,1) B(0,0) C(1,0) D(1,1), BE = CF
    for (const t of [0.2, 0.5, 0.7]) {
      const E: V = [t, 0], F: V = [1, t];
      expect(ang([0, 1], [0, 0], E) - 90 + ang(E, [0, 1], [0, 0])).toBeCloseTo(ang(E, [0, 1], [0, 0]), 9);
      expect(ang([0, 1], [0, 0], E)).toBeCloseTo(90, 9);
      expect(ang(E, [0, 1], [0, 0])).toBeCloseTo(ang(F, [0, 0], [1, 0]), 9);
    }
    expect(num(N, "g1-1")).toBe(25);
    const A: V = [0, Math.sqrt(3)], B: V = [-1, 0], C: V = [1, 0];
    const t = 0.3;
    const D: V = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const Ee: V = [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t];
    const Ff: V = [C[0] + (A[0] - C[0]) * t, C[1] + (A[1] - C[1]) * t];
    expect(ang(Ee, D, Ff)).toBeCloseTo(num(N, "g1-2"), 9);
    expect(range(1, 50).filter((x) => 2 * x + 1 === 3 * x - 4)).toEqual([num(N, "g1-3")]);
    expect(num(N, "g2-1")).toBe(9);
    let eq = 0;
    const hex: V[] = range(0, 5).map((k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)]);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) {
      const s = [len(sub(hex[i], hex[j])), len(sub(hex[j], hex[k])), len(sub(hex[k], hex[i]))];
      if (Math.abs(s[0] - s[1]) < 1e-9 && Math.abs(s[1] - s[2]) < 1e-9) eq++;
    }
    expect(eq).toBe(num(N, "g2-2"));
    expect(num(N, "g2-3")).toBe(10 / 2);
    // 정사각형 A(0,1) B(0,0) C(1,0) D(1,1), 안쪽 정삼각형 PAB
    const P: V = [Math.sqrt(3) / 2, 0.5];
    expect(ang(P, [1, 1], [1, 0])).toBeCloseTo(num(N, "g3-1"), 9);
    // 정삼각형 ABC, ADE (A 공유, 둘 다 시계 반대 방향): BD 와 CE 가 이루는 각
    expect(find(N, "g3-2").prompt).toContain("시계 반대 방향");
    const a: V = [0, 0], b: V = [2, 0], c = rot(b, a, 60), d: V = [1.3, -0.9], e = rot(d, a, 60);
    const u = sub(d, b), v = sub(e, c);
    const between = (Math.acos((u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v))) * 180) / Math.PI;
    expect(Math.min(between, 180 - between)).toBeCloseTo(num(N, "g3-2"), 9);
    // 정사각형 한 변 s 에서 BE = 3, DF = 4, ∠EAF = 45° 가 되는 s 를 찾아 EF 를 잰다
    let s = 0;
    for (let k = 40001; k < 200000; k++) {
      const side = k / 10000;
      const A2: V = [0, side], E2: V = [3, 0], F2: V = [side, side - 4];
      if (Math.abs(ang(E2, A2, F2) - 45) < 1e-3) { s = side; break; }
    }
    expect(s).toBeGreaterThan(4);
    expect(len(sub([3, 0], [s, s - 4]))).toBeCloseTo(num(N, "g3-3"), 2);
  });
});

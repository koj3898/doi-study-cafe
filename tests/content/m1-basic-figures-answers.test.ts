import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T45 중1 기본 도형: 개수는 완전 탐색, 공간의 위치 관계는 꼭짓점 좌표로 직선을 분류해 확인한다. */
const IDS = ["m.m1.fig.basics", "m.m1.fig.angles", "m.m1.fig.position", "m.m1.fig.parallel"];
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
const C2 = (n: number) => (n * (n - 1)) / 2;

/** 한 직선 위 n 개 점: 서로 다른 반직선 수 */
const rays = (n: number) => {
  const set = new Set<string>();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) set.add(`${i}${j < i ? "L" : "R"}`);
  return set.size;
};

// ---- 공간 직선 분류 ----
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const zero = (v: V3) => v.every((x) => Math.abs(x) < 1e-9);
type Seg = [V3, V3];
/** 두 직선(선분을 연장)의 관계 */
const rel = ([p1, p2]: Seg, [q1, q2]: Seg): "same" | "parallel" | "meet" | "skew" => {
  const d1 = sub(p2, p1);
  const d2 = sub(q2, q1);
  const w = sub(q1, p1);
  if (zero(cross(d1, d2))) return zero(cross(d1, w)) ? "same" : "parallel";
  return Math.abs(dot(w, cross(d1, d2))) < 1e-9 ? "meet" : "skew";
};
const prism = (n: number, regular = true) => {
  const top: V3[] = range(0, n - 1).map((k) => [Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n), 1]);
  if (!regular) top.forEach((p, k) => (p[0] *= 1 + k * 0.13));
  const bot: V3[] = top.map(([x, y]) => [x, y, 0]);
  const edges: Seg[] = [];
  for (let k = 0; k < n; k++) {
    edges.push([top[k], top[(k + 1) % n]], [bot[k], bot[(k + 1) % n]], [top[k], bot[k]]);
  }
  return { top, bot, edges };
};
// 직육면체 ABCD-EFGH
const P: Record<string, V3> = { A: [0, 0, 1], B: [2, 0, 1], C: [2, 3, 1], D: [0, 3, 1], E: [0, 0, 0], F: [2, 0, 0], G: [2, 3, 0], H: [0, 3, 0] };
const E = ["AB", "BC", "CD", "DA", "EF", "FG", "GH", "HE", "AE", "BF", "CG", "DH"].map((s) => [P[s[0]], P[s[1]]] as Seg);
const seg = (s: string): Seg => [P[s[0]], P[s[1]]];
const count = (s: Seg, edges: Seg[], r: string) => edges.filter((e) => rel(s, e) === r).length;
const countSkewPairs = (edges: Seg[]) => {
  let c = 0;
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) if (rel(edges[i], edges[j]) === "skew") c++;
  return c;
};
/** 면 위 세 점으로 법선 */
const normal = (a: V3, b: V3, c: V3) => cross(sub(b, a), sub(c, a));
const edgeParallelToFace = (s: Seg, n: V3, a: V3) => Math.abs(dot(sub(s[1], s[0]), n)) < 1e-9 && Math.abs(dot(sub(s[0], a), n)) > 1e-9;
const edgePerpFace = (s: Seg, n: V3) => zero(cross(sub(s[1], s[0]), n));

describe("T45 점, 선, 면", () => {
  const N = "m.m1.fig.basics";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(2 * 3);
    expect(num(N, "c2")).toBe(3 * 3);
    expect(choice(N, "c3")).toEqual([0]);
    expect(num(N, "p1")).toBe(C2(4));
    expect(wrong(N, "p1")).toEqual([4 * 3]);
    expect(num(N, "p2")).toBe(12 / 4 + 12 / 2);
    expect(choice(N, "r1")).toEqual([0]);
    expect(num(N, "r2")).toBe(2000 / 2 - 800);
    expect(num(N, "r3")).toBe(5 * 2);
    expect(num(N, "a1")).toBe(rays(4));
    expect(num(N, "a2")).toBe(C2(4));
    expect(num(N, "a3")).toBe(1);
    expect(num(N, "a4")).toBe(20 - (20 * 2) / 5 / 2);
    expect(num(N, "a5")).toBe(12 + 18);
    expect(num(N, "d1")).toBe(C2(5));
    expect(num(N, "d2")).toBe(18 / 3);
  });
  it("영재 트랙", () => {
    expect(range(2, 30).filter((n) => C2(n) === 28)).toEqual([num(N, "g1-1")]);
    expect(num(N, "g1-2")).toBe(C2(6));
    expect(num(N, "g1-3")).toBe(rays(5));
    expect(num(N, "g2-1")).toBe(C2(5) - C2(3) + 1);
    expect(range(3, 30).filter((n) => 5 * n === 50)).toEqual([num(N, "g2-2")]);
    expect(range(1, 28).filter((x) => 7 * x === 28).map((x) => 2 * x)).toEqual([num(N, "g2-3")]);
    expect(num(N, "g3-1")).toBe(C2(4));
    expect(num(N, "g3-2")).toBe(1 + 4 + C2(4));
    expect(num(N, "g3-3")).toBe(14 + 16 - 22);
  });
});

describe("T45 각", () => {
  const N = "m.m1.fig.angles";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(num(N, "c2")).toBe(40);
    expect(wrong(N, "c2")).toEqual([140]);
    expect(num(N, "c3")).toBe(180 - 40);
    expect(range(1, 90).filter((x) => 6 * x === 180)).toEqual([num(N, "p1")]);
    expect(range(1, 90).filter((x) => x === 3 * x - 20)).toEqual([num(N, "p2")]);
    expect(num(N, "r1")).toBe(90);
    expect(num(N, "r2")).toBe(35);
    expect(num(N, "r3")).toBe(3);
    const hour = 4 * 30 + 30 * 0.5;
    expect(num(N, "a1")).toBe(Math.abs(30 * 6 - hour));
    expect(range(1, 90).filter((x) => 2 * x + 10 + 3 * x - 5 === 180)).toEqual([num(N, "a2")]);
    expect(num(N, "a3")).toBe(180 - 50 - 60);
    expect(num(N, "a4")).toBe((6 * 8) / 2);
    expect(num(N, "a5")).toBe(2 * C2(3));
    expect(num(N, "d1")).toBe(2 * C2(4));
    expect(range(1, 90).filter((x) => x + 30 + 2 * x === 180)).toEqual([num(N, "d2")]);
  });
  it("영재 트랙", () => {
    // 6t − (30 + 0.5t) = 90 → t = 240/11
    expect(frac(N, "g1-1")).toEqual([240, 11]);
    expect(6 * (240 / 11) - (30 + 0.5 * (240 / 11))).toBeCloseTo(90, 9);
    expect(range(2, 20).filter((n) => 2 * C2(n) === 30)).toEqual([num(N, "g1-2")]);
    const a = 180 / 5;
    expect(num(N, "g1-3")).toBe(a + 3 * a);
    // 하루 동안 겹침·일직선: 분 단위로 각을 따라가며 센다
    const countHits = (target: number) => {
      let c = 0;
      for (let s = 1; s <= 24 * 3600; s++) {
        const rel = (t: number) => ((5.5 * t) / 60 - target + 720) % 360;
        if (rel(s) < rel(s - 1)) c++;
      }
      return c;
    };
    expect(countHits(0)).toBe(num(N, "g2-1"));
    expect(countHits(180)).toBe(num(N, "g2-2"));
    expect(range(1, 44).every((aa) => (2 * aa) / 2 + (90 - 2 * aa) / 2 === num(N, "g2-3"))).toBe(true);
    expect(frac(N, "g3-1")).toEqual([180, 11]);
    expect(90 / 5.5).toBeCloseTo(180 / 11, 12);
    expect(choice(N, "g3-2")).toEqual([0]);
    expect(num(N, "g3-3")).toBe((30 * 2) / 5);
  });
});

describe("T45 위치 관계", () => {
  const N = "m.m1.fig.position";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(num(N, "c2")).toBe(count(seg("AB"), E, "parallel"));
    expect(num(N, "c3")).toBe(count(seg("AB"), E, "meet"));
    expect(num(N, "p1")).toBe(count(seg("AB"), E, "skew"));
    expect(wrong(N, "p1")).toEqual([count(seg("AB"), E, "skew") + count(seg("AB"), E, "parallel")]);
    const nTop = normal(P.A, P.B, P.C);
    expect(num(N, "p2")).toBe(E.filter((e) => edgeParallelToFace(e, nTop, P.A)).length);
    for (const id of ["r1", "a5"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "r2")).toBe(4);
    expect(num(N, "r3")).toBe(1);
    expect(num(N, "a1")).toBe(count(seg("BF"), E, "skew"));
    const nFront = normal(P.A, P.B, P.F);
    expect(num(N, "a2")).toBe(E.filter((e) => edgePerpFace(e, nFront)).length);
    const tri = prism(3, false);
    const ab = tri.edges[0];
    expect(num(N, "a3")).toBe(count(ab, tri.edges, "skew"));
    expect(wrong(N, "a3")).toEqual([count(ab, tri.edges, "skew") + count(ab, tri.edges, "parallel")]);
    let par = 0;
    for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) if (rel(E[i], E[j]) === "parallel") par++;
    expect(num(N, "a4")).toBe(par);
    expect(num(N, "d1")).toBe(E.filter((e) => rel(seg("AB"), e) === "skew" && edgePerpFace(e, nTop)).length);
    const pent = prism(5);
    expect(num(N, "d2")).toBe(count(pent.edges[2], pent.edges, "skew"));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(countSkewPairs(E));
    // AE 와 평행한 면: 면의 법선과 AE 가 수직이고 AE 가 그 면 위에 있지 않음
    const faces: V3[][] = [["A", "B", "C", "D"], ["E", "F", "G", "H"], ["A", "B", "F", "E"], ["B", "C", "G", "F"], ["C", "D", "H", "G"], ["D", "A", "E", "H"]].map((f) => f.map((v) => P[v]));
    expect(num(N, "g1-2")).toBe(faces.filter((f) => edgeParallelToFace(seg("AE"), normal(f[0], f[1], f[2]), f[0])).length);
    expect(num(N, "g1-3")).toBe(countSkewPairs(prism(3, false).edges));
    const hex = prism(6);
    expect(num(N, "g2-1")).toBe(count(hex.edges[0], hex.edges, "skew"));
    expect(num(N, "g2-2")).toBe(8);
    expect(num(N, "g2-3")).toBe(count([P.A, P.C], E, "skew"));
    expect(num(N, "g3-1")).toBe(3 + (C2(6) - 3));
    const o: Record<string, V3> = { a: [1, 0, 0], b: [-1, 0, 0], c: [0, 1, 0], d: [0, -1, 0], e: [0, 0, 1], f: [0, 0, -1] };
    const oct: Seg[] = [];
    const keys = Object.keys(o);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (dot(o[keys[i]], o[keys[j]]) === 0) oct.push([o[keys[i]], o[keys[j]]]);
    expect(oct.length).toBe(12);
    expect(num(N, "g3-2")).toBe(count(oct[0], oct, "skew"));
    const apex: V3 = [0.3, 0.2, 2];
    const base: V3[] = [[0, 0, 0], [2, 0, 0], [2.4, 1.5, 0], [-0.3, 1.8, 0]];
    const pyr: Seg[] = [...base.map((b) => [apex, b] as Seg), ...base.map((b, k) => [b, base[(k + 1) % 4]] as Seg)];
    expect(num(N, "g3-3")).toBe(countSkewPairs(pyr));
  });
});

describe("T45 평행선의 성질", () => {
  const N = "m.m1.fig.parallel";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(65);
    expect(num(N, "c2")).toBe(65);
    for (const id of ["c3", "p2", "a4"]) expect(choice(N, id), id).toEqual([0]);
    expect(num(N, "p1")).toBe(180 - 65);
    expect(wrong(N, "p1")).toEqual([65]);
    expect(num(N, "r1")).toBe(70);
    expect(num(N, "r2")).toBe(50);
    expect(num(N, "r3")).toBe(180);
    expect(num(N, "a1")).toBe(30 + 40);
    expect(range(1, 90).filter((x) => 2 * x + 10 + x + 50 === 180)).toEqual([num(N, "a2")]);
    expect(range(1, 90).filter((x) => 3 * x - 15 === 2 * x + 20)).toEqual([num(N, "a3")]);
    expect(num(N, "a5")).toBe(180 - 55 - 65);
    expect(num(N, "d1")).toBe(180 - 65 - 65);
    expect(range(1, 90).filter((x) => 3 * x === 120)).toEqual([num(N, "d2")]);
  });
  it("영재 트랙", () => {
    expect(range(1, 90).filter((x) => 2 * x + 20 === 100)).toEqual([num(N, "g1-1")]);
    expect(num(N, "g1-2")).toBe(8 / 2);
    expect(num(N, "g1-3")).toBe(3 * 2);
    expect(num(N, "g2-1")).toBe(60 - 20);
    expect(num(N, "g2-2")).toBe(180 - 2 * 70);
    expect(num(N, "g2-3")).toBe((90 * 2) / 3);
    expect(range(1, 79).filter((x) => x % 10 === 0 && (80 - x) % 10 === 0 && 80 - x > 0).length).toBe(num(N, "g3-1"));
    expect(range(1, 50).filter((n) => 4 * n === 40)).toEqual([num(N, "g3-2")]);
    expect(num(N, "g3-3")).toBe(180 - 70);
  });
});

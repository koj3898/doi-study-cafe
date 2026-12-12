import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T18 다각형의 둘레와 넓이: 공식·도형 계산과 완전 탐색으로 정답을 다시 구한다. */
const IDS = [
  "m.e5.area.perimeter",
  "m.e5.area.rectangle",
  "m.e5.area.parallelogram",
  "m.e5.area.triangle",
  "m.e5.area.trapezoid-rhombus",
];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? []),
];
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
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const pairs = (n: number) => range(1, n).filter((d) => n % d === 0);
const rectP = (a: number, b: number) => (a + b) * 2;
const tri = (b: number, h: number) => (b * h) / 2;
const trap = (a: number, b: number, h: number) => ((a + b) * h) / 2;
const rhom = (d1: number, d2: number) => (d1 * d2) / 2;
type Pt = [number, number];
/** 신발끈 공식 넓이 */
const shoelace = (ps: Pt[]) =>
  Math.abs(ps.reduce((s, [x, y], i) => { const [u, v] = ps[(i + 1) % ps.length]; return s + x * v - u * y; }, 0)) / 2;
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** 다각형 둘레 위 격자점 수 */
const boundary = (ps: Pt[]) =>
  ps.reduce((s, [x, y], i) => { const [u, v] = ps[(i + 1) % ps.length]; return s + gcd(u - x, v - y); }, 0);

/** 정사각형 n 개를 이어 붙인 모양(폴리오미노)들 */
function polyominoes(n: number): Set<string>[] {
  const norm = (s: Pt[]) => {
    const mx = Math.min(...s.map((p) => p[0]));
    const my = Math.min(...s.map((p) => p[1]));
    return s.map(([x, y]) => `${x - mx},${y - my}`).sort().join(";");
  };
  let shapes = new Map<string, Pt[]>([["0,0", [[0, 0]]]]);
  for (let k = 2; k <= n; k++) {
    const next = new Map<string, Pt[]>();
    for (const s of shapes.values()) {
      const has = new Set(s.map((p) => p.join(",")));
      for (const [x, y] of s)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const q: Pt = [x + dx, y + dy];
          if (has.has(q.join(","))) continue;
          const t = [...s, q];
          next.set(norm(t), t);
        }
    }
    shapes = next;
  }
  return [...shapes.values()].map((s) => new Set(s.map((p) => p.join(","))));
}
const perimeterOf = (s: Set<string>) => {
  let p = 0;
  for (const c of s) {
    const [x, y] = c.split(",").map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!s.has(`${x + dx},${y + dy}`)) p++;
  }
  return p;
};

describe("정다각형과 사각형의 둘레", () => {
  const N = "m.e5.area.perimeter";
  it("교과 문제", () => {
    expect(7 * 3).toBe(num(N, "c1"));
    expect(6 * 6).toBe(num(N, "c2"));
    expect(rectP(9, 4)).toBe(num(N, "p1"));
    expect(wrong(N, "p1")).toEqual([9 + 4, 9 * 4]);
    expect(11 * 4).toBe(num(N, "p2"));
    expect(rectP(12, 8)).toBe(num(N, "r1"));
    expect(wrong(N, "r1")).toEqual([12 + 8, 12 * 8]);
    expect(25 * 4).toBe(num(N, "r2"));
    expect(40 * 8).toBe(num(N, "r3"));
    expect(48 / 6).toBe(num(N, "a1"));
    expect(range(1, 30).find((h) => rectP(9, h) === 30)).toBe(num(N, "a2"));
    expect(wrong(N, "a2")).toEqual([30 - 9]);
    expect(rectP(7, 5)).toBe(num(N, "a3"));
    expect((12 * 3) / 4).toBe(num(N, "a4"));
    expect(range(1, 40).find((w) => rectP(w, w - 4) === 40)).toBe(num(N, "a5"));
    expect(rectP(2 * 5, 2)).toBe(num(N, "d1"));
    expect(60 / 5).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    const rects = (p: number) => range(1, p).flatMap((h) => range(h, p).filter((w) => rectP(w, h) === p).map((w) => [w, h]));
    expect(rects(24).length).toBe(num(N, "g1-1"));
    expect(Math.max(...polyominoes(4).map(perimeterOf))).toBe(num(N, "g1-2"));
    // ㄱ자: 귀퉁이를 잘라도 둘레 그대로
    expect(10 + 6 + (10 - 3) + 2 + 3 + (6 - 2)).toBe(num(N, "g1-3"));
    // 계단 5층: 정사각형 하나씩 경계 세기
    const stair = new Set(range(1, 5).flatMap((row) => range(1, 6 - row).map((c) => `${c},${row}`)));
    expect(perimeterOf(stair)).toBe(num(N, "g2-1"));
    expect(rectP(9 / 3, 9)).toBe(num(N, "g2-2"));
    expect(rects(30).filter(([w, h]) => w > h && w >= 2 * h).length).toBe(num(N, "g2-3"));
    expect(range(1, 100).find((p) => p % 3 === 0 && p % 4 === 0 && p % 6 === 0)).toBe(num(N, "g3-1"));
    expect([...new Set(polyominoes(6).map(perimeterOf))].sort((a, b) => a - b)).toEqual(set(N, "g3-2"));
    // 가로 12, 세로 6 을 세로와 나란히 x 에서 자르면 6 이 두 번 더해진다
    // 세로와 나란히 자르면 자른 선은 6, 가로와 나란히 자르면 12
    const cuts = [
      ...range(1, 11).map((x) => ({ len: 6, total: rectP(x, 6) + rectP(12 - x, 6) })),
      ...range(1, 5).map((y) => ({ len: 12, total: rectP(12, y) + rectP(12, 6 - y) })),
    ];
    expect([...new Set(cuts.filter((c) => c.total === 48).map((c) => c.len))]).toEqual([num(N, "g3-3")]);
  });
});

describe("넓이의 단위와 직사각형의 넓이", () => {
  const N = "m.e5.area.rectangle";
  it("교과 문제", () => {
    expect(5 * 3).toBe(num(N, "c1"));
    expect(24).toBe(num(N, "c2"));
    const c3 = find(N, "c3").answer;
    expect(c3.kind === "choice" && c3.correct).toEqual([0]);
    expect([6 * 2, rectP(6, 2)]).toEqual([12, 16]);
    expect(8 * 7).toBe(num(N, "p1"));
    expect(wrong(N, "p1")).toEqual([rectP(8, 7)]);
    expect(100 * 100).toBe(num(N, "p2"));
    expect(4 * 3).toBe(num(N, "r1"));
    expect(30 * 30).toBe(num(N, "r2"));
    expect(3 * 2).toBe(num(N, "r3"));
    expect(72 / 9).toBe(num(N, "a1"));
    expect(range(1, 81).find((s) => s * s === 81)).toBe(num(N, "a2"));
    expect(200 * 300).toBe(num(N, "a3"));
    expect(4 * 1000 * 1000).toBe(num(N, "a4"));
    expect((28 / 4) ** 2).toBe(num(N, "a5"));
    expect(10 * 8 - 4 * 3).toBe(num(N, "d1"));
    expect(12 * 9 - 10 * 7).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    const byArea = (a: number) => pairs(a).filter((h) => h * h <= a).map((h) => [a / h, h]);
    expect(byArea(36).length).toBe(num(N, "g1-1"));
    expect(Math.min(...byArea(36).map(([w, h]) => rectP(w, h)))).toBe(num(N, "g1-2"));
    let sq = 0;
    for (let k = 1; k <= 5; k++) sq += (7 - k + 1) * (5 - k + 1);
    expect(sq).toBe(num(N, "g1-3"));
    expect(Math.max(...range(1, 11).map((h) => h * (12 - h)))).toBe(num(N, "g2-1"));
    expect((2 * 3 * (3 * 2)) / (3 * 2)).toBe(num(N, "g2-2"));
    expect(range(1, 50).find((s) => (s + 3) ** 2 - s * s === 39)).toBe(num(N, "g2-3"));
    const same: number[] = [];
    for (let h = 1; h <= 50; h++) for (let w = h; w <= 50; w++) if (w * h === rectP(w, h)) same.push(w * h);
    expect(same.sort((a, b) => a - b)).toEqual(set(N, "g3-1"));
    // 6 × 4 를 정사각형으로 덮는 최소 개수 (왼쪽 위 빈칸부터 채우는 완전 탐색)
    const W = 6, H = 4;
    const g = Array.from({ length: H }, () => Array<boolean>(W).fill(false));
    let best = Infinity;
    const solve = (cnt: number) => {
      if (cnt >= best) return;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++)
          if (!g[y][x]) {
            for (let k = Math.min(W - x, H - y); k >= 1; k--) {
              let ok = true;
              for (let i = 0; i < k && ok; i++) for (let j = 0; j < k; j++) if (g[y + i][x + j]) ok = false;
              if (!ok) continue;
              for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) g[y + i][x + j] = true;
              solve(cnt + 1);
              for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) g[y + i][x + j] = false;
            }
            return;
          }
      best = cnt;
    };
    solve(0);
    expect(best).toBe(num(N, "g3-2"));
    expect(byArea(12).map(([w, h]) => rectP(w, h)).sort((a, b) => a - b)).toEqual(set(N, "g3-3"));
  });
});

describe("평행사변형의 넓이", () => {
  const N = "m.e5.area.parallelogram";
  it("교과 문제", () => {
    expect(6 * 4).toBe(num(N, "c1"));
    expect(9 * 5).toBe(num(N, "c3"));
    expect(8 * 6).toBe(num(N, "p1"));
    expect(wrong(N, "p1")).toEqual([8 * 7]);
    expect(3 * 5).toBe(num(N, "r1"));
    expect(12 * 7).toBe(num(N, "r2"));
    expect(wrong(N, "r2")).toEqual([12 * 9]);
    expect(20 * 15 * 10).toBe(num(N, "r3"));
    expect(63 / 7).toBe(num(N, "a1"));
    expect(96 / 12).toBe(num(N, "a2"));
    expect((12 * 6) / 8).toBe(num(N, "a3"));
    expect(9).toBeLessThanOrEqual(12); // 높이는 다른 변보다 길 수 없다
    expect(500 * 400).toBe(num(N, "a4"));
    expect(wrong(N, "a4")).toEqual([50 * 40]);
    expect((8 * 6) / 12).toBe(num(N, "a5"));
    expect(18 / 3).toBe(num(N, "d1"));
    expect(15 * (8 / 2)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(pairs(24).length).toBe(num(N, "g1-1"));
    expect((4 * 2 * (6 / 2)) / (4 * 6)).toBe(num(N, "g1-2"));
    expect(18 * 2).toBe(num(N, "g1-3"));
    const other = (30 - 9 * 2) / 2;
    expect((9 * 4) / other).toBe(num(N, "g2-1"));
    expect((9 * 4) / other).toBeLessThanOrEqual(9);
    expect(4).toBeLessThanOrEqual(other);
    expect(12 * 8 - 5 * 8).toBe(num(N, "g2-2"));
    expect(Math.max(...range(1, 13).map((b) => b * (14 - b)))).toBe(num(N, "g2-3"));
    expect(range(6, 36).find((b) => b * (b - 5) === 36)).toBe(num(N, "g3-1"));
    // 점 P 의 위치를 바꿔도 마주 보는 두 삼각형 넓이 합은 절반 (밑변 10, 높이 5, 기울기 3)
    const A: Pt = [0, 0], B: Pt = [10, 0], C: Pt = [13, 5], D: Pt = [3, 5];
    for (const P of [[5, 2], [8, 1], [4, 4]] as Pt[]) {
      expect(shoelace([A, B, P]) + shoelace([C, D, P])).toBe(shoelace([A, B, C, D]) / 2);
    }
    expect(50 / 2 - 9).toBe(num(N, "g3-2"));
    const choose2 = (n: number) => (n * (n - 1)) / 2;
    expect(choose2(4) * choose2(5)).toBe(num(N, "g3-3"));
  });
});

describe("삼각형의 넓이", () => {
  const N = "m.e5.area.triangle";
  it("교과 문제", () => {
    expect(tri(8, 5)).toBe(num(N, "c1"));
    expect(wrong(N, "c1")).toEqual([8 * 5]);
    expect(tri(10, 7)).toBe(num(N, "c3"));
    expect(tri(12, 9)).toBe(num(N, "p1"));
    expect(wrong(N, "p1")).toEqual([12 * 9, tri(12, 10)]);
    expect(tri(30, 40)).toBe(num(N, "r1"));
    expect(tri(50, 26)).toBe(num(N, "r2"));
    expect(tri(6, 8)).toBe(num(N, "r3"));
    expect(wrong(N, "r3")).toEqual([tri(8, 10)]);
    expect((42 * 2) / 12).toBe(num(N, "a1"));
    expect((45 * 2) / 9).toBe(num(N, "a2"));
    expect(tri(10, 10)).toBe(num(N, "a3"));
    expect(tri(16, 9)).toBe(num(N, "a4"));
    expect(tri(5, 12)).toBe(num(N, "a5"));
    expect(14 * 3).toBe(num(N, "d1"));
    expect(shoelace([[0, 0], [10, 4], [5, 8]])).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(pairs(24).length).toBe(num(N, "g1-1"));
    for (const x of [0, 3, 12]) expect(shoelace([[0, 0], [12, 0], [x, 12]])).toBe(num(N, "g1-2"));
    expect(36 / 4).toBe(num(N, "g1-3"));
    expect((tri(15, 20) * 2) / 25).toBe(num(N, "g2-1"));
    expect(12 * 8 - tri(12, 8)).toBe(num(N, "g2-2"));
    expect((60 / 5) * 2).toBe(num(N, "g2-3"));
    // 3등분 점 육각형: 좌표로 확인 (넓이 54 인 삼각형)
    const T: Pt[] = [[0, 0], [9, 0], [3, 12]];
    expect(shoelace(T)).toBe(54);
    const at = (p: Pt, q: Pt, t: number): Pt => [p[0] + ((q[0] - p[0]) * t) / 3, p[1] + ((q[1] - p[1]) * t) / 3];
    const hex: Pt[] = [at(T[0], T[1], 1), at(T[0], T[1], 2), at(T[1], T[2], 1), at(T[1], T[2], 2), at(T[2], T[0], 1), at(T[2], T[0], 2)];
    expect(shoelace(hex)).toBe(num(N, "g3-1"));
    // 직사각형 12 × 10 안에 조건에 맞는 점 P(7, 7)이 실제로 있다
    const R: Pt[] = [[0, 0], [12, 0], [12, 10], [0, 10]];
    const P: Pt = [7, 7];
    const bottom = shoelace([R[0], R[1], P]), right = shoelace([R[1], R[2], P]);
    const top = shoelace([R[2], R[3], P]), left = shoelace([R[3], R[0], P]);
    expect([top, bottom, right]).toEqual([18, 42, 25]);
    expect(left).toBe(num(N, "g3-2"));
    // 3 × 3 격자점에서 넓이 2 인 삼각형 개수
    const pts: Pt[] = range(0, 2).flatMap((x) => range(0, 2).map((y) => [x, y] as Pt));
    let c = 0;
    for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) for (let k = j + 1; k < 9; k++) if (shoelace([pts[i], pts[j], pts[k]]) === 2) c++;
    expect(c).toBe(num(N, "g3-3"));
  });
});

describe("사다리꼴과 마름모의 넓이", () => {
  const N = "m.e5.area.trapezoid-rhombus";
  it("교과 문제", () => {
    expect(trap(4, 8, 5)).toBe(num(N, "c1"));
    expect(wrong(N, "c1")).toEqual([(4 + 8) * 5, tri(8, 5)]);
    expect(rhom(10, 8)).toBe(num(N, "c2"));
    expect(trap(6, 10, 7)).toBe(num(N, "p1"));
    expect(wrong(N, "p1")).toEqual([tri(10, 7), (6 + 10) * 7]);
    expect(rhom(12, 9)).toBe(num(N, "p2"));
    expect(trap(30, 50, 20)).toBe(num(N, "r1"));
    expect(rhom(60, 40)).toBe(num(N, "r2"));
    expect(trap(1, 3, 2)).toBe(num(N, "r3"));
    expect(range(1, 50).find((b) => trap(7, b, 5) === 45)).toBe(num(N, "a1"));
    expect((48 * 2) / 12).toBe(num(N, "a2"));
    expect(rhom(10, 10)).toBe(num(N, "a3"));
    expect((63 * 2) / 18).toBe(num(N, "a4"));
    expect(70 / 2).toBe(num(N, "a5"));
    expect(8 * 5 + tri(8, 3)).toBe(num(N, "d1"));
    expect(Math.max(tri(4, 6), tri(10, 6))).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    let c = 0;
    for (let a = 1; a < 40; a++) for (let b = a + 1; b < 40; b++) if (trap(a, b, 5) === 40) c++;
    expect(c).toBe(num(N, "g1-1"));
    expect(rhom(30, 40) / 25).toBe(num(N, "g1-2"));
    expect(trap(6, 14, 8) / 8).toBe(num(N, "g1-3"));
    expect(shoelace([[6, 0], [12, 6], [6, 12], [0, 6]])).toBe(num(N, "g2-1"));
    let t = 0;
    for (let h = 1; h <= 24; h++) for (let a = 1; a <= 24; a++) for (let b = a + 1; b <= 24; b++) if (trap(a, b, h) === 12) t++;
    expect(t).toBe(num(N, "g2-2"));
    expect(shoelace([[3, 0], [6, 0], [9, 3], [9, 6], [6, 9], [3, 9], [0, 6], [0, 3]])).toBe(num(N, "g2-3"));
    // 픽의 정리: 넓이 = I + B/2 − 1
    expect(6 + 10 / 2 - 1).toBe(num(N, "g3-1"));
    const R: Pt[] = [[0, 0], [4, 0], [4, 3], [0, 3]];
    const I = shoelace(R) - boundary(R) / 2 + 1;
    expect(I).toBe(num(N, "g3-2"));
    expect(I).toBe((4 - 1) * (3 - 1));
    // 실제로 넓이 9, 둘레 위 점 10 인 격자 사다리꼴이 있다
    const Z: Pt[] = [[0, 0], [4, 0], [2, 3], [0, 3]];
    expect([shoelace(Z), boundary(Z)]).toEqual([9, 10]);
    expect(shoelace(Z) - boundary(Z) / 2 + 1).toBe(num(N, "g3-3"));
  });
});

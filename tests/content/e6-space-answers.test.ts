import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T36 공간과 입체: 위에서 본 모양(칸의 수)을 그림 설정에서 다시 읽어 앞·옆 모양과 개수를 계산하고, 추리 문제는 칸마다 높이를 완전 탐색한다. */
const IDS = ["m.e6.space.views", "m.e6.space.count", "m.e6.space.from-views"];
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
  return a;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
type Grid = number[][];
/** 문제 그림(grid-figure)의 칸 글자에서 위에서 본 모양을 다시 만든다. 행 0 이 뒤, 마지막 행이 앞. */
function grid(node: string, id: string): Grid {
  const v = find(node, id).visual;
  if (!v || v.tool !== "grid-figure") throw new Error(`${id} 그림 없음`);
  const c = v.config as { rows: number; cols: number; labels: [number, number, string][] };
  const g = Array.from({ length: c.rows }, () => Array<number>(c.cols).fill(0));
  for (const [r, x, t] of c.labels) g[r][x] = Number(t);
  return g;
}
const front = (g: Grid) => g[0].map((_, c) => Math.max(...g.map((row) => row[c])));
const side = (g: Grid) => [...g].reverse().map((row) => Math.max(...row)); // 앞줄부터
const count = (g: Grid) => g.flat().reduce((a, b) => a + b, 0);
const cells = (g: Grid) => g.flat().filter((v) => v > 0).length;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 칸마다 높이 lo..hi 를 모두 넣어 보는 생성기 */
function* grids(R: number, C: number, lo: number, hi: number): Generator<Grid> {
  const n = R * C, h = Array<number>(n).fill(lo);
  while (true) {
    yield Array.from({ length: R }, (_, r) => h.slice(r * C, r * C + C));
    let k = 0;
    while (k < n && h[k] === hi) h[k++] = lo;
    if (k === n) return;
    h[k]++;
  }
}
const eq = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
/** 앞 모양 f, 옆 모양 s(앞줄부터)에 맞는 모든 쌓기의 개수 목록 */
function sols(R: number, C: number, f: number[], s: number[], lo = 1): number[] {
  const out: number[] = [];
  for (const g of grids(R, C, lo, Math.max(...f, ...s))) if (eq(front(g), f) && eq(side(g), s)) out.push(count(g));
  return out;
}
const min = (xs: number[]) => Math.min(...xs);
const max = (xs: number[]) => Math.max(...xs);

describe("T36 공간과 입체 정답", () => {
  it("위·앞·옆에서 본 모양", () => {
    const N = "m.e6.space.views";
    expect(num(N, "c1")).toBe(grid(N, "c1").at(-1)![0]); // 앞줄 = 마지막 행
    expect(num(N, "c2")).toBe(front(grid(N, "c2"))[0]);
    for (const id of ["c3", "r2", "a1", "a5"]) expect(num(N, id), id).toBe(sum(front(grid(N, id))));
    for (const id of ["p2", "r3", "a2"]) expect(num(N, id), id).toBe(sum(side(grid(N, id))));
    for (const id of ["c3", "p2", "r2", "a1"]) for (const w of wrong(N, id)) expect(w, id).toBe(count(grid(N, id)));
    expect(num(N, "r1")).toBe(max(front(grid(N, "r1"))));
    const e = grid(N, "a3");
    expect(num(N, "a3")).toBe(cells(e) + sum(front(e)) + sum(side(e)));
    for (const id of ["p1", "a4"]) {
      const g = grid(N, id), a = choice(N, id);
      const colSum = g[0].map((_, c) => sum(g.map((row) => row[c])));
      expect(a.correct.map((i) => a.options[i]), id).toEqual([front(g).join(", ")]);
      for (const w of wrong(N, id)) expect(a.options[w as number], id).toBe(colSum.join(", "));
    }
    const d = grid(N, "d1");
    expect(num(N, "d1")).toBe(sum(front(d)) + sum(side(d)));
    expect(num(N, "d2")).toBe(max([...grids(3, 3, 1, 3)].map((g) => sum(front(g)))));
    // 영재
    expect(num(N, "g1-1")).toBe([...grids(2, 2, 1, 2)].filter((g) => eq(front(g), [2, 2])).length);
    let best = 0;
    for (const g of grids(2, 2, 1, 6)) if (count(g) === 6) best = Math.max(best, sum(front(g)));
    expect(num(N, "g1-2")).toBe(best);
    const cube = (n: number) => Array.from({ length: n }, () => Array<number>(n).fill(n));
    const holed = cube(3); holed[2][1] = 0; // 맨 앞 가로줄 가운데 기둥
    expect(num(N, "g1-3")).toBe(sum(front(holed)));
    const hidden = (n: number) => (n - 1) ** 3; // 위층·앞줄·오른쪽 줄을 뺀 나머지
    expect(num(N, "g2-1")).toBe(hidden(3));
    expect(num(N, "g3-3")).toBe(4 ** 3 - hidden(4));
    expect(num(N, "g2-2")).toBe([...grids(2, 2, 1, 3)].filter((g) => sum(front(g)) === 5 && sum(side(g)) === 5).length);
    // 1~9 를 3×3 에 하나씩: 세로줄로 나누는 방법만 보면 된다
    let least = Infinity;
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let m = 0; m < 1 << 9; m++) {
      const a = nums.filter((_, i) => m & (1 << i));
      if (a.length !== 3) continue;
      const rest = nums.filter((_, i) => !(m & (1 << i)));
      for (let k = 0; k < 1 << 6; k++) {
        const b = rest.filter((_, i) => k & (1 << i)), c = rest.filter((_, i) => !(k & (1 << i)));
        if (b.length === 3) least = Math.min(least, max(a) + max(b) + max(c));
      }
    }
    expect(num(N, "g2-3")).toBe(least);
    expect(num(N, "g3-1")).toBe([...grids(2, 2, 1, 3)].filter((g) => sum(front(g)) === sum(side(g))).length);
    expect(num(N, "g3-2")).toBe([...grids(3, 3, 1, 2)].filter((g) => g.flat().filter((v) => v === 2).length === 3 && eq(front(g), [2, 2, 2]) && eq(side(g), [2, 2, 2])).length);
  });

  it("쌓기나무의 개수", () => {
    const N = "m.e6.space.count";
    for (const id of ["c1", "c2", "p1", "r1", "a1", "a5"]) {
      expect(num(N, id), id).toBe(count(grid(N, id)));
      for (const w of wrong(N, id)) expect(w, id).toBe(cells(grid(N, id)));
    }
    expect(num(N, "c3")).toBe(5 + 3 + 1);
    const layer = (g: Grid, k: number) => g.flat().filter((v) => v >= k).length;
    expect(num(N, "p2")).toBe(layer(grid(N, "p2"), 2));
    const h = grid(N, "r2");
    expect(num(N, "r2")).toBe(3 * 2 * 4 - count(h));
    expect(num(N, "r3")).toBe(layer(grid(N, "r3"), 3) + layer(grid(N, "r3"), 4));
    expect(num(N, "a2")).toBe(layer(grid(N, "a2"), 2) + layer(grid(N, "a2"), 3));
    expect(num(N, "a3")).toBe(27 - count(grid(N, "a3")));
    const opts = [[4, 2, 1], [5, 1], [3, 3, 2]].map(sum);
    expect(choice(N, "a4").correct).toEqual([opts.indexOf(max(opts))]);
    expect(num(N, "d1")).toBe(10 + 6 + 3 + 1);
    // 정육면체 모양: 겉 한 겹 안쪽
    const inner = (n: number) => Math.max(n - 2, 0) ** 3;
    expect(num(N, "d2")).toBe(inner(4));
    expect(num(N, "g1-3")).toBe(4 ** 3 - inner(4));
    expect(num(N, "g1-1")).toBe(sum([1, 2, 3, 4]));
    const pyramid = (n: number) => sum(Array.from({ length: n }, (_, k) => (k + 1) ** 2));
    expect(num(N, "g1-2")).toBe(pyramid(3));
    expect(num(N, "g2-3")).toBe(pyramid(5));
    // 3×3×3 에서 줄 빼기: 좌표로 직접 센다
    const remain = (removed: (x: number, y: number, z: number) => boolean) => {
      let n = 0;
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) if (!removed(x, y, z)) n++;
      return n;
    };
    expect(num(N, "g2-1")).toBe(remain((x, _y, z) => x === 1 && z === 1));
    expect(num(N, "g2-2")).toBe(remain((x, y, z) => [x === 1, y === 1, z === 1].filter(Boolean).length >= 2));
    // 10 을 서로 다른 자연수의 합으로 나타내는 방법
    const distinct = (n: number, from: number): number => (n === 0 ? 1 : sum(Array.from({ length: Math.max(n - from + 1, 0) }, (_, k) => distinct(n - from - k, from + k + 1))));
    expect(num(N, "g3-1")).toBe(distinct(10, 1));
    // 4×4×4 에서 꼭짓점 8개를 뺀 모양의 겉면(드러난 면) 세기
    const solid = new Set<string>();
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) {
      const corner = [x, y, z].every((v) => v === 0 || v === 3);
      if (!corner) solid.add(`${x},${y},${z}`);
    }
    let faces = 0;
    for (const key of solid) {
      const [x, y, z] = key.split(",").map(Number);
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]])
        if (!solid.has(`${x + dx},${y + dy},${z + dz}`)) faces++;
    }
    expect(num(N, "g3-2")).toBe(faces);
    expect(num(N, "g3-3")).toBe(sum([1, 2, 3, 4].flatMap((r) => [1, 2, 3, 4].map((c) => r * c))));
  });

  it("앞·옆 모양으로 추리하기", () => {
    const N = "m.e6.space.from-views";
    const S1 = sols(2, 2, [2, 1], [2, 1]);
    expect(new Set(S1)).toEqual(new Set([num(N, "c1")]));
    expect(num(N, "c2")).toBe(Math.min(3, 2));
    expect(num(N, "c3")).toBe(1 + 3 + 2);
    const S2 = sols(2, 2, [2, 2], [2, 2]);
    expect(num(N, "p1")).toBe(max(S2));
    expect(num(N, "p2")).toBe(min(S2));
    expect(wrong(N, "p2")).toEqual([max(S2)]);
    const S3 = sols(2, 3, [3, 1, 2], [3, 2]);
    expect([num(N, "r1"), num(N, "r2"), num(N, "r3")]).toEqual([max(S3), min(S3), max(S3) - min(S3)]);
    expect(num(N, "g2-3")).toBe(S3.length);
    const S4 = sols(2, 3, [2, 2, 1], [2, 2]);
    expect([num(N, "a1"), num(N, "a2")]).toEqual([max(S4), min(S4)]);
    const S5 = sols(3, 3, [1, 2, 3], [3, 2, 1]);
    expect(num(N, "a3")).toBe(max(S5));
    expect(num(N, "g2-2")).toBe(min(S5));
    const unique = [sols(2, 2, [2, 1], [2, 1]), S2, sols(2, 2, [3, 3], [3, 3])].map((s) => new Set(s).size === 1);
    expect(choice(N, "a4").correct).toEqual(unique.flatMap((u, i) => (u ? [i] : [])));
    const S7 = sols(3, 3, [3, 3, 3], [3, 3, 3]);
    expect(num(N, "a5")).toBe(min(S7));
    expect(wrong(N, "a5")).toEqual([max(S7)]);
    expect(num(N, "g2-1")).toBe(max(S7) - min(S7));
    const S9 = sols(2, 2, [2, 1], [1, 2], 0);
    expect([num(N, "d1"), num(N, "d2"), num(N, "g3-1")]).toEqual([min(S9), max(S9), min(S9)]);
    const S8 = sols(2, 2, [3, 1], [3, 1]);
    expect(num(N, "g1-1")).toBe(max(S8));
    expect(num(N, "g1-2")).toBe(min(sols(3, 3, [1, 2, 3], [1, 2, 3])));
    expect(num(N, "g1-3")).toBe(S2.length);
    const S10 = sols(3, 3, [3, 3, 3], [3, 3, 3], 0);
    expect(num(N, "g3-2")).toBe(min(S10));
    expect(num(N, "g3-3")).toBe(S10.filter((x) => x === min(S10)).length);
  }, 15_000);
});

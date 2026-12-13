import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T23 직육면체: 전개도를 실제로 굴려 접어 보고, 정육면체 꼭짓점·쌓기·색칠은 완전 탐색으로 정답을 다시 구한다. */
const IDS = ["m.e5.cuboid.meaning", "m.e5.cuboid.faces", "m.e5.cuboid.net"];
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
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
type Pt = [number, number];
type Grid = { cells: Pt[]; labels?: [number, number, string][] };
const grid = (node: string, id: string): Grid => {
  const v = find(node, id).visual;
  if (!v || v.tool !== "grid-figure") throw new Error(`${id} 그림 없음`);
  return v.config as Grid;
};

/* 정육면체 굴리기: 바닥 면 이름을 따라가며 전개도를 접는다 */
type Die = { b: string; t: string; n: string; s: string; e: string; w: string };
const roll = (d: Die, dir: "n" | "s" | "e" | "w"): Die => {
  if (dir === "e") return { b: d.e, e: d.t, t: d.w, w: d.b, n: d.n, s: d.s };
  if (dir === "w") return { b: d.w, w: d.t, t: d.e, e: d.b, n: d.n, s: d.s };
  if (dir === "n") return { b: d.n, n: d.t, t: d.s, s: d.b, e: d.e, w: d.w };
  return { b: d.s, s: d.t, t: d.n, n: d.b, e: d.e, w: d.w };
};
const OPP: Record<string, string> = { B: "T", T: "B", N: "S", S: "N", E: "W", W: "E" };
/** 접었을 때 각 칸이 정육면체의 어느 면이 되는지. 겹치면 null */
function fold(cells: Pt[]): Map<string, string> | null {
  const keys = new Set(cells.map((c) => c.join(",")));
  const start = cells[0].join(",");
  const st = new Map<string, Die>([[start, { b: "B", t: "T", n: "N", s: "S", e: "E", w: "W" }]]);
  const q = [cells[0]];
  const dirs: [("n" | "s" | "e" | "w"), number, number][] = [["n", -1, 0], ["s", 1, 0], ["e", 0, 1], ["w", 0, -1]];
  while (q.length) {
    const [r, c] = q.pop()!;
    for (const [d, dr, dc] of dirs) {
      const k = `${r + dr},${c + dc}`;
      if (keys.has(k) && !st.has(k)) { st.set(k, roll(st.get(`${r},${c}`)!, d)); q.push([r + dr, c + dc]); }
    }
  }
  const faces = new Map([...st].map(([k, v]) => [k, v.b]));
  return faces.size === 6 && new Set(faces.values()).size === 6 ? faces : null;
}
const oppositeLabel = (g: Grid, label: string) => {
  const f = fold(g.cells);
  if (!f || !g.labels) throw new Error("전개도 아님");
  const cell = g.labels.find((l) => l[2] === label)!;
  const face = f.get(`${cell[0]},${cell[1]}`)!;
  const [k] = [...f].find(([, v]) => v === OPP[face])!;
  return g.labels.find((l) => `${l[0]},${l[1]}` === k)?.[2];
};

/* 폴리오미노 (돌리고 뒤집어 같은 것은 하나) */
const norm = (s: Pt[]) => {
  const mx = Math.min(...s.map((p) => p[0]));
  const my = Math.min(...s.map((p) => p[1]));
  return s.map(([x, y]) => `${x - mx},${y - my}`).sort().join(";");
};
const canon = (s: Pt[]) => {
  const out: string[] = [];
  let cur = s;
  for (let f = 0; f < 2; f++) {
    for (let r = 0; r < 4; r++) { out.push(norm(cur)); cur = cur.map(([x, y]) => [y, -x] as Pt); }
    cur = cur.map(([x, y]) => [-x, y] as Pt);
  }
  return out.sort()[0];
};
const parse = (k: string): Pt[] => k.split(";").map((p) => p.split(",").map(Number) as Pt);
function polyominoes(n: number): Pt[][] {
  let shapes = new Set<string>(["0,0"]);
  for (let k = 2; k <= n; k++) {
    const next = new Set<string>();
    for (const key of shapes) {
      const s = parse(key);
      const has = new Set(s.map((p) => p.join(",")));
      for (const [x, y] of s)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!has.has(`${x + dx},${y + dy}`)) next.add(canon([...s, [x + dx, y + dy]]));
        }
    }
    shapes = next;
  }
  return [...shapes].map(parse);
}
const P6 = polyominoes(6);
const NETS = P6.filter((s) => fold(s));
const lineSym = (s: Pt[]) => {
  const k = norm(s);
  return [s.map(([x, y]) => [-x, y] as Pt), s.map(([x, y]) => [x, -y] as Pt), s.map(([x, y]) => [y, x] as Pt), s.map(([x, y]) => [-y, -x] as Pt)].some((t) => norm(t) === k);
};
const pointSym = (s: Pt[]) => norm(s.map(([x, y]) => [-x, -y] as Pt)) === norm(s);
const longestRun = (s: Pt[]) => {
  const keys = new Set(s.map((p) => p.join(",")));
  let best = 0;
  for (const [x, y] of s)
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      let k = 0;
      while (keys.has(`${x + dx * k},${y + dy * k}`)) k++;
      best = Math.max(best, k);
    }
  return best;
};

/* 직육면체 쌓기·색칠 */
const boxes = (n: number) => {
  const out: number[][] = [];
  for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) for (let c = b; c <= n; c++) if (a * b * c === n) out.push([a, b, c]);
  return out;
};
/** a×b×c 를 칠하고 잘랐을 때 색칠된 면의 수별 개수 */
const painted = (a: number, b: number, c: number) => {
  const cnt = [0, 0, 0, 0];
  for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) {
    const k = [x === 0 || x === a - 1, y === 0 || y === b - 1, z === 0 || z === c - 1].filter(Boolean).length;
    cnt[k]++;
  }
  return cnt;
};
/* 정육면체 꼭짓점 */
const V = range(0, 7).map((i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
const d2 = (p: number[], q: number[]) => p.reduce((s, x, i) => s + (x - q[i]) ** 2, 0);
function* combos<T>(xs: T[], k: number, start = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === k) { yield acc; return; }
  for (let i = start; i < xs.length; i++) yield* combos(xs, k, i + 1, [...acc, xs[i]]);
}
const PAIRS = [[1, 6], [2, 5], [3, 4]];

describe("1. 직육면체와 정육면체", () => {
  const N = "m.e5.cuboid.meaning";
  const edges = (a: number, b: number, c: number) => (a + b + c) * 4;
  it("교과 문제", () => {
    expect([num(N, "c1"), num(N, "c2"), num(N, "c3")]).toEqual([6, 12, 8]);
    expect(wrong(N, "c2")).toEqual([8]);
    expect(wrong(N, "c3")).toEqual([12]);
    expect(num(N, "p1")).toBe(edges(5, 3, 2));
    expect(num(N, "r1")).toBe(edges(2, 2, 2));
    expect(num(N, "r2")).toBe(edges(30, 20, 10));
    expect(num(N, "a1")).toBe(60 / 12);
    expect(num(N, "a2")).toBe(64 / 4 - 7 - 5);
    expect(num(N, "a3")).toBe((20 / 4) * 12);
    expect(num(N, "a4")).toBe(6 + 12 + 8);
    expect(num(N, "a5")).toBe(96 / 12);
    expect(num(N, "d1")).toBe(edges(6, 3, 3));
    expect(num(N, "d2")).toBe(24 / 12);
  });
  it("영재: 쌓기와 색칠", () => {
    expect(num(N, "g1-1")).toBe(boxes(8).length);
    expect(num(N, "g1-2")).toBe(boxes(12).length);
    let g13 = 0;
    for (let a = 1; a <= 12; a++) for (let b = a + 1; b <= 12; b++) for (let c = b + 1; c <= 12; c++) if (edges(a, b, c) === 48) g13++;
    expect(num(N, "g1-3")).toBe(g13);
    expect(num(N, "g2-1")).toBe(painted(3, 3, 3)[2]);
    expect(num(N, "g2-2")).toBe(painted(3, 3, 3)[1]);
    expect(num(N, "g2-3")).toBe(painted(4, 4, 4)[0]);
    expect(num(N, "g3-1")).toBe(boxes(24).length);
    expect(num(N, "g3-2")).toBe(painted(3, 4, 5)[0]);
    expect(num(N, "g3-3")).toBe(painted(3, 4, 5)[2]);
  });
});

describe("2. 직육면체의 성질과 겨냥도", () => {
  const N = "m.e5.cuboid.faces";
  it("교과 문제", () => {
    expect(num(N, "c1")).toBe(3);
    expect(num(N, "c2")).toBe(6 - 2);
    expect(num(N, "p1")).toBe(12 - 9);
    expect(num(N, "p2")).toBe(8 - 1);
    expect(num(N, "r2")).toBe(7 - 1);
    expect(num(N, "r3")).toBe(7 - 3);
    expect(num(N, "a2")).toBe(6 + 4 + 3);
    expect(num(N, "a3")).toBe((6 + 4 + 3) * 4 - (6 + 4 + 3));
    expect(num(N, "d1")).toBe(21 - 7);
  });
  it("영재: 주사위와 꼭짓점", () => {
    const corner = PAIRS.flatMap(([a, b]) => [[a, b]]).reduce<number[][]>((acc, pair) => acc.flatMap((xs) => pair.map((v) => [...xs, v])), [[]]).map((xs) => xs.reduce((s, x) => s + x, 0));
    expect(num(N, "g1-1")).toBe(Math.max(...corner));
    expect(num(N, "g1-2")).toBe(Math.min(...corner));
    expect(num(N, "g1-3")).toBe(V.filter((v) => d2(v, V[0]) === 1).length);
    const faces = range(1, 6);
    // 3층 탑: 맨 위 바닥 + 가운데 위아래(7) + 맨 아래 위
    expect(num(N, "g2-1")).toBe(Math.min(...faces) + 7 + Math.min(...faces));
    expect(num(N, "g2-2")).toBe(7 + 7 + Math.min(...faces));
    expect(num(N, "g2-3")).toBe([...combos(V, 2)].filter(([p, q]) => d2(p, q) === 2).length);
    const tris = [...combos(V, 3)];
    const sides = (t: number[][]) => [d2(t[0], t[1]), d2(t[1], t[2]), d2(t[0], t[2])].sort((x, y) => x - y);
    expect(num(N, "g3-1")).toBe(tris.filter((t) => new Set(sides(t)).size === 1).length);
    const squares = [...combos(V, 4)].filter((q) => {
      const ds = [...combos(q, 2)].map(([p, r]) => d2(p, r)).sort((x, y) => x - y);
      return ds[0] === ds[3] && ds[4] === ds[5] && ds[4] === 2 * ds[0];
    });
    expect(num(N, "g3-2")).toBe(squares.length);
    expect(num(N, "g3-3")).toBe(tris.filter((t) => { const [a, b, c] = sides(t); return a + b === c; }).length);
  });
});

describe("3. 전개도", () => {
  const N = "m.e5.cuboid.net";
  it("교과 문제: 그림을 실제로 접어 본다", () => {
    expect(choice(N, "c2")).toEqual([fold(grid(N, "c2").cells) ? 0 : 1]);
    expect(choice(N, "c3")).toEqual([fold(grid(N, "c3").cells) ? 0 : 1]);
    expect(choice(N, "a4")).toEqual([fold(grid(N, "a4").cells) ? 0 : 1]);
    expect(choice(N, "a5")).toEqual([fold(grid(N, "a5").cells) ? 0 : 1]);
    for (const [id, label] of [["p1", "1"], ["p2", "2"], ["a1", "1"], ["a2", "3"], ["a3", "2"]] as const) {
      expect(String(num(N, id)), id).toBe(oppositeLabel(grid(N, id), label));
      // 오답 연결 값은 이웃한(접으면 만나는) 면이어야 한다
      const g = grid(N, id);
      const f = fold(g.cells)!;
      const at = (l: string) => { const c = g.labels!.find((x) => x[2] === l)!; return f.get(`${c[0]},${c[1]}`)!; };
      for (const w of wrong(N, id)) expect(OPP[at(label)], `${id} 오답 ${w}`).not.toBe(at(String(w)));
    }
    expect(num(N, "d1")).toBe(12 - 5);
  });
  it("영재: 전개도 11가지", () => {
    expect(P6.length).toBe(35);
    expect(num(N, "g1-1")).toBe(NETS.length);
    expect(num(N, "g1-2")).toBe(P6.length - NETS.length);
    expect(num(N, "g1-3")).toBe(NETS.filter((s) => longestRun(s) === 4).length);
    // 주사위: ? 칸과 마주 보는 칸의 눈을 7 에서 뺀다
    const g = grid(N, "g2-1");
    const f = fold(g.cells)!;
    const q = g.labels!.find((l) => l[2] === "?")!;
    const opp = [...f].find(([, v]) => v === OPP[f.get(`${q[0]},${q[1]}`)!])![0];
    const known = g.labels!.find((l) => `${l[0]},${l[1]}` === opp)!;
    expect(num(N, "g2-1")).toBe(7 - Number(known[2]));
    expect(String(num(N, "g2-2"))).toBe(oppositeLabel(grid(N, "g2-2"), "4"));
    expect(num(N, "g2-3")).toBe((12 - 5) * 2);
    expect(num(N, "g3-1")).toBe(NETS.filter(lineSym).length);
    expect(num(N, "g3-2")).toBe(NETS.filter(pointSym).length);
    expect(num(N, "g3-3")).toBe(1 * 2 + 2 * 4);
  });
});

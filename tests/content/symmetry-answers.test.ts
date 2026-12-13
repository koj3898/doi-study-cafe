import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T21 합동과 대칭: 도형을 좌표로 만들어 돌리고 뒤집으며 정답을 완전 탐색으로 다시 구한다. */
const IDS = ["m.e5.sym.congruent", "m.e5.sym.congruent-parts", "m.e5.sym.line", "m.e5.sym.point"];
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
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

type Pt = [number, number];
const range = (n: number) => Array.from({ length: n }, (_, k) => k);
function* combos<T>(xs: T[], k: number, start = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === k) { yield acc; return; }
  for (let i = start; i < xs.length; i++) yield* combos(xs, k, i + 1, [...acc, xs[i]]);
}
const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const area2 = (a: Pt, b: Pt, c: Pt) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
/** 세 변의 길이(제곱)로 삼각형 합동 판정 */
const triKey = ([a, b, c]: Pt[]) => [d2(a, b), d2(b, c), d2(a, c)].sort((x, y) => x - y).join(",");
const lattice = (n: number): Pt[] => range(n).flatMap((x) => range(n).map((y) => [x, y] as Pt));
const triangles = (n: number) => [...combos(lattice(n), 3)].filter((t) => area2(t[0], t[1], t[2]) > 0);

/* 폴리오미노: 칸 모음을 돌리고 뒤집어 같은 것을 하나로 본다 */
const norm = (s: Pt[]) => {
  const mx = Math.min(...s.map((p) => p[0]));
  const my = Math.min(...s.map((p) => p[1]));
  return s.map(([x, y]) => `${x - mx},${y - my}`).sort().join(";");
};
const images = (s: Pt[]) => {
  const out: string[] = [];
  let cur = s;
  for (let f = 0; f < 2; f++) {
    for (let r = 0; r < 4; r++) { out.push(norm(cur)); cur = cur.map(([x, y]) => [y, -x] as Pt); }
    cur = cur.map(([x, y]) => [-x, y] as Pt);
  }
  return out;
};
const canon = (s: Pt[]) => images(s).sort()[0];
const parse = (k: string): Pt[] => k.split(";").map((p) => p.split(",").map(Number) as Pt);
function freePolyominoes(n: number): Pt[][] {
  let shapes = new Set<string>(["0,0"]);
  for (let k = 2; k <= n; k++) {
    const next = new Set<string>();
    for (const key of shapes) {
      const s = parse(key);
      const has = new Set(s.map((p) => p.join(",")));
      for (const [x, y] of s)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c: Pt = [x + dx, y + dy];
          if (!has.has(c.join(","))) next.add(canon([...s, c]));
        }
    }
    shapes = next;
  }
  return [...shapes].map(parse);
}
const lineSym = (s: Pt[]) => {
  const k = norm(s);
  return [s.map(([x, y]) => [-x, y] as Pt), s.map(([x, y]) => [x, -y] as Pt), s.map(([x, y]) => [y, x] as Pt), s.map(([x, y]) => [-y, -x] as Pt)].some((t) => norm(t) === k);
};
const pointSym = (s: Pt[]) => norm(s.map(([x, y]) => [-x, -y] as Pt)) === norm(s);
const P4 = freePolyominoes(4);
const P5 = freePolyominoes(5);

const connected = (cells: Pt[]) => {
  const keys = new Set(cells.map((c) => c.join(",")));
  const seen = new Set([cells[0].join(",")]);
  const stack = [cells[0]];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (keys.has(k) && !seen.has(k)) { seen.add(k); stack.push([x + dx, y + dy]); }
    }
  }
  return seen.size === cells.length;
};
/** R×C 모눈을 합동인 두 조각으로 나누는 방법들 (조각 모양 목록) */
function halves(R: number, C: number): Pt[][] {
  const cells = range(R).flatMap((r) => range(C).map((c) => [r, c] as Pt));
  const out: Pt[][] = [];
  for (const A of combos(cells, cells.length / 2)) {
    if (A[0][0] !== 0 || A[0][1] !== 0) continue; // (0,0) 을 가진 조각으로 한 번만 센다
    const ak = new Set(A.map((c) => c.join(",")));
    const B = cells.filter((c) => !ak.has(c.join(",")));
    if (connected(A) && connected(B) && canon(A) === canon(B)) out.push(A);
  }
  return out;
}

/* 모눈 색칠: 대칭 이동 ops 를 모두(또는 need 개 이상) 만족하는 색칠 수, 빈 색칠 제외 */
type Op = (p: Pt) => Pt;
function colorings(R: number, C: number, ops: Op[], need = ops.length) {
  const cells = range(R).flatMap((r) => range(C).map((c) => [r, c] as Pt));
  let n = 0;
  for (let bits = 1; bits < 1 << cells.length; bits++) {
    const S = new Set(cells.filter((_, i) => (bits >> i) & 1).map((c) => c.join(",")));
    const ok = ops.filter((op) => [...S].every((k) => S.has(op(k.split(",").map(Number) as Pt).join(",")))).length;
    if (ok >= need) n++;
  }
  return n;
}
const Vx = (C: number): Op => ([r, c]) => [r, C - 1 - c];
const Hx = (R: number): Op => ([r, c]) => [R - 1 - r, c];
const Dg: Op = ([r, c]) => [c, r];
const Ad = (n: number): Op => ([r, c]) => [n - 1 - c, n - 1 - r];
const Rot = (R: number, C: number): Op => ([r, c]) => [R - 1 - r, C - 1 - c];

/* 막대 7개 숫자: a 위, b 오른쪽 위, c 오른쪽 아래, d 아래, e 왼쪽 아래, f 왼쪽 위, g 가운데 */
const SEG: Record<number, string> = { 0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
const MV: Record<string, string> = { a: "a", b: "f", c: "e", d: "d", e: "c", f: "b", g: "g" };
const MH: Record<string, string> = { a: "d", b: "c", c: "b", d: "a", e: "f", f: "e", g: "g" };
const MR: Record<string, string> = { a: "d", b: "e", c: "f", d: "a", e: "b", f: "c", g: "g" };
const segMap = (m: Record<string, string>, d: number) => {
  const t = [...SEG[d]].map((x) => m[x]).sort().join("");
  const hit = Object.entries(SEG).find(([, v]) => [...v].sort().join("") === t);
  return hit ? Number(hit[0]) : null;
};
const digits = range(10);

/** 문제 그림(grid-figure)에서 대칭이 되도록 더 칠해야 하는 칸 수 */
function missing(node: string, id: string) {
  const v = find(node, id).visual;
  if (!v || v.tool !== "grid-figure") throw new Error(`${id} 그림 없음`);
  const cfg = v.config as { rows: number; cols: number; cells: Pt[]; axes?: { dir: string; at: number }[]; center?: Pt };
  const S = new Set(cfg.cells.map((c) => c.join(",")));
  let op: Op;
  if (cfg.center) op = ([r, c]) => [2 * cfg.center![1] - 1 - r, 2 * cfg.center![0] - 1 - c];
  else {
    const ax = cfg.axes![0];
    op = ax.dir === "vertical" ? ([r, c]) => [r, 2 * ax.at - 1 - c] : ([r, c]) => [2 * ax.at - 1 - r, c];
  }
  const need = new Set(cfg.cells.map((c) => op(c).join(",")).filter((k) => !S.has(k)));
  for (const k of need) {
    const [r, c] = k.split(",").map(Number);
    expect(r >= 0 && r < cfg.rows && c >= 0 && c < cfg.cols, `${id} 대응 칸이 모눈 안`).toBe(true);
  }
  return need.size;
}

describe("1. 도형의 합동", () => {
  const N = "m.e5.sym.congruent";
  it("교과 문제", () => {
    expect(num(N, "r2")).toBe((30 + 20) * 2);
    expect(num(N, "a1")).toBe(8 * 5);
    expect(num(N, "a3")).toBe((6 / 3 + 6) * 2);
    // 12×4 를 합동인 정사각형으로: 한 변은 공약수, 가장 큰 공약수 4 일 때 개수가 가장 적다
    const sides = [1, 2, 3, 4].filter((s) => 12 % s === 0 && 4 % s === 0);
    expect(num(N, "a4")).toBe(Math.min(...sides.map((s) => (12 / s) * (4 / s))));
    expect(choice(N, "a5")).toEqual([1]); // 4×3 과 6×2 는 넓이 12 이지만 합동이 아님
    expect(4 * 3).toBe(6 * 2);
  });
  it("도미노 2개로 만드는 합동이 아닌 도형 4가지", () => {
    const byDominoes = P4.filter((s) => {
      const keys = s.map((p) => p.join(","));
      return [...combos(s, 2)].some(([a, b]) => {
        if (d2(a, b) !== 1) return false;
        const rest = s.filter((p) => !(p === a || p === b));
        return d2(rest[0], rest[1]) === 1 && keys.length === 4;
      });
    });
    expect(num(N, "d1")).toBe(byDominoes.length);
  });
  it("영재: 테트로미노·나누기·점판", () => {
    expect(num(N, "g1-1")).toBe(P4.length);
    expect(num(N, "g1-2")).toBe(halves(2, 3).length);
    const ts = triangles(3);
    const max = Math.max(...ts.map((t) => area2(t[0], t[1], t[2])));
    expect(num(N, "g1-3")).toBe(ts.filter((t) => area2(t[0], t[1], t[2]) === max).length);
    const squares = new Set<number>();
    for (const q of combos(lattice(3), 4)) {
      const ds = [...combos(q, 2)].map(([a, b]) => d2(a, b)).sort((x, y) => x - y);
      if (ds[0] > 0 && ds[0] === ds[3] && ds[4] === ds[5] && ds[4] === 2 * ds[0]) squares.add(ds[0]);
    }
    expect(num(N, "g2-1")).toBe(squares.size);
    expect(num(N, "g2-2")).toBe(1 + 3 + 5);
    expect(num(N, "g2-3")).toBe(3 * 4 * 2);
    expect(num(N, "g3-1")).toBe(new Set(ts.map(triKey)).size);
    expect(num(N, "g3-2")).toBe(halves(2, 4).length);
    expect(num(N, "g3-3")).toBe(P5.length);
  });
});

describe("2. 합동인 도형의 성질", () => {
  const N = "m.e5.sym.congruent-parts";
  it("교과 문제", () => {
    expect(num(N, "p2")).toBe(180 - 55 - 75);
    expect(wrong(N, "p2")).toEqual([55, 75]);
    expect(num(N, "r1")).toBe(30 + 40 + 50);
    expect(num(N, "r2")).toBe((90 + 120) * 2 * 2);
    expect(num(N, "r3")).toBe(360 - 90 - 90 - 70);
    expect(num(N, "a1")).toBe(6 + 8 + 5);
    expect(num(N, "a2")).toBe(360 - 80 - 100 - 70);
    expect(num(N, "a3")).toBe(180 - 40 - 65);
    expect(num(N, "a4")).toBe((6 + 8) * 2);
    expect(num(N, "d1")).toBe(5 + 10 + 5 + 5);
    // 바깥 변이 직각을 낀 두 변으로 이루어진 배치(구멍은 빗변으로 둘러싸임)임을 문제에 적었는지 확인
    expect(find(N, "d2").prompt).toContain("직각을 낀 두 변(3 cm 와 4 cm)을 이어 붙인");
    expect(num(N, "d2")).toBe((3 + 4) * 4);
  });
  it("영재: 조건 완전 탐색", () => {
    // 4×4 점판에서 직각을 낀 두 변이 1 인 직각삼각형
    expect(num(N, "g1-1")).toBe(triangles(4).filter((t) => triKey(t) === "1,1,2").length);
    expect(num(N, "g1-2")).toBe((3 + 4 + 5 + 6) * 2);
    expect(num(N, "g1-3")).toBe((48 / 6) * 3);
    const g21 = range(180).filter((b) => 2 * b + b + 30 === 180).map((b) => 2 * b);
    expect(g21).toEqual([num(N, "g2-1")]);
    expect(num(N, "g2-2")).toBe(18 - 4 - 7);
    // 9×9 정사각형을 합동인 자연수 직사각형 3개로: 나란히 놓는 경우만 가능
    const fits = range(10).slice(1).flatMap((w) => range(10).slice(1).filter((h) => w > h && w * h * 3 === 81 && (w === 9 || h === 9)).map((h) => (w + h) * 2));
    expect(fits).toEqual([num(N, "g2-3")]);
    expect(num(N, "g3-1")).toBe(new Set(triangles(3).filter((t) => area2(t[0], t[1], t[2]) === 2).map(triKey)).size);
    // 3-4-5 직각삼각형 두 개를 같은 변끼리 붙이기: 뒤집어 붙이기·돌려 붙이기
    const A: Pt = [0, 0], B: Pt = [4, 0], C: Pt = [0, 3];
    const reflect = (p: Pt, q: Pt, r: Pt): Pt => {
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const t = ((r[0] - p[0]) * dx + (r[1] - p[1]) * dy) / (dx * dx + dy * dy);
      return [2 * (p[0] + t * dx) - r[0], 2 * (p[1] + t * dy) - r[1]];
    };
    const shapes = new Set<string>();
    for (const [p, q, r] of [[A, B, C], [A, C, B], [B, C, A]] as Pt[][])
      for (const extra of [reflect(p, q, r), [p[0] + q[0] - r[0], p[1] + q[1] - r[1]] as Pt]) {
        const pts = [A, B, C, extra];
        shapes.add([...combos(pts, 2)].map(([a, b]) => d2(a, b).toFixed(6)).sort().join("|"));
      }
    expect(num(N, "g3-2")).toBe(shapes.size);
    expect(num(N, "g3-3")).toBe(new Set(halves(2, 5).map(canon)).size);
  });
});

describe("3. 선대칭도형", () => {
  const N = "m.e5.sym.line";
  it("교과 문제", () => {
    expect(num(N, "p1")).toBe(10 / 2);
    expect(num(N, "r2")).toBe(3 * 2);
    expect(num(N, "r3")).toBe(15 * 2);
    expect(num(N, "a1")).toBe(missing(N, "a1"));
    expect(num(N, "a2")).toBe(missing(N, "a2"));
    expect(num(N, "a4")).toBe(10 + 10 + 12);
    expect(num(N, "a5")).toBe(360 - 60 - 110 - 110);
    expect(num(N, "d1")).toBe(P4.filter(lineSym).length);
  });
  it("영재: 막대 숫자·모눈 색칠·펜토미노", () => {
    expect(set(N, "g1-1")).toEqual(digits.filter((d) => segMap(MH, d) === d));
    expect(set(N, "g1-2")).toEqual(digits.filter((d) => segMap(MV, d) === d));
    expect(num(N, "g1-3")).toBe(colorings(3, 3, [Vx(3)]));
    expect(num(N, "g2-1")).toBe(colorings(3, 3, [Vx(3), Hx(3)], 1));
    expect(num(N, "g2-2")).toBe(P5.filter(lineSym).length);
    expect(num(N, "g2-3")).toBe(6 + 4 + 5 + 4 + 6);
    expect(num(N, "g3-1")).toBe(colorings(4, 4, [Dg]));
    expect(num(N, "g3-2")).toBe(colorings(3, 3, [Vx(3), Hx(3), Dg, Ad(3)], 2));
    const two = range(90).map((k) => k + 10).filter((n) => segMap(MV, Math.floor(n / 10)) === n % 10);
    expect(set(N, "g3-3")).toEqual(two);
  });
});

describe("4. 점대칭도형", () => {
  const N = "m.e5.sym.point";
  it("교과 문제", () => {
    expect(num(N, "p1")).toBe(14 / 2);
    expect(num(N, "p2")).toBe(5 * 2);
    expect(num(N, "r2")).toBe(8 / 2);
    expect(num(N, "a1")).toBe(missing(N, "a1"));
    expect(set(N, "a2")).toEqual([3, 4, 5, 6, 7, 8].filter((n) => n % 2 === 0));
    expect(num(N, "a3")).toBe(6 * 2 + 4 * 2);
    expect(num(N, "a4")).toBe((3 + 4 + 5) * 2);
    expect(num(N, "a5")).toBe((360 - 70 - 70) / 2);
    expect(num(N, "d1")).toBe(P4.filter(pointSym).length);
    expect(num(N, "d2")).toBe([3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n % 2 === 0).length);
  });
  it("영재: 돌려도 같은 것 세기", () => {
    expect(set(N, "g1-1")).toEqual(digits.filter((d) => segMap(MR, d) === d));
    expect(num(N, "g1-2")).toBe(colorings(3, 3, [Rot(3, 3)]));
    expect(num(N, "g1-3")).toBe(P5.filter(pointSym).length);
    const two = range(90).map((k) => k + 10).filter((n) => segMap(MR, n % 10) === Math.floor(n / 10) && segMap(MR, Math.floor(n / 10)) === n % 10);
    expect(set(N, "g2-1")).toEqual(two);
    expect(num(N, "g2-2")).toBe(colorings(3, 3, [Vx(3), Rot(3, 3)]));
    expect(num(N, "g2-3")).toBe(40 / 2 - 4 - 5 - 6);
    expect(num(N, "g3-1")).toBe(colorings(4, 4, [Rot(4, 4)]));
    const three = range(900).map((k) => k + 100).filter((n) => {
      const [x, y, z] = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
      return segMap(MR, z) === x && segMap(MR, y) === y && segMap(MR, x) === z;
    });
    expect(num(N, "g3-2")).toBe(three.length);
    expect(num(N, "g3-3")).toBe(P5.filter((s) => !lineSym(s) && !pointSym(s)).length);
  });
});

import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.space-solids");
if (!test) throw new Error("공간과 입체 단원 평가 없음");

const SUF = " (그림은 위에서 본 모양이고 칸의 수는 그 자리에 쌓은 쌓기나무 수, 그림의 아래쪽이 앞이야)";

/* ---------- 위에서 본 모양 (행 0이 뒤, 마지막 행이 앞) ---------- */

type Grid = number[][];
type GridConfig = { rows: number; cols: number; cells: [number, number][]; labels: [number, number, string][] };

function gridOf(p: UnitTestProblem): Grid {
  const v = p.visual;
  if (!v || v.tool !== "grid-figure") throw new Error(`${p.id} 그림 없음`);
  const c = v.config as unknown as GridConfig;
  const g = Array.from({ length: c.rows }, () => Array<number>(c.cols).fill(0));
  for (const [r, col, s] of c.labels) g[r][col] = Number(s);
  // 칠한 칸과 수가 적힌 칸이 같아야 한다
  expect(c.cells.map(([r, col]) => `${r},${col}`).sort()).toEqual(c.labels.map(([r, col]) => `${r},${col}`).sort());
  return g;
}
const cellsOf = (g: Grid) => g.flat();
const total = (g: Grid) => cellsOf(g).reduce((a, b) => a + b, 0);
const atLeast = (g: Grid, k: number) => cellsOf(g).filter((h) => h >= k).length;
const front = (g: Grid) => g[0].map((_, c) => Math.max(...g.map((row) => row[c])));
const side = (g: Grid) => g.map((row) => Math.max(...row));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ---------- 문장 읽기 ---------- */

const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** "앞에서 본 모양은 왼쪽 줄부터 a층, b층, 옆에서 본 모양은 앞줄 c층, …" */
function views(prompt: string) {
  const i = prompt.indexOf("앞에서 본 모양은");
  const j = prompt.indexOf("옆에서 본 모양은");
  expect(i).toBeGreaterThanOrEqual(0);
  expect(j).toBeGreaterThan(i);
  const layers = (s: string) => [...s.matchAll(/(\d+)층/g)].map((m) => Number(m[1]));
  const fr = layers(prompt.slice(i, j));
  const sd = layers(prompt.slice(j).split("이야")[0].split("이 되게")[0]);
  const floor = prompt.match(/(\d+)×(\d+)/);
  expect(floor).not.toBeNull();
  expect([Number(floor![1]), Number(floor![2])]).toEqual([sd.length, fr.length]);
  return { fr, sd };
}
/** 앞·옆 모양에 맞는 모든 배치(칸마다 1개 이상)의 쌓기나무 수 */
function fits(fr: number[], sd: number[]): number[] {
  const rows = sd.length;
  const cols = fr.length;
  const top = Math.max(...fr);
  const out: number[] = [];
  const hs = Array<number>(rows * cols).fill(1);
  const rec = (k: number) => {
    if (k === hs.length) {
      const g = range(0, rows - 1).map((r) => hs.slice(r * cols, (r + 1) * cols));
      if (front(g).join() === fr.join() && side(g).join() === sd.join()) out.push(sum(hs));
      return;
    }
    for (let h = 1; h <= top; h++) {
      hs[k] = h;
      rec(k + 1);
    }
  };
  rec(0);
  return out;
}

type Check = (p: UnitTestProblem) => number;

const pattern: Check[] = [
  (p) => total(gridOf(p)),
  (p) => atLeast(gridOf(p), 2),
  (p) => sum(front(gridOf(p))),
  (p) => sum(side(gridOf(p))),
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const want = front(gridOf(p)).join(", ");
    const hits = p.answer.options.map((o, i) => [o, i] as const).filter(([o]) => o === want);
    expect(hits).toHaveLength(1);
    return hits[0][1];
  },
  (p) => sum([...p.prompt.matchAll(/층에 (\d+)개/g)].map((m) => Number(m[1]))),
  (p) => {
    const g = gridOf(p);
    const r = p.prompt.includes("앞줄") ? g.length - 1 : p.prompt.includes("뒷줄") ? 0 : NaN;
    const c = p.prompt.includes("왼쪽 칸") ? 0 : p.prompt.includes("오른쪽 칸") ? g[0].length - 1 : p.prompt.includes("가운데 칸") ? 1 : NaN;
    return g[r][c];
  },
  (p) => atLeast(gridOf(p), 1),
  (p) => {
    const g = gridOf(p);
    const [cols, rows, h] = ints(p.prompt.replace(SUF, ""));
    expect([rows, cols]).toEqual([g.length, g[0].length]);
    expect(h).toBe(Math.max(...cellsOf(g)));
    return cols * rows * h - total(g);
  },
  (p) => {
    const [k] = ints(p.prompt.replace(SUF, ""));
    return sum(cellsOf(gridOf(p)).map((h) => Math.max(h - k + 1, 0)));
  },
  (p) => sum(front(gridOf(p))) + sum(side(gridOf(p))),
  (p) => {
    const { fr, sd } = views(p.prompt);
    return Math.max(...fits(fr, sd));
  },
  (p) => {
    const { fr, sd } = views(p.prompt);
    return Math.min(...fits(fr, sd));
  },
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const sums = p.answer.options.map((o) => sum([...o.matchAll(/층 (\d+)개/g)].map((m) => Number(m[1]))));
    const best = Math.max(...sums);
    expect(sums.filter((s) => s === best)).toHaveLength(1);
    return sums.indexOf(best);
  },
  (p) => {
    const [n, m] = ints(p.prompt);
    expect(n).toBe(m);
    return sum(range(1, n).map((k) => k * k));
  },
  (p) => {
    const [n] = ints(p.prompt.replace(SUF, ""));
    return n ** 3 - total(gridOf(p));
  },
  (p) => {
    const g = gridOf(p);
    return atLeast(g, 1) + sum(front(g)) + sum(side(g));
  },
  (p) => {
    const [k] = ints(p.prompt.replace(SUF, ""));
    const g = gridOf(p);
    return total(g) - atLeast(g, k);
  },
  (p) => {
    // 바깥에 닿지 않는 쌓기나무를 하나씩 센다
    const [n] = ints(p.prompt);
    let c = 0;
    for (const x of range(1, n)) for (const y of range(1, n)) for (const z of range(1, n)) if ([x, y, z].every((v) => v > 1 && v < n)) c++;
    return c;
  },
  (p) => {
    const [w, a, b, n] = ints(p.prompt);
    expect([a, b]).toEqual([1, 1]);
    return w * sum(range(1, n));
  },
  (p) => {
    const { fr, sd } = views(p.prompt);
    return fits(fr, sd).length;
  },
  (p) => {
    // 위, 앞, 오른쪽 옆에서 보이는 쌓기나무를 하나씩 센다 (z 위쪽, y 앞쪽, x 오른쪽이 n)
    const [n] = ints(p.prompt);
    let c = 0;
    for (const x of range(1, n)) for (const y of range(1, n)) for (const z of range(1, n)) if (x === n || y === n || z === n) c++;
    return c;
  },
  (p) => {
    const { fr, sd } = views(p.prompt);
    return Math.min(...fits(fr, sd));
  },
  (p) => {
    // 바깥 면에 닿는 방향이 정확히 두 개인 쌓기나무
    const [n] = ints(p.prompt);
    const out = (v: number) => (v === 1 || v === n ? 1 : 0);
    let c = 0;
    for (const x of range(1, n)) for (const y of range(1, n)) for (const z of range(1, n)) if (out(x) + out(y) + out(z) === 2) c++;
    return c;
  },
  (p) => {
    const [m, m2] = ints(p.prompt);
    expect(m).toBe(m2);
    const rule = p.prompt.includes("□ + △") ? (i: number, j: number) => i + j : (i: number, j: number) => Math.max(i, j);
    expect(p.prompt.includes("□ + △") || p.prompt.includes("더 큰 수")).toBe(true);
    return sum(range(1, m).flatMap((i) => range(1, m).map((j) => rule(i, j))));
  },
];
const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): number {
  if (p.answer.kind === "number") return p.answer.value;
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T80 초6 공간과 입체 단원 평가", () => {
  it("75문항 정답을 그림(위에서 본 모양의 수)과 문장의 수로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toBe(check(p));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("그림이 있는 문제에는 그림 읽는 법이 붙어 있고, 그림이 없는 문제에는 붙어 있지 않다", () => {
    for (const p of allProblems(test)) {
      expect(p.prompt.endsWith(SUF), p.id).toBe(Boolean(p.visual));
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(new RegExp(`(^|\\D)${p.answer.value}(개|가지)`));
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});

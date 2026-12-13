import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T49 중1 자료의 정리와 해석: 대푯값 조건 문제는 완전 탐색, 그림·표 문제는 콘텐츠의 히스토그램 막대와 줄기와 잎 표에서 자료를 직접 읽어 다시 계산한다. */
const IDS = ["m.m1.stat.average", "m.m1.stat.stem-leaf", "m.m1.stat.histogram", "m.m1.stat.relative"];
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
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const modes = (xs: number[]) => {
  const c = new Map<number, number>();
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
  const m = Math.max(...c.values());
  return [...c.entries()].filter(([, k]) => k === m).map(([v]) => v).sort((a, b) => a - b);
};
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** 오름차순 자연수 수열 k 개, 값 lo..hi */
function* sorted(k: number, lo: number, hi: number, acc: number[] = []): Generator<number[]> {
  if (acc.length === k) { yield acc; return; }
  for (let v = acc.length ? acc[acc.length - 1] : lo; v <= hi; v++) yield* sorted(k, lo, hi, [...acc, v]);
}

/** 프롬프트 안 줄기와 잎 그림(KaTeX array)에서 자료를 읽는다 */
const stemLeaf = (prompt: string) => {
  const body = prompt.split("\\hline")[1].split("\\end{array}")[0];
  return body.split("\\\\").map((r) => r.trim()).filter(Boolean).flatMap((row) => {
    const [stem, leaves] = row.split("&");
    return leaves.split("\\;").map((x) => x.trim()).filter(Boolean).map((l) => Number(stem) * 10 + Number(l));
  });
};
/** 히스토그램 막대(polyline 직사각형)를 [처음 값, 끝 값, 도수] 로 읽는다 */
const histBars = (p: Problem) => {
  const v = p.visual;
  if (!v || v.tool !== "coord-plane") throw new Error(`${p.id} 그림 없음`);
  const lines = (v.config as { polylines: { points: [number, number][]; dashed?: boolean }[] }).polylines;
  return lines.filter((l) => !l.dashed).map((l) => [l.points[0][0], l.points[2][0], l.points[1][1]] as [number, number, number]);
};

describe("T49 대푯값", () => {
  const N = "m.m1.stat.average";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(mean([3, 7, 5, 9, 6]));
    expect(num(N, "c2")).toBe(median([3, 7, 5, 9, 6]));
    expect(wrong(N, "c2")).toEqual([[3, 7, 5, 9, 6][2]]);
    expect([num(N, "c3")]).toEqual(modes([2, 4, 4, 5, 4, 7, 5]));
    expect(wrong(N, "c3")).toEqual([3]);
    expect(num(N, "p1")).toBe(median([8, 2, 6, 10, 4, 12]));
    expect(choice(N, "p2")).toEqual([0]);
    expect(mean([1, 2, 2, 3, 100])).toBeCloseTo(21.6, 9);
    expect(choice(N, "r1")).toEqual([0]);
    expect(num(N, "r2")).toBe(median([20, 30, 25, 120, 35]));
    expect(wrong(N, "r2")).toEqual([25]);
    expect(num(N, "r3")).toBe(mean([20, 30, 25, 120, 35]));
    expect([num(N, "a1")]).toEqual(range(1, 100).filter((x) => mean([5, 8, x, 11]) === 9));
    expect([num(N, "a2")]).toEqual(range(5, 9).filter((x) => median([1, 3, 5, x, 9, 11]) === 6));
    expect([num(N, "a3")]).toEqual(range(1, 30).filter((x) => modes([3, 5, 5, 7, 7, x]).join() === "7"));
    expect(set(N, "a4")).toEqual(modes([2, 3, 3, 4, 5, 5]));
    expect(num(N, "a5")).toBe((3 * 70 + 2 * 80) / 5);
    expect(num(N, "d1")).toBe((5 * 10 - 10 + 20) / 5);
    expect(num(N, "d2")).toBe(range(1, 30).find((x) => median([1, 2, 3, 4, 5, 6, x]) === 4));
  });
  it("영재 트랙", () => {
    const ok5 = (xs: number[]) => mean(xs) === 5 && median(xs) === 5 && modes(xs).join() === "5";
    expect(num(N, "g1-1")).toBe(Math.max(...[...sorted(5, 1, 25)].filter(ok5).map((xs) => xs[4])));
    expect(num(N, "g1-2")).toBe(11 * 7 - 10 * 6);
    const distinct4 = [...sorted(4, 1, 20)].filter((xs) => new Set(xs).size === 4 && median(xs) === 5 && mean(xs) === 5);
    expect(num(N, "g1-3")).toBe(Math.max(...distinct4.map((xs) => xs[3])));
    const g21 = [...sorted(5, 1, 25)].filter((xs) => modes(xs).join() === "7" && median(xs) === 6 && mean(xs) === 5);
    expect(num(N, "g2-1")).toBe(Math.max(...g21.map((xs) => xs[0])));
    expect(num(N, "g2-2")).toBe((20 * 60 + 30 * 70) / 50);
    expect(set(N, "g2-3")).toEqual(range(1, 100).filter((x) => close(mean([1, 3, 5, 7, x]), median([1, 3, 5, 7, x]))));
    // 7 개: 4 번째 10, 합 70, 최빈값 12 하나뿐
    let best = 0;
    for (const low of sorted(3, 1, 10)) for (let a5 = 10; a5 <= 70; a5++) for (let a6 = a5; a6 <= 70; a6++) {
      const a7 = 70 - low.reduce((s, x) => s + x, 0) - 10 - a5 - a6;
      if (a7 < a6) continue;
      const xs = [...low, 10, a5, a6, a7];
      if (modes(xs).join() === "12") best = Math.max(best, a7);
    }
    expect(num(N, "g3-1")).toBe(best);
    const g32 = [...sorted(3, 1, 21)].filter((xs) => mean(xs) === 7 && median(xs) === 8);
    expect(num(N, "g3-2")).toBe(Math.min(...g32.map((xs) => xs[2])));
    const ys: number[] = [];
    for (const x of range(1, 40)) for (const y of range(x + 1, 40)) if (mean([3, 8, 8, 9, x, y]) === 7 && modes([3, 8, 8, 9, x, y]).join() === "8") ys.push(y);
    expect(num(N, "g3-3")).toBe(Math.max(...ys));
  });
});

describe("T49 줄기와 잎 그림과 도수분포표", () => {
  const N = "m.m1.stat.stem-leaf";
  const data = stemLeaf(find(N, "c1").prompt);
  const ft = [3, 7, 6, 4]; // 0~10, 10~20, 20~30(A), 30~40
  it("줄기와 잎 그림을 읽는다", () => {
    expect(data).toEqual([52, 56, 58, 60, 63, 65, 65, 69, 71, 74, 74, 77, 80, 83]);
    for (const id of ["c2", "c3", "r1", "r3", "a2", "a5", "d2", "g2-3"]) expect(stemLeaf(find(N, id).prompt), id).toEqual(data);
  });
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(data.length);
    expect(wrong(N, "c1")).toEqual([new Set(data.map((x) => Math.floor(x / 10))).size]);
    expect(num(N, "c2")).toBe(data.filter((x) => x >= 60 && x < 70).length);
    expect(num(N, "c3")).toBe(Math.max(...data));
    expect(num(N, "p1")).toBe(20 - 3 - 7 - 4);
    expect(num(N, "p2")).toBe(10);
    expect(wrong(N, "p2")).toEqual([ft.length]);
    expect(num(N, "r1")).toBe(data.filter((x) => x >= 70).length);
    const rec = [28, 30, 35, 40, 33, 39, 41, 30];
    expect(num(N, "r2")).toBe(rec.filter((x) => x >= 30 && x < 40).length);
    expect(wrong(N, "r2")).toEqual([rec.filter((x) => x >= 30 && x <= 40).length]);
    expect(num(N, "r3")).toBe(median(data));
    expect(num(N, "a1")).toBe(((ft[2] + ft[3]) / 20) * 100);
    expect(set(N, "a2")).toEqual(modes(data));
    expect(num(N, "a3")).toBe(10 * [0, 1, 2, 3].find((k) => ft.slice(0, k + 1).reduce((s, x) => s + x, 0) >= 10)!);
    expect(choice(N, "a4")).toEqual([0]);
    expect(num(N, "a5")).toBe([...data].sort((a, b) => b - a)[2]);
    expect(num(N, "d1")).toBe((40 / 10) * 4);
    expect(num(N, "d2")).toBe(mean(data.filter((x) => x >= 70 && x < 80)));
  });
  it("영재 트랙", () => {
    expect([num(N, "g1-1")]).toEqual(range(0, 9).filter((d) => mean([23, 20 + d, 31, 35]) === 29));
    expect(num(N, "g1-2")).toBe(10 + 5 * 4);
    expect(num(N, "g1-3")).toBe(4 * (30 / 10));
    expect(num(N, "g2-1")).toBe((5 * 2 + 15 * 5 + 25 * 3) / 10);
    expect(num(N, "g2-2")).toBe(10);
    expect(num(N, "g2-3")).toBe(median([...data, 72]));
    // 변량은 자연수: [0,4) → 1..3 (3 개), [4,8) → 4..7 (4 개), [8,12) → 8..11 (3 개)
    const groups = [[range(1, 3), 3], [range(4, 7), 4], [range(8, 11), 3]] as const;
    const maxSum = groups.reduce((s, [vs, k]) => s + Math.max(...vs) * k, 0);
    const minSum = groups.reduce((s, [vs, k]) => s + Math.min(...vs) * k, 0);
    expect(num(N, "g3-1")).toBe(maxSum / 10);
    expect(num(N, "g3-2")).toBeCloseTo(minSum / 10, 9);
    // 5·6 번째 값은 두 번째 계급(4..7) 안
    expect(num(N, "g3-3")).toBe(Math.max(...range(4, 7).flatMap((a) => range(a, 7).map((b) => (a + b) / 2))));
  });
});

describe("T49 히스토그램과 도수분포다각형", () => {
  const N = "m.m1.stat.histogram";
  const bars = histBars(find(N, "c1"));
  const total = bars.reduce((s, b) => s + b[2], 0);
  const width = bars[0][1] - bars[0][0];
  const freqIn = (x: number) => bars.find(([a, b]) => a <= x && x < b)![2];
  /** 작은 쪽에서 k 번째 학생의 계급 처음 값 */
  const kth = (k: number) => {
    let acc = 0;
    for (const [a, , f] of bars) { acc += f; if (acc >= k) return a; }
    throw new Error("범위 밖");
  };
  it("같은 그림을 쓴다", () => {
    for (const p of all(nodes[N]).filter((x) => x.visual)) expect(histBars(p), p.id).toEqual(bars);
    expect(bars.map((b) => b[2])).toEqual([2, 5, 8, 4, 1]);
  });
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(freqIn(165));
    expect(num(N, "c2")).toBe(total);
    expect(num(N, "c3")).toBe(width);
    expect(wrong(N, "c3")).toEqual([bars.length]);
    expect(num(N, "p1")).toBe(width * total);
    expect(wrong(N, "p1")).toEqual([total]);
    expect(choice(N, "p2")).toEqual([0]);
    expect(num(N, "r1")).toBe((bars.filter(([a]) => a >= 170).reduce((s, b) => s + b[2], 0) / total) * 100);
    expect(num(N, "r2")).toBe(kth(8));
    expect(num(N, "r3")).toBe(kth(total - 5 + 1));
    const maxF = Math.max(...bars.map((b) => b[2]));
    expect(num(N, "a1")).toBe(width * maxF);
    expect(wrong(N, "a1")).toEqual([maxF]);
    expect(num(N, "a2")).toBe(freqIn(165) / freqIn(145));
    expect(num(N, "a3")).toBe(freqIn(155));
    const poly = (find(N, "a4").visual!.config as { polylines: { points: number[][]; dashed?: boolean }[] }).polylines.find((l) => l.dashed)!;
    expect(num(N, "a4")).toBe(poly.points.length);
    expect(wrong(N, "a4")).toEqual([bars.length]);
    // 도수분포다각형 넓이(사다리꼴 합) = 히스토그램 넓이
    let area = 0;
    for (let i = 1; i < poly.points.length; i++) area += ((poly.points[i][0] - poly.points[i - 1][0]) * (poly.points[i][1] + poly.points[i - 1][1])) / 2;
    expect(area).toBe(width * total);
    expect(choice(N, "a5")).toEqual([0]);
    expect(num(N, "d1")).toBe(30 - 4 - 10 - 6);
    expect(num(N, "d2")).toBe(300 / 10);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(240 / 40);
    expect(num(N, "g1-2")).toBe(kth(total - 4 + 1));
    expect(num(N, "g1-3")).toBe(width * total);
    const ab = range(1, 10).map((a) => [a, 3 * a + 2]).filter(([a, b]) => a + 3 * a + b + 2 === 25);
    expect([num(N, "g2-1")]).toEqual(ab.map(([, b]) => b));
    expect(num(N, "g2-2")).toBeCloseTo(bars.reduce((s, [a, b, f]) => s + ((a + b) / 2) * f, 0) / total, 9);
    expect(kth(10)).toBe(kth(11));
    expect(num(N, "g2-3")).toBe(kth(10));
    expect(num(N, "g3-1")).toBe(10 * 30 - 10 * 20);
    expect(num(N, "g3-2")).toBe(width * (freqIn(162) - 1));
    const merged = [140, 160, 180].map((s) => bars.filter(([a]) => a >= s && a < s + 20).reduce((t, b) => t + b[2], 0));
    expect(num(N, "g3-3")).toBe(Math.max(...merged));
  });
});

describe("T49 상대도수와 그 그래프", () => {
  const N = "m.m1.stat.relative";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(5 / 20);
    expect(wrong(N, "c1")).toEqual([20 / 5]);
    expect(num(N, "c2")).toBe(1);
    expect(num(N, "c3")).toBeCloseTo(40 * 0.3, 9);
    expect(num(N, "p1")).toBeCloseTo(6 / 0.15, 9);
    expect(choice(N, "p2")).toEqual([0]);
    expect(45 / 150 > 50 / 200).toBe(true);
    expect(wrong(N, "p2")).toEqual([1]);
    expect(num(N, "r1")).toBeCloseTo(50 * 0.62, 9);
    expect(num(N, "r2")).toBeCloseTo(120 * 0.35, 9);
    expect(num(N, "r3")).toBeCloseTo(0.08 * 100, 9);
    const A = 1 - 0.1 - 0.25 - 0.3 - 0.15;
    expect(num(N, "a1")).toBeCloseTo(A, 9);
    expect(wrong(N, "a1")).toEqual([0.8]);
    expect(num(N, "a2")).toBeCloseTo(40 * A, 9);
    expect(num(N, "a3")).toBe(5 * 1);
    expect(num(N, "a4")).toBeCloseTo(5 / 20 - 5 / 25, 9);
    expect(choice(N, "a5")).toEqual([0]);
    expect(num(N, "d1")).toBeCloseTo((3 / 2) / (2 / 3), 9);
    expect(num(N, "d2")).toBeCloseTo((8 / 0.25) * 0.375, 9);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBeCloseTo(40 * 0.2, 9);
    expect(num(N, "g1-2")).toBeCloseTo((6 / 0.15) * 0.4, 9);
    expect(num(N, "g1-3")).toBeCloseTo(30 * (8 / 20), 9);
    expect(num(N, "g2-1")).toBeCloseTo((120 * 0.25 + 80 * 0.4) / 200, 9);
    expect(num(N, "g2-2")).toBeCloseTo((14 / 0.35) * 0.15, 9);
    expect(num(N, "g2-3")).toBeCloseTo(25 * (13 / 65), 9);
    // 심슨의 역설: A 반이 남녀 각각 더 높지만 전체는 B 반이 높다
    expect(8 / 10 > 21 / 30 && 12 / 30 > 3 / 10).toBe(true);
    expect(num(N, "g3-1")).toBeCloseTo((21 + 3) / 40 - (8 + 12) / 40, 9);
    expect(num(N, "g3-2")).toBeCloseTo(200 * 0.2 - 50 * 0.2, 9);
    expect(num(N, "g3-3")).toBe(range(1, 100).find((n) => Number.isInteger(n * 0.125) && Number.isInteger(n * 0.375)));
  });
});

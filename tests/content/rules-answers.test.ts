import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T17 규칙과 대응: 표·배열·영재 문제의 정답을 규칙이나 완전 탐색으로 다시 구한다. */
const IDS = ["m.e5.rule.relation", "m.e5.rule.expression", "m.e5.rule.pattern"];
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
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
/** 규칙 f 가 표의 모든 짝에 맞는지 */
const fits = (f: (x: number) => number, xs: number[], ys: number[]) => xs.every((x, k) => f(x) === ys[k]);
/** 처음으로 조건을 만족하는 자연수 */
const first = (p: (n: number) => boolean) => range(1, 10000).find(p);

describe("두 양 사이의 관계", () => {
  const N = "m.e5.rule.relation";
  it("교과 문제", () => {
    expect(3 * 5).toBe(num(N, "c1"));
    expect(24 / 3).toBe(num(N, "c3"));
    expect(9 + 3).toBe(num(N, "p1"));
    expect(6 * 7).toBe(num(N, "r1"));
    const match = (n: number) => 1 + 3 * n;
    expect(fits(match, [1, 2, 3], [4, 7, 10])).toBe(true);
    expect(match(6)).toBe(num(N, "r2"));
    expect(11 + 4).toBe(num(N, "r3"));
    expect(fits((x) => 7 * x, [1, 2, 3, 4], [7, 14, 21, 28]) && 7 * 9).toBe(num(N, "a1"));
    expect(fits((x) => x - 2, [2, 3, 4, 5], [0, 1, 2, 3]) && 20 - 2).toBe(num(N, "a2"));
    expect(fits((x) => 2 * x - 1, [1, 2, 3], [1, 3, 5]) && 2 * 10 - 1).toBe(num(N, "a3"));
    expect(15 + 1).toBe(num(N, "a4"));
    expect(fits((x) => x / 3, [3, 6, 9, 12], [1, 2, 3, 4]) && 11 * 3).toBe(num(N, "a5"));
    expect(fits((x) => 2 * x + 1, [1, 2, 3, 4], [3, 5, 7, 9]) && 41).toBe(num(N, "d1"));
    expect(first((t) => 2 * t + 2 === 30)).toBe(num(N, "d2"));
  });
  it("고르기: 모든 짝에 맞는 보기만 정답", () => {
    const a = find(N, "p2").answer;
    expect(a.kind === "choice" && a.correct).toEqual([0]);
    expect(fits((x) => x + 5, [1, 2, 3, 4], [6, 7, 8, 9])).toBe(true);
    expect(fits((x) => x * 6, [1, 2, 3, 4], [6, 7, 8, 9])).toBe(false);
  });
  it("영재 트랙", () => {
    const f = (x: number) => x * (x + 1);
    expect(fits(f, [1, 2, 3, 4], [2, 6, 12, 20]) && f(7)).toBe(num(N, "g1-1"));
    expect(2 ** 6).toBe(num(N, "g1-2"));
    expect(range(1, 27).find((y) => y + (y + 5) === 27)! + 5).toBe(num(N, "g1-3"));
    // 성냥 격자: 가로 (n+1)줄 × n + 세로 (n+1)줄 × n
    const grid = (n: number) => 2 * n * (n + 1);
    expect([1, 2, 3].map(grid)).toEqual([4, 12, 24]);
    expect(grid(4)).toBe(num(N, "g2-1"));
    expect(first((n) => sum(range(1, n)) > 100)).toBe(num(N, "g2-2"));
    expect(2 * sum(range(1, 12))).toBe(num(N, "g2-3"));
    // 점 n개를 모두 잇는 선분 = 두 점 고르기
    const seg = (n: number) => range(1, n).flatMap((i) => range(i + 1, n)).length;
    expect([2, 3, 4].map(seg)).toEqual([1, 3, 6]);
    expect(seg(10)).toBe(num(N, "g3-1"));
    // 직선 k번째는 조각을 k개 늘린다
    const lines = (n: number) => 1 + sum(range(1, n));
    expect([1, 2, 3].map(lines)).toEqual([2, 4, 7]);
    expect(lines(8)).toBe(num(N, "g3-2"));
    expect(sum(range(1, 39).filter((x) => x % 2 === 1))).toBe(num(N, "g3-3"));
  });
});

describe("대응 관계를 식으로 나타내기", () => {
  const N = "m.e5.rule.expression";
  it("교과 문제", () => {
    expect(9 + 6).toBe(num(N, "c2"));
    expect(36 / 4).toBe(num(N, "c3"));
    expect(14 - 3).toBe(num(N, "r2"));
    expect(2800 / 400).toBe(num(N, "r3"));
    expect(8 * 7).toBe(num(N, "a1"));
    expect(19 + 4).toBe(num(N, "a2"));
    expect(30 / 2).toBe(num(N, "a3"));
    expect(54 / 6).toBe(num(N, "a4"));
    expect(fits((x) => 2 * x + 1, [1, 2, 3], [3, 5, 7]) && 12 * 2 + 1).toBe(num(N, "a5"));
    expect(first((x) => 3 * x - 2 === 40)).toBe(num(N, "d1"));
  });
  it("고르기 보기 확인", () => {
    expect(fits((x) => x + 3, [1, 2, 3, 4], [4, 5, 6, 7])).toBe(true);
    expect(fits((x) => x * 4, [1, 2, 3, 4], [4, 5, 6, 7])).toBe(false);
    // d2: △ = □ + 2 만 표에 맞지 않는다
    const opts = [(x: number) => x * 2, (x: number) => x * 2, (x: number) => x + x, (x: number) => x + 2];
    const bad = opts.flatMap((f, k) => (fits(f, [1, 2, 3], [2, 4, 6]) ? [] : [k]));
    const a = find(N, "d2").answer;
    expect(a.kind === "choice" && a.correct).toEqual(bad);
  });
  it("영재 트랙", () => {
    expect(range(1, 100).filter((x) => 4 * x - 3 >= 10 && 4 * x - 3 <= 99).length).toBe(num(N, "g1-1"));
    expect(first((x) => x + 3 * x === 20)).toBe(num(N, "g1-2"));
    expect(first((x) => 300 * x + 500 === 3500)).toBe(num(N, "g1-3"));
    expect(first((x) => x * x - x === 72)).toBe(num(N, "g2-1"));
    expect(first((x) => 3 * x + 4 === 5 * x - 8)).toBe(num(N, "g2-2"));
    expect(range(1, 36).filter((x) => 36 % x === 0).length).toBe(num(N, "g2-3"));
    expect(range(1, 100).filter((x) => (7 * x + 3) % 5 === 0).length).toBe(num(N, "g3-1"));
    expect(first((x) => x * x * x > 50 * x)).toBe(num(N, "g3-2"));
    const sols: [number, number][] = [];
    for (const s of range(1, 50)) for (const c of range(1, 50)) if (3 * s + c === 17 && 7 * s + c === 37) sols.push([s, c]);
    expect(sols).toHaveLength(1);
    expect(20 * sols[0][0] + sols[0][1]).toBe(num(N, "g3-3"));
  });
});

describe("모양 배열의 규칙과 대응", () => {
  const N = "m.e5.rule.pattern";
  it("교과 문제", () => {
    expect(5 * 3).toBe(num(N, "c1"));
    expect(10 * 3).toBe(num(N, "c3"));
    expect(fits((x) => 4 * x + 1, [1, 2, 3], [5, 9, 13]) && 33).toBe(num(N, "p1"));
    expect(fits((x) => 4 * x + 2, [1, 2, 3], [6, 10, 14]) && 42).toBe(num(N, "r1"));
    expect(20 + 1).toBe(num(N, "r2"));
    expect(sum(range(1, 6))).toBe(num(N, "r3"));
    expect(12 * 5).toBe(num(N, "a1"));
    expect(fits((x) => 3 * x - 1, [1, 2, 3], [2, 5, 8]) && 59).toBe(num(N, "a2"));
    expect(first((x) => 4 * x + 1 === 41)).toBe(num(N, "a3"));
    expect(first((x) => 3 * x + 1 === 40)).toBe(num(N, "a4"));
    expect(7 * 7).toBe(num(N, "a5"));
    expect(first((x) => 4 * x - 1 > 100)).toBe(num(N, "d1"));
    expect(first((x) => x * x + 1 === 50)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    const border = (n: number) => 4 * (n - 1);
    expect([2, 3, 4].map(border)).toEqual([4, 8, 12]);
    expect(border(15)).toBe(num(N, "g1-1"));
    expect(sum(range(1, 10))).toBe(num(N, "g1-2"));
    expect(first((t) => 2 * t + 1 === 51)).toBe(num(N, "g1-3"));
    // n×n 격자 속 정사각형: 크기 k 는 (n−k+1)² 개
    const squares = (n: number) => sum(range(1, n).map((k) => (n - k + 1) ** 2));
    expect([1, 2, 3].map(squares)).toEqual([1, 5, 14]);
    expect(squares(5)).toBe(num(N, "g2-1"));
    expect(first((x) => x * (x + 1) === 110)).toBe(num(N, "g2-2"));
    expect(first((n) => n >= 3 && (n - 2) ** 2 > 4 * (n - 1))).toBe(num(N, "g2-3"));
    // 하노이: 앞 × 2 + 1
    let h = 1;
    for (let k = 2; k <= 8; k++) h = h * 2 + 1;
    expect(h).toBe(num(N, "g3-1"));
    // 원: k번째 원은 앞의 원들과 2(k−1)점에서 만나 조각을 2(k−1)개 늘린다
    const circles = (n: number) => 2 + sum(range(2, n).map((k) => 2 * (k - 1)));
    expect([1, 2, 3, 4].map(circles)).toEqual([2, 4, 8, 14]);
    expect(circles(6)).toBe(num(N, "g3-2"));
    const centered = (n: number) => 1 + sum(range(2, n).map((k) => 4 * (k - 1)));
    expect([1, 2, 3, 4].map(centered)).toEqual([1, 5, 13, 25]);
    expect(centered(10)).toBe(num(N, "g3-3"));
  });
});

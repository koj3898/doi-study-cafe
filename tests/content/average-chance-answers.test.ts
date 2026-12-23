import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T24 평균과 가능성: 평균은 다시 계산하고, 가능성은 나올 수 있는 결과를 모두 늘어놓고 세어서 정답을 다시 구한다. */
const IDS = ["m.e5.avg.meaning", "m.e5.avg.use", "m.e5.chance.words", "m.e5.chance.number"];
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
const frac = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "fraction") throw new Error(`${id} fraction 아님`);
  return a.value[0] / a.value[1];
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const pairs = <T,>(xs: T[]): [T, T][] => xs.flatMap((a, i) => xs.slice(i + 1).map((b) => [a, b] as [T, T]));
const combos = (xs: number[], k: number): number[][] =>
  k === 0 ? [[]] : xs.flatMap((x, i) => combos(xs.slice(i + 1), k - 1).map((c) => [x, ...c]));
const DIE = range(1, 6);
const TWO_DICE = DIE.flatMap((a) => DIE.map((b) => [a, b] as [number, number]));
const COINS3 = range(0, 7).map((m) => [m & 1, (m >> 1) & 1, (m >> 2) & 1]);

/** 말로 나타낸 가능성: 0 불가능 · 1 아닐 것 같다 · 2 반반 · 3 일 것 같다 · 4 확실 */
const words = (good: number, total: number) =>
  good === 0 ? 0 : good === total ? 4 : 2 * good === total ? 2 : 2 * good < total ? 1 : 3;
/** 수로 나타낸 가능성 보기 ["0", "1/2", "1"] 의 번호 */
const asNumber = (good: number, total: number) => (good === 0 ? 0 : good === total ? 2 : 2 * good === total ? 1 : -1);

describe("평균의 뜻과 구하기", () => {
  const n = "m.e5.avg.meaning";
  it("교과 문제", () => {
    expect(num(n, "c1")).toBe(mean([3, 7, 5]));
    expect(wrong(n, "c1")).toContain(sum([3, 7, 5]));
    expect(num(n, "c2")).toBe(mean([2, 8, 6, 4]));
    expect(num(n, "p1")).toBe(mean([12, 15, 9, 16]));
    expect(num(n, "p2")).toBe(mean([30, 0, 27, 39]));
    expect(wrong(n, "p2")).toEqual([sum([30, 27, 39]) / 3, sum([30, 0, 27, 39])]);
    expect(num(n, "r1")).toBe(mean([20, 25, 30, 15, 35]));
    expect(num(n, "r2")).toBe(mean([3, 5, 6, 2]));
    expect(num(n, "r3")).toBe(mean([6, 5, 7, 8, 6, 4, 6]));
    expect(num(n, "a1")).toBe(mean([6, 9, 7, 10, 8]));
    expect(num(n, "a2")).toBe(35 * 3);
    expect(num(n, "a3")).toBe(mean([45, 50, 0, 55, 50]));
    expect(wrong(n, "a3")).toEqual([mean([45, 50, 55, 50]), sum([45, 50, 0, 55, 50])]);
    expect(num(n, "a4")).toBe(mean([12, 18, 15, 20, 10]));
    expect(num(n, "a5")).toBe(9 * 4);
    expect(num(n, "d1")).toBe(mean(range(1, 9)));
    expect(num(n, "d2")).toBe(mean([2, 4, 6, 8, 10, 12]));
  });
  it("영재 트랙", () => {
    expect(num(n, "g1-1")).toBe(7 * 6 - sum([4, 8, 6, 10, 7]));
    expect(num(n, "g1-2")).toBe(range(1, 100).find((a) => mean(range(a, a + 4)) === 18)! + 4);
    expect(num(n, "g1-3")).toBe((10 * 4 - 2 + 14) / 4);
    expect(num(n, "g2-1")).toBe(87 * 5 - 85 * 4);
    expect(num(n, "g2-2")).toBe((140 * 4 + 145 * 6) / 10);
    expect(num(n, "g2-3")).toBe(range(1, 100).find((m) => mean(range(1, m)) === 15));
    // 서로 다른 자연수 5개, 평균 10: 가장 큰 수의 최댓값 (완전 탐색)
    const five = combos(range(1, 50), 5).filter((c) => sum(c) === 50);
    expect(num(n, "g3-1")).toBe(Math.max(...five.map((c) => c[4])));
    // 서로 다른 자연수 4개, 평균 7, 가장 작은 수 3: 가장 큰 수의 최솟값
    const four = combos(range(1, 28), 4).filter((c) => sum(c) === 28 && c[0] === 3);
    expect(num(n, "g3-2")).toBe(Math.min(...four.map((c) => c[3])));
    expect(num(n, "g3-3")).toBe(combos(range(1, 6), 4).filter((c) => sum(c) % 4 === 0).length);
  }, 15_000);
});

describe("평균을 이용하여 문제 해결하기", () => {
  const n = "m.e5.avg.use";
  it("교과 문제", () => {
    expect(choice(n, "c1")).toEqual([48 / 4 > 55 / 5 ? 0 : 1]);
    expect(wrong(n, "c1")).toEqual([55 > 48 ? 1 : 0]);
    expect(num(n, "c2")).toBe(55 / 5);
    expect(choice(n, "c3")).toEqual([1000 / 20 > 1125 / 25 ? 0 : 1]);
    expect(num(n, "p1")).toBe(20 * 4 - sum([18, 22, 15]));
    expect(num(n, "p2")).toBe(80 * 5 - sum([75, 90, 85, 60]));
    expect(num(n, "r1")).toBe(30 * 7 - sum([25, 35, 30, 20, 40, 25]));
    expect(num(n, "r2")).toBe(6 * 8);
    expect(choice(n, "r3")).toEqual([360 / 4 > 425 / 5 ? 0 : 1]);
    expect(num(n, "a1")).toBe((15 * 3 + 19) / 4);
    expect(num(n, "a2")).toBe((30 * 4 + 25 * 6) / 10);
    expect(num(n, "a3")).toBe(12 * 5 - sum([10, 14, 9, 13]));
    const groups = [42, 40, 205 / 5];
    expect(choice(n, "a4")).toEqual([groups.indexOf(Math.max(...groups))]);
    expect(wrong(n, "a4")).toEqual([[42 * 3, 40 * 4, 205].indexOf(205)]);
    expect(num(n, "a5")).toBe(92 * 5 - 90 * 4);
    expect(num(n, "d1")).toBe(150 * 5 - 148 * 4);
    expect(num(n, "d2")).toBe((70 * 10 - 50 + 80) / 10);
  });
  it("영재 트랙", () => {
    expect(num(n, "g1-1")).toBe(20 + 3);
    expect(num(n, "g1-2")).toBe(15 * 2);
    // 가+나=20, 나+다=28, 가+다=24 를 만족하는 세 수를 찾아 평균
    const abc = range(-50, 50).map((a) => [a, 20 - a, 24 - a]).find(([, b, c]) => b + c === 28)!;
    expect(num(n, "g1-3")).toBe(mean(abc));
    expect(num(n, "g2-1")).toBe((38 * 20 - 40 * 12) / 8);
    // 5개 수 (a,b,c,d,e): 합 80, a+b+c=42, c+d+e=60 → c
    expect(num(n, "g2-2")).toBe(42 + 60 - 80);
    expect(num(n, "g2-3")).toBe(25 * 4 - 22 * 3);
    expect(num(n, "g3-1")).toBe(range(1, 100).find((k) => (72 * k + 100) / (k + 1) === 74));
    expect(num(n, "g3-2")).toBe(range(1, 20).find((x) => (sum(range(1, 20)) - x) / 19 === 10));
    const triples = combos(range(1, 24), 3).filter((c) => sum(c) === 24 && c[2] - c[0] === 4);
    expect(triples.map((c) => c[0])).toEqual([num(n, "g3-3")]);
  });
});

describe("가능성을 말로", () => {
  const n = "m.e5.chance.words";
  it("교과 문제", () => {
    expect(choice(n, "c2")).toEqual([words(DIE.filter((d) => d === 7).length, 6)]);
    expect(choice(n, "c3")).toEqual([words(1, 2)]);
    expect(choice(n, "p1")).toEqual([words(1, 10)]);
    expect(choice(n, "p2")).toEqual([words(2, 8)]);
    expect(choice(n, "r2")).toEqual([words(range(1, 10).filter((x) => x % 2 === 0).length, 10)]);
    expect(choice(n, "r3")).toEqual([words(1, 20)]);
    expect(choice(n, "a1")).toEqual([words(DIE.filter((d) => d <= 6).length, 6)]);
    expect(choice(n, "a2")).toEqual([words(1, 6)]);
    expect(choice(n, "a3")).toEqual([words(DIE.filter((d) => d % 2 === 1).length, 6)]);
    expect(choice(n, "a4")).toEqual([words(DIE.filter((d) => d >= 2).length, 6)]);
    expect(choice(n, "a5")).toEqual([words(7, 8)]);
    // 보기 가능성: 3의 눈 1/6, 숫자 면 1/2, 1 이상 1 → 가장 높은 것
    const d1 = [1 / 6, 1 / 2, DIE.filter((d) => d >= 1).length / 6];
    expect(choice(n, "d1")).toEqual([d1.indexOf(Math.max(...d1))]);
    const d2 = [1 / 2, DIE.filter((d) => d % 2 === 0).length / 6, DIE.filter((d) => d === 0).length / 6];
    expect(choice(n, "d2")).toEqual([d2.indexOf(Math.min(...d2))]);
  });
  it("영재 트랙", () => {
    expect(num(n, "g1-1")).toBe(TWO_DICE.length);
    expect(num(n, "g1-2")).toBe(COINS3.length);
    expect(num(n, "g1-3")).toBe(TWO_DICE.filter(([a, b]) => a + b === 7).length);
    const bySum = range(2, 12).map((s) => TWO_DICE.filter(([a, b]) => a + b === s).length);
    expect(num(n, "g2-1")).toBe(2 + bySum.indexOf(Math.max(...bySum)));
    expect(num(n, "g2-2")).toBe(COINS3.filter((c) => sum(c) === 2).length);
    const even = TWO_DICE.filter(([a, b]) => (a + b) % 2 === 0).length;
    expect(choice(n, "g2-3")).toEqual([even > 18 ? 0 : even < 18 ? 1 : 2]);
    expect(num(n, "g3-1")).toBe(TWO_DICE.filter(([a, b]) => (a * b) % 2 === 0).length);
    expect(num(n, "g3-2")).toBe(pairs(range(1, 6)).filter(([a, b]) => (a + b) % 2 === 1).length);
    // 빨간 공 3개 + 파란 공 b개에서 2개: 같은 색 = 다른 색 (b 는 2~10)
    const fair = range(2, 10).filter((b) => {
      const balls = [...Array(3).fill("r"), ...Array(b).fill("b")] as string[];
      const ps = pairs(balls.map((c, i) => [c, i] as [string, number]));
      const same = ps.filter(([x, y]) => x[0] === y[0]).length;
      return 2 * same === ps.length;
    });
    expect(fair).toEqual([num(n, "g3-3")]);
  });
});

describe("가능성을 수로", () => {
  const n = "m.e5.chance.number";
  it("교과 문제", () => {
    expect(choice(n, "c1")).toEqual([asNumber(DIE.filter((d) => d === 8).length, 6)]);
    expect(choice(n, "c2")).toEqual([asNumber(1, 2)]);
    expect(choice(n, "p1")).toEqual([asNumber(2, 4)]);
    expect(choice(n, "p2")).toEqual([asNumber(0, 5)]);
    expect(choice(n, "r1")).toEqual([asNumber(2, 4)]);
    expect(choice(n, "r2")).toEqual([asNumber(10, 10)]);
    expect(choice(n, "r3")).toEqual([1 / 4 > 1 / 2 ? 0 : 1 / 4 === 1 / 2 ? 1 : 2]);
    expect(choice(n, "a1")).toEqual([asNumber(DIE.filter((d) => d % 2 === 0).length, 6)]);
    expect(choice(n, "a2")).toEqual([asNumber(DIE.filter((d) => d < 7).length, 6)]);
    expect(choice(n, "a3")).toEqual([words(18, 20)]);
    const sold = { "바나나 맛": 15, "딸기 맛": 30, "초코 맛": 5 };
    expect(choice(n, "a4")).toEqual([Object.values(sold).indexOf(Math.max(...Object.values(sold)))]);
    expect(num(n, "a5")).toBe(range(0, 10).find((b) => 3 / (3 + b) === 1 / 2));
    const d1 = [range(1, 10).filter((x) => x % 3 === 0).length, range(1, 10).filter((x) => x <= 5).length, 0];
    expect(choice(n, "d1")).toEqual([d1.indexOf(5)]);
    expect(num(n, "d2")).toBe(range(1, 20).find((k) => k / 20 === 1 / 2));
  });
  it("영재 트랙", () => {
    expect(frac(n, "g1-1")).toBeCloseTo(DIE.filter((d) => d % 3 === 0).length / 6);
    expect(frac(n, "g1-2")).toBeCloseTo(5 / 8);
    expect(frac(n, "g1-3")).toBeCloseTo(range(1, 10).filter((x) => x % 4 === 0).length / 10);
    expect(frac(n, "g2-1")).toBeCloseTo(TWO_DICE.filter(([a, b]) => a === b).length / 36);
    expect(frac(n, "g2-2")).toBeCloseTo(1 / 4);
    expect(frac(n, "g2-3")).toBeCloseTo(TWO_DICE.filter(([a, b]) => a + b >= 10).length / 36);
    expect(frac(n, "g3-1")).toBeCloseTo(TWO_DICE.filter(([a, b]) => Math.abs(a - b) === 1).length / 36);
    expect(num(n, "g3-2")).toBe(TWO_DICE.filter(([a, b]) => a > b).length);
    const twoDigit = range(1, 4).flatMap((t) => range(1, 4).filter((o) => o !== t).map((o) => 10 * t + o));
    expect(frac(n, "g3-3")).toBeCloseTo(twoDigit.filter((x) => x % 2 === 0).length / twoDigit.length);
  });
});

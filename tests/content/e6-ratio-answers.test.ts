import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T31 비와 비율: 정답을 다시 계산하고, 영재 조건은 완전 탐색으로 확인한다. */
const IDS = ["m.e6.ratio.compare", "m.e6.ratio.rate", "m.e6.ratio.percent"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[`m.e6.ratio.${node}`]).find((x) => x.id === id);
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
const r = (x: number) => Number(x.toFixed(10));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const simplest = (a: number, b: number) => [a / gcd(a, b), b / gcd(a, b)];
const terminates = (b: number) => {
  let n = b;
  for (const p of [2, 5]) while (n % p === 0) n /= p;
  return n === 1;
};
const pairs = (cards: number[]) => cards.flatMap((a) => cards.filter((b) => b !== a).map((b) => [a, b] as const));

describe("비 (compare)", () => {
  it("교과 문제", () => {
    expect(num("compare", "c1")).toBe(12 / 4);
    expect(wrong("compare", "c1")).toContain(12 - 4);
    expect(num("compare", "c2")).toBe(5);
    expect(num("compare", "c3")).toBe(7);
    expect(choice("compare", "p1")).toEqual([1]);
    expect(num("compare", "p2")).toBe(15);
    expect(num("compare", "r1")).toBe(6 / 3);
    expect(num("compare", "r2")).toBe(25);
    expect(choice("compare", "r3")).toEqual([1]);
    expect(num("compare", "a1")).toBe(30 - 13);
    expect(num("compare", "a2")).toBe(9 - 4);
    expect(num("compare", "a3")).toBe(20 - 8);
    expect(choice("compare", "a4")).toEqual([1]);
    expect(num("compare", "a5")).toBe(36 / 9);
    expect(wrong("compare", "a5")).toContain(36 - 9);
    expect(num("compare", "d1")).toBe(8 * 3);
    expect(num("compare", "d2")).toBe(range(1, 21).find((b) => b + 2 * b === 21));
  });
  it("영재 트랙", () => {
    expect(num("compare", "g1-1")).toBe(range(1, 9).filter((x) => x > 6).length);
    expect(num("compare", "g1-2")).toBe(range(1, 20).find((a) => a - (20 - a) === 4));
    expect(num("compare", "g1-3")).toBe(pairs([2, 3, 5, 7]).length);
    expect(num("compare", "g2-1")).toBe(range(1, 12).flatMap((a) => range(1, 12).filter((b) => a === 3 * b)).length);
    expect(num("compare", "g2-2")).toBe(range(0, 28).find((m) => m - (28 - m) === 4));
    expect(num("compare", "g2-3")).toBe(pairs([1, 2, 3, 4, 5]).filter(([a, b]) => a < b).length);
    expect(num("compare", "g3-1")).toBe(range(0, 30).find((m) => m * 8 === (30 - m) * 7));
    expect(num("compare", "g3-2")).toBe(range(1, 20).filter((n) => n < 20 / 2).length);
    const c = range(1, 50).find((x) => 6 * x + 3 * x + x === 50)!;
    expect(num("compare", "g3-3")).toBe(6 * c);
  });
});

describe("비율 (rate)", () => {
  it("교과 문제", () => {
    expect(frac("rate", "c1")).toEqual([3, 5]);
    expect(wrong("rate", "c1")).toContainEqual([5, 3]);
    expect(num("rate", "c2")).toBe(1 / 4);
    expect(num("rate", "c3")).toBe(0.7);
    expect(num("rate", "p1")).toBe(2 / 5);
    expect(wrong("rate", "p1")).toContain(5 / 2);
    expect(frac("rate", "p2")).toEqual(simplest(6, 9));
    expect(num("rate", "r1")).toBe(7 / 20);
    expect(num("rate", "r2")).toBe(150 / 2);
    expect(frac("rate", "r3")).toEqual(simplest(6, 8));
    expect(num("rate", "a1")).toBe(13 / 20);
    expect(num("rate", "a2")).toBe(8 * 0.75);
    expect(num("rate", "a3")).toBe(90 / 6);
    const a4 = [3 / 4, 5 / 4, 4 / 5];
    expect(choice("rate", "a4")).toEqual([a4.findIndex((x) => x > 1)]);
    expect(num("rate", "a5")).toBe(3000 / 4);
    expect(num("rate", "d1")).toBe(40 * 0.125);
    expect(choice("rate", "d2")).toEqual([5 / 8 > 3 / 5 ? 1 : 0]);
  });
  it("영재 트랙", () => {
    expect(num("rate", "g1-1")).toBe(range(1, 20).filter((b) => (b * 2) % 5 === 0).length);
    expect(num("rate", "g1-2")).toBe(Math.max(12 / 16, 20 / 25));
    expect(num("rate", "g1-3")).toBe(range(1, 36).find((b) => b + b / 2 === 36));
    expect(num("rate", "g2-1")).toBe(pairs(range(1, 9)).filter(([a, b]) => a * 2 === b).length);
    expect(num("rate", "g2-2")).toBe(range(1, 9).filter(terminates).length);
    const g23 = range(1, 100).filter((b) => (b * 3) % 5 === 0 && ((b * 3) / 5 + 5) * 10 === (b + 5) * 7);
    expect(g23).toEqual([num("rate", "g2-3")]);
    expect(num("rate", "g3-1")).toBe(range(1, 100).find((b) => b - b * 0.75 === 5));
    expect(num("rate", "g3-2")).toBe(range(1, 50).filter((b) => (b * 36) % 100 === 0).length);
    expect(num("rate", "g3-3")).toBe(range(1, 100).find((b) => Math.abs((b * 3) / 4 - (b * 2) / 3 - 2) < 1e-9));
  });
});

describe("백분율 (percent)", () => {
  it("교과 문제", () => {
    expect(num("percent", "c1")).toBe(r(0.37 * 100));
    expect(wrong("percent", "c1")).toContain(0.37);
    expect(num("percent", "c2")).toBe((3 / 4) * 100);
    expect(num("percent", "c3")).toBe(45 / 100);
    expect(num("percent", "p1")).toBe(r((7 / 20) * 100));
    expect(num("percent", "p2")).toBe((2 / 5) * 100);
    expect(wrong("percent", "p2")).toContain((5 / 2) * 100);
    expect(num("percent", "r1")).toBe((5000 / 20000) * 100);
    expect(num("percent", "r2")).toBe((30 / 200) * 100);
    expect(num("percent", "r3")).toBe((26 / 40) * 100);
    expect(num("percent", "a1")).toBe((8000 * 15) / 100);
    expect(num("percent", "a2")).toBe(12000 - (12000 * 20) / 100);
    expect(num("percent", "a3")).toBe((120 * 35) / 100);
    const a4 = [62, 58, 60];
    expect(choice("percent", "a4")).toEqual([a4.indexOf(Math.max(...a4))]);
    expect(num("percent", "a5")).toBe(range(1, 200).find((x) => x * 25 === 18 * 100));
    expect(num("percent", "d1")).toBe(((6000 - 5000) / 5000) * 100);
    expect(num("percent", "d2")).toBe((12 / (88 + 12)) * 100);
  });
  it("영재 트랙", () => {
    expect(num("percent", "g1-1")).toBe(range(1, 20000).find((x) => x * 80 === 6400 * 100));
    // 100명 각각 (강아지, 고양이) 칸을 세어 확인
    const both = 25;
    const onlyDog = 60 - both;
    const onlyCat = 50 - both;
    expect(num("percent", "g1-2")).toBe(100 - both - onlyDog - onlyCat);
    expect(num("percent", "g1-3")).toBe((range(1, 40).filter((n) => n % 4 === 0).length / 40) * 100);
    expect(num("percent", "g2-1")).toBe((((10000 * 90) / 100) * 90) / 100);
    expect(num("percent", "g2-2")).toBe(range(0, 1000).find((w) => (200 * 10) / 100 * 100 === (200 + w) * 8));
    expect(num("percent", "g2-3")).toBe(100 - (120 * 80) / 100);
    expect(num("percent", "g3-1")).toBe(range(0, 100).find((p) => 125 * (100 - p) === 100 * 100));
    expect(num("percent", "g3-2")).toBe(range(1, 100).filter((n) => n % 2 !== 0 && n % 3 !== 0).length);
    expect(num("percent", "g3-3")).toBe(range(0, 2000).find((x) => 300 * 6 + x * 12 === (300 + x) * 8));
  });
});

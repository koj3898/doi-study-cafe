import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T32 여러 가지 그래프: 그래프 자료를 읽어 정답을 다시 계산하고, 영재 조건은 완전 탐색한다. */
type Item = { label: string; percent: number; show?: boolean };
const IDS = ["m.e6.graph.band", "m.e6.graph.circle", "m.e6.graph.choose"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[`m.e6.graph.${node}`]).find((x) => x.id === id);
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
/** 문제 그래프의 항목 백분율 */
const graph = (node: string, id: string) => {
  const v = find(node, id).visual;
  if (!v || v.tool !== "percent-graph") throw new Error(`${id} 그래프 없음`);
  return (v.config as { items: Item[] }).items;
};
const pct = (node: string, id: string, label: string) => graph(node, id).find((i) => i.label === label)!.percent;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const r = (x: number) => Number(x.toFixed(10));

describe("그래프 자료", () => {
  it("모든 그래프의 백분율 합은 100 이고, 가린 항목은 문제마다 하나 이하다", () => {
    for (const n of Object.values(nodes)) {
      for (const p of all(n)) {
        if (p.visual?.tool !== "percent-graph") continue;
        const items = (p.visual.config as { items: Item[] }).items;
        expect(items.reduce((s, i) => s + i.percent, 0), p.id).toBe(100);
        expect(items.filter((i) => i.show === false).length).toBeLessThanOrEqual(1);
      }
    }
  });
  it("가린 항목을 묻는 문제는 100 에서 나머지를 뺀 값이고, 오답은 나머지의 합", () => {
    for (const [node, id] of [["band", "c2"], ["band", "a4"], ["circle", "c2"], ["circle", "a2"]] as const) {
      const items = graph(node, id);
      const hidden = items.find((i) => i.show === false)!;
      const rest = items.filter((i) => i !== hidden).reduce((s, i) => s + i.percent, 0);
      expect(num(node, id)).toBe(100 - rest);
      expect(wrong(node, id)).toContain(rest);
    }
  });
});

describe("띠그래프", () => {
  it("교과 문제", () => {
    expect(num("band", "c1")).toBe(pct("band", "c1", "농구"));
    const sp = graph("band", "c3");
    expect(choice("band", "c3")).toEqual([["축구", "농구", "야구"].indexOf(sp.reduce((a, b) => (b.percent > a.percent ? b : a)).label)]);
    expect(num("band", "p1")).toBe((200 * pct("band", "p1", "축구")) / 100);
    expect(wrong("band", "p1")).toContain(pct("band", "p1", "축구"));
    expect(num("band", "p2")).toBe((12 / 40) * 100);
    expect(num("band", "r1")).toBe((6 / 25) * 100);
    expect(num("band", "r2")).toBe((15000 * pct("band", "r2", "저축")) / 100);
    expect(num("band", "r3")).toBe(pct("band", "r3", "저축") / pct("band", "r3", "학용품"));
    expect(num("band", "a1")).toBe(pct("band", "a1", "간식") + pct("band", "a1", "학용품"));
    expect(num("band", "a2")).toBe((300 * 18) / 100);
    expect(num("band", "a3")).toBe((20 * 30) / 100);
    expect(num("band", "a5")).toBe((200 * (pct("band", "a5", "A형") - pct("band", "a5", "AB형"))) / 100);
    expect(num("band", "d1")).toBe((45 * 100) / 15);
    expect(num("band", "d2")).toBe(25 + 50);
  });
  it("영재 트랙", () => {
    const g11 = range(1, 100).filter((c) => 4 * c + 2 * c + c === 70);
    expect(num("band", "g1-1")).toBe(4 * g11[0]);
    expect(num("band", "g1-2")).toBe(((80 - (80 * 45) / 100) * 25) / 100);
    const m5 = range(1, 19).map((k) => k * 5);
    const maxes = m5.flatMap((a) => m5.flatMap((b) => m5.filter((c) => a < b && b < c && a + b + c === 100).map((c) => c)));
    expect(num("band", "g1-3")).toBe(Math.min(...maxes));
    expect(num("band", "g2-1")).toBe((250 * 28) / 100 - (200 * 30) / 100);
    expect(num("band", "g2-2")).toBe(range(1, 100).find((n) => (n * 35) % 100 === 0));
    expect(num("band", "g2-3")).toBe(range(1, 1000).find((n) => (n * 45) / 100 - 10 === (n * 25) / 100 + 10));
    expect(num("band", "g3-1")).toBe(60 * 0.25 + 40 * 0.5);
    const rest = range(1, 100).filter((n) => n % 2 !== 0 && n % 3 !== 0).length;
    expect(num("band", "g3-2")).toBe(rest);
    expect(num("band", "g3-3")).toBe(((20 - 7 - (7 - 3)) / 20) * 100);
  });
});

describe("원그래프", () => {
  it("교과 문제", () => {
    expect(num("circle", "c1")).toBe(pct("circle", "c1", "배"));
    expect(choice("circle", "c3")).toEqual([0]);
    expect(num("circle", "p1")).toBe(pct("circle", "p1", "사과"));
    expect(num("circle", "p2")).toBe((400 * pct("circle", "p2", "귤")) / 100);
    expect(num("circle", "r1")).toBe(r((8 * pct("circle", "r1", "플라스틱")) / 100));
    expect(num("circle", "r2")).toBe(pct("circle", "r2", "종이") + pct("circle", "r2", "플라스틱"));
    const ws = graph("circle", "r3");
    expect(choice("circle", "r3")).toEqual([["음식물", "종이", "플라스틱"].indexOf(ws.reduce((a, b) => (b.percent > a.percent ? b : a)).label)]);
    expect(num("circle", "a1")).toBe((21 / 60) * 100);
    expect(num("circle", "a3")).toBe((36 * 100) / 12);
    expect(num("circle", "a4")).toBe((240 * (pct("circle", "a4", "사과") - pct("circle", "a4", "포도"))) / 100);
    expect(num("circle", "d1")).toBe((25 * 40) / 100 + (40 * 30) / 100);
    expect(num("circle", "d2")).toBe((100 - 10) / 3);
  });
  it("영재 트랙", () => {
    const a = range(1, 100).find((x) => x + x + 2 * x === 80)!;
    expect(num("circle", "g1-1")).toBe(2 * a);
    expect(num("circle", "g1-2")).toBe((100 - 30 - 40) / 2);
    expect(num("circle", "g1-3")).toBe((100 - 18 - 26) / 2);
    expect(num("circle", "g2-1")).toBe(((200 * 0.3) / 240) * 100);
    expect(num("circle", "g2-2")).toBe(range(41, 49).find((n) => (n * 125) % 1000 === 0 && (n * 375) % 1000 === 0 && (n * 25) % 100 === 0));
    expect(num("circle", "g2-3")).toBe(((30 * 0.4 + 20 * 0.25) / 50) * 100);
    expect(num("circle", "g3-1")).toBe(30 / 0.2 - 30 / 0.25);
    const combos = range(1, 8).flatMap((x) => range(x + 1, 8).flatMap((y) => range(y + 1, 8).filter((z) => x + y + z === 10)));
    expect(num("circle", "g3-2")).toBe(combos.length);
    expect(num("circle", "g3-3")).toBe(((40 * 0.4 - 20 * 0.5) / 20) * 100);
  });
});

describe("여러 가지 그래프", () => {
  it("교과 문제", () => {
    expect(choice("choose", "c1")).toEqual([0]);
    expect(choice("choose", "c2")).toEqual([1]);
    expect(choice("choose", "c3")).toEqual([0]);
    expect(num("choose", "p2")).toBe((18 / (18 + 12 + 6 + 4)) * 100);
    expect(num("choose", "r2")).toBe((200 / (120 + 80 + 200)) * 100);
    expect(num("choose", "r3")).toBe((500 * (40 - pct("choose", "r3", "지하철"))) / 100);
    expect(num("choose", "a1")).toBe((10 * 15) / 50);
    expect(num("choose", "a3")).toBe(30 * 0.4 + 20 * 0.5);
    expect(choice("choose", "a4")).toEqual([30 * 0.4 > 20 * 0.5 ? 0 : 1]);
    const a2 = find("choose", "a2").answer;
    expect(a2.kind === "order" ? a2.correct.map((i) => a2.items[i]) : []).toEqual(["탐구 문제 정하기", "자료를 모아 표로 정리하기", "알맞은 그래프로 나타내기", "그래프를 보고 알게 된 것 말하기"]);
    expect(choice("choose", "a5")).toEqual([1]);
    expect(num("choose", "d1")).toBe(600 * 0.35 - 500 * 0.4);
  });
  it("영재 트랙", () => {
    const c = range(1, 100).find((x) => 3 * x + 2 * x + x === 96 - 24)!;
    expect(num("choose", "g1-1")).toBe(((3 * c) / 96) * 100);
    expect(num("choose", "g1-2")).toBe(((400 * 0.3 + 600 * 0.25) / 1000) * 100);
    expect(num("choose", "g1-3")).toBe((6 / 15) * 100);
    expect(num("choose", "g2-1")).toBe((50 / 0.25) * 1.2 * 0.25);
    expect(num("choose", "g2-2")).toBe(20 + 5 * 5);
    expect(num("choose", "g2-3")).toBe(((36 - 60 * 0.3) / 40) * 100);
    const b = range(1, 100).find((x) => x + 2 * x + (2 * x - 10) === 100)!;
    expect(num("choose", "g3-1")).toBe(2 * b);
    const primes = range(2, 50).filter((n) => range(2, n - 1).every((d) => n % d !== 0));
    expect(num("choose", "g3-2")).toBe((primes.length / 50) * 100);
    expect(num("choose", "g3-3")).toBe(range(1, 2000).find((n) => 60 * 100 + n * 40 === (200 + n) * 36));
  });
});

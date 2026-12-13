import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Problem } from "@/lib/content/types";

const node = loadNode("m.e6.solid.prism-pyramid");
const all: Problem[] = [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const num = (id: string) => { const a = all.find((p) => p.id === id)?.answer; if (!a || a.kind !== "number") throw new Error(id); return a.value; };
const prism = (n: number) => ({ faces: n + 2, edges: 3 * n, vertices: 2 * n });
const pyramid = (n: number) => ({ faces: n + 1, edges: 2 * n, vertices: n + 1 });

describe("T27 각기둥과 각뿔 정답", () => {
  it("교과 문제를 구성 요소 공식으로 검증한다", () => {
    expect(prism(5).faces).toBe(num("p1")); expect(pyramid(6).edges).toBe(num("p2"));
    expect(prism(3).faces).toBe(num("r3")); expect(prism(7).vertices).toBe(num("a1"));
    expect(pyramid(8).faces).toBe(num("a2")); expect(18 / 3).toBe(num("a3"));
    expect(9 - 1).toBe(num("a4")); expect(prism(5).edges + pyramid(5).edges).toBe(num("d1"));
    expect(8 * 2 - (8 + 1)).toBe(7); expect(num("d2")).toBe(8);
  });
  it("영재 조건을 완전 탐색한다", () => {
    expect(Array.from({length:30},(_,i)=>i+3).find((n)=>prism(n).faces===12)).toBe(num("g1-1"));
    expect(Array.from({length:30},(_,i)=>i+3).find((n)=>pyramid(n).edges===22)).toBe(num("g1-2"));
    expect(Object.values(prism(9)).reduce((a,b)=>a+b,0)).toBe(num("g1-3"));
    expect(Array.from({length:30},(_,i)=>i+3).find((n)=>Object.values(prism(n)).reduce((a,b)=>a+b,0)===44)).toBe(num("g3-1"));
    expect(Array.from({length:30},(_,i)=>i+3).find((n)=>Object.values(pyramid(n)).reduce((a,b)=>a+b,0)===34)).toBe(num("g3-2"));
    expect(Array.from({length:8},(_,i)=>i+3).reduce((s,n)=>s+prism(n).edges,0)).toBe(num("g3-3"));
  });
});

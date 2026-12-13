import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Fraction, Problem } from "@/lib/content/types";

const node = loadNode("m.e6.fdiv.by-fraction");
const all: Problem[] = [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (id: string) => { const p = all.find((x) => x.id === id); if (!p) throw new Error(id); return p; };
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
const R = (n: number, d = 1): Fraction => { const g = gcd(n, d); return [n / g, d / g]; };
const D = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const frac = (id: string) => { const a = find(id).answer; if (a.kind !== "fraction") throw new Error(id); return a.value; };
const num = (id: string) => { const a = find(id).answer; if (a.kind !== "number") throw new Error(id); return a.value; };

describe("T26 (분수)÷(분수) 정답", () => {
  it("교과 문제를 독립 계산한다", () => {
    expect(D([2,3],[1,4])).toEqual(frac("c1")); expect(find("c1").wrongAnswers?.[0]?.value).toEqual([1,6]);
    expect(D([3,4],[1,2])).toEqual(frac("c2")); expect(D([2,5],[3,7])).toEqual(frac("c3"));
    expect(find("c3").wrongAnswers?.[0]?.value).toEqual([15,14]);
    expect(D([5,6],[10,9])).toEqual(frac("p1")); expect(D([3,4],[1,8])[0]).toBe(num("r1")); expect(D([5,2],[5,6])[0]).toBe(num("r2"));
    expect(D([7,12],[14,15])).toEqual(frac("a1")); expect(D([9,4],[3,2])).toEqual(frac("a2")); expect(D([3,5],[9,10])).toEqual(frac("a3"));
    expect(find("a3").wrongAnswers?.[0]?.value).toEqual([3,2]);
    expect(D(D([1,2],[2,3]),[3,4])[0]).toBe(num("d1"));
  });
  it("영재 조건 문제를 완전 탐색한다", () => {
    expect(Array.from({length:6},(_,i)=>i+1).filter((n)=>12%n===0).length).toBe(num("g2-1"));
    expect(Array.from({length:20},(_,i)=>i+1).filter((n)=>6%n===0).length).toBe(num("g3-1"));
    expect(Array.from({length:30},(_,i)=>i+1).find((n)=>15<2*n)).toBe(num("g3-3"));
  });
});

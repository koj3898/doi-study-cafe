import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Fraction, Problem } from "@/lib/content/types";

const node = loadNode("m.e6.fdiv.by-whole");
const all: Problem[] = [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (id: string) => { const p = all.find((x) => x.id === id); if (!p) throw new Error(`${id} 없음`); return p; };
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
const R = (n: number, d = 1): Fraction => { const g = gcd(n, d); return [n / g, d / g]; };
const div = (a: Fraction, n: number) => R(a[0], a[1] * n);
const frac = (id: string) => { const a = find(id).answer; if (a.kind !== "fraction") throw new Error(id); return a.value; };
const num = (id: string) => { const a = find(id).answer; if (a.kind !== "number") throw new Error(id); return a.value; };

describe("T25 (분수)÷(자연수) 정답", () => {
  it("분수 막대가 렌더러의 bars 설정을 사용한다", () => {
    const visual = node.stages.concept.intro.find((block) => block.type === "visual");
    expect(visual?.config).toEqual({ bars: [[3, 4]] });
  });

  it("교과 문제를 유리수 계산으로 검증한다", () => {
    expect(div([1, 2], 3)).toEqual(frac("c1")); expect(div([3, 4], 2)).toEqual(frac("c2")); expect(div([5, 7], 3)).toEqual(frac("c3"));
    expect(div([5, 6], 4)).toEqual(frac("p1")); expect(div([3, 8], 6)).toEqual(frac("p2"));
    expect(div([3, 4], 3)).toEqual(frac("r1")); expect(div([5, 2], 5)).toEqual(frac("r2")); expect(div([4, 5], 2)).toEqual(frac("r3"));
    expect(div([7, 9], 14)).toEqual(frac("a1")); expect(div([10, 3], 4)).toEqual(frac("a2")); expect(div([12, 5], 6)).toEqual(frac("a3")); expect(div([3, 4], 5)).toEqual(frac("a4"));
    expect(div(div([5, 6], 2), 3)).toEqual(frac("d1")); expect(div([9, 4], 3)).toEqual(frac("d2"));
  });
  it("영재 문제를 계산과 완전 탐색으로 검증한다", () => {
    expect(Array.from({length:30},(_,i)=>i+1).find((n)=>div([3,4],n).join()==="1,12")).toBe(num("g1-1"));
    expect(div(div([1,2],2),3)).toEqual(frac("g1-3"));
    expect(Math.max(...Array.from({length:100},(_,i)=>i+1).filter((n)=>3*20>5*n))).toBe(num("g2-1"));
    expect(Array.from({length:100},(_,i)=>i+1).find((n)=>div([7,8],n).join()==="1,16")).toBe(num("g2-2"));
    expect(Array.from({length:30},(_,i)=>i+1).filter((n)=>R(5,6*n)[0]===1).length).toBe(num("g3-1"));
    expect([2,3,4,5,6].reduce((v,n)=>div(v,n),[1,1] as Fraction)).toEqual(frac("g3-2"));
    expect(Array.from({length:100},(_,i)=>i+1).find((n)=>5*6<2*n)).toBe(num("g3-3"));
    expect(num("g1-2")).toBe(6); expect(num("g2-3")).toBe(6);
  });
});

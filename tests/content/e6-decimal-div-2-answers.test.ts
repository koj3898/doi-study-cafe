import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T35 소수의 나눗셈 확장: 소수를 10000 배 정수(분수)로 바꿔 정확히 나누고, 반올림·반복 소수·영재 조건은 완전 탐색한다. */
const IDS = ["m.e6.ddiv.dec-dec", "m.e6.ddiv.whole-by-dec", "m.e6.ddiv.round-remainder"];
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
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

const S = 10000;
const I = (x: number) => Math.round(x * S); // 소수 넷째 자리까지 정수로
/** a ÷ b 가 끝나는 소수면 그 값, 아니면 null */
function div(a: number, b: number): number | null {
  const n = I(a), d = I(b);
  for (let k = 0; k <= 12; k++) if ((n * 10 ** k) % d === 0) return Number(((n * 10 ** k) / d / 10 ** k).toFixed(12));
  return null;
}
/** a ÷ b 의 몫 소수 자릿수(1번째부터 len 개) */
function digits(a: number, b: number, len: number): number[] {
  const d = I(b);
  let r = I(a) % d;
  const out: number[] = [];
  for (let k = 0; k < len; k++) { r *= 10; out.push(Math.floor(r / d)); r %= d; }
  return out;
}
/** a ÷ b 를 소수 p 자리까지 반올림 */
function roundDiv(a: number, b: number, p: number): number {
  const n = I(a) * 10 ** p, d = I(b);
  return Math.floor((2 * n + d) / (2 * d)) / 10 ** p;
}
const sub = (a: number, b: number) => (I(a) - I(b)) / S;
const mul = (a: number, b: number) => (I(a) * I(b)) / S / S;

const DIVS: [string, string, number, number][] = [
  ["m.e6.ddiv.dec-dec", "c1", 3.6, 0.4], ["m.e6.ddiv.dec-dec", "c2", 1.25, 0.05], ["m.e6.ddiv.dec-dec", "c3", 4.8, 1.2],
  ["m.e6.ddiv.dec-dec", "p1", 2.88, 0.9], ["m.e6.ddiv.dec-dec", "p2", 6.3, 0.21], ["m.e6.ddiv.dec-dec", "r1", 7.2, 0.6],
  ["m.e6.ddiv.dec-dec", "r2", 4.5, 0.15], ["m.e6.ddiv.dec-dec", "r3", 3.6, 1.2], ["m.e6.ddiv.dec-dec", "a1", 9.75, 0.25],
  ["m.e6.ddiv.dec-dec", "a2", 0.84, 0.7], ["m.e6.ddiv.dec-dec", "a3", 5.6, 0.8], ["m.e6.ddiv.dec-dec", "a5", 3.24, 1.8],
  ["m.e6.ddiv.dec-dec", "d2", 1.5, 0.3], ["m.e6.ddiv.dec-dec", "g2-3", 42, 18 / 1.5],
  ["m.e6.ddiv.whole-by-dec", "c1", 6, 0.3], ["m.e6.ddiv.whole-by-dec", "c2", 9, 1.5], ["m.e6.ddiv.whole-by-dec", "c3", 12, 0.4],
  ["m.e6.ddiv.whole-by-dec", "p1", 7, 0.25], ["m.e6.ddiv.whole-by-dec", "p2", 3, 0.06], ["m.e6.ddiv.whole-by-dec", "r1", 2, 0.25],
  ["m.e6.ddiv.whole-by-dec", "r2", 18, 1.2], ["m.e6.ddiv.whole-by-dec", "r3", 8, 0.5], ["m.e6.ddiv.whole-by-dec", "a1", 45, 1.8],
  ["m.e6.ddiv.whole-by-dec", "a2", 5, 0.125], ["m.e6.ddiv.whole-by-dec", "a5", 21, 3.5], ["m.e6.ddiv.whole-by-dec", "g1-3", 10, 0.4],
];

describe("T35 소수의 나눗셈 확장 정답", () => {
  it("나눗셈 문제의 정답은 정확한 몫이다", () => {
    for (const [n, id, a, b] of DIVS) expect(num(n, id), `${n} ${id}`).toBe(div(a, b));
  });
  it("한쪽 소수점만 옮긴 오답은 정답의 1/10 또는 1/100 이다", () => {
    for (const [n, id] of [["m.e6.ddiv.dec-dec", "c1"], ["m.e6.ddiv.dec-dec", "c2"], ["m.e6.ddiv.dec-dec", "c3"], ["m.e6.ddiv.dec-dec", "p1"], ["m.e6.ddiv.dec-dec", "p2"], ["m.e6.ddiv.dec-dec", "a2"],
      ["m.e6.ddiv.whole-by-dec", "c1"], ["m.e6.ddiv.whole-by-dec", "c2"], ["m.e6.ddiv.whole-by-dec", "c3"], ["m.e6.ddiv.whole-by-dec", "p1"], ["m.e6.ddiv.whole-by-dec", "p2"]] as const) {
      const ans = num(n, id);
      for (const w of wrong(n, id)) expect([ans / 10, ans / 100].map((x) => Number(x.toFixed(10))), `${n} ${id}`).toContain(w);
    }
  });
  it("(소수) ÷ (소수) 응용·심화·영재", () => {
    const D = "m.e6.ddiv.dec-dec";
    const qs = [div(4.2, 0.7)!, div(4.2, 0.07)!, div(4.2, 7)!];
    expect(choice(D, "a4")).toEqual([qs.indexOf(Math.max(...qs))]);
    expect(num(D, "d1")).toBe(div(div(12.6, 0.3)!, 0.7));
    // g1-1: 서로 다른 세 카드로 a.b ÷ 0.c 의 최대 몫
    let best = 0;
    for (const a of [2, 4, 6, 8]) for (const b of [2, 4, 6, 8]) for (const c of [2, 4, 6, 8])
      if (new Set([a, b, c]).size === 3) best = Math.max(best, div(a + b / 10, c / 10)!);
    expect(num(D, "g1-1")).toBe(best);
    expect(num(D, "g1-2")).toBe(range(1, 9).filter((k) => Number.isInteger(div(k + 0.4, 0.6))).length);
    expect(new Set(range(1, 9).map((k) => div(k / 10, k / 100)))).toEqual(new Set([num(D, "g1-3")]));
    expect(num(D, "g2-1")).toBe(div(div(0.48, 0.4)!, 0.4));
    expect(num(D, "g2-2")).toBe(range(1, 9).filter((k) => Number.isInteger(div(3.6, k / 10))).length);
    expect(num(D, "g3-1")).toBe(div(div(0.1, 0.01)!, 0.001));
    expect(num(D, "g3-2")).toBe(div(1, 0.5)! + div(1, 0.25)! + div(1, 0.125)!);
    expect(num(D, "g3-3")).toBe(div(5.4, 1.8));
  });
  it("(자연수) ÷ (소수) 응용·심화·영재", () => {
    const W = "m.e6.ddiv.whole-by-dec";
    expect(num(W, "a3")).toBe(mul(15, 0.6));
    const qs = [div(8, 1.6)!, div(8, 2.5)!, div(8, 0.8)!];
    expect(choice(W, "a4")).toEqual(qs.map((q, i) => (q > 8 ? i : -1)).filter((i) => i >= 0));
    expect(num(W, "d1")).toBe(div(div(1, 0.1)!, 0.1));
    expect(num(W, "d2")).toBe(mul(div(3, 0.2)!, 0.4));
    expect(num(W, "g1-1")).toBe(range(1, 9).filter((k) => Number.isInteger(div(24, k / 10))).length);
    expect(num(W, "g1-2")).toBe(range(1, 9).filter((k) => Number.isInteger(div(1, k / 10))).length);
    expect(num(W, "g2-1")).toBe(div(4.5, 0.3)! + 1);
    expect(range(1, 100).filter((x) => div(x, 0.25) === x + 9)).toEqual([num(W, "g2-2")]);
    expect(range(1, 100).filter((x) => div(x, 0.2)! - div(x, 0.5)! === 6)).toEqual([num(W, "g2-3")]);
    expect(num(W, "g3-1")).toBe(digits(1, 0.9, 3)[2]);
    expect(num(W, "g3-2")).toBe(digits(2, 0.3, 100)[99]);
    expect(num(W, "g3-3")).toBe(range(10, 99).filter((n) => Number.isInteger(div(n, 0.75))).length);
  });
  it("몫 반올림과 남는 양", () => {
    const R = "m.e6.ddiv.round-remainder";
    expect(num(R, "c1")).toBe(roundDiv(2.5, 0.3, 1));
    expect(num(R, "c2")).toBe(roundDiv(10, 3, 2));
    expect(num(R, "c3")).toBe(Math.floor(7.4 / 2));
    expect(num(R, "p1")).toBe(sub(15.8, 3 * Math.floor(15.8 / 3)));
    expect(wrong(R, "p1")).toEqual([num(R, "p1") * 10]);
    expect(num(R, "p2")).toBe(roundDiv(11, 7, 1));
    expect(wrong(R, "p2")).toEqual([Math.floor((11 / 7) * 10) / 10]);
    expect(num(R, "r1")).toBe(Math.floor(9.5 / 2));
    expect(num(R, "r2")).toBe(sub(9.5, 2 * Math.floor(9.5 / 2)));
    expect(num(R, "r3")).toBe(Math.floor(div(2, 0.3) ?? I(2) / I(0.3)));
    expect(num(R, "a1")).toBe(roundDiv(10, 0.7, 0));
    expect(num(R, "a2")).toBe(roundDiv(1, 6, 2));
    expect(wrong(R, "a2")).toEqual([Math.floor((1 / 6) * 100) / 100]);
    expect(num(R, "a3")).toBe(sub(20.5, 3 * Math.floor(20.5 / 3)));
    expect(num(R, "a4")).toBe(Math.ceil(13.6 / 3));
    const opts: [number, number][] = [[7, 3], [5, 2], [9, 5]];
    expect(choice(R, "a5")).toEqual(opts.map(([a, b], i) => (roundDiv(a, b, 1) === 2.3 ? i : -1)).filter((i) => i >= 0));
    expect(range(1, 100).filter((n) => roundDiv(n, 7, 1) === 2.6)).toEqual([num(R, "d1")]);
    expect(num(R, "d2")).toBe(roundDiv(22, 7, 2));
    expect(num(R, "g1-1")).toBe(range(1, 100).filter((n) => roundDiv(n, 3, 0) === 5).length);
    expect(num(R, "g1-2")).toBe(sub(50, mul(7, 7.1)));
    expect(Math.floor((50 / 7) * 10) / 10).toBe(7.1);
    expect(num(R, "g1-3")).toBe(digits(1, 7, 6)[5]);
    expect(num(R, "g2-1")).toBe(digits(1, 7, 50)[49]);
    expect(num(R, "g2-2")).toBe(range(1, 200).filter((k) => roundDiv(k / 10, 3, 1) === 1.5).length);
    expect(num(R, "g2-3")).toBe(Math.ceil(312 / 45));
    expect(num(R, "g3-1")).toBe(sub(mul(0.6, 7) + 0.2, 0));
    expect(num(R, "g3-2")).toBe(digits(1, 13, 100)[99]);
    expect(num(R, "g3-3")).toBe(range(1, 30).filter((n) => div(1, n) !== null).length);
  });
});

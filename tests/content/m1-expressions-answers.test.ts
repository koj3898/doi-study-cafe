import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T42 중1 문자의 사용과 식: 일차식을 [x 의 계수, 상수항] (분수) 로 다시 계산하고, 대입은 정확한 분수 계산으로 확인한다. */
const IDS = ["m.m1.expr.letters", "m.m1.expr.value", "m.m1.expr.terms", "m.m1.expr.linear-calc"];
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
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
type Q = [number, number];
const q = (n: number, d = 1): Q => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, Math.abs(d) / g];
};
const qa = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qm = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
/** 일차식 ax + b */
type L = { a: Q; b: Q };
const L = (a: number | Q, b: number | Q): L => ({ a: typeof a === "number" ? q(a) : a, b: typeof b === "number" ? q(b) : b });
const add = (...xs: L[]): L => xs.reduce((s, x) => ({ a: qa(s.a, x.a), b: qa(s.b, x.b) }), L(0, 0));
const scale = (k: number | Q, x: L): L => {
  const kq = typeof k === "number" ? q(k) : k;
  return { a: qm(kq, x.a), b: qm(kq, x.b) };
};
const sub = (x: L, y: L) => add(x, scale(-1, y));
const n = (x: Q) => x[0] / x[1];
const atX = (e: L, x: number) => n(e.a) * x + n(e.b);

describe("T42 문자를 사용한 식", () => {
  const N = "m.m1.expr.letters";
  it("기호 생략 보기와 계수", () => {
    for (const id of ["c1", "c2", "c3", "p1", "p2", "r1", "r2", "r3", "a2", "a4", "d1"]) expect(choice(N, id), id).toEqual([0]);
    // a ÷ b × c 와 a ÷ (b ÷ c) 를 수로 확인: a=6, b=2, c=3
    expect((6 / 2) * 3).toBe((6 * 3) / 2);
    expect(6 / (2 / 3)).toBe((6 * 3) / 2);
    expect(num(N, "a1")).toBe(3);
    expect(num(N, "a3")).toBe(-2);
    expect(num(N, "a5")).toBe(10 + 100);
    const d2 = L(3, -2);
    expect(num(N, "d2")).toBe(n(d2.a) + n(d2.b));
  });
  it("영재 트랙", () => {
    expect(range(2, 50).every((m) => (m - 1) + m + (m + 1) === num(N, "g1-1") * m)).toBe(true);
    expect(num(N, "g1-2")).toBe(3 * 10 + 1);
    // 성냥개비 정사각형: 실제로 세기 (위아래 2n + 세로 n + 1)
    expect(range(1, 20).every((k) => 2 * k + (k + 1) === 3 * k + 1)).toBe(true);
    const twoDigit = range(1, 9).flatMap((a) => range(0, 9).map((b) => [a, b]));
    expect(twoDigit.every(([a, b]) => 10 * a + b + (10 * b + a) === num(N, "g1-3") * (a + b))).toBe(true);
    expect(num(N, "g2-1")).toBe(2 * 20 + 1);
    expect(range(1, 20).every((k) => k + (k + 1) === 2 * k + 1)).toBe(true);
    const three = range(1, 9).flatMap((a) => range(0, 9).flatMap((b) => range(0, 9).map((c) => [a, b, c])));
    expect(three.every(([a, b, c]) => 100 * a + 10 * b + c - (100 * c + 10 * b + a) === num(N, "g2-2") * (a - c))).toBe(true);
    const ring = (k: number) => k * k - (k - 2) * (k - 2);
    expect(num(N, "g2-3")).toBe(ring(10));
    expect(range(2, 20).every((k) => ring(k) === 4 * k - 4)).toBe(true);
    expect(num(N, "g3-1")).toBe(sum(range(1, 20).map((k) => 2 * k - 1)));
    expect(num(N, "g3-2")).toBe(Math.round(1.2 * 0.9 * 100));
    expect(num(N, "g3-3")).toBe(sum([-8, -7, -6, -1, 0, 1, 6, 7, 8].map((d) => 15 + d)));
  });
});

describe("T42 식의 값", () => {
  const N = "m.m1.expr.value";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(2 * 3 + 1);
    expect(num(N, "c2")).toBe(3 * -2 - 1);
    expect(num(N, "c3")).toBe((-3) ** 2);
    expect(wrong(N, "c3")).toEqual([-(3 ** 2)]);
    expect(num(N, "p1")).toBe(3 * -1 - 2 * 2);
    expect(num(N, "p2")).toBe(4 * 0.5 - 6);
    expect(num(N, "r1")).toBe(1.8 * 25 + 32);
    expect(num(N, "r2")).toBe(4800 + 100 * 15);
    expect(num(N, "r3")).toBe(15 - 6 * 4);
    expect(num(N, "a1")).toBe(-((-2) ** 2) + 3 * -2);
    expect(wrong(N, "a1")).toEqual([(-(-2)) ** 2 * 0 + 4 + 3 * -2]);
    expect(num(N, "a2")).toBe((-1) ** 2 - -1 * 3 + 3);
    expect(num(N, "a3")).toBe(6 / (1 / 3));
    expect(num(N, "a4")).toBe((-2) ** 2 * -3);
    expect(wrong(N, "a4")).toEqual([-(2 ** 2) * -3]);
    expect(num(N, "a5")).toBe(((4 + 6) * 5) / 2);
    expect(num(N, "d1")).toBe(sum(range(1, 10).map((k) => (-1) ** k)));
    expect(num(N, "d2")).toBe((2 - -1) ** 2 - (2 + -1) ** 2);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(3 * 50 + 1);
    expect(num(N, "g1-2")).toBe(41 ** 2 - 41 + 41);
    const x = q(-1, 2);
    const g13 = qa(qa(qm(q(8), qm(x, qm(x, x))), qm(q(-4), qm(x, x))), qm(q(2), x));
    expect(q(num(N, "g1-3"))).toEqual(g13);
    const sol = range(-20, 20).flatMap((a) => range(-20, 20).filter((b) => 2 * a + b === 7 && -a + b === -2).map((b) => [a, b]));
    expect(sol).toEqual([[num(N, "g2-1"), num(N, "g2-2")]]);
    expect(num(N, "g2-3")).toBe(3 * 1 - 5 - (3 * 0 - 5));
    const [a, b, c] = [2, 3, -1];
    expect(num(N, "g3-1")).toBe((a + b + c) ** 2 - (a * a + b * b + c * c));
    expect(q(num(N, "g3-2"))).toEqual(qa(q(3, 2), q(-5, 2)));
    expect(num(N, "g3-3")).toBe(sum(range(0, 100).map((k) => (-1) ** k)));
  });
});

describe("T42 다항식과 일차식", () => {
  const N = "m.m1.expr.terms";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(-5);
    expect(num(N, "c2")).toBe(-4);
    expect(num(N, "c3")).toBe(3);
    expect(num(N, "p1")).toBe(2);
    expect(choice(N, "p2")).toEqual([0]);
    expect(choice(N, "r1")).toEqual([0]);
    expect(num(N, "r2")).toBe(3 + 5);
    expect(choice(N, "r3")).toEqual([0]);
    expect(frac(N, "a1")).toEqual(q(1, 3));
    expect(num(N, "a2")).toBe(-1 + -1);
    const a3 = add(L(5, -2), L(3, 7));
    expect(num(N, "a3")).toBe(n(a3.a) + n(a3.b));
    expect(choice(N, "a4")).toEqual([0]);
    expect(num(N, "a5")).toBe(3);
    expect(num(N, "d1")).toBe(0);
    expect(num(N, "d2")).toBe(2 + -3);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(2 - 1 + (3 - 4) + 5);
    expect(num(N, "g1-2")).toBe(-1);
    let cnt = 0;
    for (const p of [1, 2, 3]) for (const r of [1, 2, 3]) for (const s of [1, 2, 3]) if (p !== r && r !== s && p !== s) cnt++;
    expect(num(N, "g1-3")).toBe(cnt);
    expect(num(N, "g2-1")).toBe(sum(range(1, 10)));
    expect(num(N, "g2-2")).toBe(sum(range(1, 100).map((k) => (k % 2 ? k : -k))));
    expect(num(N, "g2-3")).toBe(3 + -1);
    expect(num(N, "g3-1")).toBe(0 + 2 + -4);
    expect(num(N, "g3-2")).toBe(20 + sum(range(1, 20)));
    expect(num(N, "g3-3")).toBe(sum(range(1, 50).map((k) => (k % 2 ? -k : k))));
  });
});

describe("T42 일차식의 계산", () => {
  const N = "m.m1.expr.linear-calc";
  it("교과 단계", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(scale(3, L(2, -1))).toEqual(L(6, -3));
    expect(num(N, "c2")).toBe(n(scale(-2, L(1, 4)).b));
    expect(wrong(N, "c2")).toEqual([4]);
    expect(num(N, "c3")).toBe(n(scale(q(1, 3), L(6, -9)).a));
    expect(num(N, "p1")).toBe(n(scale(-1, L(1, -3)).b));
    expect(num(N, "p2")).toBe(n(sub(L(3, 2), L(1, -5)).b));
    expect(wrong(N, "p2")).toEqual([2 - 5]);
    const r1 = add(scale(3, L(1, 0)), scale(2, L(1, -200)));
    expect([num(N, "r1"), n(r1.b)]).toEqual([n(r1.a), -400]);
    expect(num(N, "r2")).toBe(n(scale(2, add(L(1, 3), L(0, 4))).b));
    expect(num(N, "r3")).toBe(n(add(scale(2, L(1, 0)), L(1, -3)).a));
    const a1 = sub(scale(2, L(3, -1)), scale(3, L(1, -4)));
    expect(num(N, "a1")).toBe(n(a1.b));
    expect(wrong(N, "a1")).toEqual([-2 - 12]);
    const a2 = add(scale(q(1, 2), L(1, 1)), scale(q(1, 3), L(1, -1)));
    expect(frac(N, "a2")).toEqual(a2.a);
    expect(num(N, "a3")).toBe(n(sub(scale(4, L(1, -2)), L(5, -1)).b));
    expect(wrong(N, "a3")).toEqual([-8 - 1]);
    const orig = add(L(1, 4), L(2, -3));
    expect(num(N, "a4")).toBe(n(add(orig, L(2, -3)).b));
    const A = L(2, -1), B = L(-1, 3);
    expect(num(N, "a5")).toBe(n(sub(scale(2, A), B).a));
    expect(wrong(N, "a5")).toEqual([4 + -1]);
    const inner = sub(L(1, 0), L(-1, 4));
    expect(num(N, "d1")).toBe(n(sub(L(3, 0), sub(L(2, 0), inner)).b));
    const d2 = sub(scale(q(1, 2), L(6, -4)), scale(q(1, 3), L(9, 3)));
    expect(n(d2.a)).toBe(0);
    expect(num(N, "d2")).toBe(n(d2.b));
  });
  it("영재 트랙", () => {
    const g11 = add(...range(0, 9).map((k) => L(1, 2 * k + 1)));
    expect(num(N, "g1-1")).toBe(n(g11.a) + n(g11.b));
    expect(num(N, "g1-2")).toBe(n(sub(L(2, 0), sub(L(0, 3), L(1, -2))).b));
    const A = L(3, -2), B = L(1, 4);
    expect(num(N, "g1-3")).toBe(n(add(sub(A, scale(2, B)), scale(3, sub(B, A))).b));
    const orig = sub(L(7, 1), L(3, -5));
    expect(num(N, "g2-1")).toBe(n(sub(orig, L(3, -5)).b));
    expect(num(N, "g2-2")).toBe(n(add(L(3, 1), L(2, 1)).a));
    expect(frac(N, "g2-3")).toEqual(sub(scale(q(1, 2), L(1, -1)), scale(q(1, 3), L(2, -3))).a);
    expect(num(N, "g3-1")).toBe(n(sub(scale(3, L(2, -3)), scale(2, L(-1, 5))).a));
    const e = sub(scale(2, L(3, -1)), scale(5, L(1, 2)));
    expect(num(N, "g3-2")).toBe(atX(e, -2));
    const g33 = sub(scale(q(1, 2), L(4, -6)), scale(q(2, 3), L(3, -9)));
    expect(n(g33.a)).toBe(0);
    expect(num(N, "g3-3")).toBe(n(g33.b));
  });
});

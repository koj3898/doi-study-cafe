import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T41 중1 정수와 유리수: 분수 [분자, 분모] 로 정확히 다시 계산하고, 영재 조건은 완전 탐색한다. */
const IDS = ["m.m1.int.meaning", "m.m1.int.order", "m.m1.int.add-sub", "m.m1.int.mul-div", "m.m1.int.mixed"];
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
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
type Q = [number, number];
const q = (n: number, d = 1): Q => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, Math.abs(d) / g];
};
const add = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Q, b: Q) => add(a, [-b[0], b[1]]);
const mul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const pow = (a: Q, n: number) => range(1, n).reduce<Q>((s) => mul(s, a), [1, 1]);
const val = (a: Q) => a[0] / a[1];
/** 소수 → 분수 (소수 둘째 자리까지) */
const dec = (x: number): Q => q(Math.round(x * 100), 100);
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);
const ints = (lo: number, hi: number) => range(Math.floor(lo) - 1, Math.ceil(hi) + 1).filter((n) => n > lo && n < hi);
const signedAnswers = (n: ConceptNode) => all(n).filter((p) => (p.answer.kind === "number" || p.answer.kind === "fraction") && p.answer.signed);

describe("T41 공통", () => {
  it("음수 답이 있는 number·fraction 문제는 모두 부호 버튼(signed)을 켰다", () => {
    for (const id of IDS)
      for (const p of all(nodes[id])) {
        const a = p.answer;
        if (a.kind === "number" && a.value < 0) expect(a.signed, `${id} ${p.id}`).toBe(true);
        if (a.kind === "fraction" && a.value[0] < 0) expect(a.signed, `${id} ${p.id}`).toBe(true);
      }
    expect(IDS.every((id) => signedAnswers(nodes[id]).length > 0)).toBe(true);
  });
  it("음수 오답(오개념)은 부호 버튼이 있는 문제에만 둔다", () => {
    for (const id of IDS)
      for (const p of all(nodes[id]))
        for (const w of p.wrongAnswers ?? [])
          if (typeof w.value === "number" && w.value < 0) expect((p.answer as { signed?: boolean }).signed, `${id} ${p.id}`).toBe(true);
  });
});

describe("T41 양수와 음수, 정수와 유리수", () => {
  const N = "m.m1.int.meaning";
  it("교과 단계", () => {
    const xs: Q[] = [q(-2), q(1, 3), q(0), q(5), dec(-0.4), q(7)];
    expect(num(N, "p1")).toBe(xs.filter((x) => val(x) < 0).length);
    expect(num(N, "a1")).toBe(ints(-2.5, 3.2).length);
    const ys: Q[] = [q(-3), q(2, 5), q(0), dec(-1.7), q(8, 4), q(6)];
    expect(num(N, "a2")).toBe(ys.filter((y) => y[1] !== 1).length);
    expect(num(N, "a4")).toBe(ints(-10 / 3, 9 / 4).length);
    expect(num(N, "a5")).toBe(-1);
    expect(num(N, "d1")).toBe(range(-5, 5).length);
    expect(num(N, "d2")).toBe(range(-10, 10).filter((a) => a / 3 > -1 && a / 3 < 1).length);
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(ints(-4.2, 7 / 3).filter((n) => n < 0).length);
    expect(set(N, "g1-2")).toEqual(range(-10, 10).filter((x) => x > -3 && x <= 2));
    expect(num(N, "g1-3")).toBe(range(-5, 5).filter((a) => gcd(a, 6) === 1).length);
    expect(num(N, "g2-1")).toBe(range(-20, 20).filter((a) => a / 4 > -2 && a / 4 < 2 && a % 4 !== 0).length);
    expect(num(N, "g2-2")).toBe(range(-20, 20).filter((a) => a / 2 > -3 && a / 2 < 3).length);
    expect(choice(N, "g2-3")).toEqual([1]);
    let c = 0;
    for (const d of range(2, 10)) for (const n of range(-d + 1, d - 1)) if (n !== 0 && gcd(n, d) === 1) c++;
    expect(num(N, "g3-1")).toBe(c);
    expect(num(N, "g3-2")).toBe(range(-20, 20).filter((a) => a / 2 >= -3 && a / 2 < 2).length);
    const I = ints(-7 / 2, 5 / 3);
    expect(num(N, "g3-3")).toBe(Math.max(...I) - Math.min(...I));
  });
});

describe("T41 수직선과 절댓값", () => {
  const N = "m.m1.int.order";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(-3);
    expect(num(N, "c2")).toBe(Math.abs(-7));
    expect(wrong(N, "c2")).toEqual([-7]);
    expect(set(N, "p1")).toEqual([-3, 3]);
    expect(Math.min(-1, -0.5, -2 / 3)).toBe(-1);
    expect(num(N, "r2")).toBe(Math.min(-1.5, 2.3, -4));
    expect(num(N, "r3")).toBe(5 - -3);
    expect(num(N, "a1")).toBe(range(-10, 10).filter((x) => Math.abs(x) <= 4).length);
    expect(num(N, "a2")).toBe(-10 / 2);
    expect(num(N, "a3")).toBe(-2 + 7);
    expect(num(N, "a5")).toBe(range(-10, 10).filter((x) => Math.abs(x) < 3.5).length);
    expect(num(N, "d1")).toBe((-3 + 5) / 2);
    expect(num(N, "d2")).toBe(Math.min(...range(-5, 5).filter((x) => Math.abs(x) < 2)));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(range(-10, 10).filter((x) => Math.abs(x) <= 5).length);
    expect(num(N, "g1-2")).toBe(-4 + (8 - -4) / 3);
    const pairs = (f: (a: number, b: number) => boolean) => range(-10, 10).flatMap((a) => range(-10, 10).filter((b) => f(a, b))).length;
    expect(num(N, "g1-3")).toBe(pairs((a, b) => Math.abs(a) + Math.abs(b) === 3));
    const g21 = range(1, 20).filter((b) => 2 * b + b === 9);
    expect(g21).toEqual([num(N, "g2-1")]);
    const g22 = range(-10, 10).filter((a) => range(-10, 10).some((b) => Math.abs(a) === Math.abs(b) && b - a === 6));
    expect(g22).toEqual([num(N, "g2-2")]);
    expect(num(N, "g2-3")).toBe(range(-6, 6).filter((b) => Math.abs(b) > 4).length);
    expect(num(N, "g3-1")).toBe(pairs((a, b) => Math.abs(a) + Math.abs(b) < 3));
    const P = [-6 - 4, -6 + 4], Qs = [2 - 3, 2 + 3];
    expect(num(N, "g3-2")).toBe(Math.max(...P.flatMap((p) => Qs.map((x) => Math.abs(p - x)))));
    expect(num(N, "g3-3")).toBe(pairs((a, b) => Math.abs(a) <= 3 && Math.abs(b) <= 3 && a < b));
  });
});

describe("T41 덧셈과 뺄셈", () => {
  const N = "m.m1.int.add-sub";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(3 + 4);
    expect(num(N, "c2")).toBe(-5 + -2);
    expect(num(N, "c3")).toBe(6 + -9);
    expect(num(N, "p1")).toBe(4 - -7);
    expect(num(N, "p2")).toBe(-2 - 5);
    expect(num(N, "r1")).toBe(-4 + 9);
    expect(num(N, "r2")).toBe(6 - -3);
    expect(num(N, "r3")).toBe(5000 - 7500 + 1200);
    expect(num(N, "a1")).toBe(-3 + 8 - 6 + 2);
    expect(frac(N, "a2")).toEqual(add(q(-1, 2), q(1, 3)));
    expect(q(Math.round(num(N, "a3") * 10), 10)).toEqual(sub(q(25, 10), q(41, 10)));
    expect(num(N, "a4")).toBe(3 - -4);
    expect(num(N, "a5")).toBe(-3 - -5);
    expect(num(N, "d1")).toBe(sum(range(1, 10).map((k) => (k % 2 ? k : -k))));
    expect(q(Math.round(num(N, "d2") * 10), 10)).toEqual(sub(add(dec(-0.3), dec(1.2)), dec(-0.6)));
  });
  it("영재 트랙", () => {
    expect(num(N, "g1-1")).toBe(sum(range(1, 100).map((k) => (k % 2 ? k : -k))));
    const ab = [3, -3].flatMap((a) => [5, -5].map((b) => a + b));
    expect(num(N, "g1-2")).toBe(Math.min(...ab));
    expect(num(N, "g1-3")).toBe(new Set(ab).size);
    expect(num(N, "g2-1")).toBe(-7 + 9 * 3);
    expect(num(N, "g2-2")).toBe(sum(range(-4, 4)) / 3);
    expect(num(N, "g2-3")).toBe(-5 + -3);
    let s = 0;
    let n = 0;
    while (s < 10) {
      n++;
      s += n % 2 ? n : -n;
    }
    expect(num(N, "g3-1")).toBe(n);
    let cnt = 0;
    for (const a of range(-3, 3)) for (const b of range(-3, 3)) for (const c of range(-3, 3)) if (a < b && b < c && a + b + c === 0) cnt++;
    expect(num(N, "g3-2")).toBe(cnt);
    expect(frac(N, "g3-3")).toEqual([q(-1, 2), q(-1, 6), q(-1, 12), q(-1, 20)].reduce(add));
  });
});

describe("T41 곱셈과 나눗셈", () => {
  const N = "m.m1.int.mul-div";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe(3 * -4);
    expect(num(N, "c2")).toBe(-5 * -6);
    expect(num(N, "c3")).toBe(-24 / 6);
    expect(num(N, "p1")).toBe(-2 * -3 * -5);
    expect(frac(N, "p2")).toEqual(div(q(1), q(-2, 3)));
    expect(wrong(N, "p2")).toEqual([[3, 2]]);
    expect(num(N, "r1")).toBe(4 * -2);
    expect(num(N, "r2")).toBe(6 * -0.5);
    expect(num(N, "r3")).toBe((-2 + 3 - 4 + 1 - 3) / 5);
    expect(num(N, "a1")).toBe((-2) ** 3);
    expect(num(N, "a2")).toBe((-1) ** 101);
    expect(frac(N, "a3")).toEqual(div(q(-3, 4), q(9, 8)));
    expect(q(num(N, "a4"))).toEqual(div(mul(q(-6), q(1, 2)), q(-3, 4)));
    const four = [-3, 4, -5, 2];
    const tri = (xs: number[]) => xs.flatMap((a, i) => xs.flatMap((b, j) => xs.filter((_, k) => i < j && j < k).map((c) => a * b * c)));
    expect(num(N, "a5")).toBe(Math.max(...tri(four)));
    expect(num(N, "d1")).toBe(sum(range(1, 10).map((k) => (-1) ** k)));
    expect(num(N, "d2")).toBe(-(2 ** 2));
  });
  it("영재 트랙", () => {
    const tri = (xs: number[]) => xs.flatMap((a, i) => xs.flatMap((b, j) => xs.filter((_, k) => i < j && j < k).map((c) => a * b * c)));
    expect(num(N, "g1-1")).toBe(range(1, 10).reduce((s, k) => s * (-1) ** k, 1));
    expect(num(N, "g1-2")).toBe(Math.min(...tri([-2, 3, -4, 5])));
    const g13 = range(-12, 12).flatMap((a) => range(-12, 12).filter((b) => a * b === -12 && a + b === 1 && a > b).map(() => a));
    expect(g13).toEqual([num(N, "g1-3")]);
    expect(frac(N, "g2-1")).toEqual(range(1, 9).map((k) => q(-k, k + 1)).reduce(mul));
    expect(num(N, "g2-2")).toBe(range(-6, 6).flatMap((a) => range(-6, 6).filter((b) => a * b === -6)).length);
    const g23 = range(-20, 20).flatMap((a) => range(-20, 20).filter((b) => b !== 0 && a === -3 * b && a - b === 8).map(() => a));
    expect(g23).toEqual([num(N, "g2-3")]);
    expect(num(N, "g3-1")).toBe(Math.max(...tri([2, -3, 4, -5, 6])));
    expect(num(N, "g3-2")).toBe(sum(range(1, 99).map((k) => (-1) ** k)));
    expect(num(N, "g3-3")).toBe(range(-3, 3).flatMap((a) => range(-3, 3).filter((b) => a * b < 0)).length);
  });
});

describe("T41 혼합 계산", () => {
  const N = "m.m1.int.mixed";
  it("교과 단계", () => {
    expect(num(N, "c1")).toBe((-2) ** 2);
    expect(num(N, "c2")).toBe(-(2 ** 2));
    expect(num(N, "c3")).toBe(3 + -4 * 2);
    expect(wrong(N, "c3")).toEqual([(3 + -4) * 2]);
    expect(num(N, "p1")).toBe((-3) ** 2 - 4 * -2);
    expect(wrong(N, "p1")).toEqual([-(3 ** 2) - 4 * -2]);
    expect(num(N, "p2")).toBe(12 / -3 - (-2) ** 3);
    expect(num(N, "r1")).toBe(7 * 3 + 5 * -2);
    expect(num(N, "r2")).toBe(5 + 3 * -6);
    expect(num(N, "r3")).toBe(99 * -7);
    expect(num(N, "a1")).toBe(-(1 ** 4) + (-1) ** 3 * 2);
    expect(num(N, "a2")).toBe(((-2) ** 3 + 4) / -2);
    expect(frac(N, "a3")).toEqual(sub(pow(q(-1, 2), 2), q(3, 4)));
    expect(num(N, "a4")).toBe(13 * -8 + 13 * -2);
    expect(num(N, "a5")).toBe(2 * (-3 + 5 ** 2 / -5));
    expect(num(N, "d1")).toBe((-1) ** 100 - (-1) ** 99);
    expect(q(num(N, "d2"))).toEqual(mul(q(-(3 ** 2)), pow(q(-1, 3), 2)));
  });
  it("영재 트랙", () => {
    // 계산 순서를 지키는 작은 계산기: 곱셈 먼저
    const evalOps = (xs: number[], ops: string[]) => {
      const terms: number[] = [xs[0]];
      const signs: number[] = [1];
      ops.forEach((op, i) => {
        if (op === "×") terms[terms.length - 1] *= xs[i + 1];
        else {
          terms.push(xs[i + 1]);
          signs.push(op === "+" ? 1 : -1);
        }
      });
      return sum(terms.map((t, i) => t * signs[i]));
    };
    const O = ["+", "−", "×"];
    expect(num(N, "g1-1")).toBe(Math.max(...O.flatMap((a) => O.map((b) => evalOps([-2, 3, -4], [a, b])))));
    expect(num(N, "g1-2")).toBe(1 - 2 * 3 + 4 - 5 * 6 + 7);
    expect(num(N, "g1-3")).toBe(sum(range(1, 6).map((k) => (-2) ** k)));
    const star = (a: number, b: number) => a * b - (a + b);
    expect(num(N, "g2-1")).toBe(star(-2, 3));
    expect(num(N, "g2-2")).toBe(star(-3, star(-1, 2)));
    const v = [-1, 2, -3, 4];
    const splits = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
    expect(num(N, "g2-3")).toBe(Math.max(...splits.map(([a, b]) => (v[a[0]] + v[a[1]]) * (v[b[0]] + v[b[1]]))));
    let ways = 0;
    for (let m = 0; m < 64; m++) if (1 + sum(range(2, 7).map((k, i) => (m & (1 << i) ? -k : k))) === 0) ways++;
    expect(num(N, "g3-1")).toBe(ways);
    expect(q(num(N, "g3-2"))).toEqual(div(pow(q(-1, 2), 3), pow(q(-1, 4), 2)));
    expect(num(N, "g3-3")).toBe(1 * 2 - 3 * 4 + 5 * 6 - 7 * 8 + 9 * 10);
  });
});

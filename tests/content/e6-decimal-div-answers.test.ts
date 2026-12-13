import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T30 소수의 나눗셈: 소수를 10000 배 정수로 바꿔 나누고, 영재 조건은 완전 탐색한다. */
const IDS = ["m.e6.ddiv.dec-whole", "m.e6.ddiv.zero", "m.e6.ddiv.whole-whole"];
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

/** 끝나는 나눗셈: a ÷ b 를 정확히 소수로 (최대 12자리). 끝나지 않으면 null */
function div(a: number, b: number): number | null {
  const S = 1e6;
  const A = Math.round(a * S);
  for (let k = 0; k <= 12; k++) {
    const scale = 10 ** k;
    if ((A * scale) % b === 0) return Number(((A * scale) / b / scale / S).toFixed(12));
  }
  return null;
}
const places = (x: number) => (String(x).split(".")[1] ?? "").length;
const DIVS: [string, string, number, number][] = [
  ["m.e6.ddiv.dec-whole", "c1", 8.4, 2], ["m.e6.ddiv.dec-whole", "c2", 9.6, 3], ["m.e6.ddiv.dec-whole", "c3", 48.4, 4],
  ["m.e6.ddiv.dec-whole", "p1", 2.45, 5], ["m.e6.ddiv.dec-whole", "p2", 7.56, 6], ["m.e6.ddiv.dec-whole", "r1", 6.4, 4],
  ["m.e6.ddiv.dec-whole", "r2", 3.6, 9], ["m.e6.ddiv.dec-whole", "r3", 13.2, 3], ["m.e6.ddiv.dec-whole", "a1", 17.28, 8],
  ["m.e6.ddiv.dec-whole", "a2", 0.96, 4], ["m.e6.ddiv.dec-whole", "a3", 25.9, 7], ["m.e6.ddiv.dec-whole", "a4", 5.25, 7],
  ["m.e6.ddiv.dec-whole", "a5", 31.5, 7], ["m.e6.ddiv.dec-whole", "d1", 6.3, 3], ["m.e6.ddiv.dec-whole", "d2", 8.52, 6],
  ["m.e6.ddiv.zero", "c1", 2.6, 4], ["m.e6.ddiv.zero", "c2", 5.1, 6], ["m.e6.ddiv.zero", "c3", 7.3, 2],
  ["m.e6.ddiv.zero", "p1", 6.24, 6], ["m.e6.ddiv.zero", "p2", 9.18, 9], ["m.e6.ddiv.zero", "r1", 4.2, 4],
  ["m.e6.ddiv.zero", "r2", 9.3, 6], ["m.e6.ddiv.zero", "r3", 2.1, 6], ["m.e6.ddiv.zero", "a1", 12.6, 4],
  ["m.e6.ddiv.zero", "a2", 20.4, 5], ["m.e6.ddiv.zero", "a3", 1.8, 8], ["m.e6.ddiv.zero", "a4", 15.12, 3],
  ["m.e6.ddiv.zero", "a5", 10.2, 4], ["m.e6.ddiv.zero", "d1", 0.7, 4], ["m.e6.ddiv.zero", "d2", 3.03, 3],
  ["m.e6.ddiv.whole-whole", "c1", 1, 4], ["m.e6.ddiv.whole-whole", "c2", 7, 2], ["m.e6.ddiv.whole-whole", "c3", 9, 5],
  ["m.e6.ddiv.whole-whole", "p2", 13, 4], ["m.e6.ddiv.whole-whole", "r1", 7, 4], ["m.e6.ddiv.whole-whole", "r2", 11, 8],
  ["m.e6.ddiv.whole-whole", "a1", 5, 8], ["m.e6.ddiv.whole-whole", "a2", 27, 6], ["m.e6.ddiv.whole-whole", "a3", 1, 25],
  ["m.e6.ddiv.whole-whole", "a5", 13, 4], ["m.e6.ddiv.whole-whole", "d1", 1, 16],
];

describe("T30 소수의 나눗셈 교과 문제", () => {
  it.each(DIVS)("%s %s = %f ÷ %i", (node, id, a, b) => {
    expect(num(node, id)).toBe(div(a, b));
  });
  it("오답은 실제 실수의 결과", () => {
    // 0 을 건너뛴 몫: 1.04 → 1.4
    const skipZero = (x: number) => Number(String(x).replace(/\.0/, "."));
    for (const id of ["p1", "p2", "a2", "a4", "d2"]) expect(wrong("m.e6.ddiv.zero", id)).toContain(skipZero(num("m.e6.ddiv.zero", id)));
    // 멈춘 몫: 소수 첫째 자리까지만
    for (const id of ["c1", "c2", "c3", "r2", "r3"]) expect(wrong("m.e6.ddiv.zero", id)).toContain(Math.floor(num("m.e6.ddiv.zero", id) * 10) / 10);
    // 소수점을 빼먹은 몫
    for (const id of ["c1", "c2", "c3", "p1", "p2", "a2"]) {
      const q = num("m.e6.ddiv.dec-whole", id);
      expect(wrong("m.e6.ddiv.dec-whole", id)).toContain(Math.round(q * 10 ** places(q)));
    }
  });
  it("어림 고르기", () => {
    const pick = (q: number, opts: number[]) => [opts.indexOf(q)];
    expect(choice("m.e6.ddiv.whole-whole", "p1")).toEqual(pick(div(19.2, 6)!, [0.32, 3.2, 32]));
    expect(choice("m.e6.ddiv.whole-whole", "r3")).toEqual(pick(Math.round(div(21.6, 6)!), [0, 4, 40]));
    const a4 = [div(7, 8)!, div(9, 10)!, div(4, 5)!];
    expect(choice("m.e6.ddiv.whole-whole", "a4")).toEqual([a4.indexOf(Math.max(...a4))]);
    expect(num("m.e6.ddiv.whole-whole", "d2")).toBe(range(1, 100).find((x) => div(x, 15) === 0.4));
  });
});

describe("T30 영재 트랙", () => {
  const perms = <T,>(xs: T[]): T[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  it("(소수) ÷ (자연수)", () => {
    const n = "m.e6.ddiv.dec-whole";
    expect(num(n, "g1-1")).toBe(Math.max(...perms([2, 4, 8]).map(([a, b, c]) => div(a + b / 10, c)!)));
    expect(num(n, "g1-2")).toBe(range(0, 9).filter((d) => (40 + d) % 6 === 0).reduce((s, d) => s + d, 0));
    expect(num(n, "g1-3")).toBeCloseTo(0.3 * 4 * 5);
    expect(num(n, "g2-1")).toBe(Math.min(...perms([2, 4, 5, 8]).map(([a, b, c, d]) => div(a * 10 + b + c / 10, d)!)));
    expect(num(n, "g2-2")).toBe(range(1, 9).filter((d) => 72 % d === 0).length);
    expect(num(n, "g2-3")).toBe(div(24.6, 7 - 1));
    expect(num(n, "g3-1")).toBe(div(range(1, 19).reduce((s, k) => s + k, 0) / 10, 19));
    let v = 25.6;
    let k = 1;
    while (v >= 1) {
      v = div(v, 2)!;
      k++;
    }
    expect(num(n, "g3-2")).toBe(k);
    expect(num(n, "g3-3")).toBe(div(9.6, 4));
  });
  it("몫에 0 이 필요한 나눗셈", () => {
    const n = "m.e6.ddiv.zero";
    expect(num(n, "g1-1")).toBe(div(1, 8));
    expect(num(n, "g1-2")).toBe(div(5, 16));
    expect(num(n, "g1-3")).toBe(div(0.1, 20));
    expect(num(n, "g2-1")).toBe(range(1, 20).filter((d) => div(1, d) !== null).length);
    const digit = (a: number, b: number, k: number) => {
      let r = a % b;
      let dgt = 0;
      for (let i = 0; i < k; i++) {
        r *= 10;
        dgt = Math.floor(r / b);
        r %= b;
      }
      return dgt;
    };
    expect(num(n, "g2-2")).toBe(digit(3, 7, 100));
    expect(num(n, "g2-3")).toBe(range(0, 9).filter((d) => places(div(6 + d / 10, 8)!) === 3).length);
    expect(num(n, "g3-1")).toBe(places(div(1, 2 ** 10)!));
    expect(num(n, "g3-2")).toBe(div(0.375 * 8, 5));
    expect(num(n, "g3-3")).toBe(digit(6, 7, 1));
  });
  it("(자연수) ÷ (자연수)의 몫을 소수로", () => {
    const n = "m.e6.ddiv.whole-whole";
    expect(num(n, "g1-1")).toBe(Math.max(div(3, 8)!, div(5, 16)!, div(7, 20)!));
    expect(num(n, "g1-2")).toBe(range(1, 20).filter((x) => x / 8 > 0.5 && x / 8 < 0.9).length);
    expect(num(n, "g1-3")).toBeCloseTo(div(2, 5)! + div(3, 4)! + div(1, 8)!, 10);
    expect(num(n, "g2-1")).toBe([2, 4, 8, 16, 32].map((d) => div(1, d)!).find((q) => places(q) === 5));
    expect(num(n, "g2-2")).toBe(range(10, 30).filter((d) => div(7, d) !== null).length);
    expect(num(n, "g2-3")).toBe(range(1, 100).find((x) => div(x, 24) === 0.125));
    const best = range(1, 9).flatMap((a) => range(1, 9).filter((b) => a < b).map((b) => div(a, b))).filter((q): q is number => q !== null);
    expect(num(n, "g3-1")).toBe(Math.max(...best));
    expect(num(n, "g3-2")).toBe(8);
    expect(num(n, "g3-3")).toBe(div(9 * 4, 16));
  });
});

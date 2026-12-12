import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T16 자연수의 혼합 계산: 교과·영재 정답을 컴퓨터로 다시 계산한다.
 * 규칙: 괄호 → 곱셈·나눗셈(앞에서부터) → 덧셈·뺄셈(앞에서부터).
 * 계산 중 0보다 작아지거나 나누어떨어지지 않으면 "안 되는 식"(null).
 */
class Bad extends Error {}

function apply(a: number, op: string, b: number): number {
  let r: number;
  if (op === "+") r = a + b;
  else if (op === "−" || op === "-") r = a - b;
  else if (op === "×" || op === "*") r = a * b;
  else {
    if (b === 0 || a % b !== 0) throw new Bad();
    r = a / b;
  }
  if (r < 0) throw new Bad();
  return r;
}

function tokenize(src: string): string[] {
  return src.replace(/\s+/g, "").match(/\d+|[+\-−×÷*/()]/g) ?? [];
}

/** 식 문자열을 계산한다. 안 되는 식이면 null */
export function evaluate(src: string): number | null {
  const t = tokenize(src);
  let i = 0;
  const factor = (): number => {
    if (t[i] === "(") {
      i++;
      const v = sum();
      i++; // ")"
      return v;
    }
    return Number(t[i++]);
  };
  const term = (): number => {
    let v = factor();
    while (t[i] === "×" || t[i] === "÷" || t[i] === "*" || t[i] === "/") {
      const op = t[i++];
      v = apply(v, op, factor());
    }
    return v;
  };
  const sum = (): number => {
    let v = term();
    while (t[i] === "+" || t[i] === "−" || t[i] === "-") {
      const op = t[i++];
      v = apply(v, op, term());
    }
    return v;
  };
  try {
    const v = sum();
    return i === t.length ? v : null;
  } catch (e) {
    if (e instanceof Bad) return null;
    throw e;
  }
}

const join = (nums: number[], ops: string[]) => nums.map((n, k) => (k < ops.length ? `${n}${ops[k]}` : `${n}`)).join("");
function* opsOf(set: string[], n: number): Generator<string[]> {
  if (n === 0) return yield [];
  for (const o of set) for (const rest of opsOf(set, n - 1)) yield [o, ...rest];
}
function* perms<T>(xs: T[]): Generator<T[]> {
  if (xs.length <= 1) return yield xs;
  for (let k = 0; k < xs.length; k++) for (const p of perms([...xs.slice(0, k), ...xs.slice(k + 1)])) yield [xs[k], ...p];
}
/** 괄호 한 쌍을 넣은 모든 식 (전체를 묶는 것 포함) */
function oneParen(nums: number[], ops: string[]): string[] {
  const out: string[] = [];
  for (let a = 0; a < nums.length; a++)
    for (let b = a + 1; b < nums.length; b++) {
      let s = "";
      nums.forEach((n, k) => {
        s += (k === a ? "(" : "") + n + (k === b ? ")" : "") + (k < ops.length ? ops[k] : "");
      });
      out.push(s);
    }
  return out;
}
const distinct = (xs: (number | null)[]) => [...new Set(xs.filter((x): x is number => x !== null))].sort((x, y) => x - y);
/** 같은 수 여러 개를 순서대로 놓고 괄호를 마음대로 넣어 만들 수 있는 값 */
function allTrees(nums: number[]): Set<number> {
  const memo = new Map<string, Set<number>>();
  const go = (i: number, j: number): Set<number> => {
    const key = `${i},${j}`;
    if (memo.has(key)) return memo.get(key)!;
    const out = new Set<number>();
    if (i === j) out.add(nums[i]);
    for (let k = i; k < j; k++)
      for (const a of go(i, k))
        for (const b of go(k + 1, j))
          for (const o of ["+", "−", "×", "÷"]) {
            try {
              out.add(apply(a, o, b));
            } catch (e) {
              if (!(e instanceof Bad)) throw e;
            }
          }
    memo.set(key, out);
    return out;
  };
  return go(0, nums.length - 1);
}

const IDS = ["m.e5.mixed.add-sub", "m.e5.mixed.mul-div", "m.e5.mixed.add-sub-mul", "m.e5.mixed.add-sub-div", "m.e5.mixed.all"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const allProblems = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? []),
];
const find = (node: string, id: string) => {
  const p = allProblems(nodes[node]).find((x) => x.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const numberOf = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number") throw new Error(`${id} 는 number 문제가 아님`);
  return a.value;
};
const setOf = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} 는 number-set 문제가 아님`);
  return [...a.values].sort((x, y) => x - y);
};

describe("계산기 (테스트 도구)", () => {
  it("계산 순서를 지킨다", () => {
    expect(evaluate("20 + 5 × 3")).toBe(35);
    expect(evaluate("48 ÷ 4 × 2")).toBe(24);
    expect(evaluate("50 − 20 − 10")).toBe(20);
    expect(evaluate("(20 + 5) × 3")).toBe(75);
    expect(evaluate("2 − 3")).toBeNull();
    expect(evaluate("7 ÷ 2")).toBeNull();
  });
});

describe("'… 을 계산해 봐' 문제는 식을 계산한 값이 정답", () => {
  for (const id of IDS) {
    for (const p of allProblems(nodes[id])) {
      const m = /^(.*?)\s*[을를] 계산해 봐/.exec(p.prompt);
      if (!m || p.answer.kind !== "number") continue;
      const value = p.answer.value;
      it(`${id} ${p.id}: ${m[1]}`, () => {
        expect(evaluate(m[1])).toBe(value);
        // 예상 오답은 정답과 달라야 한다
        for (const w of p.wrongAnswers ?? []) expect(w.value).not.toBe(value);
      });
    }
  }
});

describe("문장제·고르기 문제", () => {
  const word: [string, string, string][] = [
    ["m.e5.mixed.add-sub", "r1", "45 − 18 + 24"],
    ["m.e5.mixed.add-sub", "r3", "120 − 35 + 50"],
    ["m.e5.mixed.mul-div", "r1", "12 × 5 ÷ 4"],
    ["m.e5.mixed.mul-div", "r2", "900 × 3 ÷ 2"],
    ["m.e5.mixed.add-sub-mul", "r1", "10 × 4 + 7"],
    ["m.e5.mixed.add-sub-mul", "r2", "1000 − 150 × 4"],
    ["m.e5.mixed.add-sub-mul", "r3", "2000 × 3 + 3500 × 2"],
    ["m.e5.mixed.add-sub-div", "r1", "7 + 24 ÷ 3"],
    ["m.e5.mixed.add-sub-div", "r2", "3000 − 2000 ÷ 4"],
    ["m.e5.mixed.add-sub-div", "r3", "35 + 72 ÷ 4"],
    ["m.e5.mixed.all", "r1", "800 × 3 + 2000 ÷ 4"],
    ["m.e5.mixed.all", "r2", "10000 − 2500 × 2 − 6000 ÷ 3"],
  ];
  it.each(word)("%s %s = %s", (node, id, expr) => expect(evaluate(expr)).toBe(numberOf(node, id)));

  it("결과가 다른 하나 고르기: 정답 보기만 값이 다르다", () => {
    for (const [node, id] of [
      ["m.e5.mixed.add-sub", "p2"],
      ["m.e5.mixed.mul-div", "p2"],
      ["m.e5.mixed.add-sub-mul", "p2"],
      ["m.e5.mixed.add-sub-div", "p2"],
    ]) {
      const a = find(node, id).answer;
      if (a.kind !== "choice") throw new Error("choice 아님");
      const vals = a.options.map((o) => evaluate(o));
      const odd = vals.findIndex((v) => vals.filter((x) => x === v).length === 1);
      expect([odd], `${node} ${id}`).toEqual(a.correct);
    }
  });

  it("괄호 넣기 고르기: 정답 보기만 목표값이 된다", () => {
    for (const [node, id, target] of [
      ["m.e5.mixed.add-sub", "d2", 10],
      ["m.e5.mixed.add-sub-mul", "d2", 48],
      ["m.e5.mixed.add-sub-div", "d2", 4],
      ["m.e5.mixed.all", "d2", 16],
    ] as const) {
      const a = find(node, id).answer;
      if (a.kind !== "choice") throw new Error("choice 아님");
      const hits = a.options.flatMap((o, k) => (/[+−×÷]/.test(o) && evaluate(o) === target ? [k] : []));
      expect(hits, `${node} ${id}`).toEqual(a.correct);
    }
  });

  it("□ 찾기와 거꾸로 문제", () => {
    expect(evaluate(`63 − ${numberOf("m.e5.mixed.add-sub", "d1")} + 15`)).toBe(50);
    expect(evaluate(`54 ÷ ${numberOf("m.e5.mixed.mul-div", "d1")} × 4`)).toBe(24);
    expect(evaluate(`${numberOf("m.e5.mixed.mul-div", "d2")} × 3 ÷ 4`)).toBe(18);
    expect(evaluate(`7 × ${numberOf("m.e5.mixed.add-sub-mul", "d1")} − 15`)).toBe(41);
    expect(evaluate(`40 − ${numberOf("m.e5.mixed.add-sub-div", "d1")} ÷ 3`)).toBe(31);
    expect(evaluate(`6 × ${numberOf("m.e5.mixed.all", "d1")} − 24 ÷ 4`)).toBe(30);
  });
});

describe("영재 트랙 정답 (완전 탐색)", () => {
  it("덧셈과 뺄셈", () => {
    const N = "m.e5.mixed.add-sub";
    const count = (nums: number[], target: number) =>
      [...opsOf(["+", "−"], nums.length - 1)].filter((o) => evaluate(join(nums, o)) === target).length;
    expect(count([20, 1, 2, 3, 4, 5], 15)).toBe(numberOf(N, "g1-1"));
    const x = 80 + 25 - 37;
    expect(evaluate(`${x} − 37 + 25`)).toBe(numberOf(N, "g1-2"));
    expect(21 - 8).toBe(numberOf(N, "g1-3"));
    expect(evaluate("23 + 12 − 7 + 9 − 4")).toBe(numberOf(N, "g2-1"));
    expect(distinct(oneParen([50, 20, 10, 5], ["−", "−", "−"]).map(evaluate)).length).toBe(numberOf(N, "g2-2"));
    const pm = (cards: number[]) => distinct([...perms(cards)].map((p) => evaluate(join(p, ["+", "−", "−"]))));
    expect(Math.max(...pm([2, 5, 7, 9]))).toBe(numberOf(N, "g2-3"));
    expect(count([50, 1, 2, 3, 4, 5, 6], 41)).toBe(numberOf(N, "g3-1"));
    // 1~9 사이에 +, −, 붙이기: 100이 되는 식의 가장 적은 기호 수
    let best = Infinity;
    for (const seps of opsOf(["", "+", "−"], 8)) {
      const s = "1" + seps.map((c, k) => c + (k + 2)).join("");
      if (evaluate(s) === 100) best = Math.min(best, seps.filter((c) => c !== "").length);
    }
    expect(best).toBe(numberOf(N, "g3-2"));
    expect(pm([1, 4, 6, 9])).toEqual(setOf(N, "g3-3"));
  });

  it("곱셈과 나눗셈", () => {
    const N = "m.e5.mixed.mul-div";
    expect(evaluate(`${(54 * 4) / 6} ÷ 6 × 4`)).toBe(numberOf(N, "g1-1"));
    expect([...Array(20)].map((_, k) => k + 1).filter((x) => evaluate(`${x} × 4 ÷ 6`) !== null).length).toBe(numberOf(N, "g1-2"));
    expect(Math.min(...distinct([...opsOf(["×", "÷"], 3)].map((o) => evaluate(join([2, 3, 4, 6], o)))))).toBe(numberOf(N, "g1-3"));
    expect(Math.max(...distinct(oneParen([96, 4, 2, 3], ["÷", "÷", "×"]).map(evaluate)))).toBe(numberOf(N, "g2-1"));
    let c = 0;
    for (let a = 1; a <= 9; a++)
      for (let b = 1; b <= 9; b++)
        for (let d = 1; d <= 9; d++) if (new Set([a, b, d]).size === 3 && evaluate(`${a}×${b}÷${d}`) === 12) c++;
    expect(c).toBe(numberOf(N, "g2-2"));
    expect(evaluate("12 ÷ 2 ÷ 3 × 5 × 9")).toBe(numberOf(N, "g2-3"));
    expect(distinct([...opsOf(["×", "÷"], 4)].map((o) => evaluate(join([2, 4, 6, 8, 10], o))))).toEqual(setOf(N, "g3-1"));
    expect([...Array(100)].map((_, k) => k + 1).filter((x) => evaluate(`${x}×6÷10×5÷9`) !== null).length).toBe(numberOf(N, "g3-2"));
    let e = 0;
    for (let a = 1; a <= 9; a++)
      for (let b = 1; b <= 9; b++)
        for (let d = 1; d <= 9; d++) if (new Set([a, b, d]).size === 3 && evaluate(`${a}÷${b}×${d}`) === 2) e++;
    expect(e).toBe(numberOf(N, "g3-3"));
  });

  it("덧셈, 뺄셈, 곱셈", () => {
    const N = "m.e5.mixed.add-sub-mul";
    expect(Math.max(...distinct([...perms([2, 3, 4, 5])].map((p) => evaluate(join(p, ["+", "×", "−"])))))).toBe(numberOf(N, "g1-1"));
    expect(evaluate(`${51 / 3 - 8} × 3 + 8`)).toBe(numberOf(N, "g1-2"));
    expect(Math.max(...distinct([...opsOf(["+", "×"], 3)].map((o) => evaluate(join([1, 2, 3, 4], o)))))).toBe(numberOf(N, "g1-3"));
    expect(distinct(oneParen([2, 3, 4, 1, 5], ["+", "×", "−", "×"]).map(evaluate)).length).toBe(numberOf(N, "g2-1"));
    const pairs = new Set<string>();
    for (let a = 1; a <= 9; a++)
      for (let b = a + 1; b <= 9; b++)
        for (let d = 1; d <= 9; d++) if (d !== a && d !== b && a * b + d === 50) pairs.add(`${a},${b},${d}`);
    expect(pairs.size).toBe(numberOf(N, "g2-2"));
    expect(evaluate("8 × 12 − 2 × 3")).toBe(numberOf(N, "g2-3"));
    expect(distinct([...opsOf(["+", "×"], 4)].map((o) => evaluate(join([1, 2, 3, 4, 5], o)))).length).toBe(numberOf(N, "g3-1"));
    expect([...opsOf(["+", "×"], 5)].filter((o) => (evaluate(join([1, 2, 3, 4, 5, 6], o)) ?? 1) % 2 === 0).length).toBe(numberOf(N, "g3-2"));
    const vals = [...perms([1, 2, 3, 4, 5, 6])].map((p) => p[0] * p[1] + p[2] * p[3] + p[4] * p[5]);
    expect(Math.max(...vals) - Math.min(...vals)).toBe(numberOf(N, "g3-3"));
  });

  it("덧셈, 뺄셈, 나눗셈", () => {
    const N = "m.e5.mixed.add-sub-div";
    expect(evaluate(`${4 * 9 - 4} ÷ 4 + 9`)).toBe(numberOf(N, "g1-1"));
    expect(Math.max(...distinct([...perms([2, 4, 6, 8])].map((p) => evaluate(join(p, ["+", "÷", "−"])))))).toBe(numberOf(N, "g1-2"));
    expect([...Array(36)].map((_, k) => k + 1).filter((x) => evaluate(`${x} + 36 ÷ ${x}`) === 15)).toEqual(setOf(N, "g1-3"));
    expect(distinct(oneParen([72, 24, 6, 2], ["−", "÷", "+"]).map(evaluate)).length).toBe(numberOf(N, "g2-1"));
    expect([...Array(50)].map((_, k) => k + 1).filter((x) => evaluate(`${x}÷6+${x}÷4`) !== null).length).toBe(numberOf(N, "g2-2"));
    expect((15 - 8) * 6).toBe(numberOf(N, "g2-3"));
    let c = 0;
    for (let a = 1; a <= 9; a++)
      for (let b = 1; b <= 9; b++)
        for (let d = 1; d <= 9; d++) if (new Set([a, b, d]).size === 3 && evaluate(`${a}+${b}÷${d}`) === 10) c++;
    expect(c).toBe(numberOf(N, "g3-1"));
    expect(distinct([...opsOf(["+", "÷"], 3)].map((o) => evaluate(join([24, 12, 6, 3], o))))).toEqual(setOf(N, "g3-2"));
    expect([...Array(200)].map((_, k) => k + 1).filter((x) => evaluate(`${x}÷3+${x}÷5`) === 16)).toEqual([numberOf(N, "g3-3")]);
  });

  it("네 가지 계산", () => {
    const N = "m.e5.mixed.all";
    expect(Math.max(...distinct([...perms([2, 3, 4, 6])].map((p) => evaluate(join(p, ["×", "−", "÷"])))))).toBe(numberOf(N, "g1-1"));
    expect(evaluate(`(${numberOf(N, "g1-2")} + 6) ÷ 3 × 2`)).toBe(14);
    expect(distinct([...opsOf(["+", "−", "×", "÷"], 2)].map((o) => evaluate(join([9, 3, 3], o)))).length).toBe(numberOf(N, "g1-3"));
    expect(Math.max(...distinct(oneParen([8, 4, 6, 2, 1], ["+", "×", "÷", "−"]).map(evaluate)))).toBe(numberOf(N, "g2-1"));
    expect([2, 4, 6, 8, 10, 12].filter((x) => evaluate(`${x}×${x}−${x}÷2`) === 33)).toEqual([numberOf(N, "g2-2")]);
    expect([...opsOf(["+", "−", "×", "÷"], 3)].filter((o) => evaluate(join([1, 2, 3, 4], o)) === 10).length).toBe(numberOf(N, "g2-3"));
    const fours = allTrees([4, 4, 4, 4]);
    expect([...Array(11)].map((_, k) => k).filter((v) => fours.has(v)).length).toBe(numberOf(N, "g3-1"));
    expect([...Array(100)].map((_, k) => k + 1).filter((x) => evaluate(`${x}×${x}÷6+12÷${x}`) !== null)).toEqual(setOf(N, "g3-2"));
    expect(Math.max(...distinct([...perms(["+", "−", "×", "÷"])].map((o) => evaluate(join([5, 4, 3, 2, 1], o)))))).toBe(numberOf(N, "g3-3"));
  });
});

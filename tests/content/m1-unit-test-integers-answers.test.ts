import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.m1.ut.integers");
if (!test) throw new Error("정수와 유리수 단원 평가 없음");

/* ---------- 정확한 유리수 계산 (부호 있음) ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return [n / g, d / g];
};
const add = (a: Fraction, b: Fraction) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Fraction, b: Fraction) => R(a[0] * b[0], a[1] * b[1]);
const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const neg = (a: Fraction): Fraction => [-a[0], a[1]];
const abs = (a: Fraction): Fraction => [Math.abs(a[0]), a[1]];
const cmp = (a: Fraction, b: Fraction) => a[0] * b[1] - b[0] * a[1];
const W = (n: number) => R(n);
const isInt = (a: Fraction) => a[1] === 1;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dec = (s: string): Fraction => {
  const [i, f = ""] = s.split(".");
  return R(Number(i + f), 10 ** f.length);
};

/** LaTeX 식(수, \frac, + − × ÷, 거듭제곱, 괄호·중괄호, 절댓값)을 정확히 계산한다 */
function evalTex(src: string): Fraction {
  const s = src.replace(/\$/g, "").replace(/\\left|\\right/g, "").replace(/−/g, "-");
  const t: (string | Fraction)[] = [];
  for (let i = 0; i < s.length; ) {
    const rest = s.slice(i);
    const frac = rest.match(/^\\frac\{(\d+)\}\{(\d+)\}/);
    const num = rest.match(/^\d+(\.\d+)?/);
    const pow = rest.match(/^\^(?:\{(\d+)\}|(\d))/);
    let token: string | Fraction | undefined;
    let len = 1;
    if (/^\s/.test(rest)) token = undefined;
    else if (frac) [token, len] = [R(Number(frac[1]), Number(frac[2])), frac[0].length];
    else if (num) [token, len] = [dec(num[0]), num[0].length];
    else if (pow) [token, len] = [`^${pow[1] ?? pow[2]}`, pow[0].length];
    else if (rest.startsWith("\\times")) [token, len] = ["*", 6];
    else if (rest.startsWith("\\div")) [token, len] = ["/", 4];
    else if (rest.startsWith("\\{")) [token, len] = ["(", 2];
    else if (rest.startsWith("\\}")) [token, len] = [")", 2];
    else if ("+-()|".includes(rest[0])) token = rest[0];
    else throw new Error(`식 해석 실패: ${src} @ ${rest}`);
    if (token !== undefined) t.push(token);
    i += len;
  }
  let p = 0;
  const expr = (): Fraction => {
    let v = term();
    while (t[p] === "+" || t[p] === "-") v = t[p++] === "+" ? add(v, term()) : sub(v, term());
    return v;
  };
  const term = (): Fraction => {
    let v = unary();
    while (t[p] === "*" || t[p] === "/") v = t[p++] === "*" ? mul(v, unary()) : div(v, unary());
    return v;
  };
  const unary = (): Fraction => {
    if (t[p] === "+" || t[p] === "-") {
      const minus = t[p++] === "-";
      const v = unary();
      return minus ? neg(v) : v;
    }
    return power();
  };
  const power = (): Fraction => {
    let v = atom();
    const x = t[p];
    if (typeof x === "string" && x.startsWith("^")) {
      p++;
      const base = v;
      v = W(1);
      for (let k = 0; k < Number(x.slice(1)); k++) v = mul(v, base);
    }
    return v;
  };
  const atom = (): Fraction => {
    const x = t[p++];
    if (Array.isArray(x)) return x;
    if (x === "(" || x === "|") {
      const v = expr();
      expect(t[p++]).toBe(x === "(" ? ")" : "|");
      return x === "|" ? abs(v) : v;
    }
    throw new Error(`식 해석 실패: ${src}`);
  };
  const v = expr();
  expect(p, src).toBe(t.length);
  return v;
}

/** 문장 속 $...$ 식들 */
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** 문장 속 부호 있는 정수(−, +) */
const ints = (s: string) => [...s.replace(/\$[^$]*\$/g, " ").matchAll(/[−+-]?\d+/g)].map((m) => Number(m[0].replace("−", "-")));

type Check = (p: UnitTestProblem) => Fraction | number;
const opts = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options.map(evalTex);
};
const only = (xs: number[]) => {
  expect(xs.length).toBe(1);
  return xs[0];
};
const exprValue: Check = (p) => {
  const m = maths(p.prompt);
  expect(m.length, p.id).toBe(1);
  return evalTex(m[0]);
};

const pattern: Check[] = [
  (p) => only(opts(p).flatMap((v, i) => (isInt(v) ? [] : [i]))),
  (p) => {
    const list = p.prompt.split("몇 개일까? ")[1].split(", ").map(evalTex);
    const pred = p.prompt.includes("양의 정수")
      ? (v: Fraction) => isInt(v) && v[0] > 0
      : p.prompt.includes("음의 정수")
        ? (v: Fraction) => isInt(v) && v[0] < 0
        : (v: Fraction) => !isInt(v);
    expect(p.prompt).toMatch(/양의 정수|음의 정수|정수가 아닌 유리수/);
    return list.filter(pred).length;
  },
  exprValue,
  exprValue,
  exprValue,
  exprValue,
  exprValue,
  (p) => {
    const vs = opts(p);
    const min = vs.reduce((a, b) => (cmp(a, b) <= 0 ? a : b));
    return only(vs.flatMap((v, i) => (cmp(v, min) === 0 ? [i] : [])));
  },
  (p) => {
    const [lo, hi] = maths(p.prompt).map(evalTex);
    return range(-100, 100).filter((k) => cmp(W(k), lo) > 0 && cmp(W(k), hi) < 0).length;
  },
  (p) => {
    const [a, b, c] = ints(p.prompt);
    expect(p.prompt).toMatch(/올랐다가.*내려갔어/);
    return a + Math.abs(b) - Math.abs(c);
  },
  exprValue,
  exprValue,
  (p) => {
    const [a, b] = ints(p.prompt);
    const x = b - a;
    return x - a;
  },
  exprValue,
  (p) => {
    const [f] = maths(p.prompt).map(evalTex);
    const [n] = ints(p.prompt);
    return mul(div(W(1), f), R(1, n));
  },
  exprValue,
  (p) => {
    const [plus, minus, n, x] = ints(p.prompt);
    expect(plus).toBeGreaterThan(0);
    expect(minus).toBeLessThan(0);
    return plus * x + minus * (n - x);
  },
  (p) => {
    const [a, b] = ints(p.prompt);
    return add(W(a), R(b - a, 3));
  },
  (p) => {
    const q = ints(p.prompt).slice(0, 4);
    const prods: number[] = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (let k = j + 1; k < 4; k++) prods.push(q[i] * q[j] * q[k]);
    return Math.min(...prods);
  },
  (p) => {
    const [A, B] = ints(p.prompt);
    const plus = p.prompt.includes("a + b");
    expect(plus || p.prompt.includes("a − b")).toBe(true);
    const vals = [A, -A].flatMap((a) => [B, -B].map((b) => (plus ? a + b : a - b)));
    return Math.max(...vals);
  },
  (p) => {
    const n = Number(maths(p.prompt)[0].match(/(\d+)\)$/)![1]);
    return range(1, n).reduce((s, k) => s + (k % 2 === 0 ? k : -k), 0);
  },
  (p) => {
    const [k] = ints(p.prompt.split("=")[1]);
    let c = 0;
    for (const a of range(-20, 20)) for (const b of range(-20, 20)) if (Math.abs(a) + Math.abs(b) === k) c++;
    return c;
  },
  (p) => {
    const [lo, hi, c] = ints(p.prompt);
    return range(lo + 1, hi - 1).filter((x) => Math.abs(x) >= c).length;
  },
  (p) => {
    const n = Number(maths(p.prompt)[0].match(/\\frac\{\d+\}\{(\d+)\}\\right\)$/)![1]);
    return range(2, n).reduce((acc, k) => mul(acc, R(-(k - 1), k)), W(1));
  },
  (p) => {
    const [a, b] = ints(p.prompt.replace(/\|x − (\d+)\| \+ \|x \+ (\d+)\|/, " $1 $2 "));
    const f = (x: number) => Math.abs(x - a) + Math.abs(x + b);
    const min = Math.min(...range(-100, 100).map(f));
    return range(-100, 100).filter((x) => f(x) === min).length;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") {
    const v = dec(String(Math.abs(p.answer.value)));
    return p.answer.value < 0 ? neg(v) : v;
  }
  if (p.answer.kind === "fraction") return R(p.answer.value[0], p.answer.value[1]);
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

const SIGN = "(음수는 부호 버튼 −, 양수는 + 로 답해.)";

describe("T85 중1 정수와 유리수 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("부호 버튼이 필요한 문제에는 안내가 있고, 개수 문제에는 없다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "choice") continue;
      const signed = "signed" in p.answer && p.answer.signed === true;
      expect(p.prompt.includes(SIGN), p.id).toBe(signed);
      if (!signed && p.answer.kind === "number") expect(p.answer.value, p.id).toBeGreaterThanOrEqual(0);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      const v = String(p.answer.value).replace("-", "−");
      expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${v.replace(".", "\\.")}($|[^\\d.])`));
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});

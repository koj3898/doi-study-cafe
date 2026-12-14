import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.proportion");
if (!test) throw new Error("비례식과 비례배분 단원 평가 없음");

/* ---------- 정확한 유리수 계산 ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return [n / g, d / g];
};
const add = (a: Fraction, b: Fraction) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Fraction, b: Fraction) => R(a[0] * b[0], a[1] * b[1]);
const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const eq = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => R(n);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** 소수 글자를 정확한 유리수로 */
const dec = (s: string): Fraction => {
  const [i, f = ""] = s.split(".");
  return R(Number(i + f), 10 ** f.length);
};

/** 문제 문장의 수를 차례로 읽는다: 분수 \frac{a}{b}, 소수, 자연수 */
function quantities(s: string): Fraction[] {
  return [...s.matchAll(/\\frac\{(\d+)\}\{(\d+)\}|\d+(?:\.\d+)?/g)].map((m) => (m[1] ? R(Number(m[1]), Number(m[2])) : dec(m[0])));
}
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
/** 유리수들을 가장 간단한 자연수의 비로 */
function simplest(xs: Fraction[]): number[] {
  const l = xs.reduce((acc, x) => (acc * x[1]) / gcd(acc, x[1]), 1);
  const ys = xs.map((x) => (x[0] * l) / x[1]);
  const g = ys.reduce((acc, y) => gcd(acc, y), 0);
  return ys.map((y) => y / g);
}
/** 처음 맞는 자연수 k */
const firstK = (ok: (k: number) => boolean) => {
  const k = range(1, 100000).find(ok);
  expect(k).toBeDefined();
  return k!;
};

type Check = (q: Fraction[], p: UnitTestProblem) => Fraction | number;

/** a : b 를 간단히 한 비의 전항이 문장에 적힌 수와 같은지 보고 후항을 낸다 */
const simplestBack: Check = (q) => {
  const [x, y] = simplest([q[0], q[1]]);
  expect(x).toBe(n(q[2]));
  return W(y);
};

const pattern: Check[] = [
  (q) => {
    const [a, b, k, c] = q;
    expect(eq(mul(a, k), c)).toBe(true);
    return mul(b, k);
  },
  (q) => {
    const [a, b, k, c] = q;
    expect(eq(div(a, k), c)).toBe(true);
    return div(b, k);
  },
  simplestBack,
  simplestBack,
  simplestBack,
  (q) => div(mul(q[0], q[2]), q[1]),
  (q) => div(mul(q[0], q[2]), q[1]),
  (q, p) => {
    const [total, a, b] = q;
    const part = p.prompt.includes("앞의 수") ? a : b;
    expect(p.prompt.includes("앞의 수") || p.prompt.includes("뒤의 수")).toBe(true);
    return div(mul(total, part), add(a, b));
  },
  (_q, p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const hits = p.answer.options
      .map((o) => quantities(o))
      .map(([a, b, c, d], i) => [eq(mul(a, d), mul(b, c)), i] as const)
      .filter(([ok]) => ok);
    expect(hits).toHaveLength(1);
    return hits[0][1];
  },
  (q) => {
    const [one, scale, cm] = q;
    expect(n(one)).toBe(1);
    return div(mul(scale, cm), W(100));
  },
  (q) => div(mul(q[1], q[2]), q[0]),
  (q) => div(mul(q[0], q[2]), q[1]),
  (q) => div(mul(q[0], q[1]), add(q[1], q[2])),
  (q) => mul(div(q[0], W(2)), div(q[1], add(q[1], q[2]))),
  simplestBack,
  (q) => {
    const [a, b, c, d, x, y] = q;
    const [p1, p2, p3] = simplest([mul(a, c), mul(b, c), mul(b, d)]);
    expect([p1, p2]).toEqual([n(x), n(y)]);
    return W(p3);
  },
  (q) => {
    const [a, b, c, d, s] = q;
    const parts = simplest([mul(a, c), mul(b, c), mul(b, d)]);
    return div(mul(s, W(parts[2])), W(parts[0] + parts[1] + parts[2]));
  },
  (q) => {
    const [a, b, d] = q;
    return div(mul(d, add(a, b)), sub(a, b));
  },
  (q, p) => {
    const total = p.prompt.startsWith("삼각형") ? 180 : p.prompt.startsWith("사각형") ? 360 : NaN;
    expect(q).toHaveLength(p.prompt.startsWith("삼각형") ? 3 : 4);
    const big = q.reduce((m, x) => (x[0] * m[1] > m[0] * x[1] ? x : m));
    return div(mul(W(total), big), q.reduce(add, W(0)));
  },
  (q) => {
    const [per, a, b] = q;
    const half = div(per, W(2));
    return mul(mul(half, div(a, add(a, b))), mul(half, div(b, add(a, b))));
  },
  (q) => {
    const [a, b, yrs, c, d] = q.map(n);
    const k = firstK((k) => (a * k + yrs) * d === (b * k + yrs) * c);
    return W(a * k);
  },
  (q) => {
    const [a, b, m, c, d] = q.map(n);
    const k = firstK((k) => (a * k - m) * d === (b * k + m) * c);
    return W(a * k);
  },
  (q) => {
    const [one, lim, a, b] = q.map(n);
    expect(one).toBe(1);
    return range(1, lim).filter((x) => (x * a) % (a + b) === 0 && (x * b) % (a + b) === 0).length;
  },
  (q) => {
    const [a, b] = q.map(n);
    // □ : a = b : △ 를 만족하는 자연수 쌍을 하나씩 센다 (□ × △ = a × b 이므로 △ ≤ a × b)
    let c = 0;
    for (const x of range(1, a * b)) for (const y of range(1, a * b)) if (eq(div(W(x), W(a)), div(W(b), W(y)))) c++;
    return c;
  },
  (q) => {
    const [a, b, m, c, d] = q.map(n);
    const k = firstK((k) => (a * k + m) * d === (b * k + m) * c);
    return W((a + b) * k);
  },
];
const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T81 초6 비례식과 비례배분 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(quantities(p.prompt), p);
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`));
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

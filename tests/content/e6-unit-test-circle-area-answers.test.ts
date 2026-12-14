import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.circle-area");
if (!test) throw new Error("원의 넓이 단원 평가 없음");

/* ---------- 정확한 유리수 계산 (부동소수 오차 없이) ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return [n / g, d / g];
};
const add = (a: Fraction, b: Fraction) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (...xs: Fraction[]) => xs.reduce((a, b) => R(a[0] * b[0], a[1] * b[1]), R(1));
const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const eq = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];
const lt = (a: Fraction, b: Fraction) => a[0] * b[1] < b[0] * a[1];
const W = (n: number) => R(n);
const TWO = W(2);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dec = (s: string): Fraction => {
  const [i, f = ""] = s.split(".");
  return R(Number(i + f), 10 ** f.length);
};

const PI_NOTE = " (원주율 3.14)";
const PI_31 = "원주율을 3.1로 할 때 ";

/** 원주율과, 원주율 안내를 뺀 문장의 수(분수·소수·자연수)를 읽는다 */
function read(p: UnitTestProblem): { pi: Fraction; q: Fraction[] } {
  let s = p.prompt;
  let pi: Fraction;
  if (s.endsWith(PI_NOTE)) {
    pi = dec("3.14");
    s = s.slice(0, -PI_NOTE.length);
  } else {
    expect(s.startsWith(PI_31), p.id).toBe(true);
    pi = dec("3.1");
    s = s.slice(PI_31.length);
  }
  expect(s, p.id).not.toMatch(/원주율/);
  const q = [...s.matchAll(/\\frac\{(\d+)\}\{(\d+)\}|\d+(?:\.\d+)?/g)].map((m) => (m[1] ? R(Number(m[1]), Number(m[2])) : dec(m[0])));
  return { pi, q };
}

const area = (pi: Fraction, r: Fraction) => mul(pi, r, r);
const circumference = (pi: Fraction, r: Fraction) => mul(TWO, pi, r);
/** 넓이가 A 인 원의 반지름 (자연수 하나뿐이어야 한다) */
const radiusOf = (pi: Fraction, A: Fraction) => {
  const rs = range(1, 200).filter((r) => eq(area(pi, W(r)), A));
  expect(rs).toHaveLength(1);
  return W(rs[0]);
};

type Check = (c: { pi: Fraction; q: Fraction[]; p: UnitTestProblem }) => Fraction | number;

const pattern: Check[] = [
  ({ pi, q }) => mul(pi, q[0]),
  ({ pi, q }) => circumference(pi, q[0]),
  ({ pi, q }) => div(q[0], pi),
  ({ pi, q }) => area(pi, q[0]),
  ({ pi, q }) => area(pi, div(q[0], TWO)),
  ({ pi, q }) => radiusOf(pi, q[0]),
  ({ p }) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const rs = p.answer.options.map((o) => {
      const m = o.match(/^(반지름|지름) (\d+(?:\.\d+)?) cm인 원$/);
      expect(m, o).not.toBeNull();
      return m![1] === "지름" ? div(dec(m![2]), TWO) : dec(m![2]);
    });
    // 원주와 넓이는 반지름이 클수록 크다
    const wantMax = /가장 (긴|넓은)/.test(p.prompt);
    expect(wantMax || /가장 짧은/.test(p.prompt)).toBe(true);
    const best = rs.reduce((bi, r, i) => ((wantMax ? lt(rs[bi], r) : lt(r, rs[bi])) ? i : bi), 0);
    expect(rs.filter((r) => eq(r, rs[best]))).toHaveLength(1);
    return best;
  },
  ({ pi, q }) => div(area(pi, q[0]), TWO),
  ({ pi, q }) => div(mul(pi, q[0], q[1]), W(100)),
  ({ pi, q }) => area(pi, div(q[0], mul(TWO, pi))),
  ({ pi, q }) => circumference(pi, radiusOf(pi, q[0])),
  ({ pi, q }) => sub(area(pi, q[0]), area(pi, q[1])),
  ({ pi, q }) => mul(pi, q[0]),
  ({ pi, q }) => add(div(mul(pi, q[0]), TWO), q[0]),
  ({ pi, q }) => area(pi, q[0]),
  ({ pi, q }) => {
    const [L, Wd, D] = q;
    expect(eq(Wd, D)).toBe(true);
    return add(mul(L, Wd), area(pi, div(D, TWO)));
  },
  ({ pi, q }) => add(mul(TWO, q[0]), mul(pi, q[1])),
  ({ pi, q }) => {
    const [a, r, part] = q;
    return sub(mul(a, a), mul(area(pi, r), part));
  },
  ({ pi, q }) => {
    const [D, w] = q;
    const inner = div(D, TWO);
    return sub(area(pi, add(inner, w)), area(pi, inner));
  },
  ({ pi, q }) => div(area(pi, q[0]), q[1]),
  ({ pi, q }) => {
    const [a, r, part] = q;
    expect(eq(a, r)).toBe(true);
    return sub(mul(TWO, area(pi, r), part), mul(a, a));
  },
  ({ pi, q }) => {
    const [laps, meters] = q;
    return div(div(mul(meters, W(100)), laps), pi);
  },
  ({ pi, q }) => {
    const r = q[0];
    // 대각선이 지름인 정사각형: 지름 × 지름 ÷ 2
    return sub(area(pi, r), div(mul(TWO, r, TWO, r), TWO));
  },
  ({ pi, q, p }) => {
    const m = p.prompt.match(/원 (두|세|네) 개/);
    expect(m).not.toBeNull();
    const k = { 두: 2, 세: 3, 네: 4 }[m![1] as "두" | "세" | "네"];
    const r = q[0];
    return add(mul(W(k), TWO, r), circumference(pi, r));
  },
  ({ pi, q }) => {
    const a = q[0];
    // 반원 네 개의 넓이 합에서 정사각형을 빼면 겹친 꽃잎
    return sub(mul(W(4), div(area(pi, div(a, TWO)), TWO)), mul(a, a));
  },
];
const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T82 초6 원의 넓이 단원 평가", () => {
  it("75문항 정답을 문장의 수와 원주율로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check({ ...read(p), p });
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("원주율을 쓰는 문제에는 원주율이 적혀 있다", () => {
    for (const p of allProblems(test)) expect(p.prompt.endsWith(PI_NOTE) || p.prompt.startsWith(PI_31), p.id).toBe(true);
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(new RegExp(`= ${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`));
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

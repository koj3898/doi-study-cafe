import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse, perms } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.frac-div-ext");
if (!test) throw new Error("분수의 나눗셈 확장 단원 평가 없음");

/* ---------- 유리수 계산 ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d);
  return [n / g, d / g];
};
const add = (a: Fraction, b: Fraction) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Fraction, b: Fraction) => R(a[0] * b[0], a[1] * b[1]);
const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const lt = (a: Fraction, b: Fraction) => a[0] * b[1] < b[0] * a[1];
const eq = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => R(n);
const ONE = W(1);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/**
 * 문제 문장의 수를 차례로 읽는다: 대분수 $a\frac{b}{c}$, 분수 \frac{b}{c}, 자연수.
 * 끝의 "(기약분수로 …)" 안내는 뺀다. □ 자리는 읽지 않는다(그 앞뒤 수만 읽힌다).
 */
function quantities(prompt: string): Fraction[] {
  const body = prompt.replace(/\s*\(기약분수로[^)]*\)$/, "");
  const out: Fraction[] = [];
  for (const m of body.matchAll(/(\d+)\\frac\{(\d+)\}\{(\d+)\}|\\frac\{(\d+)\}\{(\d+)\}|(\d+)/g)) {
    if (m[1]) out.push(R(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3])));
    else if (m[4]) out.push(R(Number(m[4]), Number(m[5])));
    else out.push(W(Number(m[6])));
  }
  return out;
}

/** 자연수만 꺼내 쓰기 */
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const isWhole = (f: Fraction) => f[1] === 1;

type Check = (q: Fraction[]) => Fraction;

/* 문제 유형별 계산 */
/** 앞의 수 ÷ 뒤의 수 */
const quotient: Check = (q) => {
  expect(q.length).toBe(2);
  return div(q[0], q[1]);
};
/** 뒤의 수 ÷ 앞의 수 (시간 동안 거리, 곱했더니 값, 채운 부분과 시간) */
const reverse: Check = (q) => {
  expect(q.length).toBe(2);
  return div(q[1], q[0]);
};
/** a/b ÷ c/d = a/b × □/c 의 □ (1~200 중 하나뿐이어야 한다) */
const box: Check = (q) => {
  const xs = range(1, 200).filter((x) => eq(div(q[0], q[1]), mul(q[2], R(x, n(q[3])))));
  expect(xs.length).toBe(1);
  return W(xs[0]);
};
const bigger: Check = (q) => {
  const a = div(q[0], q[1]);
  const b = div(q[2], q[3]);
  return lt(a, b) ? b : a;
};
/** k로 나눌 것을 k를 곱했더니 v → 바른 값 */
const fixTimes: Check = (q) => div(div(q[1], q[0]), q[0]);
/** 전체에서 쓰고 남은 것을 한 봉지에 e씩 */
const leftover: Check = (q) => div(sub(q[0], q[1]), q[2]);
const sumOfTwo: Check = (q) => add(div(q[0], q[1]), div(q[2], q[3]));
/** 시간 t 동안 v → 시간 u 동안 */
const rate: Check = (q) => mul(div(q[1], q[0]), q[2]);
/** a부터 b까지 □ 중 c ÷ □/d 의 몫이 자연수인 개수 */
const wholeQuot: Check = (q) => W(range(n(q[0]), n(q[1])).filter((x) => isWhole(div(q[2], R(x, n(q[3]))))).length);
/** 카드 네 장으로 □/□ ÷ □/□ 의 가장 큰 값 */
const cards: Check = (q) => {
  expect(q.length).toBe(4);
  const vals = perms(q.map(n)).map(([a, b, c, d]) => div(R(a, b), R(c, d)));
  return vals.reduce((best, v) => (lt(best, v) ? v : best));
};
/** p ÷ q < □ < r ÷ s 인 자연수 □ 개수 */
const between: Check = (q) => {
  const lo = div(q[0], q[1]);
  const hi = div(q[2], q[3]);
  return W(range(1, 1000).filter((x) => lt(lo, W(x)) && lt(W(x), hi)).length);
};
/** 앞에서부터 차례로 나누기 */
const chain: Check = (q) => q.slice(1).reduce((v, x) => div(v, x), q[0]);
/** 두 관으로 채우고 한 관으로 빼기 */
const pipes: Check = (q) => {
  expect(q.length).toBe(3);
  const perHour = sub(add(div(ONE, q[0]), div(ONE, q[1])), div(ONE, q[2]));
  return div(ONE, perHour);
};

const pattern: Check[] = [
  quotient, quotient, quotient, quotient, quotient, quotient, quotient, box,
  quotient, quotient, quotient, reverse, reverse, bigger, quotient,
  fixTimes, leftover, sumOfTwo, rate, reverse,
  wholeQuot, cards, between,
  chain, pipes,
];
const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction {
  if (p.answer.kind === "number") return W(p.answer.value);
  if (p.answer.kind === "fraction") return R(...p.answer.value);
  throw new Error(`${p.id} 정답 형식`);
}

describe("T78 초6 분수의 나눗셈 확장 단원 평가", () => {
  it("75문항 정답을 문장의 수로 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toEqual(check(quantities(p.prompt)));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("풀이에 적은 최종 값이 정답과 같다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      const v = actual(p);
      const shown = v[1] === 1 ? `${v[0]}` : v[0] > v[1] ? `${Math.floor(v[0] / v[1])}\\frac{${v[0] % v[1]}}{${v[1]}}` : `\\frac{${v[0]}}{${v[1]}}`;
      const stated = p.solution.includes(`= ${shown}`) || p.solution.endsWith(` ${shown}개야.`);
      expect(stated, `${p.id}: ${p.solution}`).toBe(true);
    }
  });

  it("분수 정답은 기약분수이고, 1보다 크면 대분수 입력을 받으며 문장에 안내가 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "fraction") continue;
      const [a, b] = p.answer.value;
      expect(gcd(a, b), p.id).toBe(1);
      expect(b, p.id).toBeGreaterThan(1);
      expect(p.answer.requireSimplest, p.id).toBe(true);
      expect(Boolean(p.answer.mixed), p.id).toBe(a > b);
      expect(p.prompt, p.id).toMatch(a > b ? /\(기약분수로, 1보다 크면 대분수로 써 줘\.\)$/ : /\(기약분수로 써 줘\.\)$/);
    }
  });

  it("기본 문제는 모두 분수로 나누는 식이다", () => {
    for (const p of allProblems(test).filter((x) => x.level === "basic")) {
      expect(p.prompt, p.id).toMatch(/\\div \\frac/);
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

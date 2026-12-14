import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse, perms } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.frac-div");
if (!test) throw new Error("분수의 나눗셈 단원 평가 없음");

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
/** 조건을 만족하는 자연수 □ (1~200 중 하나뿐이어야 한다) */
function onlyBox(ok: (x: number) => boolean): Fraction {
  const xs = range(1, 200).filter(ok);
  expect(xs.length).toBe(1);
  return W(xs[0]);
}

type Check = (q: Fraction[]) => Fraction;

/* 문제 유형별 계산 */
const quotient: Check = (q) => div(q[0], q[1]);
const bigger: Check = (q) => {
  const a = div(q[0], q[1]);
  const b = div(q[2], q[3]);
  return lt(a, b) ? b : a;
};
const sumOfTwo: Check = (q) => add(div(q[0], q[1]), div(q[2], q[3]));
/** 어떤 수에 k를 곱했더니 v */
const undoTimes: Check = (q) => div(q[1], q[0]);
/** k로 나눌 것을 k를 곱했더니(더했더니) v → 바른 값 */
const fixTimes: Check = (q) => div(div(q[2], q[1]), q[0]);
const fixPlus: Check = (q) => div(sub(q[2], q[1]), q[0]);
/** 전체 v를 k개로 나누고 다시 변 s개로 */
const sides = (s: number): Check => (q) => div(div(q[0], q[1]), W(s));
/** 시간 t 동안 v → 시간 u 동안 */
const rate: Check = (q) => mul(div(q[1], q[0]), q[2]);
/** □/d ÷ k < 기준 인 자연수 □ 개수 */
const countBelow: Check = (q) => W(range(1, 500).filter((x) => lt(div(R(x, n(q[0])), q[1]), q[2])).length);
/** a부터 b까지 □ 중 □/d 가 기약분수인 개수 */
const coprime: Check = (q) => W(range(n(q[0]), n(q[1])).filter((x) => gcd(x, n(q[2])) === 1).length);
/** 카드 세 장으로 □/□ ÷ □ 의 가장 큰(작은) 값 */
const cards = (pick: "max" | "min"): Check => (q) => {
  const vals = perms(q.map(n)).map(([a, b, c]) => div(R(a, b), W(c)));
  return vals.reduce((best, v) => ((pick === "max" ? lt(best, v) : lt(v, best)) ? v : best));
};
/** 1/k ÷ (k+1) 들의 합 (문장의 수를 두 개씩 묶어 그대로 계산) */
const pairSum: Check = (q) => {
  let s = W(0);
  for (let i = 0; i < q.length; i += 2) s = add(s, div(q[i], q[i + 1]));
  return s;
};
/** a/b ÷ k = v, b ≤ m 인 자연수 (a, b) 쌍 개수 */
const pairs: Check = (q) => {
  const [k, v, m] = [q[0], q[1], n(q[2])];
  let c = 0;
  for (const b of range(1, m)) for (const a of range(1, 10 * m)) if (eq(div(R(a, b), k), v)) c++;
  return W(c);
};

const checks: Record<string, Check> = {
  // 1회
  "r1-01": quotient, "r1-02": quotient, "r1-03": quotient, "r1-04": quotient,
  "r1-05": quotient, "r1-06": quotient, "r1-07": quotient,
  "r1-08": (q) => onlyBox((x) => eq(div(q[0], q[1]), mul(q[2], R(n(q[3]), x)))),
  "r1-09": quotient, "r1-10": quotient, "r1-11": quotient,
  "r1-12": (q) => div(q[0], W(3)),
  "r1-13": undoTimes, "r1-14": quotient, "r1-15": bigger,
  "r1-16": fixTimes, "r1-17": sides(4),
  "r1-18": (q) => div(div(q[0], q[1]), q[2]),
  "r1-19": sumOfTwo, "r1-20": rate,
  "r1-21": countBelow, "r1-22": coprime, "r1-23": cards("max"),
  "r1-24": pairSum, "r1-25": pairs,
  // 2회
  "r2-01": quotient, "r2-02": quotient, "r2-03": quotient, "r2-04": quotient,
  "r2-05": quotient, "r2-06": quotient, "r2-07": quotient,
  "r2-08": (q) => onlyBox((x) => eq(div(q[0], q[1]), R(n(q[2]), x))),
  "r2-09": quotient, "r2-10": quotient, "r2-11": quotient,
  "r2-12": (q) => div(q[0], W(4)),
  "r2-13": undoTimes, "r2-14": quotient, "r2-15": bigger,
  "r2-16": fixTimes, "r2-17": sides(3),
  "r2-18": (q) => mul(div(q[0], q[1]), q[2]),
  "r2-19": sumOfTwo, "r2-20": rate,
  "r2-21": countBelow, "r2-22": coprime, "r2-23": cards("min"),
  "r2-24": pairSum, "r2-25": pairs,
  // 3회
  "r3-01": quotient, "r3-02": quotient, "r3-03": quotient, "r3-04": quotient,
  "r3-05": quotient, "r3-06": quotient, "r3-07": quotient,
  "r3-08": (q) => onlyBox((x) => eq(div(q[0], q[1]), R(x, n(q[2])))),
  "r3-09": quotient, "r3-10": quotient, "r3-11": quotient,
  "r3-12": (q) => div(q[0], W(6)),
  "r3-13": undoTimes, "r3-14": quotient, "r3-15": bigger,
  "r3-16": fixPlus, "r3-17": sides(4),
  "r3-18": (q) => mul(div(q[0], q[1]), q[2]),
  "r3-19": sumOfTwo, "r3-20": rate,
  "r3-21": countBelow, "r3-22": coprime, "r3-23": cards("max"),
  "r3-24": pairSum, "r3-25": pairs,
};

function actual(p: UnitTestProblem): Fraction {
  if (p.answer.kind === "number") return W(p.answer.value);
  if (p.answer.kind === "fraction") return R(...p.answer.value);
  throw new Error(`${p.id} 정답 형식`);
}

describe("T72 초6 분수의 나눗셈 단원 평가", () => {
  it("75문항 정답을 문장의 수로 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toEqual(check(quantities(p.prompt)));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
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

  it("(분수)÷(분수)는 1학기 범위가 아니라서 쓰지 않는다", () => {
    for (const p of allProblems(test)) {
      expect(p.prompt, p.id).not.toMatch(/\\div \d*\\frac/);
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

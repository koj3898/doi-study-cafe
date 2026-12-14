import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse, perms } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.decimal-div-ext");
if (!test) throw new Error("소수의 나눗셈 확장 단원 평가 없음");

/* ---------- 정확한 유리수 계산 (부동소수 오차 없이) ---------- */

type Q = [bigint, bigint];
const [B0, B1, B2, B5, B10] = [0, 1, 2, 5, 10].map(BigInt);
const gcd = (a: bigint, b: bigint): bigint => (b === B0 ? (a < B0 ? -a : a) : gcd(b, a % b));
const q = (n: bigint, d = B1): Q => {
  const g = gcd(n, d);
  return [n / g, d / g];
};
const add = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const lt = (a: Q, b: Q) => a[0] * b[1] < b[0] * a[1];
const same = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => q(BigInt(n));
const ONE = W(1);
const HALF = q(B1, B2);
/** 양수의 내림 */
const floorQ = (x: Q) => x[0] / x[1];
/** 양수의 올림 */
const ceilQ = (x: Q) => (x[0] + x[1] - B1) / x[1];
/** 반올림하여 소수 k째 자리까지 (0.5는 올림) */
const round = (x: Q, k: number) => {
  const p = B10 ** BigInt(k);
  return q(floorQ(add(mul(x, q(p)), HALF)), p);
};
/** "12.34" 같은 소수 글자를 정확한 유리수로 */
function dec(s: string): Q {
  const [i, f = ""] = s.split(".");
  return q(BigInt(i + f), B10 ** BigInt(f.length));
}
/** 나누어떨어지는(끝나는) 소수인가: 기약분수의 분모가 2와 5만으로 이루어짐 */
function terminates(x: Q): boolean {
  let d = x[1];
  for (const p of [B2, B5]) while (d % p === B0) d /= p;
  return d === B1;
}
/** 끝나는 소수를 글자로 */
function show(x: Q): string {
  for (let k = 0; k < 12; k++) {
    const p = B10 ** BigInt(k);
    if ((x[0] * p) % x[1] === B0) {
      const s = ((x[0] * p) / x[1]).toString().padStart(k + 1, "0");
      return k === 0 ? s : `${s.slice(0, -k)}.${s.slice(-k)}`;
    }
  }
  throw new Error("끝나지 않는 소수");
}
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** 문제 문장의 수(소수 포함)를 차례로 읽는다 */
const nums = (s: string) => (s.match(/\d+(\.\d+)?/g) ?? []).map(dec);
const n = (x: Q) => {
  expect(x[1]).toBe(B1);
  return Number(x[0]);
};

type Ctx = { v: Q[]; p: UnitTestProblem };
type Check = (c: Ctx) => Q | number;

const quot: Check = ({ v }) => {
  expect(v).toHaveLength(2);
  return div(v[0], v[1]);
};
const reverse: Check = ({ v }) => {
  expect(v).toHaveLength(2);
  return div(v[1], v[0]);
};
/** 몫을 자연수까지 구하고 남는 수 */
const remainder: Check = ({ v }) => sub(v[0], mul(v[1], q(floorQ(div(v[0], v[1])))));
/** 기준 나눗셈과 몫이 같은 보기 (하나뿐이어야 한다) */
const sameQuotient: Check = ({ v, p }) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  const base = div(v[0], v[1]);
  const hits = p.answer.options
    .map((o, i) => [nums(o), i] as const)
    .filter(([[a, b]]) => same(div(a, b), base))
    .map(([, i]) => i);
  expect(hits).toHaveLength(1);
  return hits[0];
};
/** 나눌 것을 곱했더니 v → 바른 값 */
const fixTimes: Check = ({ v }) => div(div(v[2], v[0]), v[0]);
/** 연료 f L로 d km → d2 km에 드는 연료 */
const fuel: Check = ({ v }) => div(v[2], div(v[1], v[0]));
/** h시간 동안 d km → 한 시간 거리 반올림 */
const speedRound: Check = ({ v }) => round(div(v[1], v[0]), 1);
/** 넓이와 가로 → 둘레 */
const perimeter: Check = ({ v }) => mul(W(2), add(v[1], div(v[0], v[1])));
/** 0.0○ 중 a ÷ □ 가 자연수인 개수 */
const wholeCount: Check = ({ v }) => {
  const [lo, hi, a] = v;
  const hund = q(BigInt(100));
  return range(n(mul(lo, hund)), n(mul(hi, hund))).filter((k) => div(a, q(BigInt(k), BigInt(100)))[1] === B1).length;
};
/** 카드 네 장으로 □.□ ÷ □.□ 의 가장 큰 몫을 소수 둘째 자리까지 반올림 */
const cards: Check = ({ v }) => {
  expect(v).toHaveLength(4);
  const vals = perms(v.map(n)).map(([a, b, c, d]) => div(dec(`${a}.${b}`), dec(`${c}.${d}`)));
  return round(vals.reduce((m, x) => (lt(m, x) ? x : m)), 2);
};
/** 처음부터 끝까지 간격마다 심기 */
const trees: Check = ({ v }) => add(div(v[0], v[1]), ONE);
/** a ÷ b 를 긴 나눗셈으로 소수 k째 자리 숫자까지 */
const digitAt: Check = ({ v }) => {
  const x = div(v[0], v[1]);
  const k = n(v[2]);
  let r = x[0] % x[1];
  let d = B0;
  for (let i = 0; i < k; i++) {
    r *= B10;
    d = r / x[1];
    r %= x[1];
  }
  return Number(d);
};
/** □ ÷ a - □ ÷ b = c 의 □ */
const solve: Check = ({ v }) => {
  const [a, b, c] = v;
  const x = div(c, sub(div(ONE, a), div(ONE, b)));
  expect(same(sub(div(x, a), div(x, b)), c)).toBe(true);
  return x;
};

const pattern: Check[] = [
  quot, quot, quot, quot, quot,
  ({ v }) => round(div(v[0], v[1]), 1),
  remainder, sameQuotient,
  quot, quot, reverse, quot, reverse, quot,
  ({ v }) => q(ceilQ(div(v[0], v[1]))),
  fixTimes, fuel, remainder, speedRound, perimeter,
  wholeCount, cards, trees,
  digitAt, solve,
];
const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

/** 정답을 정확한 유리수로 (JSON 의 소수를 글자 그대로 읽는다) */
function actual(p: UnitTestProblem): Q | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T79 초6 소수의 나눗셈 확장 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check({ v: nums(p.prompt), p });
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("수 정답은 모두 나누어떨어지는 소수다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "number") expect(terminates(dec(String(p.answer.value))), p.id).toBe(true);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      const s = show(dec(String(p.answer.value))).replace(".", "\\.");
      expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${s}($|[^\\d.])`));
    }
  });

  it("기본 계산 문제는 소수로 나누는 식이다", () => {
    for (const p of allProblems(test).filter((x) => x.level === "basic")) {
      expect(p.prompt, p.id).toMatch(/÷ \d+\.\d/);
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

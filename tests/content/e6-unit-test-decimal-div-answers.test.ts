import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse, perms } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.decimal-div");
if (!test) throw new Error("소수의 나눗셈 단원 평가 없음");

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
const W = (n: number) => q(BigInt(n));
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
const sumQ = (xs: Q[]) => xs.reduce(add, W(0));
const maxQ = (xs: Q[]) => xs.reduce((m, x) => (lt(m, x) ? x : m));
const minQ = (xs: Q[]) => xs.reduce((m, x) => (lt(x, m) ? x : m));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** 문제 문장의 수(소수 포함)를 차례로 읽는다 */
const nums = (s: string) => (s.match(/\d+(\.\d+)?/g) ?? []).map(dec);
const n = (x: Q) => {
  expect(x[1]).toBe(B1);
  return Number(x[0]);
};

type Ctx = { v: Q[]; p: UnitTestProblem };
type Check = (c: Ctx) => Q | number;

const quot: Check = ({ v }) => div(v[0], v[1]);
/** 보기 "a ÷ b" 들의 몫 */
const optionQuotients = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  return p.answer.options.map((o) => {
    const [a, b] = nums(o);
    return div(a, b);
  });
};
const pickBy = (better: (x: Q, y: Q) => boolean): Check => ({ p }) => {
  const qs = optionQuotients(p);
  const best = qs.reduce((bi, x, i) => (better(x, qs[bi]) ? i : bi), 0);
  expect(qs.filter((x) => x[0] === qs[best][0] && x[1] === qs[best][1])).toHaveLength(1);
  return best;
};
/** 어림 보기: 실제 몫과 같은 보기 */
const estimate: Check = ({ v, p }) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  const exact = div(v[0], v[1]);
  const i = p.answer.options.map(dec).findIndex((o) => o[0] === exact[0] && o[1] === exact[1]);
  expect(i).toBeGreaterThanOrEqual(0);
  return i;
};
/** 카드 세 장으로 □.□ ÷ □ */
const cards = (pick: "max" | "min"): Check => ({ v }) => {
  const vals = perms(v.map(n)).map(([a, b, c]) => div(dec(`${a}.${b}`), W(c)));
  return pick === "max" ? maxQ(vals) : minQ(vals);
};
/** 0~9 중 a.□ ÷ k 가 나누어떨어지는 □ */
const boxDigits = (a: number, k: number) => range(0, 9).filter((d) => terminates(div(dec(`${a}.${d}`), W(k))));
/** k 이하 자연수 □ 중 1 ÷ □ 가 나누어떨어지는 개수 */
const terminatingUpTo = (m: number) => range(1, m).filter((x) => terminates(div(W(1), W(x)))).length;
/** "1 ÷ a + 1 ÷ b + …" 처럼 두 수씩 묶어 더하기 */
const pairSum: Check = ({ v }) => {
  let s = W(0);
  for (let i = 0; i < v.length; i += 2) s = add(s, div(v[i], v[i + 1]));
  return s;
};
/** "1 ÷ k, 2 ÷ k, …, m ÷ k" 의 합 */
const seqSum: Check = ({ v }) => {
  const k = v[1];
  const last = n(v[v.length - 2]);
  return sumQ(range(1, last).map((i) => div(W(i), k)));
};

const checks: Record<string, Check> = {
  // 1회
  "r1-01": quot, "r1-02": quot, "r1-03": quot, "r1-04": quot, "r1-05": quot, "r1-06": quot, "r1-07": quot,
  "r1-08": estimate,
  "r1-09": quot, "r1-10": quot,
  "r1-11": ({ v }) => div(v[0], W(6)),
  "r1-12": ({ v }) => div(v[1], v[0]),
  "r1-13": quot,
  "r1-14": pickBy((x, y) => lt(y, x)),
  "r1-15": ({ v }) => div(v[1], v[0]),
  "r1-16": ({ v }) => div(div(v[2], v[1]), v[0]),
  "r1-17": ({ v }) => div(div(v[0], v[1]), W(4)),
  "r1-18": ({ v }) => div(mul(v[0], v[1]), v[2]),
  "r1-19": ({ v }) => mul(div(v[1], v[0]), v[2]),
  "r1-20": ({ v }) => sub(div(v[0], v[1]), div(v[2], v[3])),
  "r1-21": cards("max"),
  "r1-22": () => boxDigits(7, 3).length,
  "r1-23": seqSum, "r1-24": pairSum,
  "r1-25": ({ v }) => terminatingUpTo(n(v[1])),
  // 2회
  "r2-01": quot, "r2-02": quot, "r2-03": quot, "r2-04": quot, "r2-05": quot, "r2-06": quot, "r2-07": quot,
  "r2-08": estimate,
  "r2-09": quot, "r2-10": quot,
  "r2-11": ({ v }) => div(v[0], W(4)),
  "r2-12": ({ v }) => div(v[1], v[0]),
  "r2-13": quot,
  "r2-14": pickBy((x, y) => lt(x, y)),
  "r2-15": ({ v }) => div(v[1], v[0]),
  "r2-16": ({ v }) => div(div(v[2], v[1]), v[0]),
  "r2-17": ({ v }) => div(div(v[0], v[1]), W(3)),
  "r2-18": ({ v }) => div(mul(v[0], v[1]), v[2]),
  "r2-19": ({ v }) => mul(div(v[1], v[0]), v[2]),
  "r2-20": ({ v }) => sub(div(v[0], v[1]), div(v[2], v[3])),
  "r2-21": cards("min"),
  "r2-22": () => {
    const ds = boxDigits(5, 7);
    expect(ds).toHaveLength(1);
    return ds[0];
  },
  "r2-23": seqSum, "r2-24": pairSum,
  "r2-25": ({ v }) => terminatingUpTo(n(v[1])),
  // 3회
  "r3-01": quot, "r3-02": quot, "r3-03": quot, "r3-04": quot, "r3-05": quot, "r3-06": quot, "r3-07": quot,
  "r3-08": estimate,
  "r3-09": quot, "r3-10": quot,
  "r3-11": ({ v }) => div(v[0], W(5)),
  "r3-12": ({ v }) => div(v[1], v[0]),
  "r3-13": quot,
  "r3-14": ({ v, p }) => {
    const hits = optionQuotients(p).map((x, i) => [x, i] as const).filter(([x]) => lt(v[0], x));
    expect(hits).toHaveLength(1);
    return hits[0][1];
  },
  "r3-15": ({ v }) => div(v[1], v[0]),
  "r3-16": ({ v }) => div(sub(v[2], v[1]), v[0]),
  "r3-17": ({ v }) => div(div(v[0], v[1]), W(5)),
  "r3-18": ({ v }) => div(mul(v[0], v[1]), v[2]),
  "r3-19": ({ v }) => mul(div(v[1], v[0]), v[2]),
  "r3-20": ({ v }) => add(div(v[0], v[1]), div(v[2], v[3])),
  "r3-21": cards("max"),
  "r3-22": () => boxDigits(2, 6).length,
  "r3-23": seqSum, "r3-24": pairSum,
  "r3-25": ({ v }) => {
    // 1 ÷ 7 을 긴 나눗셈으로 소수 k째 자리까지
    const k = n(v[v.length - 1]);
    let r = 1;
    let digit = 0;
    for (let i = 0; i < k; i++) {
      r *= 10;
      digit = Math.floor(r / 7);
      r %= 7;
    }
    return digit;
  },
};

/** 정답을 정확한 유리수로 (JSON 의 소수를 글자 그대로 읽는다) */
function actual(p: UnitTestProblem): Q | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T74 초6 소수의 나눗셈 단원 평가", () => {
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

  it("(소수)÷(소수)는 2학기 범위라서 쓰지 않는다", () => {
    for (const p of allProblems(test)) {
      const texts = [p.prompt, ...(p.answer.kind === "choice" ? p.answer.options : [])];
      for (const t of texts) expect(t, p.id).not.toMatch(/÷ \d+\.\d/);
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

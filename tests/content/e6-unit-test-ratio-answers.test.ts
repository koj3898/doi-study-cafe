import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.ratio");
if (!test) throw new Error("비와 비율 단원 평가 없음");

/* ---------- 정확한 유리수 계산 ---------- */

type Q = [bigint, bigint];
const [B0, B1, B10] = [0, 1, 10].map(BigInt);
const gcd = (a: bigint, b: bigint): bigint => (b === B0 ? (a < B0 ? -a : a) : gcd(b, a % b));
const q = (n: bigint, d = B1): Q => {
  const g = gcd(n, d);
  return d < B0 ? [-n / g, -d / g] : [n / g, d / g];
};
const add = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const lt = (a: Q, b: Q) => a[0] * b[1] < b[0] * a[1];
const eq = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => q(BigInt(n));
const ONE = W(1);
const HUNDRED = W(100);
function dec(s: string): Q {
  const [i, f = ""] = s.split(".");
  return q(BigInt(i + f), B10 ** BigInt(f.length));
}
/** 백분율 → 비율, 비율 → 백분율 */
const pct = (x: Q) => div(x, HUNDRED);
const toPct = (x: Q) => mul(x, HUNDRED);
const maxQ = (xs: Q[]) => xs.reduce((m, x) => (lt(m, x) ? x : m));

/** 문제 문장의 수를 차례로 읽는다: \frac{a}{b}, 소수, 자연수 */
function nums(s: string): Q[] {
  const out: Q[] = [];
  for (const m of s.matchAll(/\\frac\{(\d+)\}\{(\d+)\}|\d+(?:\.\d+)?/g)) out.push(m[1] ? q(BigInt(m[1]), BigInt(m[2])) : dec(m[0]));
  return out;
}
/** 보기 하나의 비율: "28 %", "1/3", "9 : 10", "0.3" */
function optionRate(o: string): Q {
  const t = o.replace(/\s/g, "");
  if (t.endsWith("%")) return pct(dec(t.slice(0, -1)));
  if (t.includes("/")) {
    const [a, b] = t.split("/");
    return div(dec(a), dec(b));
  }
  if (t.includes(":")) {
    const [a, b] = t.split(":");
    return div(dec(a), dec(b));
  }
  return dec(t);
}
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  return p.answer.options;
};
/** 보기 중 조건에 맞는 것이 하나뿐인지 보고 그 번호 */
function only(xs: boolean[]): number {
  expect(xs.filter(Boolean)).toHaveLength(1);
  return xs.indexOf(true);
}
/** 조건 (□) 을 만족하는 값 1~100000 중 하나 */
function solveNat(ok: (x: Q) => boolean): Q {
  const hits = Array.from({ length: 100000 }, (_, i) => W(i + 1)).filter(ok);
  expect(hits).toHaveLength(1);
  return hits[0];
}

type Ctx = { v: Q[]; p: UnitTestProblem };
type Check = (c: Ctx) => Q | number;

/** "a에 대한 b의 비" → b : a (비교하는 양 b, 기준량 a) */
const writeRatio: Check = ({ p }) => {
  const m = p.prompt.match(/'(\d+)에 대한 (\d+)의 비'|'(\d+)의 (\d+)에 대한 비'|'(\d+)과 (\d+)의 비'/);
  if (!m) throw new Error(p.id);
  const [a, b] = m[1] ? [m[2], m[1]] : m[3] ? [m[3], m[4]] : [m[5], m[6]];
  return only(options(p).map((o) => o.replace(/\s/g, "") === `${a}:${b}`));
};
const rateOf: Check = ({ v }) => div(v[v.length - 2], v[v.length - 1]);
const percentOfPart: Check = ({ v }) => toPct(div(v[1], v[0]));
const discount: Check = ({ v }) => mul(v[0], sub(ONE, pct(v[1])));
const strength: Check = ({ v }) => toPct(div(v[1], add(v[0], v[1])));
const twice = (op: (x: Q, r: Q) => Q): Check => ({ v }) => op(op(v[0], v[1]), v[2]);
const off = (x: Q, r: Q) => mul(x, sub(ONE, pct(r)));
/** 가·나 두 곳의 비율 중 큰 것 (a, b, c, d → b/a 와 d/c) */
const biggerRate: Check = ({ v }) => maxQ([div(v[1], v[0]), div(v[3], v[2])]);
/** 가·나 두 곳의 백분율 중 큰 것 (a 중 b, c 중 d) */
const biggerPct: Check = ({ v }) => toPct(maxQ([div(v[1], v[0]), div(v[3], v[2])]));
const pctDiff: Check = ({ v }) => {
  const [a, b] = [toPct(div(v[1], v[0])), toPct(div(v[3], v[2]))];
  return lt(a, b) ? sub(b, a) : sub(a, b);
};
const rateDiff: Check = ({ v }) => {
  const [a, b] = [div(v[1], v[0]), div(v[3], v[2])];
  return lt(a, b) ? sub(b, a) : sub(a, b);
};
/** 소금물 v[1] g, 진하기 v[0] % 에서 소금 양 */
const salt = (amount: Q, rate: Q) => mul(amount, pct(rate));

const checks: Record<string, Check> = {
  // 1회
  "r1-01": ({ v }) => v[1], "r1-02": ({ v }) => v[1],
  "r1-03": rateOf, "r1-04": rateOf,
  "r1-05": ({ v }) => toPct(v[0]), "r1-06": ({ v }) => pct(v[0]), "r1-07": ({ v }) => toPct(v[0]),
  "r1-08": writeRatio,
  "r1-09": ({ v }) => div(v[1], v[0]),
  "r1-10": ({ v }) => div(v[1], v[0]),
  "r1-11": discount, "r1-12": ({ v }) => toPct(div(v[1], v[0])),
  "r1-13": ({ v }) => mul(v[0], v[1]),
  "r1-14": ({ v }) => div(v[1], v[0]),
  "r1-15": ({ p }) => {
    const rs = options(p).map(optionRate);
    return only(rs.map((r) => rs.every((x) => !lt(x, r))));
  },
  "r1-16": ({ v }) => mul(v[0], add(ONE, pct(v[1]))),
  "r1-17": strength, "r1-18": biggerRate, "r1-19": twice(off), "r1-20": rateDiff,
  "r1-21": ({ v }) => solveNat((b) => eq(add(b, mul(b, v[1])), v[0])),
  "r1-22": ({ v }) => sub(div(salt(v[1], v[0]), pct(v[2])), v[1]),
  "r1-23": ({ v }) => mul(mul(v[0], add(ONE, pct(v[1]))), sub(ONE, pct(v[2]))),
  "r1-24": ({ v }) => toPct(div(add(salt(v[1], v[0]), salt(v[3], v[2])), add(v[1], v[3]))),
  "r1-25": ({ v }) => toPct(sub(ONE, mul(add(ONE, pct(v[0])), sub(ONE, pct(v[1]))))),
  // 2회
  "r2-01": ({ v }) => v[0], "r2-02": ({ v }) => v[0],
  "r2-03": rateOf, "r2-04": rateOf,
  "r2-05": ({ v }) => toPct(v[0]), "r2-06": ({ v }) => pct(v[0]), "r2-07": ({ v }) => toPct(v[0]),
  "r2-08": writeRatio,
  "r2-09": percentOfPart,
  "r2-10": ({ v }) => div(v[1], v[0]),
  "r2-11": discount, "r2-12": ({ v }) => toPct(div(v[1], v[0])),
  "r2-13": ({ v }) => div(v[0], v[1]),
  "r2-14": ({ v }) => div(v[1], v[0]),
  "r2-15": ({ p }) => {
    const rs = options(p).map(optionRate);
    return only(rs.map((r) => rs.every((x) => !lt(r, x))));
  },
  "r2-16": ({ v }) => off(v[0], v[1]),
  "r2-17": strength, "r2-18": biggerPct, "r2-19": twice(off), "r2-20": pctDiff,
  "r2-21": ({ v }) => solveNat((b) => eq(sub(mul(b, v[1]), b), v[0])),
  "r2-22": ({ v }) => sub(v[1], div(salt(v[1], v[0]), pct(v[2]))),
  "r2-23": ({ v }) => sub(mul(mul(v[0], add(ONE, pct(v[1]))), sub(ONE, pct(v[2]))), v[0]),
  "r2-24": ({ v }) => solveNat((x) => eq(div(add(salt(v[1], v[0]), x), add(v[1], x)), pct(v[2]))),
  "r2-25": ({ v }) => toPct(mul(add(ONE, pct(v[0])), sub(ONE, pct(v[1])))),
  // 3회
  "r3-01": ({ v }) => v[1], "r3-02": ({ v }) => v[1],
  "r3-03": rateOf, "r3-04": rateOf,
  "r3-05": ({ v }) => toPct(v[0]), "r3-06": ({ v }) => pct(v[0]), "r3-07": ({ v }) => toPct(v[0]),
  "r3-08": writeRatio,
  "r3-09": ({ v }) => div(v[1], v[0]),
  "r3-10": ({ v }) => div(v[1], v[0]),
  "r3-11": discount, "r3-12": ({ v }) => toPct(div(v[1], v[0])),
  "r3-13": ({ v }) => mul(v[0], v[1]),
  "r3-14": ({ v }) => div(v[1], v[0]),
  "r3-15": ({ p }) => only(options(p).map((o) => lt(ONE, optionRate(o)))),
  "r3-16": ({ v }) => mul(v[0], add(ONE, pct(v[1]))),
  "r3-17": strength, "r3-18": biggerRate, "r3-19": twice(off), "r3-20": pctDiff,
  "r3-21": ({ v }) => solveNat((b) => eq(add(b, mul(b, v[1])), v[0])),
  "r3-22": ({ v }) => sub(div(salt(v[1], v[0]), pct(v[2])), v[1]),
  "r3-23": ({ v }) => sub(mul(mul(v[0], add(ONE, pct(v[1]))), sub(ONE, pct(v[2]))), v[0]),
  "r3-24": ({ v }) => solveNat((x) => eq(div(add(salt(v[1], v[0]), salt(x, v[2])), add(v[1], x)), pct(v[3]))),
  "r3-25": ({ v }) => {
    const up = add(ONE, pct(v[0]));
    // 오른 값에서 r % 내려 처음 값(1)이 되는 r
    return toPct(div(sub(up, ONE), up));
  },
};

function actual(p: UnitTestProblem): Q | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction") return q(BigInt(p.answer.value[0]), BigInt(p.answer.value[1]));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T75 초6 비와 비율 단원 평가", () => {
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

  it("분수 정답은 기약분수다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "fraction") continue;
      const [a, b] = p.answer.value.map(BigInt);
      expect(gcd(a, b), p.id).toBe(B1);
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

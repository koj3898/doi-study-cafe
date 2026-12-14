import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.m1.ut.prime");
if (!test) throw new Error("소인수분해 단원 평가 없음");

/* ---------- 정수 계산 ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
const nDiv = (n: number) => range(1, n).filter((d) => n % d === 0).length;
const factors = (n: number) => {
  const out: number[] = [];
  for (let p = 2; n > 1; p++)
    while (n % p === 0) {
      out.push(p);
      n /= p;
    }
  return out;
};
const TEN = BigInt(10);
const ZERO = BigInt(0);
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

/** 문제 문장의 자연수를 차례로 읽는다 */
const ints = (s: string) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));

/** 보기 "$2^3 \times 3 \times 5$" 를 [밑, 지수] 목록으로 */
const powerList = (s: string) =>
  s
    .replace(/\$/g, "")
    .split("\\times")
    .map((t) => {
      const [b, e = "1"] = t.trim().split("^");
      return [Number(b), Number(e)] as const;
    });

type Check = (q: number[], p: UnitTestProblem) => number;
const opts = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options;
};

const pattern: Check[] = [
  ([lo, hi]) => range(lo + 1, hi - 1).filter(isPrime).length,
  (_, p) => {
    expect(p.prompt).toMatch(/합성수|소수가 아닌/);
    const idx = opts(p).flatMap((o, i) => (isPrime(Number(o)) ? [] : [i]));
    expect(idx.length, p.id).toBe(1);
    return idx[0];
  },
  ([a, b]) => a ** b,
  ([n, two]) => {
    expect(two).toBe(2);
    return factors(n).filter((f) => f === 2).length;
  },
  ([n], p) => {
    const idx = opts(p).flatMap((o, i) => {
      const list = powerList(o);
      const ok = list.every(([b]) => isPrime(b)) && list.reduce((acc, [b, e]) => acc * b ** e, 1) === n;
      return ok ? [i] : [];
    });
    expect(idx.length, p.id).toBe(1);
    return idx[0];
  },
  (q) => {
    const [p1, e1, p2, e2] = q;
    expect(isPrime(p1) && isPrime(p2)).toBe(true);
    const v = nDiv(p1 ** e1 * p2 ** e2);
    expect(v).toBe((e1 + 1) * (e2 + 1));
    return v;
  },
  ([a, b]) => gcd(a, b),
  ([a, b]) => lcm(a, b),
  ([a, b]) => gcd(a, b),
  ([a, b]) => lcm(a, b),
  ([w, h]) => {
    const g = gcd(w, h);
    return (w / g) * (h / g);
  },
  ([n]) => range(1, n).find((k) => isSquare(n * k))!,
  ([n]) => [...new Set(factors(n))].reduce((s, x) => s + x, 0),
  ([n]) => nDiv(n),
  ([g, l, a]) => {
    const b = range(1, l).find((x) => gcd(a, x) === g && lcm(a, x) === l);
    expect(b).toBeDefined();
    return b!;
  },
  ([A, B, r]) => Math.max(...range(r + 1, Math.min(A, B)).filter((d) => A % d === r && B % d === r)),
  ([a, b, c, r]) => range(100, 999).find((x) => x % a === r && x % b === r && x % c === r)!,
  ([w, h]) => {
    const side = range(1, w * h).find((s) => s % w === 0 && s % h === 0)!;
    return (side / w) * (side / h);
  },
  ([ta, tb]) => range(1, tb).find((k) => (ta * k) % tb === 0)!,
  ([P, g]) => {
    const pairs = range(1, P).filter((x) => P % x === 0 && gcd(x, P / x) === g);
    expect(pairs.length).toBeGreaterThan(0);
    const ls = new Set(pairs.map((x) => lcm(x, P / x)));
    expect(ls.size).toBe(1);
    return [...ls][0];
  },
  ([k]) => range(1, 100000).find((n) => nDiv(n) === k)!,
  ([L, M, g]) => range(1, L).filter((n) => gcd(n, M) === g).length,
  ([one, n]) => {
    expect(one).toBe(1);
    let f = BigInt(1);
    for (const i of range(1, n)) f *= BigInt(i);
    let z = 0;
    while (f % TEN === ZERO) {
      z++;
      f /= TEN;
    }
    return z;
  },
  ([p, q, k]) => {
    const cands = range(1, 30).flatMap((a) => range(1, 30).map((b) => p ** a * q ** b)).filter((v) => Number.isSafeInteger(v) && nDivFast(v) === k);
    return Math.min(...cands);
  },
  ([M, L]) => range(1, L).filter((n) => lcm(n, M) === L).length,
];

/** 큰 수의 약수 개수: 소인수분해 지수로 */
function nDivFast(n: number) {
  const f = factors(n);
  return [...new Set(f)].reduce((acc, p) => acc * (f.filter((x) => x === p).length + 1), 1);
}

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): number {
  if (p.answer.kind === "number") return p.answer.value;
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T84 중1 소인수분해 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toBe(check(ints(p.prompt), p));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${p.answer.value}($|[^\\d.])`));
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

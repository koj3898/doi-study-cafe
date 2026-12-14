import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import {
  R,
  W,
  add,
  cmp,
  dec,
  eq,
  evalTex,
  maths,
  mul,
  nums,
  solveLinear,
  sub,
} from "./tex-eval";

const test = loadUnitTest("m.m2.ut.rational-decimals");
if (!test) throw new Error("유리수와 순환소수 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;

/** 점을 찍은 순환소수(예: 0.1\dot{2}3\dot{4})나 유한소수를 정확한 분수로 */
const DEC = /\d+\.(?:\d|\\dot\{\d\})+/g;
function repDec(tex: string): Fraction {
  const [ip, rest] = tex.split(".");
  const toks = [...rest.matchAll(/\\dot\{(\d)\}|(\d)/g)].map((m) => ({
    d: m[1] ?? m[2],
    dot: m[1] !== undefined,
  }));
  const dots = toks.flatMap((t, i) => (t.dot ? [i] : []));
  if (dots.length === 0) return dec(tex);
  expect(dots.length).toBeLessThanOrEqual(2);
  expect(dots.at(-1)).toBe(toks.length - 1); // 순환마디는 맨 끝에 온다
  const nr = toks
    .slice(0, dots[0])
    .map((t) => t.d)
    .join("");
  const rp = toks
    .slice(dots[0])
    .map((t) => t.d)
    .join("");
  if (rp.length > 2) expect(dots.length).toBe(2);
  const frac = R(
    Number(nr + rp) - Number(nr || "0"),
    10 ** nr.length * (10 ** rp.length - 1),
  );
  return add(W(Number(ip)), frac);
}
/** 식 안의 소수를 모두 \frac 로 바꿔 evalTex 가 읽게 한다 */
const texOf = (src: string) =>
  src.replace(DEC, (m) => {
    const [n, d] = repDec(m);
    return `\\frac{${n}}{${d}}`;
  });
const decs = (p: UnitTestProblem) =>
  maths(p.prompt).flatMap((m) => m.match(DEC) ?? []);
const firstMath = (p: UnitTestProblem) => evalTex(texOf(maths(p.prompt)[0]));
const ns = (p: UnitTestProblem) =>
  nums(p.prompt).map((f) => {
    expect(f[1]).toBe(1);
    return f[0];
  });
const kth = (p: UnitTestProblem) => Number(p.prompt.match(/(\d+)번째/)![1]);
/** 분모를 이루는 소인수가 2, 5 뿐인가(정수도 순환소수가 아니다) */
const finite = (f: Fraction) => {
  let d = f[1];
  for (const q of [2, 5]) while (d % q === 0) d /= q;
  return d === 1;
};
/** 소수점 아래 첫째 자리부터 n 자리 */
function digits(f: Fraction, n: number) {
  const out: number[] = [];
  let r = f[0] % f[1];
  for (let i = 0; i < n; i++) {
    r *= 10;
    out.push(Math.floor(r / f[1]));
    r %= f[1];
  }
  return out;
}
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const fracOf = (tex: string, num: string) => {
  const m = tex.match(new RegExp(`\\\\frac\\{${num}\\}\\{([^}]+)\\}`))!;
  return evalTex(m[1]);
};

const pattern: Check[] = [
  (p) => firstMath(p),
  (p) => {
    const ds = digits(firstMath(p), 60);
    const L = range(1, 29).find((l) =>
      range(0, 29).every((i) => ds[i] === ds[i + l]),
    )!;
    expect(ds[0]).not.toBe(0);
    return Number(ds.slice(0, L).join(""));
  },
  (p) => (finite(firstMath(p)) ? 0 : 1),
  (p) => repDec(decs(p)[0]),
  (p) => repDec(decs(p)[0]),
  (p) => {
    const f = firstMath(p);
    expect(f[0] % 2 && f[0] % 5).toBeTruthy();
    return range(1, 20).find((k) => mul(f, W(10 ** k))[1] === 1)!;
  },
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const fins = p.answer.options.map((o) => finite(evalTex(maths(o)[0])));
    expect(fins.filter(Boolean).length).toBe(1);
    return fins.indexOf(true);
  },
  (p) => digits(repDec(decs(p)[0]), kth(p)).at(-1)!,
  (p) => {
    const N = fracOf(maths(p.prompt)[0], "a");
    return range(1, 10000).find((a) => finite(R(a * N[1], N[0])))!;
  },
  (p) => {
    const [, K] = ns(p);
    const N = fracOf(maths(p.prompt)[0], "a")[0];
    return range(1, K).filter((a) => finite(R(a, N))).length;
  },
  (p) => repDec(decs(p)[0]),
  (p) => evalTex(texOf(maths(p.prompt)[0])),
  (p) => {
    const v = repDec(decs(p)[0]);
    return range(1, 1000).find((n) => mul(v, W(n))[1] === 1)!;
  },
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const vals = p.answer.options.map((o) => repDec(maths(o)[0]));
    const big = /가장 큰/.test(p.prompt);
    const best = vals.reduce((b, v) =>
      (big ? cmp(v, b) > 0 : cmp(v, b) < 0) ? v : b,
    );
    expect(vals.filter((v) => eq(v, best)).length).toBe(1);
    return vals.findIndex((v) => eq(v, best));
  },
  (p) => digits(firstMath(p), kth(p)).at(-1)!,
  (p) => {
    const N = fracOf(maths(p.prompt)[0], "a")[0];
    const numer = Number(maths(p.prompt)[1].match(/\\frac\{(\d+)\}\{b\}/)![1]);
    const cands = range(10, 99).filter(
      (a) => finite(R(a, N)) && R(a, N)[0] === numer,
    );
    expect(cands.length).toBeGreaterThan(0);
    const a = /가장 큰 수/.test(p.prompt)
      ? Math.max(...cands)
      : Math.min(...cands);
    return a + R(a, N)[1];
  },
  (p) => solveLinear(texOf(maths(p.prompt)[0]).replace(/ - /g, " − "), "x"),
  (p) => {
    // 분모를 잘못 본 사람은 분자를, 분자를 잘못 본 사람은 분모를 바르게 보았다
    expect(p.prompt.indexOf("분모를 잘못")).toBeLessThan(
      p.prompt.indexOf("분자를 잘못"),
    );
    // 잘못 본 분수도 기약분수라는 조건이 있어야 처음 분수가 하나로 정해진다(Codex 지적)
    expect(p.prompt).toContain("잘못 본 분수도 각각 기약분수");
    const [a, b] = decs(p).map(repDec);
    // 처음 분수 n/d 후보를 모두 따져, 기약분수로 잘못 본 두 결과가 나오는 것이 하나뿐인지 확인
    const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
    const sols = range(1, 300).flatMap((n) =>
      range(1, 300)
        .filter((d) => {
          if (g(n, d) !== 1) return false;
          const dd = (n * a[1]) / a[0]; // 지우가 본 분모
          const nn = (b[0] * d) / b[1]; // 하람이가 본 분자
          return (
            Number.isInteger(dd) &&
            g(n, dd) === 1 &&
            Number.isInteger(nn) &&
            g(nn, d) === 1
          );
        })
        .map((d) => [n, d]),
    );
    expect(sols).toEqual([[a[0], b[1]]]);
    const f = R(a[0], b[1]);
    expect(f).toEqual([a[0], b[1]]); // 기약분수여야 한다
    return f;
  },
  (p) => {
    const [N1, N2] = maths(p.prompt).map((m) => fracOf(m, "x")[0]);
    return range(1, 10000).find((x) => finite(R(x, N1)) && finite(R(x, N2)))!;
  },
  (p) => digits(repDec(decs(p)[0]), kth(p)).reduce((s, d) => s + d, 0),
  (p) => {
    const [S, D] = decs(p).map(repDec);
    const ab = (a: number, b: number) => R(10 * a + b, 99);
    const sols = range(1, 9).flatMap((a) =>
      range(1, a - 1)
        .filter(
          (b) =>
            eq(add(ab(a, b), ab(b, a)), S) && eq(sub(ab(a, b), ab(b, a)), D),
        )
        .map((b) => a * b),
    );
    expect(sols.length).toBe(1);
    return sols[0];
  },
  (p) => {
    const K = fracOf(maths(p.prompt).at(-1)!, "1")[0];
    return range(2, K).filter((n) => finite(R(1, n))).length;
  },
  (p) => {
    const v = repDec(decs(p)[0]);
    return range(10, 99).filter((n) => finite(mul(v, W(n)))).length;
  },
  (p) => {
    const K = ns(p)[0];
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    return range(2, K)
      .filter((b) => finite(R(1, b)))
      .reduce(
        (s, b) => s + range(1, b - 1).filter((a) => gcd(a, b) === 1).length,
        0,
      );
  },
  (p) => {
    const D = Number(p.prompt.match(/분모가 (\d+)/)![1]);
    return range(0, 9).flatMap((a) =>
      range(0, 9).filter((b) => a !== b && R(10 * a + b, 99)[1] === D),
    ).length;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction")
    return R(p.answer.value[0], p.answer.value[1]);
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T94 중2 유리수와 순환소수 단원 평가", () => {
  it("75문항 정답을 문장의 분수·순환소수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      if (p.answer.kind === "choice") expect(actual(p), p.id).toBe(want);
      else
        expect(actual(p), p.id).toEqual(
          typeof want === "number" ? W(want) : want,
        );
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("분수 정답은 기약분수로 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "fraction") continue;
      const [n, d] = p.answer.value;
      expect(R(n, d), p.id).toEqual([n, d]);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number")
        expect(p.solution, p.id).toMatch(
          new RegExp(
            `(^|[^\\d.])${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`,
          ),
        );
      if (p.answer.kind === "fraction")
        expect(p.solution, p.id).toContain(
          `\\frac{${p.answer.value[0]}}{${p.answer.value[1]}}`,
        );
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test))
      expect(grade(problem, correctResponse(problem)).status, problem.id).toBe(
        "correct",
      );
  });

  it("세 회와 기존 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => squash(p.prompt));
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => squash(p.prompt)),
    );
    for (const problem of allProblems(test))
      expect(learned.has(squash(problem.prompt)), problem.id).toBe(false);
  });
});

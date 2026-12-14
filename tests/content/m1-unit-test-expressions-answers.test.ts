import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, dec, div, eq, evalTex, linear, maths, mul, nums, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.expressions");
if (!test) throw new Error("문자의 사용과 식의 계산 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const SAMPLE = { x: 2, y: 3, a: 5, b: 7 };
const num = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options;
};
const only = (xs: number[], id: string) => {
  expect(xs.length, id).toBe(1);
  return xs[0];
};
/** 처음 식과 값이 같은 보기 (문자에 여러 값을 넣어 비교) */
const sameAs = (e: string, p: UnitTestProblem) =>
  only(
    options(p).flatMap((o, i) =>
      [SAMPLE, { x: -3, y: 4, a: 2, b: -5 }].every((env) => eq(evalTex(maths(o)[0] ?? o, env), evalTex(e, env))) ? [i] : [],
    ),
    p.id,
  );
const lin = (e: string) => {
  const l = linear(e);
  expect(l, e).not.toBeNull();
  return l!;
};
const part = (e: string, p: UnitTestProblem) => {
  const [a, b] = lin(e);
  if (p.prompt.includes("x의 계수는")) return a;
  expect(p.prompt).toContain("상수항은");
  return b;
};
/** "x = 3", "a = −2" 처럼 $...$ 안에 적힌 대입값 */
const assigns = (s: string) =>
  Object.fromEntries(
    maths(s)
      .map((m) => m.match(/^([a-z]) = (.+)$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map((m) => [m[1], evalTex(m[2])]),
  );
const target = (s: string) => maths(s).filter((m) => !/^[a-z] = /.test(m));

const SHAPES: Record<string, number> = { 정삼각형: 3, 정사각형: 4, 정오각형: 5, 정육각형: 6 };

const pattern: Check[] = [
  (p) => sameAs(maths(p.prompt)[0], p),
  (p) => sameAs(maths(p.prompt)[0], p),
  (p) => evalTex(target(p.prompt)[0], assigns(p.prompt)),
  (p) => evalTex(target(p.prompt)[0], assigns(p.prompt)),
  (p) => {
    const [a, b] = lin(maths(p.prompt)[0]);
    return add(a, b);
  },
  (p) => part(maths(p.prompt)[0], p),
  (p) => part(maths(p.prompt)[0], p),
  (p) => only(options(p).flatMap((o, i) => (linear(o) && !eq(linear(o)![0], W(0)) ? [i] : [])), p.id),
  (p) => {
    const [n1, n2, paid] = nums(p.prompt).map(num);
    return sameAs(`${paid} - ${n1}a - ${n2}b`, p);
  },
  (p) => part(maths(p.prompt)[0], p),
  (p) => lin(maths(p.prompt)[0])[0],
  (p) => {
    const [base, wrong] = maths(p.prompt);
    return part(`(${wrong}) - 2(${base})`, p);
  },
  (p) => evalTex(target(p.prompt)[0], assigns(p.prompt)),
  (p) => {
    const [A, B, expr] = maths(p.prompt);
    const [, k1, k2] = expr.match(/^(\d+)A - (\d+)B$/)!;
    return part(`${k1}(${A.replace("A = ", "")}) - ${k2}(${B.replace("B = ", "")})`, p);
  },
  (p) => {
    const [rate, price] = nums(p.prompt).map(num);
    return mul(R(100 - rate, 100), W(price));
  },
  (p) => part(maths(p.prompt)[0], p),
  (p) => {
    const shape = Object.keys(SHAPES).find((k) => p.prompt.includes(k))!;
    const [k] = nums(p.prompt).map(num);
    // 도형 k 개를 한 줄로 이어 붙이면 변 (k − 1) 개를 함께 쓴다
    return SHAPES[shape] * k - (k - 1);
  },
  (p) => evalTex(target(p.prompt)[0], assigns(p.prompt)),
  (p) => {
    const [a, b] = lin(maths(p.prompt)[0]);
    return add(a, b);
  },
  (p) => {
    const [w] = maths(p.prompt);
    const [d] = nums(p.prompt).map(num);
    const [a, b] = lin(`2((${w}) + (${w}) - ${d})`);
    return add(a, b);
  },
  (p) => {
    const n = Number(maths(p.prompt)[1].match(/(\d+)x\^\{\d+\}$/)![1]);
    return Array.from({ length: n }, (_, i) => (i + 1) * (i % 2 === 0 ? -1 : 1)).reduce((s, v) => s + v, 0);
  },
  (p) => {
    const m = maths(p.prompt)[0].match(/^\(a - (\d+)\)x\^2 \+ \(b \+ (\d+)\)x - \d+$/)!;
    const [c] = nums(p.prompt).map(num);
    return Number(m[1]) + (c - Number(m[2]));
  },
  (p) => {
    const [ratio, e] = maths(p.prompt);
    const k = evalTex(ratio.replace("\\frac{a}{b} = ", ""));
    return evalTex(e, { a: k, b: 1 });
  },
  (p) => {
    const [x1, v1, x2, v2, x3] = nums(p.prompt);
    const slope = div(sub(v2, v1), sub(x2, x1));
    return add(v1, mul(slope, sub(x3, x1)));
  },
  (p) => {
    const [cond, e] = maths(p.prompt);
    const [, cx, cy] = cond.match(/^(\d+)x - (\d+)y = 0$/)!;
    return evalTex(e, { x: Number(cy), y: Number(cx) });
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction") return R(p.answer.value[0], p.answer.value[1]);
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

const SIGN = "(음수는 부호 버튼 −, 양수는 + 로 답해.)";

describe("T86 중1 문자의 사용과 식의 계산 단원 평가", () => {
  it("75문항 정답을 문장의 식과 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      if (p.answer.kind === "choice") expect(actual(p), p.id).toBe(want);
      else expect(actual(p), p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("부호 버튼이 필요한 문제에는 안내가 있고, 음수가 답인 문제는 모두 부호 버튼을 쓴다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "choice") continue;
      const signed = "signed" in p.answer && p.answer.signed === true;
      expect(p.prompt.includes(SIGN), p.id).toBe(signed);
      const negative = p.answer.kind === "number" ? p.answer.value < 0 : p.answer.kind === "fraction" && p.answer.value[0] < 0;
      if (negative) expect(signed, p.id).toBe(true);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number") {
        const v = String(p.answer.value).replace("-", "−");
        expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${v.replace(".", "\\.")}($|[^\\d.])`));
      } else if (p.answer.kind === "fraction") {
        const [n, d] = p.answer.value;
        expect(p.solution, p.id).toContain(`\\frac{${Math.abs(n)}}{${d}}`);
      }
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

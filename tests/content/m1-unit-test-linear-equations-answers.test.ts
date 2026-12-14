import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, dec, div, eq, evalTex, linear, maths, mul, nums, solveLinear, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.linear-equations");
if (!test) throw new Error("일차방정식 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options.map((o) => maths(o)[0]);
};
const only = (xs: number[], id: string) => {
  expect(xs.length, id).toBe(1);
  return xs[0];
};
const sides = (e: string) => e.split(" = ");
/** 좌변 − 우변 을 x 에 대한 식으로 */
const difference = (e: string) => linear(`(${sides(e)[0]}) - (${sides(e)[1]})`);
const solveFirst: Check = (p) => solveLinear(maths(p.prompt)[0]);
/** 한글 수 낱말 */
const COUNT: Record<string, number> = { 두: 2, 세: 3, 네: 4, 다섯: 5 };
const ORDINAL: Record<string, number> = { 처음: 1, "두 번째": 2, "세 번째": 3, "네 번째": 4 };

const pattern: Check[] = [
  (p) => only(options(p).flatMap((o, i) => (difference(o) && eq(difference(o)![0], W(0)) && eq(difference(o)![1], W(0)) ? [i] : [])), p.id),
  (p) => {
    const k = evalTex(maths(p.prompt)[0].replace("x = ", ""));
    return only(
      options(p).flatMap((o, i) => (eq(evalTex(sides(o)[0], { x: k }), evalTex(sides(o)[1], { x: k })) ? [i] : [])),
      p.id,
    );
  },
  solveFirst,
  solveFirst,
  solveFirst,
  solveFirst,
  solveFirst,
  (p) => only(options(p).flatMap((o, i) => (difference(o) && !eq(difference(o)![0], W(0)) ? [i] : [])), p.id),
  (p) => {
    const [l, r] = sides(maths(p.prompt)[0]);
    const found: number[] = [];
    for (let a = -20; a <= 20; a++)
      for (let b = -20; b <= 20; b++)
        if ([0, 1].every((x) => eq(evalTex(l, { x, a, b }), evalTex(r, { x, a, b })))) found.push(a + b);
    return only(found, p.id);
  },
  (p) => {
    const [assign, e] = maths(p.prompt);
    return solveLinear(e, "a", { x: evalTex(assign.replace("x = ", "")) });
  },
  (p) => {
    const count = COUNT[p.prompt.match(/연속하는 (두|세|네|다섯) /)![1]];
    const step = p.prompt.includes("자연수") ? 1 : 2;
    const [sum] = ns(p);
    return (sum - (step * count * (count - 1)) / 2) / count;
  },
  (p) => {
    const [mother, son, k] = ns(p);
    return (mother - k * son) / (k - 1);
  },
  (p) => {
    const [a, rest, b, short] = ns(p);
    return (rest + short) / (b - a);
  },
  (p) => {
    const [perimeter, d] = ns(p);
    return (perimeter / 2 + d) / 2;
  },
  (p) => {
    const [first, second] = maths(p.prompt);
    return solveLinear(second, "a", { x: solveLinear(first) });
  },
  (p) => {
    const [km, a, b] = nums(p.prompt);
    return div(mul(km, W(1000)), add(a, b));
  },
  (p) => {
    const [a, t, b] = ns(p);
    return (a * t) / (b - a);
  },
  (p) => {
    const [x, y] = ns(p);
    return div(W(1), add(R(1, x), R(1, y)));
  },
  (p) => {
    const [r, c, s] = ns(p);
    return div(W(c * 100), W(r - s));
  },
  (p) => {
    const [a, m, b] = ns(p);
    return sub(R(m * a, b), W(m));
  },
  (p) => {
    const [v, tunnel, t] = ns(p);
    return v * t - tunnel;
  },
  (p) => {
    const [s, m] = ns(p);
    const found: number[] = [];
    for (let t = 1; t <= 9; t++) for (let u = 0; u <= 9; u++) if (t + u === s && 10 * u + t - (10 * t + u) === m) found.push(10 * t + u);
    return only(found, p.id);
  },
  (p) => {
    const [round, a, b] = ns(p);
    const k = ORDINAL[Object.keys(ORDINAL).find((o) => p.prompt.includes(`${o}로 만나는`))!];
    return div(W(k * round), W(a + b));
  },
  (p) => {
    const [e, assign] = maths(p.prompt);
    return solveLinear(e, "a", { x: evalTex(assign.replace("x = ", "")) });
  },
  (p) => {
    const [a, b, t] = ns(p);
    return div(sub(W(1), R(t, a)), add(R(1, a), R(1, b)));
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

describe("T87 중1 일차방정식 단원 평가", () => {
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

  it("활용 문제의 답은 양수이고, 음수가 답일 수 있는 문제만 부호 버튼을 쓴다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "choice") continue;
      const signed = "signed" in p.answer && p.answer.signed === true;
      expect(p.prompt.includes(SIGN), p.id).toBe(signed);
      const value = p.answer.kind === "number" ? p.answer.value : p.answer.kind === "fraction" ? p.answer.value[0] : 0;
      if (!signed) expect(value, p.id).toBeGreaterThan(0);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number") {
        const v = String(p.answer.value).replace("-", "−");
        expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${v.replace(".", "\\.")}($|[^\\d.])`));
      } else if (p.answer.kind === "fraction") {
        const [num, den] = p.answer.value;
        expect(p.solution, p.id).toContain(`\\frac{${Math.abs(num)}}{${den}}`);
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

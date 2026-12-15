import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, dec, div, eq, evalTex, maths, sub } from "./tex-eval";

const test = loadUnitTest("m.m2.ut.expression-calc");
if (!test) throw new Error("식의 계산 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;

const PTS = [
  { x: 2, y: 3, a: 5, b: 7 },
  { x: 3, y: -2, a: -4, b: 3 },
  { x: -5, y: 4, a: 2, b: -3 },
  { x: 7, y: 5, a: 3, b: 11 },
];
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sides = (tex: string) => {
  const [l, r] = tex.split(" = ");
  expect(r, tex).toBeDefined();
  return [l, r] as const;
};

/** lhs = rhs 가 항등식이 되는 k 를 여러 점에서 구하고, 모든 점에서 같은지 확인한다(rhs 는 k 에 대해 일차). */
function solveK(lhs: string, rhs: string): Fraction {
  const ks = PTS.map((pt) => {
    const L = evalTex(lhs, pt);
    const f0 = sub(L, evalTex(rhs, { ...pt, k: 0 }));
    const f1 = sub(L, evalTex(rhs, { ...pt, k: 1 }));
    expect(eq(f0, f1)).toBe(false);
    return div(f0, sub(f0, f1));
  });
  for (const k of ks) expect(k).toEqual(ks[0]);
  return ks[0];
}
/** □ 에 0~39 를 넣어 등식이 맞는 수가 하나뿐인지 */
function box(tex: string): number {
  const [l, r] = sides(tex);
  const pts = [
    { x: 2, y: 2, a: 2 },
    { x: 3, y: 3, a: 3 },
  ];
  const sols = range(0, 39).filter((n) =>
    pts.every((pt) =>
      eq(
        evalTex(l.replace("□", String(n)), pt),
        evalTex(r.replace("□", String(n)), pt),
      ),
    ),
  );
  expect(sols.length, tex).toBe(1);
  return sols[0];
}
const first = (p: UnitTestProblem) => maths(p.prompt)[0];
const kq: Check = (p) => solveK(...sides(first(p)));
const bq: Check = (p) => box(first(p));
/** 2^{10} \times 5^{12} \times 3^2 같은 곱을 정확한 큰 수로 */
const big = (tex: string) =>
  tex
    .split("\\times")
    .map((t) => t.trim().match(/^(\d+)(?:\^\{?(\d+)\}?)?$/)!)
    .reduce((acc, m) => acc * BigInt(m[1]) ** BigInt(m[2] ?? "1"), BigInt(1));

const pattern: Check[] = [
  bq,
  bq,
  kq,
  kq,
  kq,
  kq,
  kq,
  kq,
  bq,
  bq,
  bq,
  kq,
  kq,
  (p) => {
    const [a, b, e, r] = maths(p.prompt);
    const A = sides(a)[1];
    const B = sides(b)[1];
    return solveK(e.replace(/A/g, `(${A})`).replace(/B/g, `(${B})`), r);
  },
  (p) => {
    const [Q, Wr, Rt] = maths(p.prompt);
    // 더해야 할 것을 뺐다면 어떤 식 = W + Q, 바른 결과 = W + 2Q. 빼야 할 것을 더했다면 반대.
    const addRight = /더해야 할 것을 잘못하여 뺐더니/.test(p.prompt);
    expect(addRight || /빼야 할 것을 잘못하여 더했더니/.test(p.prompt)).toBe(
      true,
    );
    const op = addRight ? "+" : "-";
    return solveK(`(${Wr}) ${op} (${Q}) ${op} (${Q})`, Rt);
  },
  (p) => String(big(first(p))).length,
  (p) => {
    const [w, l, V, h] = maths(p.prompt);
    return solveK(V, `(${w})(${l})(${h})`);
  },
  (p) => {
    const env = Object.fromEntries(
      [...p.prompt.split("$")[0].matchAll(/([a-z]) = (−?\d+)/g)].map((m) => [
        m[1],
        Number(m[2].replace("−", "-")),
      ]),
    );
    expect(Object.keys(env).length).toBe(2);
    return evalTex(first(p), env);
  },
  (p) => {
    const [e, r] = sides(first(p));
    expect(r).toBe("ax + by");
    return add(evalTex(e, { x: 1, y: 0 }), evalTex(e, { x: 0, y: 1 }));
  },
  (p) => {
    const [D, Wr, Rt] = maths(p.prompt);
    expect(p.prompt).toMatch(/나누어야 할 것을 잘못하여 곱했더니/);
    return solveK(`(${Wr}) \\div (${D}) \\div (${D})`, Rt);
  },
  (p) => {
    const [l, r] = sides(first(p));
    const sols = range(0, 29).filter((x) => eq(evalTex(l, { x }), evalTex(r)));
    expect(sols.length).toBe(1);
    return sols[0];
  },
  bq,
  (p) => {
    const [l, r] = sides(first(p));
    const pts = [
      { x: 2, y: 1 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ];
    const sols = range(1, 6).flatMap((a) =>
      range(1, 6)
        .filter((b) =>
          pts.every((pt) => eq(evalTex(l, { ...pt, a, b }), evalTex(r, pt))),
        )
        .map((b) => a + b),
    );
    expect(sols.length).toBe(1);
    return sols[0];
  },
  (p) => {
    const [, base, n] = first(p).match(/^(\d+)\^\{(\d+)\}$/)!;
    let d = BigInt(1);
    for (let i = 0; i < Number(n); i++) d = (d * BigInt(base)) % BigInt(10);
    return Number(d);
  },
  (p) => {
    const v = String(big(first(p)));
    return v.length + [...v].reduce((s, c) => s + Number(c), 0);
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction")
    return R(p.answer.value[0], p.answer.value[1]);
  throw new Error(`${p.id} 정답 형식`);
}

describe("T95 중2 식의 계산 단원 평가", () => {
  it("75문항 정답을 문장의 식으로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      expect(actual(p), p.id).toEqual(
        typeof want === "number" ? W(want) : want,
      );
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("음수가 될 수 있는 k·식의 값 문제에는 부호 입력 안내가 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "number") continue;
      if (p.answer.value < 0) expect(p.answer.signed, p.id).toBe(true);
      if (p.answer.signed)
        expect(p.prompt, p.id).toContain(
          "(음수는 부호 버튼 −, 양수는 + 로 답해.)",
        );
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number")
        expect(p.solution, p.id).toMatch(
          new RegExp(
            `(^|[^\\d.])${String(p.answer.value).replace("-", "−?-?")}($|[^\\d.])`,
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

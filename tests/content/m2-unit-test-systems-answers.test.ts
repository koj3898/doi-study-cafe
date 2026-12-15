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
  dec,
  div,
  eq,
  evalTex,
  maths,
  mul,
  neg,
  sub,
  type Env,
} from "./tex-eval";

const test = loadUnitTest("m.m2.ut.systems");
if (!test) throw new Error("연립일차방정식 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
type Lin = [Fraction, Fraction, Fraction]; // a·u + b·v = c

/** 등식을 두 문자 u, v 에 대한 일차식 a·u + b·v = c 로 (나머지 문자는 env) */
function lin(equation: string, u = "x", v = "y", env: Env = {}): Lin {
  const [l, r] = equation.split(" = ");
  const f = (a: number, b: number) =>
    sub(
      evalTex(l, { ...env, [u]: a, [v]: b }),
      evalTex(r, { ...env, [u]: a, [v]: b }),
    );
  const c0 = f(0, 0);
  // 정말 일차식인지 한 점 더 확인
  const [a, b] = [sub(f(1, 0), c0), sub(f(0, 1), c0)];
  expect(f(2, 3)).toEqual(add(add(mul(a, W(2)), mul(b, W(3))), c0));
  return [a, b, neg(c0)];
}
const det = (p: Lin, q: Lin) => sub(mul(p[0], q[1]), mul(q[0], p[1]));
function solve2(
  e1: string,
  e2: string,
  u = "x",
  v = "y",
  env: Env = {},
): [Fraction, Fraction] {
  const p = lin(e1, u, v, env);
  const q = lin(e2, u, v, env);
  const d = det(p, q);
  expect(d[0]).not.toBe(0);
  return [
    div(sub(mul(p[2], q[1]), mul(q[2], p[1])), d),
    div(sub(mul(p[0], q[2]), mul(q[0], p[2])), d),
  ];
}
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const signed = (s: string) => Number(s.replace("−", "-"));
const satisfies = (
  e: string,
  x: number | Fraction,
  y: number | Fraction,
  env: Env = {},
) => {
  const [a, b, c] = lin(e, "x", "y", env);
  return eq(
    add(
      mul(a, typeof x === "number" ? W(x) : x),
      mul(b, typeof y === "number" ? W(y) : y),
    ),
    c,
  );
};
const ASK: Record<string, (x: Fraction, y: Fraction) => Fraction> = {
  x: (x) => x,
  y: (_, y) => y,
  "x + y": (x, y) => add(x, y),
  "x - y": (x, y) => sub(x, y),
  xy: (x, y) => mul(x, y),
};
const askOf = (p: UnitTestProblem) =>
  ASK[p.prompt.match(/해에서 (.+?)의 값/)![1]];
const sq: Check = (p) => {
  const [e1, e2] = maths(p.prompt);
  return askOf(p)(...solve2(e1, e2));
};
/** 자연수 해 (x, y): x 를 1 부터 차례로 넣어 y 가 자연수인 것을 모은다 */
function natSols(e: string): [number, number][] {
  const [a, b, c] = lin(e);
  return range(1, 999).flatMap((x) => {
    const y = div(sub(c, mul(a, W(x))), b);
    return y[1] === 1 && y[0] >= 1 ? [[x, y[0]] as [number, number]] : [];
  });
}

const pattern: Check[] = [
  (p) => natSols(maths(p.prompt)[0]).length,
  (p) => {
    const [, x, y] = p.prompt.match(/순서쌍 \((−?\d+), (−?\d+)\)/)!;
    const cands = range(-50, 50).filter((a) =>
      satisfies(maths(p.prompt)[0], signed(x), signed(y), { a }),
    );
    expect(cands.length).toBe(1);
    return cands[0];
  },
  sq,
  sq,
  sq,
  (p) => {
    const tot = n1(p.prompt, /모두 (\d+)(?:마리|대)이고/);
    const sum = n1(p.prompt, /모두 (\d+)개야/);
    const [l1, l2] = /바퀴/.test(p.prompt) ? [2, 3] : [2, 4];
    const ok = range(0, tot).filter((k) => l1 * (tot - k) + l2 * k === sum);
    expect(ok.length).toBe(1);
    return ok[0];
  },
  (p) => {
    const sum = n1(p.prompt, /합은 (\d+)이고/);
    const [, m, off] = p.prompt
      .match(/작은 수의 (\d+)배보다 (\d+) 작아/)!
      .map(Number);
    const ok = range(1, sum - 1).filter(
      (s) => sum - s === m * s - off && sum - s > s,
    );
    expect(ok.length).toBe(1);
    return sum - ok[0];
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const a = lin(e1);
    const b = lin(e2);
    if (det(a, b)[0] !== 0) return 0;
    const consistent =
      eq(mul(a[0], b[2]), mul(b[0], a[2])) &&
      eq(mul(a[1], b[2]), mul(b[1], a[2]));
    return consistent ? 1 : 2;
  },
  sq,
  sq,
  sq,
  (p) => {
    const [a, b, c] = maths(p.prompt)[0].split(" = ");
    return askOf(p)(...solve2(`${a} = ${c}`, `${b} = ${c}`));
  },
  (p) => {
    const [f1, g1, f2, g2] = maths(p.prompt);
    const [x, y] = solve2(f1, f2);
    const a = range(-50, 50).filter((k) => satisfies(g1, x, y, { a: k }));
    const b = range(-50, 50).filter((k) => satisfies(g2, x, y, { b: k }));
    expect([a.length, b.length]).toEqual([1, 1]);
    return a[0] + b[0];
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const [, x, y] = p.prompt.match(/해가 x = (−?\d+), y = (−?\d+)일 때/)!;
    const [a, b] = solve2(e1, e2, "a", "b", { x: signed(x), y: signed(y) });
    return add(a, b);
  },
  (p) => {
    const m = p.prompt.match(
      /(\S+) (\d+)개와 (\S+) (\d+)개는 (\d+)원, \S+ (\d+)개와 \S+ (\d+)개는 (\d+)원이야\. (\S+) 한 개/,
    )!;
    const [a, b] = solve2(
      `${m[2]}x + ${m[4]}y = ${m[5]}`,
      `${m[6]}x + ${m[7]}y = ${m[8]}`,
    );
    expect([m[1], m[3]]).toContain(m[9]);
    return m[9] === m[1] ? a : b;
  },
  (p) => {
    const sum = n1(p.prompt, /합이 (\d+)인/);
    const diff = n1(p.prompt, /처음 수보다 (\d+) 커/);
    const ok = range(10, 99).filter(
      (n) =>
        Math.floor(n / 10) + (n % 10) === sum &&
        (n % 10) * 10 + Math.floor(n / 10) - n === diff,
    );
    expect(ok.length).toBe(1);
    return ok[0];
  },
  (p) => {
    const D = n1(p.prompt, /^(\d+) km/);
    const [va, vb] = [...p.prompt.matchAll(/시속 (\d+) km/g)].map((m) =>
      Number(m[1]),
    );
    const T = n1(p.prompt, /모두 (\d+)시간/);
    return solve2(
      `x + y = ${D}`,
      `\\frac{x}{${va}} + \\frac{y}{${vb}} = ${T}`,
    )[0];
  },
  (p) => {
    const [pa, pb, pt] = [...p.prompt.matchAll(/(\d+) %/g)].map((m) =>
      Number(m[1]),
    );
    const m = n1(p.prompt, /소금물 (\d+) g/);
    return solve2(`x + y = ${m}`, `${pa}x + ${pb}y = ${pt * m}`)[0];
  },
  (p) => {
    const N = n1(p.prompt, /작년 학생은 (\d+)명/);
    const up = n1(p.prompt, /남학생은 (\d+) % 늘고/);
    const down = n1(p.prompt, /여학생은 (\d+) % 줄어서/);
    const inc = n1(p.prompt, /전체가 (\d+)명 늘었어/);
    const [m, f] = solve2(`x + y = ${N}`, `${up}x - ${down}y = ${100 * inc}`);
    return /올해 남학생/.test(p.prompt)
      ? mul(m, R(100 + up, 100))
      : mul(f, R(100 - down, 100));
  },
  (p) => {
    const T = n1(p.prompt, /함께 하면 (\d+)일/);
    const a = n1(p.prompt, /A가 (\d+)일 동안/);
    const b = n1(p.prompt, /B가 (\d+)일 동안/);
    const [ra] = solve2(`${T}x + ${T}y = 1`, `${a}x + ${b}y = 1`);
    return div(W(1), ra);
  },
  (p) => {
    const L = n1(p.prompt, /둘레가 (\d+) m/);
    const ta = n1(p.prompt, /반대 방향으로 동시에 출발하면 (\d+)분/);
    const tb = n1(p.prompt, /같은 방향으로 출발하면 (\d+)분/);
    return solve2(`${ta}x + ${ta}y = ${L}`, `${tb}x - ${tb}y = ${L}`)[0];
  },
  (p) => {
    const k = n1(p.prompt, /나이의 (\d+)배이고/);
    const yrs = n1(p.prompt, /(\d+)년 뒤에는/);
    const k2 = n1(p.prompt, /뒤에는 (\d+)배가/);
    return solve2(`x = ${k}y`, `x + ${yrs} = ${k2}(y + ${yrs})`)[0];
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const sols: number[] = [];
    for (const a of range(-30, 30))
      for (const b of range(-30, 30)) {
        const P = lin(e1, "x", "y", { a, b });
        const Q = lin(e2, "x", "y", { a, b });
        if (
          det(P, Q)[0] === 0 &&
          eq(mul(P[0], Q[2]), mul(Q[0], P[2])) &&
          eq(mul(P[1], Q[2]), mul(Q[1], P[2]))
        )
          sols.push(a + b);
      }
    expect(sols.length).toBe(1);
    return sols[0];
  },
  (p) => {
    const sums = natSols(maths(p.prompt)[0]).map(([x, y]) => x + y);
    return /가장 큰 값/.test(p.prompt) ? Math.max(...sums) : Math.min(...sums);
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const prods: number[] = [];
    for (const z of range(1, 199)) {
      const [x, y] = solve2(
        e1.replace("z", `(${z})`),
        e2.replace("z", `(${z})`),
      );
      if (x[1] === 1 && y[1] === 1 && x[0] >= 1 && y[0] >= 1)
        prods.push(x[0] * y[0] * z);
    }
    return Math.max(...prods);
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T97 중2 연립일차방정식 단원 평가", () => {
  it("75문항 정답을 문장의 방정식과 수로 정확히 다시 계산한다", () => {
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

  it("음수 답에는 부호 입력 안내가 있다", () => {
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
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(
        new RegExp(
          `(^|[^\\d.])${String(p.answer.value).replace("-", "−")}($|[^\\d.])`,
        ),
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

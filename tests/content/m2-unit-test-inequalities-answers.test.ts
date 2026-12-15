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
  div,
  eq,
  evalTex,
  maths,
  neg,
  sub,
  type Env,
} from "./tex-eval";

const test = loadUnitTest("m.m2.ut.inequalities");
if (!test) throw new Error("일차부등식 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
type Rel = "<" | ">" | "\\le" | "\\ge";
const RELS: Rel[] = ["\\le", "\\ge", "<", ">"];
const FLIP: Record<Rel, Rel> = {
  "<": ">",
  ">": "<",
  "\\le": "\\ge",
  "\\ge": "\\le",
};

function split(ineq: string): [string, Rel, string] {
  for (const r of RELS) {
    const parts = ineq.split(` ${r} `);
    if (parts.length === 2) return [parts[0], r, parts[1]];
  }
  throw new Error(`부등식 아님: ${ineq}`);
}
const test2 = (a: Fraction, r: Rel, b: Fraction) => {
  const c = cmp(a, b);
  return r === "<" ? c < 0 : r === ">" ? c > 0 : r === "\\le" ? c <= 0 : c >= 0;
};
const holds = (ineq: string, env: Env) => {
  const [l, r, rr] = split(ineq);
  return test2(evalTex(l, env), r, evalTex(rr, env));
};
/** 일차부등식의 해: x (부등호) 경계값. x 의 계수가 0 이면 null */
function solve(ineq: string, env: Env = {}): [Rel, Fraction] | null {
  const [l, r, rr] = split(ineq);
  const f = (x: number) =>
    sub(evalTex(l, { ...env, x }), evalTex(rr, { ...env, x }));
  const c = sub(f(1), f(0));
  if (c[0] === 0) return null;
  return [c[0] > 0 ? r : FLIP[r], neg(div(f(0), c))];
}
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const all = (s: string, re: RegExp) =>
  [...s.matchAll(re)].map((m) => Number(m[1]));
const signedNum = (s: string) => Number(s.replace("−", "-"));

const kform: Check = (p) => {
  const [q, form] = maths(p.prompt);
  const sol = solve(q)!;
  const [, r] = split(form);
  expect(r, p.id).toBe(sol[0]);
  return sol[1];
};

const pattern: Check[] = [
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    const want: Rel = /크지 않다/.test(p.prompt)
      ? "\\le"
      : /작지 않다/.test(p.prompt)
        ? "\\ge"
        : /보다 크다/.test(p.prompt)
          ? ">"
          : "<";
    const rels = p.answer.options.map((o) => split(maths(o)[0])[1]);
    expect(rels.filter((r) => r === want).length).toBe(1);
    expect(
      new Set(p.answer.options.map((o) => split(maths(o)[0])[0])).size,
    ).toBe(1);
    return rels.indexOf(want);
  },
  (p) => {
    if (p.answer.kind !== "choice") throw new Error(p.id);
    expect(maths(p.prompt)[0]).toBe("a < b");
    const pairs: [number, number][] = [
      [1, 2],
      [-3, -1],
      [-2, 5],
      [0.5, 3],
    ];
    const truth = p.answer.options.map((o) =>
      pairs.every(([a, b]) =>
        holds(maths(o)[0], { a: dec(String(a)), b: W(b) }),
      ),
    );
    const want = !/않은/.test(p.prompt);
    expect(truth.filter((t) => t === want).length).toBe(1);
    return truth.indexOf(want);
  },
  kform,
  kform,
  kform,
  (p) => {
    const set = p.prompt
      .match(/x의 값이 (.+?)일 때/)![1]
      .split(", ")
      .map(signedNum);
    return set.filter((x) => holds(maths(p.prompt)[0], { x })).length;
  },
  (p) => {
    const sols = range(1, 999).filter((x) => holds(maths(p.prompt)[0], { x }));
    expect(sols.at(-1)).toBeLessThan(999);
    return sols.length;
  },
  (p) => {
    const [cond, form, e] = [
      maths(p.prompt)[0],
      maths(p.prompt)[2],
      maths(p.prompt)[1],
    ];
    const m = cond.match(/^(\S+) (<|\\le) x (<|\\le) (\S+)$/)!;
    const lo = evalTex(m[1]);
    const hi = evalTex(m[4]);
    const ends = [
      { v: evalTex(e, { x: lo }), inc: m[2] === "\\le" },
      { v: evalTex(e, { x: hi }), inc: m[3] === "\\le" },
    ].sort((u, v) => cmp(u.v, v.v));
    const f = form.match(/^a (<|\\le) (.+) (<|\\le) b$/)!;
    expect(f[2]).toBe(e);
    expect(f[1] === "\\le").toBe(ends[0].inc);
    expect(f[3] === "\\le").toBe(ends[1].inc);
    return add(ends[0].v, ends[1].v);
  },
  kform,
  kform,
  (p) => {
    const ints = range(-200, 200).filter((x) =>
      holds(maths(p.prompt)[0], { x }),
    );
    expect(ints[0] === -200 || ints.at(-1) === 200).toBe(true); // 한쪽으로 열린 해
    return /가장 작은/.test(p.prompt) ? ints[0] : ints.at(-1)!;
  },
  (p) => {
    const v = W(signedNum(p.prompt.match(/수가 (−?\d+)일 때/)![1]));
    const big = /가장 큰 수가/.test(p.prompt);
    const cands = range(-50, 50).filter((a) => {
      const s = solve(maths(p.prompt)[0], { a });
      return s !== null && s[0] === (big ? "\\le" : "\\ge") && eq(s[1], v);
    });
    expect(cands.length).toBe(1);
    return cands[0];
  },
  (p) => {
    const [q1, q2] = maths(p.prompt);
    const target = solve(q1)!;
    const cands = range(-50, 50).filter((a) => {
      const s = solve(q2, { a });
      return s !== null && s[0] === target[0] && eq(s[1], target[1]);
    });
    expect(cands.length).toBe(1);
    return cands[0];
  },
  (p) => {
    const [pa, pb] = all(p.prompt, /한 개에 (\d+)원/g);
    const n = n1(p.prompt, /합해서 (\d+)개/);
    const budget = n1(p.prompt, /전체 가격이 (\d+)원 이하/);
    return Math.max(
      ...range(0, n).filter((x) => pa * x + pb * (n - x) <= budget),
    );
  },
  (p) => {
    const scores = all(p.prompt, /(\d+)점(?:,|이야)/g);
    const k = n1(p.prompt, /다음 시험까지 (\d+)번/);
    expect(scores.length).toBe(k - 1);
    const avg = n1(p.prompt, /평균이 (\d+)점 이상/);
    return range(0, 100).find(
      (x) => cmp(R(scores.reduce((s, v) => s + v, 0) + x, k), W(avg)) >= 0,
    )!;
  },
  (p) => {
    const [A, B] = all(p.prompt, /기본요금 (\d+)원/g);
    const [a, b] = all(p.prompt, /분마다 (\d+)원/g);
    return range(1, 100000).find((x) => B + b * x < A + a * x)!;
  },
  (p) => {
    const [up, down] = all(p.prompt, /시속 (\d+) km/g);
    const tm = p.prompt.match(/전체 (\d+)시간(?: (\d+)분)? 이내/)!;
    const rest = p.prompt.match(/(\d+)분 쉬고/);
    const avail = sub(
      add(W(Number(tm[1])), R(Number(tm[2] ?? 0), 60)),
      R(Number(rest?.[1] ?? 0), 60),
    );
    return div(avail, add(R(1, up), R(1, down)));
  },
  (p) => {
    const pct = n1(p.prompt, /농도가 (\d+) %인/);
    const m = n1(p.prompt, /소금물 (\d+) g/);
    const t = n1(p.prompt, /농도를 (\d+) %/);
    const salt = R(pct * m, 100);
    const target = R(t, 100);
    if (/소금을 더 넣어/.test(p.prompt))
      return range(0, 9999).find(
        (s) => cmp(div(add(salt, W(s)), W(m + s)), target) >= 0,
      )!;
    if (/물을 더 넣어/.test(p.prompt))
      return range(0, 9999).find((w) => cmp(div(salt, W(m + w)), target) <= 0)!;
    expect(p.prompt).toMatch(/증발/);
    return range(0, m - 1).find((w) => cmp(div(salt, W(m - w)), target) >= 0)!;
  },
  (p) => {
    const one = n1(p.prompt, /입장료는 한 명에 (\d+)원/);
    const [, N, grp] = p.prompt
      .match(/(\d+)명 단체는 한 명에 (\d+)원/)!
      .map(Number);
    return range(1, N - 1).find((x) => one * x > grp * N)!;
  },
  (p) => {
    const [lo, hi] = all(p.prompt, /(\d+)보다/g);
    const odd = /세 홀수/.test(p.prompt);
    const sols = range(0, 400).filter(
      (x) => x % 2 === (odd ? 1 : 0) && lo < 3 * x + 6 && 3 * x + 6 < hi,
    );
    expect(sols.length).toBe(1);
    return sols[0] + 4;
  },
  (p) => {
    const [q, sol] = maths(p.prompt);
    const [, r, v] = split(sol);
    const cands = range(-50, 50).filter((a) => {
      const s = solve(q, { a });
      return s !== null && s[0] === r && eq(s[1], evalTex(v));
    });
    expect(cands.length).toBe(1);
    return cands[0];
  },
  (p) => {
    const N = n1(p.prompt, /자연수가 (\d+)개뿐/);
    // a 마다 부등식을 풀어 해가 x ≤ b(또는 x < b) 꼴일 때 그 안의 자연수를 센다
    const countNat = (a: number) => {
      const s = solve(maths(p.prompt)[0], { a })!;
      expect(["<", "\\le"]).toContain(s[0]);
      const fl = Math.floor(s[1][0] / s[1][1]);
      const top = s[0] === "<" && s[1][0] % s[1][1] === 0 ? fl - 1 : fl;
      // 경계 근처를 직접 대입해 셈이 맞는지 확인
      if (top >= 1) expect(holds(maths(p.prompt)[0], { x: top, a })).toBe(true);
      expect(holds(maths(p.prompt)[0], { x: Math.max(top, 0) + 1, a })).toBe(
        false,
      );
      return Math.max(top, 0);
    };
    const good = range(1, 199).filter((a) => countNat(a) === N);
    return good.reduce((s, a) => s + a, 0);
  },
  (p) => {
    const [A, B] = all(p.prompt, /(?:형은|동생은) (\d+)원을?/g);
    const [a, b] = all(p.prompt, /매달 (\d+)원/g);
    const mul = n1(p.prompt, /(\d+)배보다/);
    return range(1, 999).find((n) => A + a * n < mul * (B + b * n))!;
  },
  (p) => {
    const [q, form] = maths(p.prompt);
    const N = n1(p.prompt, /자연수가 (\d+)개뿐/);
    // 해를 x < m·a + n 꼴로 정리한다
    const [l, r, rr] = split(q);
    expect(["<", ">"]).toContain(r);
    const sgn = r === "<" ? 1 : -1;
    const g = (x: number, a: number) => {
      const v = sub(evalTex(l, { x, a }), evalTex(rr, { x, a }));
      return sgn > 0 ? v : neg(v);
    };
    const cx = sub(g(1, 0), g(0, 0));
    const ca = sub(g(0, 1), g(0, 0));
    expect(cx[0]).toBeGreaterThan(0);
    const m = neg(div(ca, cx));
    const n = neg(div(g(0, 0), cx));
    // N < m·a + n ≤ N + 1
    const e1 = div(sub(W(N), n), m);
    const e2 = div(sub(W(N + 1), n), m);
    const [p0, q0] = m[0] > 0 ? [e1, e2] : [e2, e1];
    expect(form).toBe(m[0] > 0 ? "p < a \\le q" : "p \\le a < q");
    return add(p0, q0);
  },
  (p) => {
    const m = p.prompt.match(
      /(\d+)개씩 나누어 주면 (\d+)개가 남고, (\d+)개씩 나누어 주면 마지막 한 학생만 (\d+)개 이상 (\d+)개 (이하|미만)/,
    )!;
    const [a, rem, b, lo, hi] = m.slice(1, 6).map(Number);
    const ok = range(2, 300).filter((n) => {
      const last = a * n + rem - b * (n - 1);
      return lo <= last && (m[6] === "이하" ? last <= hi : last < hi);
    });
    expect(ok.length).toBeGreaterThan(0);
    return a * Math.max(...ok) + rem;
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

describe("T96 중2 일차부등식 단원 평가", () => {
  it("75문항 정답을 문장의 부등식과 수로 정확히 다시 계산한다", () => {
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
      if (!p.solution) continue;
      if (p.answer.kind === "number")
        expect(p.solution, p.id).toMatch(
          new RegExp(
            `(^|[^\\d.])${String(p.answer.value).replace("-", "−").replace(".", "\\.")}($|[^\\d.])`,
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

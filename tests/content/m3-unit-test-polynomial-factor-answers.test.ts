import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { eq, evalTex, type Env } from "./tex-eval";
import { coefInt, coefs } from "./poly-coef";
import { nearInt } from "./real-eval";

const test = loadUnitTest("m.m3.ut.polynomial-factor");
if (!test) throw new Error("다항식의 곱셈과 인수분해 단원 평가 없음");

/**
 * 식은 x 에 0, 1, 2, … 를 넣어 계수를 정확히 되살리고(전개), 인수분해는 항등식이 되는 정수를 모두 대입해 찾는다.
 * 조건을 만족하는 수·순서쌍은 모든 경우를 세고, x + 1/x 꼴은 실제 x 를 구해 계산한다.
 */
type Check = (p: UnitTestProblem) => number;
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const m0 = (p: UnitTestProblem) => maths(p.prompt)[0];
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const isSq = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
const V = (tex: string, env: Env = {}) => {
  const f = evalTex(tex, env);
  if (f[1] !== 1) throw new Error(`정수 아님: ${tex}`);
  return f[0];
};
const XY = range(0, 5).map((x) => [x, ((3 * x + 1) % 7) - 2]);
const holds = (eqTex: string, env: Env) => {
  const [l, r] = eqTex.split(" = ");
  return XY.every(([x, y]) =>
    eq(evalTex(l, { ...env, x, y }), evalTex(r, { ...env, x, y })),
  );
};
function ident(eqTex: string, names: string[], lo = -30, hi = 30) {
  const hits: number[][] = [];
  const rec = (k: number, env: Record<string, number>) => {
    if (k === names.length) {
      if (holds(eqTex, env)) hits.push(names.map((n) => env[n]));
      return;
    }
    for (const v of range(lo, hi)) rec(k + 1, { ...env, [names[k]]: v });
  };
  rec(0, {});
  return hits;
}
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const pairs = (f: (a: number, b: number) => boolean, lo = -60, hi = 60) =>
  range(lo, hi).flatMap((a) =>
    range(lo, hi)
      .filter((b) => f(a, b))
      .map((b) => [a, b]),
  );
/** 좌변을 전개해 x 의 계수(k 차)를 읽는다 */
const lhsCoef = (p: UnitTestProblem, k: number) =>
  coefInt(m0(p).split(" = ")[0], k);

const pattern: Check[] = [
  // 기본
  (p) => coefInt(m0(p), 1),
  (p) => coefInt(m0(p), 1),
  (p) => lhsCoef(p, 1) + lhsCoef(p, 0),
  (p) => -lhsCoef(p, 0),
  (p) =>
    only(
      ident(m0(p), ["a", "b"])
        .filter(([a, b]) => a < b)
        .map(([a, b]) => b - a),
    ),
  (p) =>
    only(
      ident(m0(p), ["a"])
        .filter(([a]) => a > 0)
        .map(([a]) => a),
    ),
  (p) =>
    only(
      range(-60, 60)
        .filter((h) => holds(`${m0(p)} = (x + h)^2`, { k: h * h, h }))
        .map((h) => h * h),
    ),
  (p) => only(ident(m0(p), ["a"]).map(([a]) => a)),
  // 응용
  (p) => {
    const c = coefs(m0(p));
    expect(c.length, p.id).toBe(2);
    expect(c[1][0], p.id).not.toBe(0);
    return V("s + t", { s: c[1], t: c[0] });
  },
  (p) => V(m0(p)),
  (p) => {
    const s = n1(p.prompt, /a \+ b = (\d+)/);
    const t = n1(p.prompt, /ab = (\d+)/);
    return only(
      pairs((a, b) => a + b === s && a * b === t).map(
        ([a, b]) => a * a + b * b,
      ),
    );
  },
  (p) => only(ident(m0(p), ["a", "b"]).map(([a, b]) => a + b)),
  (p) => {
    const N = n1(m0(p), /ax \+ (\d+)/);
    return new Set(pairs((m, n) => m * n === N, 1, N).map(([m, n]) => m + n))
      .size;
  },
  (p) => V(m0(p), { x: n1(p.prompt, /^x = (\d+)일 때/) }),
  (p) => {
    const k = n1(p.prompt, /x의 계수가 (-?\d+)/);
    return only(range(-50, 50).filter((a) => coefInt(m0(p), 1, { a }) === k));
  },
  // 복합
  (p) => {
    const s = n1(p.prompt, /x \+ y = (\d+)/);
    const t = n1(p.prompt, /xy = (\d+)/);
    return only(
      pairs((x, y) => x + y === s && x * y === t).map(
        ([x, y]) => x ** 3 + y ** 3,
      ),
    );
  },
  (p) => {
    const k = n1(m0(p), /= (\d+)$/);
    const x = (k + Math.sqrt(k * k - 4)) / 2;
    expect(x + 1 / x).toBeCloseTo(k, 9);
    return nearInt(x * x + 1 / (x * x));
  },
  (p) => {
    const [big, small] = maths(p.prompt);
    const c = coefs(`${big}^2 - ${small}^2`);
    expect(c.length, p.id).toBe(2);
    return V("s + t", { s: c[1], t: c[0] });
  },
  (p) => {
    const N = n1(m0(p), /= (\d+)/);
    return pairs((a, b) => a > b && a * a - b * b === N, 1, N).length;
  },
  (p) => coefInt(m0(p), 1),
  // 영재
  (p) => {
    const k = n1(m0(p), /n\^2 \+ (\d+)n/);
    return range(1, 5000)
      .filter((n) => isSq(n * n + k * n))
      .reduce((a, b) => a + b, 0);
  },
  (p) => {
    const N = n1(m0(p), /^(\d+)\^2/);
    expect(N % 2).toBe(0);
    return range(1, N).reduce((s, k) => s + (k % 2 === 0 ? k * k : -k * k), 0);
  },
  (p) => {
    const s = n1(p.prompt, /a \+ b \+ c = (\d+)/);
    const t = n1(p.prompt, /ab \+ bc \+ ca = (\d+)/);
    return only(
      range(-20, 20).flatMap((a) =>
        pairs(
          (b, c) => a + b + c === s && a * b + b * c + c * a === t,
          -20,
          20,
        ).map(([b, c]) => a * a + b * b + c * c),
      ),
    );
  },
  // 올림피아드
  (p) => {
    const N = n1(p.prompt, /1부터 (\d+)까지/);
    const rep = new Set(
      pairs((x, y) => x >= y, 0, N + 1).map(([x, y]) => x * x - y * y),
    );
    return range(1, N).filter((n) => rep.has(n)).length;
  },
  (p) => {
    const N = n1(m0(p), /= (\d+)/);
    return pairs((x, y) => x * x - y * y === N, -N, N).length;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T104 중3 다항식의 곱셈과 인수분해 단원 평가", () => {
  it("75문항 정답을 전개·항등식 대입·모든 경우 세기로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      if (p.answer.kind !== "number") throw new Error(`${p.id} 정답 형식`);
      expect(p.answer.value, p.id).toBe(check(p));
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
        new RegExp(`(^|[^\\d.])${p.answer.value}($|[^\\d.])`),
      );
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test))
      expect(grade(problem, correctResponse(problem)).status, problem.id).toBe(
        "correct",
      );
  });

  it("세 회와 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => squash(p.prompt));
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => [
          ...Object.values(nd.stages).flatMap((s) => s.problems),
          ...(nd.gifted?.tiers.flatMap((t) => t.problems) ?? []),
        ])
        .map((p) => squash(p.prompt)),
    );
    for (const problem of allProblems(test))
      expect(learned.has(squash(problem.prompt)), problem.id).toBe(false);
  });
});

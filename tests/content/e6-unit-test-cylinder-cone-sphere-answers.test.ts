import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.cylinder-cone-sphere");
if (!test) throw new Error("원기둥, 원뿔, 구 단원 평가 없음");

/* ---------- 정확한 유리수 계산 (부동소수 오차 없이) ---------- */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n: number, d = 1): Fraction => {
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return [n / g, d / g];
};
const add = (...xs: Fraction[]) => xs.reduce((a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), R(0));
const sub = (a: Fraction, b: Fraction) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (...xs: Fraction[]) => xs.reduce((a, b) => R(a[0] * b[0], a[1] * b[1]), R(1));
const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
const eq = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => R(n);
const TWO = W(2);
const abs = (a: Fraction): Fraction => [Math.abs(a[0]), a[1]];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dec = (s: string): Fraction => {
  const [i, f = ""] = s.split(".");
  return R(Number(i + f), 10 ** f.length);
};

const PI_NOTE = " (원주율 3.14)";
const PI = dec("3.14");

/** 문장의 수를 읽는다. 원주율 안내는 빼고, 원주율을 쓰는 문제인지 함께 돌려준다 */
function read(p: UnitTestProblem): { usesPi: boolean; q: Fraction[] } {
  let s = p.prompt;
  const usesPi = s.endsWith(PI_NOTE);
  if (usesPi) s = s.slice(0, -PI_NOTE.length);
  expect(s, p.id).not.toMatch(/원주율/);
  s = s.replace(" (단위 °는 빼고 수만 답해.)", "");
  return { usesPi, q: [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => dec(m[0])) };
}

const circle = (r: Fraction) => mul(PI, r, r);
const around = (r: Fraction) => mul(TWO, PI, r);
/** 직각삼각형인지 확인 */
const right = (a: Fraction, b: Fraction, c: Fraction) => expect(eq(add(mul(a, a), mul(b, b)), mul(c, c))).toBe(true);

type Ctx = { q: Fraction[]; p: UnitTestProblem; usesPi: boolean };
type Check = (c: Ctx) => Fraction | number;

/** 원뿔: 축이 아닌 다리가 반지름 */
const coneRadius = (q: Fraction[]) => {
  const [a, b, c, axis] = q;
  right(a, b, c);
  expect(eq(axis, a) || eq(axis, b)).toBe(true);
  return eq(axis, a) ? b : a;
};

const pattern: [Check, boolean][] = [
  [({ q }) => around(q[0]), true],
  [({ q }) => mul(PI, q[0], q[1]), true],
  [({ q }) => circle(q[0]), true],
  [({ q }) => div(q[0], mul(TWO, PI)), true],
  [({ q }) => coneRadius(q), false],
  [({ q }) => (coneRadius(q), q[2]), false],
  [({ q }) => circle(div(q[0], TWO)), true],
  [
    ({ p }) => {
      if (p.answer.kind !== "choice") throw new Error(p.id);
      // 옆면 넓이 = 2 × 원주율 × 반지름 × 높이 이므로 반지름 × 높이로 비교한다
      const v = p.answer.options.map((o) => {
        const [r, h] = [...o.matchAll(/\d+/g)].map((m) => Number(m[0]));
        return r * h;
      });
      const wantMax = /가장 넓은/.test(p.prompt);
      expect(wantMax || /가장 좁은/.test(p.prompt)).toBe(true);
      const best = wantMax ? Math.max(...v) : Math.min(...v);
      expect(v.filter((x) => x === best)).toHaveLength(1);
      return v.indexOf(best);
    },
    false,
  ],
  [({ q }) => mul(PI, q[0], q[1]), true],
  [({ q }) => div(mul(PI, q[0], q[1], q[2]), W(10000)), true],
  [({ q }) => div(q[0], mul(PI, q[1])), true],
  [({ q }) => add(mul(TWO, circle(q[0])), mul(around(q[0]), q[1])), true],
  [
    ({ q, p }) => {
      const [w, h] = q;
      const axisVertical = p.prompt.includes("세로 변을 축");
      expect(axisVertical || p.prompt.includes("가로 변을 축")).toBe(true);
      return circle(axisVertical ? w : h);
    },
    true,
  ],
  [({ q }) => mul(TWO, q[0], q[1]), false],
  [({ q }) => div(mul(q[0], q[1]), TWO), false],
  [
    ({ q }) => {
      const [r, , k, k2] = q;
      expect(eq(k, k2)).toBe(true);
      return mul(W(2), sub(k, W(1)), circle(r));
    },
    true,
  ],
  [({ q }) => add(q[0], q[1], q[1]), false],
  [({ q }) => mul(q[0], q[1], q[0], q[2], q[0], q[3]), false],
  [({ q }) => mul(around(div(q[0], TWO)), mul(q[0], q[1])), true],
  [({ q }) => around(q[0]), true],
  [
    ({ q }) => {
      const [a, b] = q;
      // 가로 변 축: 반지름 b, 높이 a / 세로 변 축: 반지름 a, 높이 b
      const s1 = add(mul(TWO, circle(b)), mul(around(b), a));
      const s2 = add(mul(TWO, circle(a)), mul(around(a), b));
      return abs(sub(s1, s2));
    },
    true,
  ],
  [
    ({ q }) => {
      const [r, l] = q;
      // 부채꼴 호 = 밑면 둘레: (각 ÷ 360) × 2 × 원주율 × l = 2 × 원주율 × r 인 각을 하나씩 찾는다
      const angles = range(1, 359).filter((a) => eq(mul(R(a, 360), around(l)), around(r)));
      expect(angles).toHaveLength(1);
      return W(angles[0]);
    },
    false,
  ],
  [
    ({ q }) => {
      const [d, rows, perRow] = q;
      // 바깥 캔 중심을 이은 직사각형의 둘레 + 캔 하나의 둘레
      const straight = mul(TWO, add(mul(sub(rows, W(1)), d), mul(sub(perRow, W(1)), d)));
      return add(straight, mul(PI, d));
    },
    true,
  ],
  [
    ({ q }) => {
      const [r, k] = q;
      // 옆면 = k × 한 밑면 이 되는 높이를 0.5 cm 단위로 찾는다
      const hs = range(1, 400).map((x) => R(x, 2)).filter((h) => eq(mul(around(r), h), mul(k, circle(r))));
      expect(hs).toHaveLength(1);
      return hs[0];
    },
    false,
  ],
  [
    ({ q }) => {
      const [a, b, c] = q;
      right(a, b, c);
      return div(mul(a, b), c);
    },
    false,
  ],
];
const checks: Record<string, [Check, boolean]> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T83 초6 원기둥, 원뿔, 구 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산하고, 원주율이 필요한 문제에만 원주율을 적는다", () => {
    for (const p of allProblems(test)) {
      const entry = checks[p.id];
      expect(entry, p.id).toBeDefined();
      const [check, needsPi] = entry;
      const ctx = read(p);
      expect(ctx.usesPi, p.id).toBe(needsPi);
      const want = check({ ...ctx, p });
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(new RegExp(`= ${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`));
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

import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, dec, div, mul, nums, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.plane-figures");
if (!test) throw new Error("평면도형의 성질 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
/** $\pi$ 같은 수식 안의 수는 빼고 읽는다 */
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const GON: Record<string, number> = {
  삼: 3,
  사: 4,
  오: 5,
  육: 6,
  칠: 7,
  팔: 8,
  구: 9,
  십: 10,
  십일: 11,
  십이: 12,
  십오: 15,
  십팔: 18,
  이십: 20,
};
const gon = (s: string) =>
  GON[s.match(/(십일|십이|십오|십팔|이십|삼|사|오|육|칠|팔|구|십)각형/)![1]];
const diagonals = (k: number) => (k * (k - 3)) / 2;
const findN = (ok: (k: number) => boolean) => {
  const found = Array.from({ length: 200 }, (_, i) => i + 3).filter(ok);
  expect(found.length).toBe(1);
  return found[0];
};
const ratio = (s: string) =>
  s
    .match(/비가 ([\d : ]+)인/)![1]
    .split(" : ")
    .map(Number);
const PI_COEF = (s: string) => Number(s.match(/(\d+)\$\\pi\$/)![1]);

const pattern: Check[] = [
  (p) => diagonals(gon(p.prompt)),
  (p) => findN((k) => k - 3 === ns(p)[0]),
  (p) => 180 * (gon(p.prompt) - 2),
  (p) => R(360, gon(p.prompt)),
  (p) => {
    const [a, b] = ns(p);
    return a + b;
  },
  (p) => ns(p)[0] ** 2,
  (p) => {
    const [r, t] = ns(p);
    return R(2 * r * t, 360);
  },
  (p) => {
    const [a, S, b] = ns(p);
    return R(S * b, a);
  },
  (p) => findN((k) => 180 * (k - 2) === ns(p)[0]),
  // 한 내각 = 한 외각 × t: 180(k − 2)/k = t × 360/k
  (p) => findN((k) => 180 * (k - 2) === ns(p)[0] * 360),
  (p) => findN((k) => diagonals(k) === ns(p)[0]),
  (p) => {
    const [r] = ns(p);
    return R(r * PI_COEF(p.prompt), 2);
  },
  (p) => {
    const t = Number(p.prompt.match(/중심각이 (\d+)°/)![1]);
    const S = PI_COEF(p.prompt);
    return findN((r) => r * r * t === 360 * S);
  },
  (p) => {
    const [r, t] = ns(p);
    return add(R(2 * r * t, 360), W(2 * r));
  },
  (p) => {
    const parts = ratio(p.prompt);
    return R(
      360 * Math.max(...parts),
      parts.reduce((s, v) => s + v, 0),
    );
  },
  (p) => {
    const [outer, a] = ns(p);
    return outer - a;
  },
  (p) => {
    const [side] = ns(p);
    return add(W(side * side), R(side * side, 4));
  },
  (p) => {
    const k = gon(p.prompt);
    const exterior = R(360, k);
    return sub(sub(W(180), exterior), exterior);
  },
  (p) => {
    const parts = ratio(p.prompt);
    return R(
      360 * Math.min(...parts),
      parts.reduce((s, v) => s + v, 0),
    );
  },
  (p) => {
    const [r, half] = ns(p);
    expect(half * 2).toBe(r);
    return sub(R(r * r, 2), mul(W(2), R(half * half, 2)));
  },
  (p) => findN((k) => k - 3 + (k - 2) === ns(p)[0]),
  (p) => {
    const k = gon(p.prompt);
    return (k * (k - 1) * (k - 2) * (k - 3)) / 24;
  },
  (p) => diagonals(findN((k) => 180 * (k - 2) === ns(p)[0] * k)),
  (p) => {
    const [times, total] = ns(p);
    // B 의 외각 = A 의 외각 / times → B 의 변 = times × A 의 변
    const a = findN((k) => k + times * k === total);
    return times * a;
  },
  (p) => {
    const [r, minutes] = ns(p);
    return div(W(r * r * 6 * minutes), W(360));
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T91 중1 평면도형의 성질 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      if (p.answer.kind !== "number") throw new Error(p.id);
      const want = check(p);
      expect(dec(String(p.answer.value)), p.id).toEqual(
        typeof want === "number" ? W(want) : want,
      );
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("각의 크기를 묻는 문제에만 단위를 빼라는 안내가 있다", () => {
    for (const p of allProblems(test))
      expect(p.prompt.includes("(단위 ° 는 빼고 수만 답해.)"), p.id).toBe(
        /크기(의 합은|의 차는|는) 얼마일까/.test(p.prompt),
      );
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

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => p.prompt);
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

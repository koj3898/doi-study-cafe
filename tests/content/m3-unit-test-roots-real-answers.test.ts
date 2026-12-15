import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { nearInt, realEval } from "./real-eval";

const test = loadUnitTest("m.m3.ut.roots-real");
if (!test) throw new Error("제곱근과 실수 단원 평가 없음");

/**
 * 근호가 있는 식은 실수로 직접 계산하고(1e-9 오차), 자연수·정수 조건은 모든 경우를 대입해 센다.
 * a√b 꼴은 정수 a, b 를 모두 대입해 값이 같은 것을 찾는다.
 */
type Check = (p: UnitTestProblem) => number;
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const isSq = (n: number) => Number.isInteger(Math.sqrt(n));
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const lhs = (p: UnitTestProblem) => maths(p.prompt)[0].split(" = ")[0];
/** √n 이 a√b 와 같은 정수 쌍 중 b 가 가장 작은 것 */
function simplest(x: number): [number, number] {
  for (const b of range(1, 1000))
    for (const a of range(1, 200))
      if (close(a * Math.sqrt(b), x)) return [a, b];
  throw new Error(`a√b 꼴 아님: ${x}`);
}
/** 소수·분수·근호 하나로 된 수가 유리수인지 */
function isRational(tex: string): boolean {
  const m = tex.match(/^-?\\sqrt\{([\d.]+)\}$/);
  if (!m) return true; // 분수, 순환소수(\dot), 정수는 유리수
  const [i, f = ""] = m[1].split(".");
  const num = Number(i + f);
  const den = 10 ** f.length;
  return isSq(num) && isSq(den);
}

const pattern: Check[] = [
  // 기본
  (p) => {
    const a = n1(p.prompt, /^(\d+)의 제곱근/);
    const roots = range(-100, 100).filter((x) => x * x === a);
    return Math.min(...roots);
  },
  (p) => nearInt(realEval(maths(p.prompt)[0])),
  (p) => {
    if (p.answer.kind !== "choice") throw new Error("선택형");
    const irr = p.answer.options.flatMap((o, i) =>
      isRational(o.replace(/\$/g, "")) ? [] : [i],
    );
    expect(irr.length, p.id).toBe(1);
    return irr[0];
  },
  (p) => nearInt(realEval(maths(p.prompt)[0])),
  (p) => {
    const [a, b] = simplest(realEval(maths(p.prompt)[0]));
    return a + b;
  },
  (p) => {
    const root = n1(p.prompt, /k\\sqrt\{(\d+)\}/);
    return nearInt(realEval(lhs(p)) / Math.sqrt(root));
  },
  (p) => Math.floor(realEval(maths(p.prompt)[0])),
  (p) => {
    if (p.answer.kind !== "choice") throw new Error("선택형");
    const v = realEval(maths(p.prompt)[0]);
    const hit = p.answer.options.flatMap((o, i) => {
      const [a, b] = o.match(/\d+/g)!.map(Number);
      return b === a + 1 && a < v && v < b ? [i] : [];
    });
    expect(hit.length, p.id).toBe(1);
    return hit[0];
  },
  // 응용
  (p) => {
    const k = n1(p.prompt, /\\sqrt\{(\d+)n\}/);
    return range(1, 10000).find((n) => isSq(k * n))!;
  },
  (p) => {
    const N = n1(p.prompt, /\\sqrt\{(\d+) - x\}/);
    return range(1, 1000).filter((x) => N - x > 0 && isSq(N - x)).length;
  },
  (p) => {
    const root = n1(p.prompt, /k\\sqrt\{(\d+)\}/);
    return nearInt(realEval(maths(p.prompt)[0]) / Math.sqrt(root));
  },
  (p) => {
    const root = n1(p.prompt, /k\\sqrt\{(\d+)\}/);
    return nearInt(realEval(lhs(p)) / Math.sqrt(root));
  },
  (p) => nearInt(realEval(maths(p.prompt)[0])),
  (p) => {
    const [lo, hi] = maths(p.prompt).map((m) => realEval(m));
    return range(-100, 100).filter((k) => lo < k && k < hi).length;
  },
  (p) => {
    const v = realEval(lhs(p));
    // p + q√r: r 을 1 보다 큰 가장 작은 자연수, p, q 정수
    for (const r of range(2, 500))
      for (const q of range(-100, 100)) {
        if (q === 0) continue;
        const pp = v - q * Math.sqrt(r);
        if (close(pp, Math.round(pp)) && !isSq(r)) return Math.round(pp) + q;
      }
    throw new Error(p.id);
  },
  // 복합
  (p) => {
    const [xs, ex] = maths(p.prompt);
    const x = realEval(xs);
    return nearInt(realEval(ex, { x }));
  },
  (p) => {
    const [a, b] = [...p.prompt.matchAll(/넓이가 (\d+) cm²/g)].map((m) =>
      Number(m[1]),
    );
    const root = n1(p.prompt, /k\\sqrt\{(\d+)\}/);
    return nearInt((Math.sqrt(a) + Math.sqrt(b)) / Math.sqrt(root));
  },
  (p) => {
    const [xs, ys, ex] = maths(p.prompt);
    return nearInt(realEval(ex, { x: realEval(xs), y: realEval(ys) }));
  },
  (p) => {
    const [rt, ex] = maths(p.prompt);
    const v = realEval(rt);
    const m = v - Math.floor(v);
    return nearInt(realEval(ex, { m }));
  },
  (p) => {
    const a = n1(p.prompt, /넓이가 (\d+) cm²/);
    const side = Math.sqrt(a);
    const diag = Math.hypot(side, side);
    const [k, m] = simplest(diag);
    return k + m;
  },
  // 영재
  (p) => {
    const big = n1(p.prompt, /\\frac\{(\d+)\}\{n\}/);
    const small = n1(p.prompt, /\\sqrt\{(\d+)n\}/);
    return range(1, big)
      .filter((n) => Number.isInteger(Math.sqrt(big / n)) && isSq(small * n))
      .reduce((a, b) => a + b, 0);
  },
  (p) => {
    const n = Number([...p.prompt.matchAll(/\\sqrt\{(\d+)\}/g)].pop()![1]);
    let s = 0;
    for (const k of range(1, n - 1)) s += 1 / (Math.sqrt(k) + Math.sqrt(k + 1));
    return nearInt(s);
  },
  (p) => {
    const n = Number([...p.prompt.matchAll(/\\sqrt\{(\d+)\}/g)].pop()![1]);
    return range(1, n).filter((k) => !isSq(k)).length;
  },
  // 올림피아드
  (p) => {
    const k = n1(p.prompt, /n\^2 \+ (\d+)/);
    return range(1, 5000)
      .filter((n) => isSq(n * n + k))
      .reduce((a, b) => a + b, 0);
  },
  (p) => {
    const n = n1(p.prompt, /f\((\d+)\)의 값/);
    return range(1, n).reduce((s, k) => s + Math.floor(Math.sqrt(k)), 0);
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T103 중3 제곱근과 실수 단원 평가", () => {
  it("75문항 정답을 근호 식 계산과 모든 경우 대입으로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      if (p.answer.kind === "choice")
        expect(p.answer.correct[0], p.id).toBe(want);
      else if (p.answer.kind === "number")
        expect(p.answer.value, p.id).toBe(want);
      else throw new Error(`${p.id} 정답 형식`);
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

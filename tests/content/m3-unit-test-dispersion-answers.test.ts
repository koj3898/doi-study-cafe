import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { data, mean, median, mode, r6, sd, surd, variance } from "./stats-calc";

const test = loadUnitTest("m.m3.ut.dispersion");
if (!test) throw new Error("대푯값과 산포도 단원 평가 없음");

/**
 * 지문의 자료를 읽어 변량을 직접 만들고 평균·중앙값·분산을 정의대로 계산한다.
 * 합친 집단, 변환한 자료는 조건에 맞는 구체적인 자료를 만들어 확인한다.
 */
type Check = (p: UnitTestProblem) => number;
const n = (s: string, re: RegExp) =>
  s.replaceAll("−", "-").match(re)!.slice(1).map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 평균 m, 분산 v 인 변량 k 개 (짝을 지어 m ± d, 홀수면 하나는 m) */
const group = (k: number, m: number, v: number) => {
  const half = Math.floor(k / 2);
  const d = Math.sqrt((k * v) / (2 * half));
  return [
    ...range(1, half).flatMap(() => [m - d, m + d]),
    ...(k % 2 ? [m] : []),
  ];
};
/** 분산 v 를 갖도록 만든 자료(4개): m ± √(2v), m, m */
const sample = (m: number, v: number) => [
  m - Math.sqrt(2 * v),
  m,
  m,
  m + Math.sqrt(2 * v),
];
/** "6, 9, x, 11" 처럼 x 가 섞인 목록 */
const withX = (s: string, re: RegExp) =>
  s
    .replaceAll("−", "-")
    .match(re)![1]
    .split(", ")
    .map((t) => (t === "x" ? null : Number(t)));
const affine = (s: string) => {
  const [, k, op, c] = s
    .replaceAll("−", "-")
    .match(/모든 변량 x를 (\d*)x ([+-]) (\d+)/)!;
  const kk = k === "" ? 1 : Number(k);
  const cc = op === "+" ? Number(c) : -Number(c);
  return (x: number) => kk * x + cc;
};

const pattern: Check[] = [
  // 기본
  (p) => median(data(p.prompt)),
  (p) => median(data(p.prompt)),
  (p) => mode(data(p.prompt))!,
  (p) => {
    const [m] = n(p.prompt, /평균이 (\d+)인/);
    const xs = withX(p.prompt, /자료 ([\dx, ]+)에서/);
    return range(-100, 200).find((x) => mean(xs.map((t) => t ?? x)) === m)!;
  },
  (p) => {
    const ds = withX(p.prompt, /편차가 ([-\dx, ]+)일 때/);
    return range(-50, 50).find((x) => sum(ds.map((t) => t ?? x)) === 0)!;
  },
  (p) => r6(variance(data(p.prompt))),
  (p) => {
    const [v] = n(p.prompt, /분산이 (\d+)인/);
    return r6(sd(sample(0, v)));
  },
  (p) => {
    const summary = p.prompt.match(/다섯 수 요약이 ([\d, ]+)인/);
    if (summary) {
      const [min, q1, , q3, max] = summary[1].split(", ").map(Number);
      const iqr = q3 - q1;
      return p.prompt.includes("전체 범위와") ? max - min - iqr : iqr;
    }
    const quartiles = p.prompt.match(/사분위 범위가 A는 ([\d.]+), B는 ([\d.]+)/);
    if (quartiles) return Number(quartiles[1]) < Number(quartiles[2]) ? 0 : 1;
    const [a, b] = n(p.prompt, /A반 ([\d.]+) ?\S+, B반 ([\d.]+)/);
    // 평균이 같으면 표준편차가 작은 쪽이 고르다
    return sd(sample(0, a * a)) < sd(sample(0, b * b)) ? 0 : 1;
  },
  // 응용
  (p) => r6(sd(data(p.prompt)) ** 2),
  (p) => {
    const [a, b] = surd(sd(data(p.prompt)));
    return a + b;
  },
  (p) => {
    const xs = data(p.prompt);
    const [lo] = n(p.prompt, /a > (\d+)/);
    const hits = range(lo + 1, 1000).filter(
      (a) => mean([...xs, a]) === median([...xs, a]),
    );
    expect(hits.length, p.id).toBe(1);
    return hits[0];
  },
  (p) => {
    const [m1, k1, m2, k2] = n(
      p.prompt,
      /평균이 (\d+)점인 (\d+)명과 평균이 (\d+)점인 (\d+)명/,
    );
    return mean([...Array(k1).fill(m1), ...Array(k2).fill(m2)]);
  },
  (p) => {
    const [k, v] = n(p.prompt, /(\d+)개의 변량의 분산이 ([\d.]+)/);
    const xs = group(k, 0, v);
    return r6(sum(xs.map((x) => (x - mean(xs)) ** 2)));
  },
  (p) => {
    const [s] = n(p.prompt, /표준편차가 (\d+)인/);
    return r6(sd(sample(0, s * s).map(affine(p.prompt))));
  },
  (p) => {
    const [k, m, v] = n(
      p.prompt,
      /(\d+)개의 변량의 평균이 (\d+)이고 분산이 (\d+)/,
    );
    const xs = group(k, m, v);
    expect(r6(variance(xs)), p.id).toBe(v);
    return r6(sum(xs.map((x) => x * x)));
  },
  // 복합
  (p) => {
    const [k1, v1, k2, v2] = n(
      p.prompt,
      /(\d+)명 모둠의 분산이 (\d+), (\d+)명 모둠의 분산이 (\d+)/,
    );
    return r6(variance([...group(k1, 7, v1), ...group(k2, 7, v2)]));
  },
  (p) => {
    const [k, m1, v1, , m2, v2] = n(
      p.prompt,
      /A모둠 (\d+)명의 평균이 (\d+), 분산이 (\d+)이고 B모둠 (\d+)명의 평균이 (\d+), 분산이 (\d+)/,
    );
    return r6(variance([...group(k, m1, v1), ...group(k, m2, v2)]));
  },
  (p) => {
    const rest = data(p.prompt);
    const [m, v] = n(p.prompt, /평균이 (\d+)이고 분산이 (\d+)/);
    const hits: number[] = [];
    for (const a of range(1, 100))
      for (const b of range(a + 1, 100)) {
        const xs = [a, b, ...rest];
        if (mean(xs) === m && r6(variance(xs)) === v) hits.push(a * b);
      }
    expect(hits.length, p.id).toBe(1);
    return hits[0];
  },
  (p) => {
    const [m1, s1, m2, s2, x1, x2] = n(
      p.prompt,
      /평균 (\d+)점, 표준편차 (\d+)점이고 수학은 평균 (\d+)점, 표준편차 (\d+)점이야. 국어 (\d+)점과 수학 (\d+)점/,
    );
    return Math.max((x1 - m1) / s1, (x2 - m2) / s2);
  },
  (p) => {
    const [k] = n(p.prompt, /1부터 (\d+)까지/);
    return r6(variance(range(1, k)));
  },
  // 영재
  (p) => {
    const k = p.prompt.includes("다섯") ? 5 : 7;
    const [m, v] = n(p.prompt, /평균이 (\d+)이고 분산이 (\d+)/);
    const found: number[] = [];
    const pick = (start: number, chosen: number[]) => {
      if (chosen.length === k) {
        if (mean(chosen) === m && r6(variance(chosen)) === v)
          found.push(Math.max(...chosen));
        return;
      }
      for (let x = start; x <= m + 10; x++) pick(x + 1, [...chosen, x]);
    };
    pick(m - 10, []);
    expect(found.length, p.id).toBe(1);
    return found[0];
  },
  (p) => {
    const xs = data(p.prompt);
    let best = 0;
    let bestV = Infinity;
    for (let x = -100; x <= 200; x += 0.25) {
      const v = variance([...xs, x]);
      if (v < bestV - 1e-12) [best, bestV] = [x, v];
    }
    return best;
  },
  (p) => {
    const [m, v] = n(p.prompt, /평균이 (\d+), 분산이 (\d+)인/);
    const ys = sample(m, v).map(affine(p.prompt));
    return r6(mean(ys) + variance(ys));
  },
  // 올림피아드
  (p) => {
    const xs = data(p.prompt);
    const [lim] = n(p.prompt, /분산이 (\d+) 이하/);
    return range(-500, 500).filter((x) => variance([...xs, x]) <= lim + 1e-12)
      .length;
  },
  (p) => {
    const [lim] = n(p.prompt, /처음으로 (\d+)보다/);
    return range(1, 1000).find((k) => variance(range(1, k)) > lim + 1e-12)!;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T109 중3 대푯값과 산포도 단원 평가", () => {
  it("75문항 정답을 자료로 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      if (p.answer.kind === "number")
        expect(p.answer.value, p.id).toBe(check(p));
      else if (p.answer.kind === "choice")
        expect(p.answer.correct, p.id).toEqual([check(p)]);
      else throw new Error(`${p.id} 정답 형식`);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("음수 답에는 부호 안내가 있다", () => {
    for (const p of allProblems(test))
      if (p.answer.kind === "number" && p.answer.value < 0)
        expect(p.prompt, p.id).toContain(
          "(음수는 부호 버튼 −, 양수는 + 로 답해.)",
        );
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution.replaceAll("−", "-"), p.id).toMatch(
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

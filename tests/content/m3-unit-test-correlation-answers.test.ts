import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import {
  devProducts,
  line,
  outlier,
  pairs,
  pearson,
  relation,
  type Pt,
} from "./corr-calc";

const test = loadUnitTest("m.m3.ut.correlation");
if (!test) throw new Error("상관관계 단원 평가 없음");

/**
 * 지문의 순서쌍을 산점도의 점으로 읽어 세고, 방향은 상관계수의 부호로,
 * 경향은 점들이 한 직선 위에 놓이는지로 확인한다. 격자점과 짝짓기는 모두 늘어놓고 센다.
 */
type Check = (p: UnitTestProblem) => number;
const n = (s: string, re: RegExp) =>
  s.replaceAll("−", "-").match(re)!.slice(1).map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const count = (ps: Pt[], f: (p: Pt) => boolean) => ps.filter(f).length;
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const perms = (xs: number[]): number[][] =>
  xs.length <= 1
    ? [xs]
    : xs.flatMap((x, i) =>
        perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]),
      );
/** 지문에서 (k, a) 의 k */
const slot = (s: string) => n(s, /\((\d+), a\)/)[0];
/** (k, a) 를 넣은 점들 */
const withA = (s: string, a: number) =>
  [...pairs(s), [slot(s), a] as Pt].sort((p, q) => p[0] - q[0]);
const lineOf = (ps: Pt[]) => {
  const l = line(ps);
  if (!l) throw new Error("한 직선 위에 있지 않음");
  return (x: number) => l[0] * x + l[1];
};
/** 1..k 의 x 에 y 를 한 번씩 짝지은 모든 경우의 편차의 곱의 합 */
const pairSums = (k: number) =>
  perms(range(1, k)).map((ys) =>
    sum(devProducts(ys.map((y, i): Pt => [i + 1, y]))),
  );
const sizeOf = (s: string) =>
  ({ 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7 })[s.split(" ")[0]]!;

const pattern: Check[] = [
  // 기본
  (p) => count(pairs(p.prompt), ([x]) => x > n(p.prompt, /(\d+)보다 큰/)[0]),
  (p) => count(pairs(p.prompt), ([x, y]) => y > x),
  (p) => {
    const [a, b] = n(p.prompt, /키가 (\d+) cm 이상이고 몸무게가 (\d+) kg/);
    return count(pairs(p.prompt), ([x, y]) => x >= a && y >= b);
  },
  (p) => relation(pairs(p.prompt)),
  (p) => relation(pairs(p.prompt)),
  (p) => {
    // 상관관계만으로 원인이라고 말할 수 없다
    expect(p.prompt).toMatch(/상관관계가 있어|많았어/);
    expect(p.prompt).toMatch(/말할 수 있을까/);
    return 1;
  },
  (p) => outlier(pairs(p.prompt))[0],
  (p) => lineOf(pairs(p.prompt))(n(p.prompt, /x = (\d+)일 때/)[0]),
  // 응용
  (p) =>
    count(pairs(p.prompt), ([x, y]) => y > x) -
    count(pairs(p.prompt), ([x, y]) => y < x),
  (p) => {
    const [d] = n(p.prompt, /차가 (\d+)점 이하/);
    return count(pairs(p.prompt), ([x, y]) => Math.abs(x - y) <= d);
  },
  (p) => {
    const ps = pairs(p.prompt);
    return mean(ps.map((q) => q[0])) + mean(ps.map((q) => q[1]));
  },
  (p) =>
    only(range(-200, 200).filter((a) => line(withA(p.prompt, a)) !== null)),
  (p) => {
    const ps = pairs(p.prompt);
    const o = outlier(ps);
    return lineOf(ps.filter((q) => q !== o))(o[0]);
  },
  (p) => {
    const ps = pairs(p.prompt);
    const down = p.prompt.includes("작아지는");
    return range(1, ps.length - 1).filter((i) =>
      down ? ps[i][1] < ps[i - 1][1] : ps[i][1] > ps[i - 1][1],
    ).length;
  },
  (p) => {
    const ps = pairs(p.prompt);
    return Math.abs(pearson(ps.slice(0, 5))) > Math.abs(pearson(ps.slice(5)))
      ? 0
      : 1;
  },
  // 복합
  (p) => devProducts(pairs(p.prompt)).filter((v) => v > 1e-12).length,
  (p) => sum(devProducts(pairs(p.prompt))),
  (p) => {
    const f = lineOf(pairs(p.prompt));
    const [t] = n(p.prompt, /y가 (\d+)[이가] 되는/);
    return only(range(-200, 200).filter((x) => Math.abs(f(x) - t) < 1e-9));
  },
  (p) => {
    const ps = pairs(p.prompt);
    const o = outlier(ps);
    return (
      mean(ps.map((q) => q[1])) -
      mean(ps.filter((q) => q !== o).map((q) => q[1]))
    );
  },
  (p) => {
    const [total, a, b, none] = n(
      p.prompt,
      /학생 (\d+)명 중 .+ (\d+)명, .+ (\d+)명, 두 점수가 모두 \d+점 미만인 학생은 (\d+)명/,
    );
    // 둘 다 이상인 인원 k: (a − k) + (b − k) + k + none = total
    return only(
      range(0, total).filter((k) => a - k + (b - k) + k + none === total),
    );
  },
  // 영재
  (p) => {
    const [m, k] = n(
      p.prompt,
      /1 이상 (\d+) 이하의 자연수인 점 \(x, y\) 중 y ≥ (\d+)x/,
    );
    return range(1, m).flatMap((x) => range(1, m).filter((y) => y >= k * x))
      .length;
  },
  (p) =>
    only(
      range(-100, 100).filter(
        (a) => Math.abs(sum(devProducts(withA(p.prompt, a)))) < 1e-9,
      ),
    ),
  (p) => {
    const ss = pairSums(sizeOf(p.prompt));
    return p.prompt.includes("가장 클") ? Math.max(...ss) : Math.min(...ss);
  },
  // 올림피아드
  (p) => {
    const [s] = n(p.prompt, /x \+ y ≤ (\d+)/);
    return range(1, s).flatMap((x) =>
      range(1, s).filter((y) => y > x && x + y <= s),
    ).length;
  },
  (p) => {
    const ss = pairSums(sizeOf(p.prompt));
    expect(ss.length).toBe(n(p.prompt, /(\d+)가지 중/)[0]);
    return p.prompt.includes("양수인 경우")
      ? ss.filter((v) => v > 1e-9).length
      : ss.filter((v) => v < -1e-9).length;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T110 중3 상관관계 단원 평가", () => {
  it("75문항 정답을 산점도의 점으로 다시 구한다", () => {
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

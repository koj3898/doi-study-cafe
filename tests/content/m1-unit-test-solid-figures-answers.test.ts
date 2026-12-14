import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, dec, nums } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.solid-figures");
if (!test) throw new Error("입체도형의 성질 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
/** $ 밖의 수. "□$\pi$ cm³" 의 지수 ³ 은 수가 아니다 */
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const piCoef = (s: string) => Number(s.match(/(\d+)\$\\pi\$/)![1]);
const GON: Record<string, number> = {
  삼: 3,
  사: 4,
  오: 5,
  육: 6,
  칠: 7,
  팔: 8,
  구: 9,
  십: 10,
  십이: 12,
};
const shape = (s: string) => {
  const m = s.match(/(십이|삼|사|오|육|칠|팔|구|십)?각(기둥|뿔대|뿔)/)!;
  return {
    n: m[1] ? GON[m[1]] : undefined,
    kind: m[2] as "기둥" | "뿔" | "뿔대",
  };
};
const COUNT = {
  기둥: (k: number) => ({ 꼭짓점: 2 * k, 모서리: 3 * k, 면: k + 2 }),
  뿔: (k: number) => ({ 꼭짓점: k + 1, 모서리: 2 * k, 면: k + 1 }),
  뿔대: (k: number) => ({ 꼭짓점: 2 * k, 모서리: 3 * k, 면: k + 2 }),
};
const asked = (s: string) =>
  s.match(/(꼭짓점|모서리|면)[은는] (모두 )?몇 개/)![1] as
    | "꼭짓점"
    | "모서리"
    | "면";
/** 주어진 개수로 몇 각인지 찾는다 (하나뿐이어야 함) */
const solveK = (
  kind: "기둥" | "뿔" | "뿔대",
  what: "꼭짓점" | "모서리" | "면",
  value: number,
) => {
  const ks = Array.from({ length: 50 }, (_, i) => i + 3).filter(
    (k) => COUNT[kind](k)[what] === value,
  );
  expect(ks.length).toBe(1);
  return ks[0];
};

const pattern: Check[] = [
  (p) => {
    const { n: k, kind } = shape(p.prompt);
    return COUNT[kind](k!)[asked(p.prompt)];
  },
  (p) => {
    const { kind } = shape(p.prompt);
    const k = solveK(kind, "모서리", ns(p)[0]);
    return COUNT[kind](k)[asked(p.prompt)];
  },
  (p) => {
    const [r, h] = ns(p);
    return r * r * h;
  },
  (p) => {
    const [r, h] = ns(p);
    return R(r * r * h, 3);
  },
  (p) => 4 * ns(p)[0] ** 2,
  (p) => R(4 * ns(p)[0] ** 3, 3),
  (p) => {
    const [a, b, h] = ns(p);
    return R(a * b * h, 2);
  },
  (p) => {
    const [width, height] = ns(p);
    return 2 * width * height;
  },
  (p) => {
    const [r, h] = ns(p);
    return 2 * r * r + 2 * r * h;
  },
  (p) => {
    const [r, l] = ns(p);
    return r * r + r * l;
  },
  (p) => {
    const r = ns(p).at(-1)!;
    return R(piCoef(p.prompt), r * r);
  },
  (p) => {
    const r = ns(p).at(-1)!;
    return R(3 * piCoef(p.prompt), r * r);
  },
  (p) => 3 * ns(p)[0] ** 2,
  (p) => {
    const [r, h] = ns(p);
    expect(h).toBe(2 * r);
    return R(2 * r ** 3, 3);
  },
  (p) => {
    const k = solveK("뿔대", "면", ns(p)[0]);
    return COUNT.뿔대(k)[asked(p.prompt)];
  },
  (p) => {
    const [R0, H, r, h] = ns(p);
    // 잘라 낸 원뿔은 큰 원뿔과 닮음이어야 한다
    expect(r * H).toBe(R0 * h);
    return R(R0 * R0 * H - r * r * h, 3);
  },
  (p) => {
    const [r, t, h] = ns(p);
    return add(add(R(2 * r * r * t, 360), R(2 * r * t * h, 360)), W(2 * r * h));
  },
  (p) => {
    const [outer, inner, h] = ns(p);
    return (outer * outer - inner * inner) * h;
  },
  (p) => {
    const [r, h] = ns(p);
    return r * r + r * h + 2 * r * h;
  },
  (p) => {
    const [a, b, c] = ns(p);
    expect(c).toBeLessThanOrEqual(Math.min(a, b));
    return R(c ** 3, a * b);
  },
  (p) => {
    const [faces, perVertex] = ns(p);
    const sides = { 정삼각형: 3, 정사각형: 4, 정오각형: 5 }[
      p.prompt.match(/(정삼각형|정사각형|정오각형)/)![1] as "정삼각형"
    ];
    return asked(p.prompt) === "꼭짓점"
      ? R(faces * sides, perVertex)
      : R(faces * sides, 2);
  },
  (p) => {
    const [k] = ns(p);
    return p.prompt.includes("부피") ? k ** 3 : k ** 2;
  },
  (p) => R(ns(p)[0] ** 3, 3),
  (p) => {
    const [r, l] = ns(p);
    return R(360 * r, l);
  },
  (p) => {
    const [r, h, s] = ns(p);
    return R(r * r * h, 4 * s ** 3);
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T92 중1 입체도형의 성질 단원 평가", () => {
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
        /크기는 얼마일까/.test(p.prompt),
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

  it("세 회와 기존 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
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

import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, dec, evalTex, nums, solveLinear } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.congruence");
if (!test) throw new Error("작도와 합동 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options;
};
const only = (xs: number[], id: string) => {
  expect(xs.length, id).toBe(1);
  return xs[0];
};
const isTriangle = (a: number, b: number, c: number) => {
  const [x, y, z] = [a, b, c].sort((u, v) => u - v);
  return x > 0 && x + y > z;
};
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
function triples<T>(xs: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i++)
    for (let j = i + 1; j < xs.length; j++)
      for (let k = j + 1; k < xs.length; k++) out.push([xs[i], xs[j], xs[k]]);
  return out;
}
/** 막대 길이 목록 "2 cm, 3 cm, …" */
const sticks = (s: string) =>
  [...s.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
/** 둘레 P, 세 변이 자연수인 삼각형 (a ≤ b ≤ c) */
function byPerimeter(
  P: number,
  keep: (a: number, b: number, c: number) => boolean = () => true,
) {
  let c0 = 0;
  for (let a = 1; a < P; a++)
    for (let b = a; b < P; b++) {
      const c = P - a - b;
      if (c >= b && isTriangle(a, b, c) && keep(a, b, c)) c0++;
    }
  return c0;
}
/** △ABC ≡ △DEF 대응: D↔A, E↔B, F↔C */
const toABC = (ch: string) =>
  "DEF".includes(ch) ? "ABC"["DEF".indexOf(ch)] : ch;
const sideKey = (name: string) => [...name].map(toABC).sort().join("");

/** "AB = DE", "∠B = ∠E", "변 PM은 공통" 들로 합동 조건 판별 (첫 삼각형 쪽) */
function congruenceCondition(parts: string[]): string {
  const sides: string[] = [];
  const angles: string[] = [];
  for (const part of parts) {
    const left = part
      .split(" = ")[0]
      .replace("변 ", "")
      .replace(/[은는] 공통$/, "")
      .trim();
    if (left.startsWith("∠"))
      angles.push(left.length === 4 ? left[2] : left[1]);
    else sides.push(left);
  }
  if (sides.length === 3) return "SSS";
  if (sides.length === 2 && angles.length === 1) {
    const common = [...sides[0]].filter((c) => sides[1].includes(c));
    expect(common).toEqual([angles[0]]);
    return "SAS";
  }
  if (sides.length === 1 && angles.length === 2) {
    expect([...angles].sort().join("")).toBe([...sides[0]].sort().join(""));
    return "ASA";
  }
  throw new Error(`판별할 수 없는 조건: ${parts.join(", ")}`);
}
const condParts = (s: string) =>
  s.match(/에서 (.+?)(?:일 때|이야)/)![1].split(", ");

/** 보기의 조건으로 삼각형 ABC 가 하나로 정해지는지 */
function determined(option: string): boolean {
  const len = Object.fromEntries(
    [...option.matchAll(/([A-C]{2}) = (\d+) cm/g)].map((m) => [
      [...m[1]].sort().join(""),
      Number(m[2]),
    ]),
  );
  const ang = Object.fromEntries(
    [...option.matchAll(/∠([A-C]) = (\d+)°/g)].map((m) => [m[1], Number(m[2])]),
  );
  const s = Object.keys(len);
  const a = Object.keys(ang);
  if (s.length === 3) return isTriangle(len.AB, len.BC, len.AC);
  if (s.length === 2 && a.length === 1) {
    const included = s.every((k) => k.includes(a[0]));
    return included && ang[a[0]] < 180;
  }
  if (s.length === 1 && a.length === 2) return ang[a[0]] + ang[a[1]] < 180;
  return false;
}
const ANGLE: Record<string, number> = {
  직각: 90,
  "정삼각형의 한 각": 60,
  평각: 180,
};

const pattern: Check[] = [
  (p) =>
    only(
      options(p).flatMap((o, i) =>
        isTriangle(...(sticks(o) as [number, number, number])) ? [i] : [],
      ),
      p.id,
    ),
  (p) => {
    const [a, b] = ns(p);
    return range(1, 100).filter((c) => isTriangle(a, b, c)).length;
  },
  (p) => {
    const [a, b] = ns(p);
    const ok = range(1, 100).filter((c) => isTriangle(a, b, c));
    return p.prompt.includes("가장 큰") ? Math.max(...ok) : Math.min(...ok);
  },
  (p) => {
    const side = p.prompt.match(/변 ([A-C]{2})에 대응/)![1];
    return only(
      options(p).flatMap((o, i) =>
        sideKey(o) === [...side].sort().join("") ? [i] : [],
      ),
      p.id,
    );
  },
  (p) => {
    const known = Object.fromEntries(
      [...p.prompt.matchAll(/∠([A-F]) = (\d+)°/g)].map((m) => [
        toABC(m[1]),
        Number(m[2]),
      ]),
    );
    const ask = toABC(p.prompt.match(/∠([A-F])의 크기/)![1]);
    expect(Object.keys(known)).not.toContain(ask);
    return 180 - Object.values(known).reduce((s, v) => s + v, 0);
  },
  (p) => options(p).indexOf(`${congruenceCondition(condParts(p.prompt))} 합동`),
  (p) =>
    only(
      options(p).flatMap((o, i) => (determined(o) ? [i] : [])),
      p.id,
    ),
  (p) => {
    const lengths = new Map(
      [...p.prompt.matchAll(/([A-F]{2}) = (\d+) cm/g)].map((m) => [
        sideKey(m[1]),
        Number(m[2]),
      ]),
    );
    expect(lengths.size).toBe(3);
    return [...lengths.values()].reduce((s, v) => s + v, 0);
  },
  (p) =>
    triples(sticks(p.prompt)).filter((t) => isTriangle(t[0], t[1], t[2]))
      .length,
  (p) => {
    const [L] = ns(p);
    let best = 0;
    for (let a = 1; a < L; a++)
      for (let b = 1; a + b < L; b++)
        if (isTriangle(a, b, L - a - b)) best = Math.max(best, a, b, L - a - b);
    return best;
  },
  (p) => {
    const [S, BC] = ns(p);
    return R(2 * S, BC);
  },
  (p) => options(p).indexOf(`${congruenceCondition(condParts(p.prompt))} 합동`),
  (p) => {
    const base = ANGLE[Object.keys(ANGLE).find((k) => p.prompt.startsWith(k))!];
    const [k] = ns(p);
    return R(base, 2 ** k);
  },
  (p) => byPerimeter(ns(p)[0]),
  (p) => {
    const [a, b] = ns(p);
    return range(1, 100).find((x) => isTriangle(x, x + a, x + b))!;
  },
  (p) => {
    const [eA, eD] = [...p.prompt.matchAll(/\(([^()]*x[^()]*)\)°/g)].map(
      (m) => m[1],
    );
    const x = solveLinear(`${eA} = ${eD}`);
    const A = evalTex(eA, { x });
    const E = Number(p.prompt.match(/∠E = (\d+)°/)![1]);
    return 180 - n(A) - E;
  },
  (p) => {
    const a = Number(p.prompt.match(/∠BAD = (\d+)°/)![1]);
    return 180 - 60 - a;
  },
  (p) =>
    triples(sticks(p.prompt)).filter((t) => isTriangle(t[0], t[1], t[2]))
      .length,
  (p) => byPerimeter(ns(p)[0], (a, b, c) => a === b || b === c),
  (p) => {
    const [P, AB, EF] = ns(p);
    return P - AB - EF;
  },
  (p) => {
    const [L] = ns(p);
    let c = 0;
    for (let a = 1; a <= L; a++)
      for (let b = a; b <= L; b++) if (a + b > L) c++;
    return c;
  },
  (p) => {
    const lens = p.prompt
      .match(/길이가 (.+?) cm, (.+?) cm, (\d+) cm인/)!
      .slice(1, 4);
    return range(1, 100).filter((x) => {
      const [a, b] = lens
        .slice(0, 2)
        .map((e) => n(evalTex(e.replace(/[()]/g, ""), { x })));
      return a > 0 && b > 0 && isTriangle(a, b, Number(lens[2]));
    }).length;
  },
  (p) => {
    const a = Number(p.prompt.match(/∠BAE = (\d+)°/)![1]);
    return 90 - a;
  },
  (p) => byPerimeter(ns(p)[0], (a, b, c) => a < b && b < c),
  (p) => {
    const last = Number(p.prompt.match(/…, (\d+) cm/)![1]);
    return triples(range(1, last)).filter((t) => isTriangle(t[0], t[1], t[2]))
      .length;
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

describe("T90 중1 작도와 합동 단원 평가", () => {
  it("75문항 정답을 문장의 수와 조건으로 다시 계산한다", () => {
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

  it("각의 크기를 묻는 문제에만 단위를 빼라는 안내가 있다", () => {
    for (const p of allProblems(test))
      expect(p.prompt.includes("(단위 ° 는 빼고 수만 답해.)"), p.id).toBe(
        /의 크기는 얼마일까/.test(p.prompt),
      );
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(
        new RegExp(
          `(^|[^\\d.])${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`,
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

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test))
      expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});

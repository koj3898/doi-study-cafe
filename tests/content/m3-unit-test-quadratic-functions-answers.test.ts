import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, eq, evalTex, type Env } from "./tex-eval";
import { affineCoefs, intRoots, rootCount } from "./quad-solve";

const test = loadUnitTest("m.m3.ut.quadratic-functions");
if (!test) throw new Error("이차함수 단원 평가 없음");

/**
 * 함숫값은 식에 직접 넣어 계산하고, 꼭짓점은 양옆 값이 같은 대칭점을 찾아 구한다.
 * 가장 큰·작은 값은 촘촘한 x 값에서 직접 비교하고, 식의 계수는 모든 정수를 대입해 찾는다.
 */
type Check = (p: UnitTestProblem) => number;
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const m0 = (p: UnitTestProblem) => maths(p.prompt)[0];
const rhs = (m: string) => m.split(" = ").slice(1).join(" = ");
const minus = (s: string) => s.replaceAll("−", "-");
const nums = (s: string, re: RegExp) =>
  minus(s).match(re)!.slice(1).map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const num = (tex: string, env: Env = {}) => {
  const f = evalTex(tex, env);
  return f[0] / f[1];
};
const V = (tex: string, env: Env = {}) => {
  const f = evalTex(tex, env);
  if (f[1] !== 1) throw new Error(`정수 아님: ${tex}`);
  return f[0];
};
function vertex(tex: string, env: Env = {}, v = "x"): [number, number] {
  for (let k = -400; k <= 400; k++) {
    const l = evalTex(tex, { ...env, [v]: R(k - 1, 2) });
    const r = evalTex(tex, { ...env, [v]: R(k + 1, 2) });
    if (eq(l, r)) return [k / 2, num(tex, { ...env, [v]: R(k, 2) })];
  }
  throw new Error(`꼭짓점 없음: ${tex}`);
}
/** [lo, hi] 를 0.01 간격으로 훑은 가장 큰 값 */
const scanMax = (f: (x: number) => number, lo: number, hi: number) => {
  let best = -Infinity;
  for (let k = Math.round(lo * 100); k <= Math.round(hi * 100); k++)
    best = Math.max(best, f(k / 100));
  return Math.round(best * 1e6) / 1e6;
};
const dist = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
const pt = (s: string) => nums(s, /점 \((-?\d+), (-?\d+)\)/);
/** 세 점을 지나는 정수 계수 이차식 ax² + bx + c 의 계수 */
const fit = (pts: number[][]) =>
  range(-20, 20).flatMap((a) =>
    range(-20, 20).flatMap((b) =>
      range(-20, 20)
        .filter(
          (c) => a !== 0 && pts.every(([x, y]) => a * x * x + b * x + c === y),
        )
        .map((c) => [a, b, c]),
    ),
  );
/** 그런 계수가 하나뿐일 때 그 계수 */
const fit1 = (pts: number[][]) => {
  const hits = fit(pts);
  if (hits.length !== 1) throw new Error(`계수가 하나가 아님: ${hits.length}`);
  return hits[0];
};

const pattern: Check[] = [
  // 기본
  (p) => V(rhs(m0(p)), { x: nums(p.prompt, /f\((-?\d+)\)의 값/)[0] }),
  (p) => {
    const [x, y] = pt(p.prompt);
    return only(range(-30, 30).filter((a) => V(rhs(m0(p)), { a, x }) === y));
  },
  (p) => vertex(rhs(m0(p))).reduce((a, b) => a + b, 0),
  (p) => vertex(rhs(m0(p)))[0],
  (p) => {
    const [m, n] = nums(
      p.prompt,
      /x축 방향으로 (-?\d+)만큼, y축 방향으로 (-?\d+)만큼/,
    );
    // y = x² 위의 점 (t, t²) 를 옮긴 (t + m, t² + n) 이 (x − p)² + q 위에 있어야 한다
    return only(
      range(-20, 20).flatMap((pp) =>
        range(-20, 20)
          .filter((q) =>
            range(-3, 3).every(
              (t) => V("(x - p)^2 + q", { p: pp, q, x: t + m }) === t * t + n,
            ),
          )
          .map((q) => pp + q),
      ),
    );
  },
  (p) => vertex(rhs(m0(p)))[1],
  (p) => {
    if (p.answer.kind !== "choice") throw new Error("선택형");
    // 폭이 넓을수록 x = 1 에서 |y| 가 작다
    const ys = p.answer.options.map((o) =>
      Math.abs(num(rhs(o.replaceAll("$", "")), { x: 1 })),
    );
    return ys.indexOf(Math.min(...ys));
  },
  (p) => {
    const [x, y] = pt(p.prompt);
    // y = ax² 의 x축 대칭 그래프는 y = −ax²
    return only(range(-30, 30).filter((a) => -V("ax^2", { a, x }) === y));
  },
  // 응용
  (p) => -scanMax((x) => -num(rhs(m0(p)), { x }), -50, 50),
  (p) => scanMax((x) => num(rhs(m0(p)), { x }), -50, 50),
  (p) => dist(intRoots(`${rhs(m0(p))} = 0`)),
  (p) => {
    const [x, y] = pt(p.prompt);
    return only(
      range(-30, 30).filter((a) => a !== 0 && V(rhs(m0(p)), { a, x }) === y),
    );
  },
  (p) => {
    const [x, y] = nums(p.prompt, /점 \((0), (-?\d+)\)/);
    return only(
      range(-30, 30).filter((a) => a !== 0 && V(rhs(m0(p)), { a, x }) === y),
    );
  },
  (p) => {
    const [[x0, y0], [x1, y1]] = [
      nums(p.prompt, /두 점 \((-?\d+), (-?\d+)\)/),
      nums(p.prompt, /\), \((-?\d+), (-?\d+)\)/),
    ];
    const hits = range(-30, 30).flatMap((b) =>
      range(-30, 30)
        .filter(
          (c) => x0 * x0 + b * x0 + c === y0 && x1 * x1 + b * x1 + c === y1,
        )
        .map((c) => 4 + 2 * b + c),
    );
    return only(hits);
  },
  (p) => {
    const f = affineCoefs(`${rhs(m0(p))} = 0`, ["k"]);
    return only(range(-100, 100).filter((k) => rootCount(f([k])) === 1));
  },
  // 복합
  (p) => {
    const t = rhs(m0(p));
    return (dist(intRoots(`${t} = 0`)) * Math.abs(vertex(t)[1])) / 2;
  },
  (p) => {
    const [L] = nums(p.prompt, /둘레가 (\d+) m/);
    return scanMax((x) => x * (L / 2 - x), 0, L / 2);
  },
  (p) => {
    const [lo, hi] = nums(p.prompt, /^(-?\d+) ≤ x ≤ (-?\d+)/);
    return scanMax((x) => num(rhs(m0(p)), { x }), lo, hi);
  },
  (p) => scanMax((t) => num(rhs(m0(p)), { t }), 0, 50),
  (p) => {
    const ps = [...minus(p.prompt).matchAll(/\((-?\d+), (-?\d+)\)/g)].map(
      (m) => [Number(m[1]), Number(m[2])],
    );
    const [a, b, c] = fit1(ps);
    return a * 9 + b * 3 + c;
  },
  // 영재
  (p) => {
    const [d] = nums(p.prompt, /x - y = (\d+)/);
    return -scanMax((x) => -(x * (x - d)), -50, 50);
  },
  (p) => {
    const [r, s] = nums(p.prompt, /x좌표가 (-?\d+), (-?\d+)인/);
    return only(
      range(-30, 30).flatMap((m) =>
        range(-30, 30)
          .filter((n) => {
            const xs = intRoots("x^2 = mx + n", { m, n }, -50, 50);
            return xs.length === 2 && xs.includes(r) && xs.includes(s);
          })
          .map((n) => m + n),
      ),
    );
  },
  (p) => {
    const ys = range(-20, 20).map((a) => vertex(rhs(m0(p)), { a })[1]);
    const lo = Math.min(...ys);
    return only(range(-20, 20).filter((_, i) => ys[i] === lo));
  },
  // 올림피아드
  (p) => {
    const t = rhs(m0(p));
    let cnt = 0;
    for (let x = -50; x <= 50; x++)
      for (let y = -100; y <= 100; y++) {
        const f = V(t, { x });
        // 아래로 볼록이라 둘러싸인 부분은 포물선 위, x축 아래(경계 포함)
        if (f <= y && y <= 0) cnt++;
      }
    return cnt;
  },
  (p) => {
    const [f0, f1, f2] = nums(
      p.prompt,
      /f\(0\) = (-?\d+), f\(1\) = (-?\d+), f\(2\) = (-?\d+)/,
    );
    const [a, b, c] = fit1([
      [0, f0],
      [1, f1],
      [2, f2],
    ]);
    return 25 * a + 5 * b + c;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T106 중3 이차함수 단원 평가", () => {
  it("75문항 정답을 함숫값·대칭점·직접 비교·모든 경우 대입으로 다시 구한다", () => {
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
    // 모든 경우 대입이 무거워 커버리지 측정 중에는 기본 5초를 넘길 수 있다 (T133)
  }, 30_000);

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
      expect(minus(p.solution), p.id).toMatch(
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

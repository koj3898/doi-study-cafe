import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, cmp, dec, div, eq, evalTex, maths, mul, nums, solveLinear, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.coordinates");
if (!test) throw new Error("좌표평면과 그래프 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
type Pt = [number, number];
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const toNum = (s: string) => Number(s.replace("−", "-"));
/** $ 밖의 점 (a, b) 들 */
const points = (s: string): Pt[] =>
  [...s.replace(/\$[^$]*\$/g, " ").matchAll(/\(([−-]?\d+), ([−-]?\d+)\)/g)].map((m) => [toNum(m[1]), toNum(m[2])]);
/** (k, 10) 처럼 문자가 들어간 점의 수 */
const letterPoint = (s: string, letter: string) => toNum(s.match(new RegExp(`\\(${letter}, ([−-]?\\d+)\\)`))![1]);
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options;
};
const only = (xs: number[], id: string) => {
  expect(xs.length, id).toBe(1);
  return xs[0];
};
const rhs = (e: string) => e.replace(/^y = /, "");
const quadrant = (x: Fraction | number, y: Fraction | number) => {
  const sx = typeof x === "number" ? Math.sign(x) : Math.sign(x[0]);
  const sy = typeof y === "number" ? Math.sign(y) : Math.sign(y[0]);
  expect(sx * sy).not.toBe(0);
  return sx > 0 ? (sy > 0 ? 1 : 4) : sy > 0 ? 2 : 3;
};
/** 신발끈 공식으로 다각형 넓이 */
const area = (pts: Pt[]) => {
  let s = 0;
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  });
  return R(Math.abs(s), 2);
};
const divisorCount = (k: number) => Array.from({ length: k }, (_, i) => i + 1).filter((d) => k % d === 0).length;
const QUAD = ["제1사분면", "제2사분면", "제3사분면", "제4사분면"];

const pattern: Check[] = [
  (p) => quadrant(...points(p.prompt)[0]) - 1,
  (p) => {
    const [x, y] = points(p.prompt)[0];
    const image: Pt = p.prompt.startsWith("x축") ? [x, -y] : p.prompt.startsWith("y축") ? [-x, y] : [-x, -y];
    expect(p.prompt).toMatch(/^(x축|y축|원점)에 대하여/);
    return only(
      options(p).flatMap((o, i) => (points(o)[0][0] === image[0] && points(o)[0][1] === image[1] ? [i] : [])),
      p.id,
    );
  },
  (p) => {
    const [x1, y1, x2] = nums(p.prompt);
    return mul(div(y1, x1), x2);
  },
  (p) => {
    const [x1, y1, x2] = nums(p.prompt);
    return div(mul(x1, y1), x2);
  },
  (p) => evalTex(rhs(maths(p.prompt)[0]), { x: nums(p.prompt)[0] }),
  (p) => {
    const [x, y] = points(p.prompt)[0];
    return x * y;
  },
  (p) => (cmp(evalTex(rhs(maths(p.prompt)[0]), { x: 1 }), W(0)) > 0 ? 0 : 1),
  (p) => {
    const [ex, ey] = maths(p.prompt)[0].slice(1, -1).split(", ");
    const onY = p.prompt.includes("y축 위");
    return solveLinear(`${onY ? ex : ey} = 0`, "a");
  },
  (p) => area(points(p.prompt)),
  (p) => {
    const [x, y] = points(p.prompt)[0];
    return div(W(letterPoint(p.prompt, "k")), R(y, x));
  },
  (p) => {
    const [x, y] = points(p.prompt)[0];
    return R(x * y, letterPoint(p.prompt, "b"));
  },
  (p) => {
    const k = n(evalTex(rhs(maths(p.prompt)[0]), { x: 1 }));
    return 2 * divisorCount(k);
  },
  (p) => {
    const [one, perLiter, distance] = ns(p);
    expect(one).toBe(1);
    return R(distance, perLiter);
  },
  (p) => {
    const [teeth, , turnsA, , turnsB] = ns(p);
    return R(teeth * turnsA, turnsB);
  },
  (p) => {
    const q = QUAD.findIndex((name) => p.prompt.includes(name)) + 1;
    const [ex, ey] = maths(p.prompt)[0].slice(1, -1).split(", ");
    // 크기를 여러 가지로 바꿔 넣어도 같은 사분면이어야 답이 하나로 정해진다
    const found = new Set(
      [1, 2, 3, 5, 7].flatMap((ma) =>
        [1, 2, 3, 5, 7].map((mb) => {
          const rep = { a: [1, -1, -1, 1][q - 1] * ma, b: [1, 1, -1, -1][q - 1] * mb };
          return quadrant(evalTex(ex, rep), evalTex(ey, rep));
        }),
      ),
    );
    expect(found.size, p.id).toBe(1);
    return [...found][0];
  },
  (p) => area(points(p.prompt)),
  (p) => {
    const [bx, by] = points(p.prompt)[0];
    const x = toNum(p.prompt.match(/\(([−-]?\d+), k\)/)![1]);
    return R(bx * by, x * x);
  },
  (p) => {
    const slope = evalTex(rhs(maths(p.prompt)[0]), { x: 1 });
    const [x] = ns(p);
    return div(mul(W(x), mul(slope, W(x))), W(2));
  },
  (p) => {
    const [f, g] = maths(p.prompt).map(rhs);
    const found: Fraction[] = [];
    for (let x = 1; x <= 50; x++) if (eq(evalTex(f, { x }), evalTex(g, { x }))) found.push(add(W(x), evalTex(f, { x })));
    expect(found.length).toBe(1);
    return found[0];
  },
  (p) => {
    const [a, b, d] = ns(p);
    return R(d, a - b);
  },
  (p) => {
    const f = rhs(maths(p.prompt)[0]);
    let c = 0;
    for (let x = -100; x < 0; x++) {
      const y = evalTex(f, { x });
      if (y[1] === 1 && y[0] > 0) c++;
    }
    return c;
  },
  (p) => {
    const [[ax, ay], [bx, by]] = points(p.prompt);
    return add(R(ay, ax), R(by, bx));
  },
  (p) => {
    const [x, y] = points(p.prompt)[0];
    return area([
      [x, y],
      [x, -y],
      [-x, y],
    ]);
  },
  (p) => {
    const [count] = ns(p);
    for (let a = 1; ; a++) if (divisorCount(a) === count) return a;
  },
  (p) => {
    const [f, g, line] = maths(p.prompt);
    const x = n(evalTex(line.replace("x = ", "")));
    const d = sub(evalTex(rhs(f), { x }), evalTex(rhs(g), { x }));
    return div(mul(R(Math.abs(d[0]), d[1]), W(x)), W(2));
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3]) pattern.forEach((c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c));

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction") return R(p.answer.value[0], p.answer.value[1]);
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

const SIGN = "(음수는 부호 버튼 −, 양수는 + 로 답해.)";

describe("T88 중1 좌표평면과 그래프 단원 평가", () => {
  it("75문항 정답을 문장의 식·점·수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      if (p.answer.kind === "choice") expect(actual(p), p.id).toBe(want);
      else expect(actual(p), p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("부호 버튼을 쓰는 문제에만 안내가 있고, 넓이·개수 같은 답은 양수다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "choice") continue;
      const signed = "signed" in p.answer && p.answer.signed === true;
      expect(p.prompt.includes(SIGN), p.id).toBe(signed);
      const value = p.answer.kind === "number" ? p.answer.value : p.answer.kind === "fraction" ? p.answer.value[0] : 0;
      if (!signed) expect(value, p.id).toBeGreaterThan(0);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number") {
        const v = String(p.answer.value).replace("-", "−");
        expect(p.solution, p.id).toMatch(new RegExp(`(^|[^\\d.])${v}($|[^\\d.])`));
      } else if (p.answer.kind === "fraction") {
        const [num, den] = p.answer.value;
        expect(p.solution, p.id).toContain(`\\frac{${Math.abs(num)}}{${den}}`);
      }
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

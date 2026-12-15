import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import {
  R,
  W,
  add,
  cmp,
  dec,
  div,
  eq,
  evalTex,
  maths,
  mul,
  neg,
  sub,
  type Env,
} from "./tex-eval";

const test = loadUnitTest("m.m2.ut.linear-functions");
if (!test) throw new Error("일차함수와 그래프 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
type Pt = [Fraction, Fraction];
type Lin = [Fraction, Fraction, Fraction]; // a·x + b·y = c

const signed = (s: string) => Number(s.replace("−", "-"));
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const abs = (a: Fraction) => (a[0] < 0 ? neg(a) : a);

/** "y = 식" 또는 "f(x) = 식" 의 우변을 x 에서 계산 */
const rhs = (e: string) => e.split(" = ")[1];
const at = (e: string, x: number | Fraction) => evalTex(rhs(e), { x });
/** y = (기울기)x + (y절편) */
const slopeInt = (e: string): [Fraction, Fraction] => {
  const [f0, f1] = [at(e, 0), at(e, 1)];
  expect(at(e, 2), e).toEqual(add(f1, sub(f1, f0))); // 정말 일차식
  return [sub(f1, f0), f0];
};
/** 등식을 a·x + b·y = c 로 */
function lin(equation: string, env: Env = {}): Lin {
  const [l, r] = equation.split(" = ");
  const f = (x: number, y: number) =>
    sub(evalTex(l, { ...env, x, y }), evalTex(r, { ...env, x, y }));
  const c0 = f(0, 0);
  const [a, b] = [sub(f(1, 0), c0), sub(f(0, 1), c0)];
  expect(f(2, 3), equation).toEqual(add(add(mul(a, W(2)), mul(b, W(3))), c0));
  return [a, b, neg(c0)];
}
const det = (p: Lin, q: Lin) => sub(mul(p[0], q[1]), mul(q[0], p[1]));
function meet(e1: string, e2: string, env: Env = {}): Pt {
  const p = lin(e1, env);
  const q = lin(e2, env);
  const d = det(p, q);
  expect(d[0]).not.toBe(0);
  return [
    div(sub(mul(p[2], q[1]), mul(q[2], p[1])), d),
    div(sub(mul(p[0], q[2]), mul(q[0], p[2])), d),
  ];
}
/** 신발끈 공식 */
function area(pts: Pt[]): Fraction {
  let s = W(0);
  pts.forEach(([x1, y1], k) => {
    const [x2, y2] = pts[(k + 1) % pts.length];
    s = add(s, sub(mul(x1, y2), mul(x2, y1)));
  });
  return div(abs(s), W(2));
}
/** 문장 속 점 (x, y) 들 (k 는 그대로 둔다) */
const points = (s: string) =>
  [...s.matchAll(/\((k|−?\d+), (k|−?\d+)\)/g)].map((m) => [m[1], m[2]]);
const P = (x: string, y: string): Pt => [W(signed(x)), W(signed(y))];
const slope = ([x1, y1]: Pt, [x2, y2]: Pt) => div(sub(y2, y1), sub(x2, x1));

const QUAD = ["제1사분면", "제2사분면", "제3사분면", "제4사분면"];

const pattern: Check[] = [
  // 기본
  (p) => {
    const [fdef, expr] = maths(p.prompt);
    const m = expr.match(/^f\((-?\d+)\) - f\((-?\d+)\)$/)!;
    return sub(at(fdef, Number(m[1])), at(fdef, Number(m[2])));
  },
  (p) => {
    const [[x, y]] = points(p.prompt);
    if (p.answer.kind !== "choice") throw new Error("선택형이어야 해");
    const hits = p.answer.options
      .map((o, i) => [i, at(o.replace(/\$/g, ""), signed(x))] as const)
      .filter(([, v]) => eq(v, W(signed(y))))
      .map(([i]) => i);
    expect(hits.length, p.id).toBe(1);
    return hits[0];
  },
  (p) => {
    const [a, b] = points(p.prompt);
    return slope(P(a[0], a[1]), P(b[0], b[1]));
  },
  (p) => {
    const [a, b] = slopeInt(maths(p.prompt)[0]);
    return add(div(neg(b), a), b);
  },
  (p) => {
    const [a, b] = slopeInt(maths(p.prompt)[0]);
    const k = signed(p.prompt.match(/y축 방향으로 (−?\d+)만큼/)![1]);
    return div(neg(add(b, W(k))), a);
  },
  (p) => {
    const [a, b, c] = lin(maths(p.prompt)[0]);
    return add(div(c, a), div(c, b));
  },
  (p) => {
    const w0 = n1(p.prompt, /물이 (\d+) L 들어 있는/);
    const r = n1(p.prompt, /1분에 (\d+) L씩/);
    const T = n1(p.prompt, /물이 (\d+) L가 되는/);
    expect(p.prompt).toContain(`y = ${r}x + ${w0}`);
    const t = range(1, 1000).filter((x) => w0 + r * x === T);
    expect(t.length).toBe(1);
    return t[0];
  },
  (p) => {
    const sa = /a > 0/.test(p.prompt) ? 1 : -1;
    const sb = /b > 0/.test(p.prompt) ? 1 : -1;
    const hit = new Set<number>();
    for (const k of range(-500, 500)) {
      const x = k / 10;
      const y = sa * x + sb;
      if (x > 0 && y > 0) hit.add(0);
      if (x < 0 && y > 0) hit.add(1);
      if (x < 0 && y < 0) hit.add(2);
      if (x > 0 && y < 0) hit.add(3);
    }
    const miss = range(0, 3).filter((q) => !hit.has(q));
    expect(miss.length).toBe(1);
    if (p.answer.kind === "choice") expect(p.answer.options).toEqual(QUAD);
    return miss[0];
  },
  // 응용
  (p) => {
    const [a, b] = points(p.prompt).map(([x, y]) => P(x, y));
    const s = slope(a, b);
    return sub(s, sub(a[1], mul(s, a[0])));
  },
  (p) => {
    const [a] = slopeInt(maths(p.prompt)[0]);
    const x0 = signed(p.prompt.match(/x절편이 (−?\d+)인/)![1]);
    return neg(mul(a, W(x0))); // y = ax + b 가 (x0, 0) 을 지난다
  },
  (p) => {
    const [a, b, c] = lin(maths(p.prompt)[0]);
    return div(abs(mul(div(c, a), div(c, b))), W(2));
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const [x, y] = meet(e1, e2);
    return add(x, y);
  },
  (p) => {
    const pts = points(p.prompt);
    const known = pts.filter(([x, y]) => x !== "k" && y !== "k");
    const [unknown] = pts.filter(([x, y]) => x === "k" || y === "k");
    const [a, b] = known.map(([x, y]) => P(x, y));
    const s = slope(a, b);
    if (unknown[0] === "k")
      return add(div(sub(W(signed(unknown[1])), a[1]), s), a[0]);
    return add(a[1], mul(s, sub(W(signed(unknown[0])), a[0])));
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const ok = range(-50, 50).filter((a) => {
      const P1 = lin(e1, { a });
      const Q = lin(e2, { a });
      const same =
        eq(mul(P1[0], Q[2]), mul(Q[0], P1[2])) &&
        eq(mul(P1[1], Q[2]), mul(Q[1], P1[2]));
      return det(P1, Q)[0] === 0 && !same;
    });
    expect(ok.length).toBe(1);
    return ok[0];
  },
  (p) => {
    const [w1, l1, w2, l2] = [
      ...p.prompt.matchAll(/(\d+) g인 추를 달면 (\d+) cm/g),
    ].flatMap((m) => [Number(m[1]), Number(m[2])]);
    const L = n1(p.prompt, /길이가 (\d+) cm가 되는/);
    const a = R(l2 - l1, w2 - w1);
    const b = sub(W(l1), mul(a, W(w1)));
    return div(sub(W(L), b), a);
  },
  // 복합
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const xi = (e: string) => {
      const [a, b] = slopeInt(e);
      return div(neg(b), a);
    };
    return area([[xi(e1), W(0)], [xi(e2), W(0)], meet(e1, e2)]);
  },
  (p) => {
    const v1 = n1(p.prompt, /분속 (\d+) m로 출발/);
    const t = n1(p.prompt, /(\d+)분 뒤에/);
    const v2 = n1(p.prompt, /형이 같은 길로 분속 (\d+) m/);
    // 1분마다 확인: 형이 출발한 지 x분 후 두 사람의 위치가 같아지는 때
    const x = range(1, 10000).find((m) => v2 * m === v1 * (m + t))!;
    return v2 * x;
  },
  (p) => {
    const a0 = n1(p.prompt, /물통 A에는 물이 (\d+) L/);
    const ra = n1(p.prompt, /1분에 (\d+) L씩 빠져/);
    const b0 = n1(p.prompt, /물통 B에는 물이 (\d+) L/);
    const rb = n1(p.prompt, /1분에 (\d+) L씩 채워져/);
    const x = range(1, 10000).find((m) => a0 - ra * m === b0 + rb * m)!;
    return a0 - ra * x;
  },
  (p) => {
    const [e1, e2, par] = maths(p.prompt);
    const [x, y] = meet(e1, e2);
    const [a] = slopeInt(par);
    return sub(y, mul(a, x));
  },
  (p) => {
    const [pa, pb, pc, pd] = [
      ...p.prompt.matchAll(/기본요금 (\d+)원에 1분마다 (\d+)원/g),
    ].flatMap((m) => [Number(m[1]), Number(m[2])]);
    return range(1, 100000).find((x) => pc + pd * x < pa + pb * x)!;
  },
  // 영재
  (p) => {
    const [e] = maths(p.prompt);
    const [A, B] = points(p.prompt).map(([x, y]) => P(x, y));
    // 선분 위의 점을 1/100 간격으로 따라가며 그 점을 지나는 a 를 모은다(끝점 포함)
    const as = range(0, 100).map((k) => {
      const t = R(k, 100);
      const x = add(A[0], mul(t, sub(B[0], A[0])));
      const y = add(A[1], mul(t, sub(B[1], A[1])));
      expect(x[0]).not.toBe(0);
      const c = evalTex(rhs(e), { a: 0, x: 0 });
      return div(sub(y, c), x);
    });
    const sorted = [...as].sort(cmp);
    return add(sorted[0], sorted[sorted.length - 1]);
  },
  (p) => {
    const [l1, l2, l3] = maths(p.prompt);
    return area([meet(l1, l2), meet(l2, l3), meet(l3, l1)]);
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const q = lin(e2);
    return range(-300, 300).filter((a) => {
      if (a === 0) return false;
      if (det(lin(e1, { a }), q)[0] === 0) return false;
      const [x, y] = meet(e1, e2, { a });
      return x[1] === 1 && y[1] === 1 && x[0] >= 1 && y[0] >= 1;
    }).length;
  },
  // 올림피아드
  (p) => {
    const ff = maths(p.prompt)[1];
    expect(ff).toMatch(/^f\(f\(x\)\) = /);
    const [P2, Q] = slopeInt(ff);
    const pos = /a > 0/.test(p.prompt);
    const k = signed(p.prompt.match(/일 때 f\((−?\d+)\)의 값/)![1]);
    // f(f(x)) = a²x + (a + 1)b 를 모든 정수 a, 정수 b 후보로 확인
    const sols: [number, number][] = [];
    for (const a of range(-30, 30))
      for (const b of range(-100, 100))
        if (
          a !== 0 &&
          a > 0 === pos &&
          eq(W(a * a), P2) &&
          eq(W(a * b + b), Q)
        )
          sols.push([a, b]);
    expect(sols.length).toBe(1);
    return sols[0][0] * k + sols[0][1];
  },
  (p) => {
    const [l1, l2, l3, l4] = maths(p.prompt);
    expect(slopeInt(l1)[0]).toEqual(slopeInt(l2)[0]);
    expect(slopeInt(l3)[0]).toEqual(slopeInt(l4)[0]);
    return area([meet(l1, l3), meet(l3, l2), meet(l2, l4), meet(l4, l1)]);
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
  if (p.answer.kind === "fraction")
    return R(p.answer.value[0], p.answer.value[1]);
  throw new Error(`${p.id} 정답 형식`);
}

describe("T98 중2 일차함수와 그래프 단원 평가", () => {
  it("75문항 정답을 문장의 식과 수로 정확히 다시 계산한다", () => {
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

  it("분수 답은 기약분수이고, 음수 답에는 부호 입력 안내가 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind === "fraction") {
        const [n, d] = p.answer.value;
        expect(R(n, d), p.id).toEqual([n, d]);
        expect(p.prompt, p.id).toContain("기약분수");
      }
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
        new RegExp(
          `(^|[^\\d.])${String(p.answer.value).replace("-", "−")}($|[^\\d.])`,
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

  it("세 회와 기존 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => squash(p.prompt));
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

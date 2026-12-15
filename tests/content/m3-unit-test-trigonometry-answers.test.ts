import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { realEval } from "./real-eval";

const test = loadUnitTest("m.m3.ut.trigonometry");
if (!test) throw new Error("삼각비 단원 평가 없음");

/**
 * 삼각형을 좌표에 직접 그려 길이(두 점 사이 거리)·넓이(신발끈 공식)·각(atan2)을 잰다.
 * 특수한 각의 값도 표 대신 Math.sin·cos·tan 으로 계산한다.
 */
type Check = (p: UnitTestProblem) => number;
type P = [number, number];
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const n = (s: string, re: RegExp) => s.match(re)!.slice(1).map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rad = (d: number) => (d * Math.PI) / 180;
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const area = (a: P, b: P, c: P) =>
  Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** A 를 원점, AB 를 x축 위에 두고 AC 를 끼인각만큼 돌려 놓는다 */
function sas(b: number, c: number, angDeg: number) {
  const A: P = [0, 0];
  const B: P = [c, 0];
  const C: P = [b * Math.cos(rad(angDeg)), b * Math.sin(rad(angDeg))];
  return { A, B, C, a: dist(B, C), area: area(A, B, C) };
}
/** ∠C = 90°: C(0,0), A(AC,0), B(0,BC) */
function right(AC: number, BC: number) {
  const C: P = [0, 0];
  const A: P = [AC, 0];
  const B: P = [0, BC];
  const AB = dist(A, B);
  return { A, B, C, AB, sinA: BC / AB, cosA: AC / AB, tanA: BC / AC };
}
const onlyAngle = (f: (d: number) => boolean) => {
  const hits = range(1, 89).filter(f);
  expect(hits.length).toBe(1);
  return hits[0];
};
const frac = (s: string, name: string) => {
  const [p, q] = n(s, new RegExp(`${name} = (\\d+)/(\\d+)`));
  return p / q;
};
/** 이분법으로 f(t) = target 인 t (f 는 증가) */
function solve(f: (t: number) => number, target: number) {
  let lo = 1e-9;
  let hi = 1e4;
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (f(m) < target) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
/** x = a + b√3 (a, b 자연수) 의 a + b */
function abRoot3(x: number) {
  const hits = range(1, 200).flatMap((a) =>
    range(1, 200)
      .filter((b) => close(a + b * Math.sqrt(3), x))
      .map((b) => a + b),
  );
  expect(hits.length).toBe(1);
  return hits[0];
}
const deg3 = (tex: string) =>
  tex.replace(/\\(sin|cos|tan) (\d+)\^\\circ/g, (_, f: string, d: string) => {
    const v = Math[f as "sin" | "cos" | "tan"](rad(Number(d)));
    return `(${v.toPrecision(17)})`;
  });

const pattern: Check[] = [
  // 기본
  (p) => {
    const [ab, bc, ca] = n(p.prompt, /AB = (\d+), BC = (\d+), CA = (\d+)/);
    const t = right(ca, bc);
    expect(close(t.AB, ab)).toBe(true);
    return t.sinA;
  },
  (p) => {
    const [ab, bc, ca] = n(p.prompt, /AB = (\d+), BC = (\d+), CA = (\d+)/);
    const t = right(ca, bc);
    expect(close(t.AB, ab)).toBe(true);
    return t.cosA;
  },
  (p) => {
    const [ac, bc] = n(p.prompt, /AC = (\d+), BC = (\d+)/);
    return right(ac, bc).tanA;
  },
  (p) => {
    const [ab] = n(p.prompt, /AB = (\d+)/);
    const s = frac(p.prompt, "sin A");
    const hits = range(1, 100).flatMap((x) =>
      range(1, 100)
        .filter((y) => close(right(x, y).AB, ab) && close(right(x, y).sinA, s))
        .map((y) => y),
    );
    expect(hits.length).toBe(1);
    return hits[0];
  },
  (p) => {
    const [, fn, val] = maths(p.prompt)[0].match(/^\\(sin|cos|tan) A = (.+)$/)!;
    const v = realEval(val);
    return onlyAngle((d) =>
      close(Math[fn as "sin" | "cos" | "tan"](rad(d)), v),
    );
  },
  (p) => r6(realEval(deg3(maths(p.prompt)[0]))),
  (p) => {
    const [ang] = n(p.prompt, /∠A = (\d+)°/);
    const [, given, len] = p.prompt.match(/(AB|AC) = (\d+)일 때/)!;
    const target = p.prompt.match(/일 때 (AB|AC|BC)의 길이/)![1];
    // A(0,0), C(t,0), B(t, t·tan A): 주어진 변이 len 이 되는 t
    const tri = (t: number) => {
      const A: P = [0, 0];
      const C: P = [t, 0];
      const B: P = [t, t * Math.tan(rad(ang))];
      return { AB: dist(A, B), AC: dist(A, C), BC: dist(B, C) };
    };
    const t = solve((t) => tri(t)[given as "AB" | "AC"], Number(len));
    return r6(tri(t)[target as "AB" | "AC" | "BC"]);
  },
  (p) => {
    const [b, c, ang] = n(
      p.prompt,
      /길이가 (\d+), (\d+)이고 그 끼인각이 (\d+)°/,
    );
    return r6(sas(b, c, ang).area);
  },
  // 응용
  (p) => {
    const [d] = n(p.prompt, /나무에서 (\d+) m/);
    const [e] = n(p.prompt, /눈높이 (\d+) m/);
    const [t] = n(p.prompt, /tan 값이 ([\d.]+)/);
    return r6(d * t + e);
  },
  (p) => {
    const [b, c, ang] = n(
      p.prompt,
      /길이가 (\d+), (\d+)이고 그 끼인각이 (\d+)°/,
    );
    return r6(sas(b, c, ang).area / Math.sqrt(3));
  },
  (p) => {
    const [b, c] = n(p.prompt, /AB = (\d+), AC = (\d+)/);
    return r6(sas(c, b, 60).a);
  },
  (p) => Math.sin(Math.acos(frac(p.prompt, "cos A"))),
  (p) => {
    const [a, b, ang] = n(
      p.prompt,
      /길이가 (\d+), (\d+)이고 그 끼인각이 (\d+)°/,
    );
    return r6(2 * sas(a, b, ang).area);
  },
  (p) => {
    const [h] = n(maths(p.prompt)[0], /^(\d+)\\sqrt/);
    // 옥상 (0, h√3) 에서 내려본각 60° 로 보이는 지면의 점 (x, 0)
    const H = h * Math.sqrt(3);
    // 내려본각은 수평선과 시선이 이루는 각: atan(H / x) 가 60° 인 x
    return r6(solve((x) => -Math.atan(H / x), -rad(60)));
  },
  (p) => {
    const t = frac(p.prompt, "tan A");
    const [ac] = n(p.prompt, /AC = (\d+)/);
    return r6(right(ac, ac * t).AB);
  },
  // 복합
  (p) => {
    const [d] = n(p.prompt, /산 쪽으로 (\d+) m/);
    // P(x, x tan 30°) 가 B(d, 0) 에서 60° 로 보인다
    const x = solve((x) => -Math.atan2(x * Math.tan(rad(30)), x - d), -rad(60));
    return r6((x * Math.tan(rad(30))) / Math.sqrt(3));
  },
  (p) => {
    const [s] = n(p.prompt, /한 변이 (\d+)인 정육각형/);
    // 정육각형 꼭짓점을 좌표에 찍고 중심과 이은 삼각형 6개의 넓이를 더한다
    const V: P[] = range(0, 5).map((k) => [
      s * Math.cos(rad(60 * k)),
      s * Math.sin(rad(60 * k)),
    ]);
    expect(close(dist(V[0], V[1]), s)).toBe(true);
    return r6(
      V.reduce((acc, v, k) => acc + area([0, 0], v, V[(k + 1) % 6]), 0) /
        Math.sqrt(3),
    );
  },
  (p) => {
    const [h] = n(p.prompt, /AH의 길이가 (\d+)/);
    const B: P = [-h / Math.tan(rad(45)), 0];
    const C: P = [h / Math.tan(rad(30)), 0];
    return abRoot3(dist(B, C));
  },
  (p) => {
    const [b, c] = n(p.prompt, /AB = (\d+), AC = (\d+)/);
    return r6(sas(c, b, 120).a);
  },
  (p) => {
    const [d1, d2] = n(p.prompt, /길이가 (\d+), (\d+)이고/);
    // 대각선을 아무 비율(1:2, 1:3)로 나눠도 네 삼각형 넓이의 합은 같다
    const [p1, q1, p2, q2] = [d1 / 3, (2 * d1) / 3, d2 / 4, (3 * d2) / 4];
    const parts = [
      sas(p1, p2, 30).area,
      sas(p2, q1, 150).area,
      sas(q1, q2, 30).area,
      sas(q2, p1, 150).area,
    ];
    return r6(parts.reduce((a, b) => a + b, 0));
  },
  // 영재
  (p) => {
    const [ac, bc] = n(p.prompt, /AC = (\d+), BC = (\d+)/);
    const { A, B, C } = right(ac, bc);
    const t =
      ((C[0] - A[0]) * (B[0] - A[0]) + (C[1] - A[1]) * (B[1] - A[1])) /
      dist(A, B) ** 2;
    const H: P = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
    return r6(dist(A, H));
  },
  (p) => {
    const t = frac(p.prompt, "tan A");
    const r = right(1, t);
    return r.sinA * r.cosA;
  },
  (p) => {
    const [ab, bc, ca] = n(p.prompt, /AB = (\d+), BC = (\d+), CA = (\d+)/);
    const x = (ab ** 2 - ca ** 2 + bc ** 2) / (2 * bc);
    const A: P = [x, Math.sqrt(ab ** 2 - x ** 2)];
    expect(close(dist(A, [bc, 0]), ca)).toBe(true);
    return r6(area(A, [0, 0], [bc, 0]));
  },
  // 올림피아드
  (p) => {
    const [r] = n(p.prompt, /반지름이 (\d+)인/);
    const V: P[] = range(0, 11).map((k) => [
      r * Math.cos(rad(30 * k)),
      r * Math.sin(rad(30 * k)),
    ]);
    return r6(
      V.reduce((acc, v, k) => acc + area([0, 0], v, V[(k + 1) % 12]), 0),
    );
  },
  (p) => {
    const [a, b] = n(p.prompt, /길이가 (\d+), (\d+)인/);
    return r6(Math.max(...range(1, 179).map((d) => sas(a, b, d).area)));
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T107 중3 삼각비 단원 평가", () => {
  it("75문항 정답을 좌표에 그린 삼각형으로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      const a = p.answer;
      if (a.kind === "number") expect(a.value, p.id).toBe(want);
      else if (a.kind === "fraction") {
        expect(close(a.value[0] / a.value[1], want), p.id).toBe(true);
        const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
        expect(g(a.value[0], a.value[1]), p.id).toBe(1);
        expect(p.prompt, p.id).toContain("기약분수");
      } else throw new Error(`${p.id} 정답 형식`);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("각도 답에는 단위 안내가 있다", () => {
    for (const p of allProblems(test))
      if (p.prompt.includes("몇 도"))
        expect(p.prompt, p.id).toContain("(단위 ° 는 빼고 수만 답해.)");
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      const v =
        p.answer.kind === "number"
          ? String(p.answer.value)
          : p.answer.kind === "fraction"
            ? `${p.answer.value[0]}/${p.answer.value[1]}`
            : "";
      expect(p.solution.replaceAll("−", "-"), p.id).toMatch(
        new RegExp(`(^|[^\\d./])${v}($|[^\\d./])`),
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

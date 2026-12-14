import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, add, div, dec, linear, nums, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.basic-figures");
if (!test) throw new Error("기본 도형 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
type V3 = [number, number, number];
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const KOR: Record<string, number> = {
  두: 2,
  세: 3,
  네: 4,
  다섯: 5,
  여섯: 6,
  일곱: 7,
  여덟: 8,
  아홉: 9,
  열: 10,
};
const kor = (s: string, after: string) =>
  KOR[
    s.match(new RegExp(`(두|세|네|다섯|여섯|일곱|여덟|아홉|열) ${after}`))![1]
  ];
const GON: Record<string, number> = {
  삼: 3,
  사: 4,
  오: 5,
  육: 6,
  칠: 7,
  팔: 8,
  구: 9,
  십: 10,
};
const gon = (s: string) =>
  GON[s.match(/(삼|사|오|육|칠|팔|구|십)각(기둥|뿔)/)![1]];
const choose2 = (k: number) => (k * (k - 1)) / 2;

/** "(3x − 20)°", "2x°" 처럼 적힌 각의 식들 */
const angleExprs = (s: string) =>
  [...s.matchAll(/(?:\(([^()]+)\)|(\d*x))°/g)].map((m) => m[1] ?? m[2]);
const lin = (e: string) => {
  const l = linear(e);
  expect(l, e).not.toBeNull();
  return l!;
};
/** 식들이 모두 같을 때(total 없음) 또는 합이 total 일 때의 x */
function solveAngles(es: string[], total?: number): Fraction {
  const parts = es.map(lin);
  if (total === undefined) {
    const [[a1, b1], [a2, b2]] = parts;
    return div(sub(b2, b1), sub(a1, a2));
  }
  const a = parts.reduce((s, [c]) => add(s, c), W(0));
  const b = parts.reduce((s, [, c]) => add(s, c), W(0));
  return div(sub(W(total), b), a);
}

/* ---------- 직선 위치 관계 (3차원) ---------- */
const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tiny = (v: V3) => v.every((x) => Math.abs(x) < 1e-9);
type Rel = "parallel" | "intersect" | "skew" | "same";
function relation([p1, p2]: [V3, V3], [q1, q2]: [V3, V3]): Rel {
  const c = cross(minus(p2, p1), minus(q2, q1));
  if (tiny(c))
    return tiny(cross(minus(p2, p1), minus(q1, p1))) ? "same" : "parallel";
  return Math.abs(dot(minus(q1, p1), c)) < 1e-9 ? "intersect" : "skew";
}
const REL: Record<string, Rel> = {
  평행한: "parallel",
  "한 점에서 만나는": "intersect",
  "꼬인 위치에 있는": "skew",
};
const relWord = (s: string) =>
  REL[Object.keys(REL).find((k) => s.includes(k))!];
/** 직육면체·정육면체 ABCD-EFGH: 윗면 ABCD, 바로 아래 EFGH */
const box = (w: number, d: number): Record<string, V3> => ({
  A: [0, 0, 1],
  B: [w, 0, 1],
  C: [w, d, 1],
  D: [0, d, 1],
  E: [0, 0, 0],
  F: [w, 0, 0],
  G: [w, d, 0],
  H: [0, d, 0],
});
const BOX_EDGES = [
  "AB",
  "BC",
  "CD",
  "DA",
  "EF",
  "FG",
  "GH",
  "HE",
  "AE",
  "BF",
  "CG",
  "DH",
];
const FACE_DIAGONALS = [
  "AC",
  "BD",
  "EG",
  "FH",
  "AF",
  "BE",
  "CH",
  "DG",
  "AH",
  "DE",
  "BG",
  "CF",
];
const seg = (P: Record<string, V3>, name: string): [V3, V3] => [
  P[name[0]],
  P[name[1]],
];
/** 정 k각기둥: 윗면 0..k−1, 아랫면 k..2k−1 */
function prismEdges(k: number): [V3, V3][] {
  const top: V3[] = Array.from({ length: k }, (_, i) => [
    Math.cos((2 * Math.PI * i) / k),
    Math.sin((2 * Math.PI * i) / k),
    1,
  ]);
  const bottom: V3[] = top.map(([x, y]) => [x, y, 0]);
  return [
    ...top.map((v, i): [V3, V3] => [v, top[(i + 1) % k]]),
    ...bottom.map((v, i): [V3, V3] => [v, bottom[(i + 1) % k]]),
    ...top.map((v, i): [V3, V3] => [v, bottom[i]]),
  ];
}

/* ---------- 시계 ---------- */
function smallAngle(h: number, m: number): number {
  const t = (((30 * h - 5.5 * m) % 360) + 360) % 360;
  return Math.min(t, 360 - t);
}
/** h 시와 h+1 시 사이에서 두 바늘의 차가 target° 가 되는 가장 이른 분 */
function firstMinute(h: number, targets: number[]): Fraction {
  const found: Fraction[] = [];
  for (const t of targets)
    for (const k of [-2, -1, 0, 1, 2]) {
      // 30h − 5.5m = t + 360k
      const m = div(sub(W(30 * h), W(t + 360 * k)), R(11, 2));
      if (m[0] >= 0 && m[0] < 60 * m[1]) found.push(m);
    }
  return found.reduce((a, b) => (a[0] * b[1] <= b[0] * a[1] ? a : b));
}

const pattern: Check[] = [
  (p) => {
    const [deg] = ns(p);
    const cls =
      deg < 90 ? "예각" : deg === 90 ? "직각" : deg < 180 ? "둔각" : "평각";
    if (p.answer.kind !== "choice") throw new Error(p.id);
    return p.answer.options.indexOf(cls);
  },
  (p) => {
    const k = gon(p.prompt);
    const prism = p.prompt.includes("기둥");
    if (p.prompt.includes("교점")) return prism ? 2 * k : k + 1;
    expect(p.prompt).toContain("교선");
    return prism ? 3 * k : 2 * k;
  },
  (p) => choose2(kor(p.prompt.split("않은")[1], "점")),
  (p) => 2 * (kor(p.prompt, "점") - 1),
  (p) => solveAngles(angleExprs(p.prompt)),
  (p) => solveAngles(angleExprs(p.prompt), 180),
  (p) => {
    expect(p.prompt).toMatch(/동위각|엇각/);
    return solveAngles(angleExprs(p.prompt));
  },
  (p) => {
    const P = box(2, 3);
    const edge = p.prompt.match(/모서리 ([A-H]{2})와/)![1];
    const rel = relWord(p.prompt);
    return BOX_EDGES.filter(
      (e) => e !== edge && relation(seg(P, edge), seg(P, e)) === rel,
    ).length;
  },
  (p) => {
    const [h, m] = ns(p);
    return smallAngle(h, m);
  },
  (p) => {
    const [L] = ns(p);
    const pos: Record<string, Fraction> = { A: W(0), B: W(L) };
    pos.M = div(add(pos.A, pos.B), W(2));
    const [x, y] = p.prompt
      .match(/점 N은 선분 ([A-Z])([A-Z])의 중점/)!
      .slice(1);
    pos.N = div(add(pos[x], pos[y]), W(2));
    const [s, t] = p.prompt.match(/선분 ([A-Z])([A-Z])의 길이는 몇/)!.slice(1);
    const d = sub(pos[s], pos[t]);
    return R(Math.abs(d[0]), d[1]);
  },
  (p) => {
    const [a, b, L] = ns(p);
    const C = R(L * a, a + b);
    const M = div(C, W(2));
    expect(p.prompt).toContain("선분 MB의 길이");
    return sub(W(L), M);
  },
  (p) => {
    const k = kor(p.prompt, "직선");
    return k * (k - 1);
  },
  (p) => solveAngles(angleExprs(p.prompt), 180),
  (p) => solveAngles(angleExprs(p.prompt), 180),
  (p) => {
    const edges: [V3, V3][] = p.prompt.startsWith("정육면체")
      ? BOX_EDGES.map((e) => seg(box(1, 1), e))
      : prismEdges(gon(p.prompt));
    // 밑면이 평행한 변을 가질 수 있는 오각형 이상은 정다각형이라고 밝혀야 답이 하나로 정해진다
    if (!p.prompt.startsWith("정육면체") && gon(p.prompt) >= 5)
      expect(p.prompt, p.id).toMatch(/밑면이 정.각형인/);
    const rel = relWord(p.prompt);
    let c = 0;
    for (let i = 0; i < edges.length; i++)
      for (let k = i + 1; k < edges.length; k++)
        if (relation(edges[i], edges[k]) === rel) c++;
    return c;
  },
  (p) => {
    const [a, b] = angleExprs(p.prompt);
    const [P] = nums(p.prompt.replace(/\([^)]*\)°|\d*x°/g, " "));
    return solveAngles([`(${a}) + (${b})`], n(P));
  },
  (p) => {
    const [h, m] = ns(p);
    return 360 - smallAngle(h, m);
  },
  (p) => {
    const k = gon(p.prompt);
    const edges = prismEdges(k);
    const lateral = edges[2 * k];
    return edges.filter((e) => e !== lateral && relation(lateral, e) === "skew")
      .length;
  },
  (p) => {
    const onLine = kor(p.prompt, "점이 있고");
    const off = p.prompt.includes("밖에 한 점")
      ? 1
      : kor(p.prompt, "점이 있어");
    return choose2(onLine + off) - choose2(onLine) + 1;
  },
  (p) => {
    const [t] = ns(p);
    return 180 - 2 * t;
  },
  (p) => {
    const k = kor(p.prompt, "직선");
    if (p.prompt.includes("교점")) return choose2(k);
    expect(p.prompt).toContain("부분");
    return 1 + k + choose2(k);
  },
  (p) => {
    const P = box(1, 1);
    const rel = relWord(p.prompt);
    const diag = p.prompt.match(/면의 대각선 ([A-H]{2})와/);
    if (diag)
      return BOX_EDGES.filter(
        (e) => relation(seg(P, diag[1]), seg(P, e)) === rel,
      ).length;
    const edge = p.prompt.match(/모서리 ([A-H]{2})와/)![1];
    return FACE_DIAGONALS.filter(
      (d) => relation(seg(P, edge), seg(P, d)) === rel,
    ).length;
  },
  (p) => firstMinute(ns(p)[0], [90, -90, 270, -270]),
  (p) => {
    const total = kor(p.prompt, "점 중에서");
    const onLine = kor(p.prompt, "점만");
    return total * (total - 1) - onLine * (onLine - 1) + 2 * (onLine - 1);
  },
  (p) => {
    const [h] = ns(p);
    // 긴바늘이 짧은바늘보다 180° 앞선다: 6m − (30h + 0.5m) = 180
    const m = div(W(180 + 30 * h), R(11, 2));
    expect(m[0] < 60 * m[1]).toBe(true);
    return m;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "fraction")
    return R(p.answer.value[0], p.answer.value[1]);
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T89 중1 기본 도형 단원 평가", () => {
  it("75문항 정답을 문장의 수와 도형 모델로 다시 계산한다", () => {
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

  it("각의 크기를 묻는 문제에는 단위를 빼라는 안내가 있다", () => {
    for (const p of allProblems(test)) {
      const asksAngle = /각의 크기는 얼마일까/.test(p.prompt);
      expect(p.prompt.includes("(단위 ° 는 빼고 수만 답해.)"), p.id).toBe(
        asksAngle,
      );
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number")
        expect(p.solution, p.id).toMatch(
          new RegExp(`(^|[^\\d.])${p.answer.value}($|[^\\d.])`),
        );
      else if (p.answer.kind === "fraction") {
        const [num, den] = p.answer.value;
        expect(p.solution, p.id).toContain(
          `${Math.floor(num / den)}\\frac{${num % den}}{${den}}`,
        );
      }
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

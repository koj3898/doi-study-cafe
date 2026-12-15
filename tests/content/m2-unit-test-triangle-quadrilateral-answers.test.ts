import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { maths, solveLinear } from "./tex-eval";

const test = loadUnitTest("m.m2.ut.triangle-quadrilateral");
if (!test) throw new Error("삼각형과 사각형의 성질 단원 평가 없음");

/**
 * 도형 문제는 좌표로 실제 도형을 그려 길이·각·넓이를 재서 확인한다(실수 계산, 1e-6 오차 허용).
 * 각도 공식으로 다시 푸는 대신 그림을 직접 만들어 재므로 풀이 공식과 독립적이다.
 */
type Check = (p: UnitTestProblem) => number;
type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dir = (deg: number): V => [Math.cos(rad(deg)), Math.sin(rad(deg))];
/** ∠PQR (도) */
function angle(P: V, Q: V, R: V) {
  const u = sub(P, Q);
  const v = sub(R, Q);
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}
/** 두 직선 P + s·d, Q + t·e 의 교점 */
function cross(P: V, d: V, Q: V, e: V): V {
  const det = d[0] * -e[1] - d[1] * -e[0];
  const r = sub(Q, P);
  const s = (r[0] * -e[1] - r[1] * -e[0]) / det;
  return add(P, mul(d, s));
}
function area(pts: V[]) {
  let s = 0;
  pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(s) / 2;
}
/** 각 B, C 가 주어진 삼각형 (B 원점, C (1, 0)) */
function triByAngles(b: number, c: number): [V, V, V] {
  const B: V = [0, 0];
  const C: V = [1, 0];
  return [cross(B, dir(b), C, dir(180 - c)), B, C];
}
/** 세 변 BC = a, CA = b, AB = c 인 삼각형 */
function triBySides(a: number, b: number, c: number): [V, V, V] {
  const x = (c * c - b * b + a * a) / (2 * a);
  return [
    [x, Math.sqrt(c * c - x * x)],
    [0, 0],
    [a, 0],
  ];
}
function incenter([A, B, C]: [V, V, V]): V {
  const [a, b, c] = [dist(B, C), dist(C, A), dist(A, B)];
  return mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
}
function circumcenter([A, B, C]: [V, V, V]): V {
  const mAB = mul(add(A, B), 0.5);
  const mBC = mul(add(B, C), 0.5);
  const perp = (v: V): V => [-v[1], v[0]];
  return cross(mAB, perp(sub(B, A)), mBC, perp(sub(C, B)));
}
/** 실수 결과가 자연수인지 확인하고 돌려준다 */
const whole = (x: number, id: string) => {
  const r = Math.round(x);
  expect(Math.abs(x - r), `${id}: ${x}`).toBeLessThan(1e-6);
  return r;
};
const ints = (s: string) =>
  [...s.replace(/\$[^$]*\$/g, " ").matchAll(/\d+/g)].map((m) => Number(m[0]));
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(`${p.id} 보기 없음`);
  return p.answer.options;
};
const only = (xs: number[], id: string) => {
  expect(xs.length, id).toBe(1);
  return xs[0];
};
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** 두 직각삼각형(∠C = ∠F = 90°)의 대응 조건으로 합동 조건 이름 */
function rightCong(cond: string) {
  const parts = cond.split(", ");
  const hyp = parts.some((s) => s.startsWith("AB"));
  const angles = parts.filter((s) => s.startsWith("∠")).length;
  const legs = parts.filter((s) => /^(AC|BC)/.test(s)).length;
  if (hyp && angles === 1) return "RHA 합동";
  if (hyp && legs === 1) return "RHS 합동";
  if (legs === 2) return "SAS 합동"; // 두 변과 그 끼인각(직각)
  throw new Error(cond);
}

/** 평행사변형 A(0,0) B(b,0) D(p,q) C=B+D 를 정수 격자에서 모두 만들어 조건의 참·거짓을 본다 */
type Quad = { A: V; B: V; C: V; D: V };
function quads(rectOnly: boolean): Quad[] {
  const out: Quad[] = [];
  for (const b of range(1, 6))
    for (const p of rectOnly ? [0] : range(-4, 4))
      for (const q of range(1, 6)) {
        const A: V = [0, 0];
        const B: V = [b, 0];
        const D: V = [p, q];
        out.push({ A, B, D, C: add(B, D) });
      }
  return out;
}
const dot = (u: V, v: V) => u[0] * v[0] + u[1] * v[1];
const len2 = (u: V) => dot(u, u);
function holds(cond: string, { A, B, C, D }: Quad): boolean {
  const O = mul(add(A, C), 0.5);
  const c = cond.replace(/ \(O는.*\)$/, "");
  switch (c) {
    case "AB = BC":
      return len2(sub(B, A)) === len2(sub(C, B));
    case "AC = BD":
      return len2(sub(C, A)) === len2(sub(D, B));
    case "AC ⊥ BD":
      return dot(sub(C, A), sub(D, B)) === 0;
    case "∠A = 90°":
      return dot(sub(B, A), sub(D, A)) === 0;
    case "AO = CO":
      return len2(sub(O, A)) === len2(sub(O, C));
    case "AO = BO":
      return len2(sub(O, A)) === len2(sub(O, B));
    case "AB // DC": {
      const u = sub(B, A);
      const v = sub(C, D);
      return u[0] * v[1] - u[1] * v[0] === 0;
    }
  }
  throw new Error(`모르는 조건: ${cond}`);
}
const TARGET: Record<string, (q: Quad) => boolean> = {
  마름모: (q) => holds("AB = BC", q),
  직사각형: (q) => holds("∠A = 90°", q),
  정사각형: (q) => holds("AB = BC", q) && holds("∠A = 90°", q),
};

/** 꼭지각 x 에서 A 부터 길이 1 인 선분 k 개를 두 변 위에 번갈아 이어 BC 로 끝나는 x */
function chainApex(k: number): number[] {
  const out: number[] = [];
  for (const x of range(1, 89)) {
    const rays: V[] = [dir(0), dir(x)]; // AB, AC
    let P: V = [0, 0];
    let on = 1;
    const ds: number[] = [];
    let ok = true;
    for (let i = 0; i < k - 1; i++) {
      const d = rays[on];
      const bq = -2 * dot(P, d);
      const cq = len2(P) - 1;
      const disc = bq * bq - 4 * cq;
      if (disc < 0) {
        ok = false;
        break;
      }
      const s = (-bq + Math.sqrt(disc)) / 2;
      P = mul(d, s);
      ds.push(s);
      on = 1 - on;
    }
    if (!ok || on !== 1) continue;
    const ab = Math.hypot(...P);
    if (ds.slice(0, -1).some((d) => d > ab - 1e-6)) continue;
    if (ds.some((d, i) => i > 0 && d - ds[i - 1] < 1e-6)) continue;
    const C = mul(rays[1], ab);
    if (Math.abs(dist(P, C) - 1) < 1e-9) out.push(x);
  }
  return out;
}

const pattern: Check[] = [
  // 기본
  (p) => {
    const a = n1(p.prompt, /∠A = (\d+)°/);
    const A: V = [0, 0];
    const B = dir(-90 - a / 2);
    const C = dir(-90 + a / 2); // AB = AC = 1
    return whole(angle(A, B, C), p.id);
  },
  (p) => {
    const b = n1(p.prompt, /∠B = (\d+)°/);
    const [A, B, C] = triByAngles(b, b);
    const ext = add(A, sub(A, B)); // BA 의 연장선
    return whole(angle(ext, A, C), p.id);
  },
  (p) => {
    const cond = p.prompt.match(/DEF에서 (.+)일 때/)![1];
    return options(p).indexOf(rightCong(cond));
  },
  (p) => {
    const pa = n1(p.prompt, /PA = (\d+) cm/);
    const ob = n1(p.prompt, /OB = (\d+) cm/);
    // ∠XOY 를 어떻게 잡아도: OP 위의 P 에서 수선의 발 A, B
    const half = Math.atan2(pa, ob); // 넓이가 같은 두 직각삼각형 (OB = OA)
    const P: V = [ob, pa];
    const O: V = [0, 0];
    const Ap: V = [ob, 0];
    const Bp = mul(dir((2 * half * 180) / Math.PI), ob);
    expect(dist(P, Bp)).toBeCloseTo(pa, 9);
    return whole(area([O, Ap, P, Bp]), p.id);
  },
  (p) => {
    const h = n1(p.prompt, /AB = (\d+) cm/);
    for (const a of [20, 35, 61]) {
      // 빗변 AB = h, ∠A = a 인 직각삼각형 여러 개에서 OC 가 같은지
      const C: V = [0, 0];
      const A: V = [h * Math.cos(rad(a)), 0];
      const B: V = [0, h * Math.sin(rad(a))];
      expect(dist(circumcenter([A, B, C]), C)).toBeCloseTo(h / 2, 9);
    }
    return whole(h / 2, p.id);
  },
  (p) => {
    const a = n1(p.prompt, /∠A = (\d+)°/);
    const vals = [10, 30, 50].map((b) => {
      const T = triByAngles(b, 180 - a - b);
      return angle(T[1], incenter(T), T[2]);
    });
    vals.forEach((v) => expect(v).toBeCloseTo(vals[0], 6));
    return whole(vals[0], p.id);
  },
  (p) => {
    const x = n1(p.prompt, /∠BOC = (\d+)°/);
    // 예각삼각형 중 ∠BOC 를 재어 x 인 것의 ∠A
    const hits = new Set<number>();
    for (const A of range(1, 89))
      for (const B of range(1, 89)) {
        const C = 180 - A - B;
        if (C <= 0 || C >= 90) continue;
        const T = triByAngles(B, C);
        if (Math.abs(angle(T[1], circumcenter(T), T[2]) - x) < 1e-6)
          hits.add(A);
      }
    return only([...hits], p.id);
  },
  (p) => {
    const d = n1(p.prompt, /∠A − ∠B = (\d+)°/);
    // 평행사변형 A(0,0), B(1,0), D = 2·dir(θ): ∠A = θ
    const ok = range(1, 179).filter((t) => {
      const A: V = [0, 0];
      const B: V = [1, 0];
      const D = mul(dir(t), 2);
      const C = add(B, D);
      return Math.abs(angle(D, A, B) - angle(A, B, C) - d) < 1e-6;
    });
    const t = only(ok, p.id);
    const B: V = [1, 0];
    const D = mul(dir(t), 2);
    return whole(angle(B, add(B, D), D), p.id); // ∠C = ∠BCD
  },
  // 응용
  (p) => {
    const target = p.prompt.match(
      /ABCD가 (마름모|직사각형|정사각형)[이가] 되는/,
    )![1];
    const rectOnly = p.prompt.startsWith("직사각형");
    const qs = quads(rectOnly);
    return only(
      options(p).flatMap((o, i) => {
        const sat = qs.filter((q) => holds(o, q));
        return sat.length > 0 && sat.every(TARGET[target]) ? [i] : [];
      }),
      p.id,
    );
  },
  (p) => {
    const bc = n1(p.prompt, /BC = (\d+) cm/);
    const ad = n1(p.prompt, /AD = (\d+) cm/);
    const A: V = [0, ad];
    const B: V = [-bc / 2, 0];
    const C: V = [bc / 2, 0];
    expect(dist(A, B)).toBeCloseTo(dist(A, C), 9);
    return whole(area([A, B, C]), p.id);
  },
  (p) => {
    const [e1, e2] = maths(p.prompt);
    const x = solveLinear(`${e1} = ${e2}`);
    expect(x[1]).toBe(1);
    const ab = solveSide(e1, x[0]);
    expect(ab).toBe(solveSide(e2, x[0]));
    const bc = n1(p.prompt, /BC = (\d+) cm/);
    expect(ab + ab).toBeGreaterThan(bc);
    return ab + ab + bc;
  },
  (p) => {
    const c = n1(p.prompt, /AB = (\d+) cm/);
    const a = n1(p.prompt, /BC = (\d+) cm/);
    const b = n1(p.prompt, /CA = (\d+) cm/);
    const T = triBySides(a, b, c);
    const I = incenter(T);
    const [A, B] = T;
    // AB 위의 접점 D: I 에서 AB 에 내린 수선의 발
    const u = sub(B, A);
    const D = add(A, mul(u, dot(sub(I, A), u) / len2(u)));
    return whole(dist(A, D), p.id);
  },
  (p) => {
    const [a, b, c, S] = ints(p.prompt);
    const T = triBySides(a, b, c);
    expect(area(T)).toBeCloseTo(S, 6);
    const I = incenter(T);
    return whole(I[1], p.id); // BC 가 x축이니 I 의 높이가 반지름
  },
  (p) => {
    const ab = n1(p.prompt, /AB = (\d+) cm/);
    const ad = n1(p.prompt, /AD = (\d+) cm/);
    const vals = [50, 70, 110].map((t) => {
      const B: V = [0, 0];
      const C: V = [ad, 0];
      const A = mul(dir(t), ab);
      const D = add(A, sub(C, B));
      const bis = add(dir(0), dir(t)); // ∠B 의 이등분선 방향
      const E = cross(B, bis, A, sub(D, A));
      return dist(E, D);
    });
    vals.forEach((v) => expect(v).toBeCloseTo(vals[0], 6));
    return whole(vals[0], p.id);
  },
  (p) => {
    const x = n1(p.prompt, /∠OAB = (\d+)°/);
    // 직사각형 A(0, h) B(0, 0) C(w, 0) D(w, h): ∠OAB = ∠CAB
    const w = Math.tan(rad(x));
    const A: V = [0, 1];
    const B: V = [0, 0];
    const C: V = [w, 0];
    const D: V = [w, 1];
    const O = mul(add(A, C), 0.5);
    expect(angle(O, A, B)).toBeCloseTo(x, 9);
    return whole(angle(A, O, D), p.id);
  },
  // 복합
  (p) => {
    const b = n1(p.prompt, /∠B = (\d+)°/);
    const [A, , C] = triByAngles(b, b);
    const D = add(C, mul(dir(0), dist(C, A)));
    return whole(angle(A, D, C), p.id);
  },
  (p) => {
    const b = n1(p.prompt, /∠B = (\d+)°/);
    const C: V = [0, 0];
    const B: V = [1, 0];
    const A: V = [0, Math.tan(rad(b))];
    const M = mul(add(A, B), 0.5);
    return whole(angle(A, M, C), p.id);
  },
  (p) => {
    const x = n1(p.prompt, /∠OAB = (\d+)°/);
    const y = n1(p.prompt, /∠OBC = (\d+)°/);
    const hits = new Set<number>();
    for (const B of range(1, 89))
      for (const C of range(1, 89)) {
        if (180 - B - C <= 0 || 180 - B - C >= 90) continue;
        const T = triByAngles(B, C);
        const O = circumcenter(T);
        if (
          Math.abs(angle(O, T[0], T[1]) - x) < 1e-6 &&
          Math.abs(angle(O, T[1], T[2]) - y) < 1e-6
        )
          hits.add(C);
      }
    return only([...hits], p.id);
  },
  (p) => {
    const [a, b, c] = [...p.prompt.matchAll(/(\d+) cm²/g)].map((m) =>
      Number(m[1]),
    );
    // 평행사변형 A(0,0) B(w,0) C(w+s,h) D(s,h) 안의 점 P 를 실제로 찾는다
    const s = 0.7;
    const h = 1;
    const w = (2 * (a + c)) / h; // △PAB + △PCD = 평행사변형 ÷ 2
    const A: V = [0, 0];
    const B: V = [w, 0];
    const D: V = [s, h];
    const C = add(B, D);
    const py = (2 * a) / w; // △PAB = a
    // △PBC = b 가 되는 x 를 이분법으로
    let lo = py * s; // 왼쪽 변 AD 위
    let hi = w + py * s; // 오른쪽 변 BC 위
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (area([[mid, py], B, C]) > b) lo = mid;
      else hi = mid;
    }
    const P: V = [lo, py];
    expect(area([P, C, D])).toBeCloseTo(c, 6);
    return whole(area([P, D, A]), p.id);
  },
  (p) => {
    const c = n1(p.prompt, /∠C = (\d+)°/);
    const B: V = [0, 0];
    const A = dir(c); // AB = 1, ∠B = c
    const L = 1 + 2 * Math.cos(rad(c)); // AD = 1 이 되도록
    const C: V = [L, 0];
    const D = add(C, dir(180 - c)); // DC = 1, ∠C = c
    expect(dist(A, D)).toBeCloseTo(1, 9);
    expect(dist(A, B)).toBeCloseTo(1, 9);
    expect(A[1]).toBeCloseTo(D[1], 9); // AD // BC
    return whole(angle(B, D, C), p.id);
  },
  // 영재
  (p) => {
    const c = n1(p.prompt, /AB = (\d+) cm/);
    const a = n1(p.prompt, /BC = (\d+) cm/);
    const b = n1(p.prompt, /CA = (\d+) cm/);
    const T = triBySides(a, b, c);
    const I = incenter(T);
    const [A, B, C] = T;
    const D = cross(I, [1, 0], A, sub(B, A));
    const E = cross(I, [1, 0], A, sub(C, A));
    return whole(dist(D, E), p.id);
  },
  (p) => {
    const c = n1(p.prompt, /AB = (\d+) cm/);
    const b = n1(p.prompt, /AC = (\d+) cm/);
    const a = n1(p.prompt, /BC = (\d+) cm/);
    const A: V = [0, 0];
    const B: V = [c, 0];
    const C: V = [0, b];
    expect(dist(B, C)).toBeCloseTo(a, 9);
    const I = incenter([A, B, C]);
    return whole(area([I, B, C]), p.id);
  },
  (p) => {
    const P = n1(p.prompt, /둘레가 (\d+) cm/);
    let count = 0;
    for (const x of range(1, P))
      for (const y of range(1, P)) {
        const z = P - x - y;
        // x ≤ y ≤ z 로 한 번씩, 두 변이 같고 세 변이 모두 같지는 않은 삼각형
        if (z < y || y < x) continue;
        if (x + y <= z) continue;
        const iso = x === y || y === z;
        if (iso && !(x === y && y === z)) count++;
      }
    return count;
  },
  // 올림피아드
  (p) => {
    const S = n1(p.prompt, /넓이가 (\d+) cm²/);
    const [m, n] = p.prompt
      .match(/AE : EB = (\d+) : (\d+)/)!
      .slice(1)
      .map(Number);
    const [s, t] = p.prompt
      .match(/BF : FC = (\d+) : (\d+)/)!
      .slice(1)
      .map(Number);
    // 기울어진 평행사변형으로 실제 넓이를 잰다
    const A: V = [0, 0];
    const B: V = [6, 0];
    const D: V = [2, S / 6];
    const C = add(B, D);
    expect(area([A, B, C, D])).toBeCloseTo(S, 9);
    const E = add(A, mul(sub(B, A), m / (m + n)));
    const F = add(B, mul(sub(C, B), s / (s + t)));
    return whole(area([D, E, F]), p.id);
  },
  (p) => {
    const k = /AD = DB = BC/.test(p.prompt)
      ? 3
      : /AD = DE = EF = FB = BC/.test(p.prompt)
        ? 5
        : 0;
    const x = only(chainApex(k), p.id);
    return /∠A의 크기/.test(p.prompt) ? x : whole((180 - x) / 2, p.id);
  },
];

/** "2x + 3" 에 x 를 넣은 값(정수) */
function solveSide(expr: string, x: number) {
  const m = expr.match(/^(\d+)x ([+-]) (\d+)$|^x ([+-]) (\d+)$/)!;
  if (m[1]) return Number(m[1]) * x + (m[2] === "+" ? 1 : -1) * Number(m[3]);
  return x + (m[4] === "+" ? 1 : -1) * Number(m[5]);
}

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T99 중2 삼각형과 사각형의 성질 단원 평가", () => {
  it("75문항 정답을 좌표로 그린 도형에서 다시 재어 확인한다", () => {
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

  it("각도 답에는 단위 안내가 있다", () => {
    for (const p of allProblems(test))
      if (/의 크기는 얼마일까/.test(p.prompt))
        expect(p.prompt, p.id).toContain("(단위 ° 는 빼고 수만 답해.)");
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

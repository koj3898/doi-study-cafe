import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { dec } from "./tex-eval";
import {
  type V,
  add,
  angle,
  area,
  bisect,
  cross,
  dir,
  dist,
  dot,
  mul,
  sub,
  triByAngles,
  triBySides,
  whole,
} from "./plane-geom";

const test = loadUnitTest("m.m2.ut.similarity");
if (!test) throw new Error("도형의 닮음 단원 평가 없음");

/**
 * 닮음 문제는 좌표 위에 실제 도형을 그려(실수, 1e-6 오차) 길이·넓이·부피를 재서 확인한다.
 * 닮음비 공식을 다시 쓰는 대신 도형을 만들어 재므로 풀이와 독립적이다.
 */
type Check = (p: UnitTestProblem) => number;
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const pair = (s: string, re: RegExp) =>
  s.match(re)!.slice(1, 3).map(Number) as [number, number];
const lerp = (P: V, Q: V, t: number): V => add(P, mul(sub(Q, P), t));
const scale = (pts: V[], k: number) => pts.map((q) => mul(q, k));
/** 아무 모양의 볼록 오각형 */
const PENTA: V[] = [
  [0, 0],
  [4, -1],
  [6, 2],
  [3, 5],
  [-1, 3],
];

/** 삼각형 ABC / DEF 의 조건 문장에서 변·각 */
function parseTri(s: string) {
  const sides = Object.fromEntries(
    [...s.matchAll(/([A-F]{2}) = (\d+) cm/g)].map((m) => [m[1], Number(m[2])]),
  );
  const angles = Object.fromEntries(
    [...s.matchAll(/∠([A-F]) = (\d+)°/g)].map((m) => [m[1], Number(m[2])]),
  );
  return { sides, angles };
}
/** 주어진 조건으로 삼각형의 세 각을 실제로 만들어 잰다 */
function anglesOf(
  sides: Record<string, number>,
  angles: Record<string, number>,
  [P, Q, R]: string,
): number[] {
  const sk = Object.keys(sides);
  const ak = Object.keys(angles);
  let T: [V, V, V];
  if (sk.length === 3) T = triBySides(sides[Q + R], sides[R + P], sides[P + Q]);
  else if (sk.length === 2 && ak.length === 1) {
    const at = ak[0]; // 끼인각 꼭짓점
    const [s1, s2] = sk;
    expect(s1.includes(at) && s2.includes(at), "끼인각").toBe(true);
    const o: V = [0, 0];
    T = [o, mul(dir(0), sides[s1]), mul(dir(angles[at]), sides[s2])];
  } else if (ak.length === 2) {
    const third = 180 - ak.reduce((t, k) => t + angles[k], 0);
    const all = { ...angles };
    for (const v of [P, Q, R]) if (!(v in all)) all[v] = third;
    T = triByAngles(all[Q], all[R]);
  } else throw new Error("조건 해석 실패");
  return [
    angle(T[2], T[0], T[1]),
    angle(T[0], T[1], T[2]),
    angle(T[1], T[2], T[0]),
  ].sort((a, b) => a - b);
}

const pattern: Check[] = [
  // 기본
  (p) => {
    const [m, n] = pair(p.prompt, /닮음비가 (\d+) : (\d+)/);
    const bc = n1(p.prompt, /BC = (\d+) cm/);
    const T = triBySides(bc, 7, 8);
    const T2 = scale(T, n / m);
    return whole(dist(T2[1], T2[2]), p.id);
  },
  (p) => {
    const [s1, s2] = p.prompt.split("이고 ");
    const a = parseTri(s1);
    const d = parseTri(s2);
    const A = anglesOf(a.sides, a.angles, "ABC");
    const D = anglesOf(d.sides, d.angles, "DEF");
    const similar = A.every((x, i) => Math.abs(x - D[i]) < 1e-6);
    if (p.answer.kind !== "choice") throw new Error("선택형");
    const opts = p.answer.options;
    if (!similar) return opts.indexOf("닮음이 아니다");
    const kind =
      Object.keys(a.sides).length === 3
        ? "SSS 닮음"
        : Object.keys(a.sides).length === 2
          ? "SAS 닮음"
          : "AA 닮음";
    return opts.indexOf(kind);
  },
  (p) => {
    const [m, n] = pair(p.prompt, /닮음비가 (\d+) : (\d+)/);
    const S = n1(p.prompt, /넓이가 (\d+) cm²/);
    const small = scale(PENTA, Math.sqrt(S / area(PENTA)));
    expect(area(small)).toBeCloseTo(S, 9);
    return whole(area(scale(small, n / m)), p.id);
  },
  (p) => {
    const [m, n] = pair(p.prompt, /닮음비가 (\d+) : (\d+)/);
    const V0 = n1(p.prompt, /부피가 (\d+) cm³/);
    // 삼각기둥: 밑면 삼각형 × 높이 h, 부피가 V0 가 되도록 높이를 정한다
    const base = triBySides(3, 4, 5);
    const h = V0 / area(base);
    const k = n / m;
    return whole(area(scale(base, k)) * h * k, p.id);
  },
  (p) => {
    const a = n1(p.prompt, /AD = (\d+) cm/);
    const b = n1(p.prompt, /DB = (\d+) cm/);
    const c = n1(p.prompt, /BC = (\d+) cm/);
    const B: V = [0, 0];
    const C: V = [c, 0];
    const A = mul(dir(62), a + b);
    const D = lerp(A, B, a / (a + b));
    const E = cross(D, sub(C, B), A, sub(C, A));
    return whole(dist(D, E), p.id);
  },
  (p) => {
    const S = n1(p.prompt, /넓이가 (\d+) cm²/);
    const T = triBySides(9, 7, 5);
    const M = [
      lerp(T[0], T[1], 0.5),
      lerp(T[1], T[2], 0.5),
      lerp(T[2], T[0], 0.5),
    ];
    return whole((area(T) / area(M)) * S, p.id);
  },
  (p) => {
    const N = n1(p.prompt, /1 : (\d+)/);
    const L = n1(p.prompt, /(\d+) cm인 거리/);
    return whole((L * N) / 100, p.id); // cm → m
  },
  (p) => {
    const [, pole, sh, bs] = p.prompt.match(
      /길이가 ([\d.]+) m인 막대의 그림자는 ([\d.]+) m, 건물의 그림자는 (\d+) m/,
    )!;
    const [h, s] = [dec(pole), dec(sh)].map((f) => f[0] / f[1]);
    // 햇빛과 땅이 이루는 각은 같다: 그림자 끝에서 같은 각으로 올려다본다
    const sun = Math.atan2(h, s);
    return whole(Number(bs) * Math.tan(sun), p.id);
  },
  // 응용
  (p) => {
    const bh = n1(p.prompt, /BH = (\d+) cm/);
    const ch = n1(p.prompt, /CH = (\d+) cm/);
    const B: V = [0, 0];
    const C: V = [bh + ch, 0];
    const t = bisect((y) => dot(sub(B, [bh, y]), sub(C, [bh, y])), 0, 1000);
    expect(angle(B, [bh, t], C)).toBeCloseTo(90, 6);
    return whole(t, p.id);
  },
  (p) => {
    const bh = n1(p.prompt, /BH = (\d+) cm/);
    const bc = n1(p.prompt, /BC = (\d+) cm/);
    const B: V = [0, 0];
    const C: V = [bc, 0];
    const t = bisect((y) => dot(sub(B, [bh, y]), sub(C, [bh, y])), 0, 1000);
    return whole(dist(B, [bh, t]), p.id);
  },
  (p) => {
    const c = n1(p.prompt, /AB = (\d+) cm/);
    const b = n1(p.prompt, /AC = (\d+) cm/);
    const a = n1(p.prompt, /BC = (\d+) cm/);
    const [A, B, C] = triBySides(a, b, c);
    const u = add(mul(sub(B, A), 1 / c), mul(sub(C, A), 1 / b)); // 이등분선 방향
    const D = cross(A, u, B, sub(C, B));
    return whole(dist(C, D), p.id);
  },
  (p) => {
    const ad = n1(p.prompt, /AD = (\d+) cm/);
    const ae = n1(p.prompt, /AE = (\d+) cm/);
    const ec = n1(p.prompt, /EC = (\d+) cm/);
    const A: V = [0, 0];
    const C = mul(dir(70), ae + ec);
    const D: V = [ad, 0];
    const E = mul(dir(70), ae);
    // AB 의 길이 L 을 늘리면 ∠ACB 가 커진다. ∠ADE 와 같아지는 L 을 찾는다
    const L = bisect((x) => angle(A, C, [x, 0]) - angle(A, D, E), ad, 1000);
    expect(L).toBeGreaterThan(ad + 1e-6);
    return whole(L - ad, p.id);
  },
  (p) => {
    const a = n1(p.prompt, /AD = (\d+) cm/);
    const b = n1(p.prompt, /BC = (\d+) cm/);
    const [m, n] = pair(p.prompt, /AE : EB = (\d+) : (\d+)/);
    const B: V = [0, 0];
    const C: V = [b, 0];
    const A: V = [1.3, 4];
    const D: V = [1.3 + a, 4];
    const E = lerp(A, B, m / (m + n));
    const F = cross(E, [1, 0], D, sub(C, D));
    return whole(dist(E, F), p.id);
  },
  (p) => {
    const [m, n] = pair(p.prompt, /AD : DB = (\d+) : (\d+)/);
    const S = n1(p.prompt, /넓이가 (\d+) cm²/);
    const [A, B, C] = triBySides(10, 8, 7);
    const D = lerp(A, B, m / (m + n));
    const E = cross(D, sub(C, B), A, sub(C, A));
    const k = S / area([A, D, E]);
    return whole(area([D, B, C, E]) * k, p.id);
  },
  (p) => {
    const R = n1(p.prompt, /반지름이 (\d+) cm인 쇠공 한 개/);
    const r = n1(p.prompt, /반지름이 (\d+) cm인 쇠공을/);
    const vol = (x: number) => (4 / 3) * Math.PI * x ** 3;
    return whole(vol(R) / vol(r), p.id);
  },
  // 복합
  (p) => {
    const [a, b] = pair(p.prompt, /높이 (\d+) m, (\d+) m/);
    const hs = [5, 17].map((d) => {
      const X = cross([0, a], [d, -a], [d, b], [-d, -b]);
      return X[1];
    });
    expect(hs[0]).toBeCloseTo(hs[1], 9); // 두 장대 사이 거리와 상관없다
    return whole(hs[0], p.id);
  },
  (p) => {
    const b = n1(p.prompt, /밑변이 (\d+) cm/);
    const h = n1(p.prompt, /높이가 (\d+) cm/);
    const top: V = [b * 0.35, h];
    // 높이 y 에서 삼각형의 폭
    const width = (y: number) => {
      const L = cross([0, y], [1, 0], [0, 0], top);
      const R = cross([0, y], [1, 0], [b, 0], sub(top, [b, 0]));
      return R[0] - L[0];
    };
    const y = bisect((t) => 2 * t - width(t), 0, h);
    return whole(2 * y * y, p.id);
  },
  (p) => {
    const ab = n1(p.prompt, /AB = (\d+) cm/);
    const be = n1(p.prompt, /BE = (\d+) cm/);
    const ec = n1(p.prompt, /EC = (\d+) cm/);
    const B: V = [0, 0];
    const C: V = [be + ec, 0];
    const A = mul(dir(64), ab);
    const D = add(A, sub(C, B));
    const E: V = [be, 0];
    const F = cross(A, sub(E, A), D, sub(C, D));
    return whole(dist(D, F), p.id);
  },
  (p) => {
    const s = n1(p.prompt, /한 변이 (\d+) cm/);
    const A: V = [0, 0];
    const B: V = [s, 0];
    const C: V = [s, s];
    const D: V = [0, s];
    const M = lerp(C, D, 0.5);
    const P = cross(B, sub(M, B), A, sub(C, A));
    return whole(area([P, B, C]), p.id);
  },
  (p) => {
    const H = n1(p.prompt, /높이 (\d+) cm인 원뿔/);
    const h = n1(p.prompt, /높이 (\d+) cm까지/);
    const V0 = n1(p.prompt, /물이 (\d+) mL/);
    // 반지름은 높이에 비례: 밑면 반지름 R 인 그릇에서 r(y) = R·y/H
    const R = 3;
    const cone = (y: number) => (Math.PI * (R * (y / H)) ** 2 * y) / 3;
    return whole((cone(H) / cone(h)) * V0, p.id);
  },
  // 영재
  (p) => {
    const a = n1(p.prompt, /AD = (\d+) cm/);
    const b = n1(p.prompt, /BC = (\d+) cm/);
    const B: V = [0, 0];
    const C: V = [b, 0];
    const A: V = [2.2, 5];
    const D: V = [2.2 + a, 5];
    const O = cross(A, sub(C, A), B, sub(D, B));
    const E = cross(O, [1, 0], A, sub(B, A));
    return whole(dist(E, O), p.id);
  },
  (p) => {
    const [m, n] = pair(p.prompt, /AD : DB = (\d+) : (\d+)/);
    const [s, t] = pair(p.prompt, /AE : EC = (\d+) : (\d+)/);
    const [A, B, C] = triBySides(9, 7, 6);
    const D = lerp(A, B, m / (m + n));
    const E = lerp(A, C, s / (s + t));
    const P = cross(B, sub(E, B), C, sub(D, C));
    return whole(dist(C, P) / dist(P, D), p.id);
  },
  (p) => {
    const [x, y, z] = [...p.prompt.matchAll(/(\d+) cm²/g)].map((m) =>
      Number(m[1]),
    );
    // P 를 무게 비 (√x : √y : √z) 로 잡고 세 평행선을 그어 작은 삼각형의 넓이를 직접 잰다
    const [A, B, C] = triBySides(8, 7, 6);
    const w = [Math.sqrt(x), Math.sqrt(y), Math.sqrt(z)];
    const sum = w[0] + w[1] + w[2];
    const P = add(
      add(mul(A, w[0] / sum), mul(B, w[1] / sum)),
      mul(C, w[2] / sum),
    );
    // 변 BC 쪽 작은 삼각형: P 를 지나 AB, AC 에 평행한 직선과 BC
    const near = (U: V, X: V, Y: V) => {
      // 변 XY 위에 밑변, 꼭짓점 P, 두 변은 UX, UY 에 평행
      const Q1 = cross(P, sub(X, U), X, sub(Y, X));
      const Q2 = cross(P, sub(Y, U), X, sub(Y, X));
      return area([P, Q1, Q2]);
    };
    const smalls = [near(A, B, C), near(B, C, A), near(C, A, B)];
    const k = x / smalls[0];
    // 넓이가 서로 다른 순서로 나와도 세 개가 모두 맞아야 한다
    const got = smalls.map((v) => v * k).sort((a, b) => a - b);
    expect(got[0]).toBeCloseTo([x, y, z].sort((a, b) => a - b)[0], 6);
    expect(got[1]).toBeCloseTo([x, y, z].sort((a, b) => a - b)[1], 6);
    expect(got[2]).toBeCloseTo([x, y, z].sort((a, b) => a - b)[2], 6);
    return whole(area([A, B, C]) * k, p.id);
  },
  // 올림피아드
  (p) => {
    const k = n1(p.prompt, /높이를 (\d)등분/);
    const ORD = ["첫째", "둘째", "셋째", "넷째"];
    const given =
      ORD.indexOf(p.prompt.match(/꼭짓점 쪽부터 (\S+) 부분의 부피가/)![1]) + 1;
    const V0 = n1(p.prompt, /부피가 (\d+) cm³/);
    const ask =
      ORD.indexOf(p.prompt.match(/일 때 (\S+) 부분의 부피는/)![1]) + 1;
    // 높이 H = k, 밑면 반지름 R 인 원뿔의 원뿔대 부피를 직접 계산
    const R = 2;
    const coneTo = (y: number) => (Math.PI * (R * (y / k)) ** 2 * y) / 3;
    const piece = (i: number) => coneTo(i) - coneTo(i - 1);
    return whole((piece(ask) / piece(given)) * V0, p.id);
  },
  (p) => {
    const S = n1(p.prompt, /넓이가 (\d+) cm²/);
    const [a1, b1] = pair(p.prompt, /AD : DB = (\d+) : (\d+)/);
    const [a2, b2] = pair(p.prompt, /BE : EC = (\d+) : (\d+)/);
    const [a3, b3] = pair(p.prompt, /CF : FA = (\d+) : (\d+)/);
    const [A, B, C] = triBySides(11, 9, 6);
    const D = lerp(A, B, a1 / (a1 + b1));
    const E = lerp(B, C, a2 / (a2 + b2));
    const F = lerp(C, A, a3 / (a3 + b3));
    return whole((area([D, E, F]) / area([A, B, C])) * S, p.id);
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T100 중2 도형의 닮음 단원 평가", () => {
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

import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import {
  type V,
  add,
  angle,
  area,
  bisect,
  cross,
  dist,
  dot,
  mul,
  sub,
  triBySides,
  whole,
} from "./plane-geom";

const test = loadUnitTest("m.m2.ut.pythagorean");
if (!test) throw new Error("피타고라스 정리 단원 평가 없음");

/**
 * 피타고라스 정리 문제는 좌표 위에 실제 도형을 그려(실수, 1e-6 오차) 길이·넓이를 재거나,
 * 자연수 조건은 모든 경우를 세어 확인한다. a² + b² = c² 공식을 그대로 다시 쓰지 않는다.
 */
type Check = (p: UnitTestProblem) => number;
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const signed = (s: string) => Number(s.replace("−", "-"));
const point = (s: string, name: string): V => {
  const m = s.match(new RegExp(`${name}\\((−?\\d+), (−?\\d+)\\)`))!;
  return [signed(m[1]), signed(m[2])];
};
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** 직각을 C 에 둔 직각삼각형: C(0,0), A(0,a), B(b,0) */
const rightTri = (a: number, b: number): [V, V, V] => [
  [0, a],
  [b, 0],
  [0, 0],
];
/** 다리 a 를 고정하고, 빗변이 c 가 되는 다른 다리를 이분법으로 */
const otherLeg = (a: number, c: number) =>
  bisect((b) => dist(rightTri(a, b)[0], rightTri(a, b)[1]) - c, 0, c);
/** 3차원 거리 */
const dist3 = (p: number[], q: number[]) =>
  Math.hypot(...p.map((v, i) => v - q[i]));

const pattern: Check[] = [
  // 기본
  (p) => {
    const [a, b] = [...p.prompt.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
    const [A, B] = rightTri(a, b);
    return whole(dist(A, B), p.id);
  },
  (p) => {
    const c = n1(p.prompt, /빗변의 길이가 (\d+) cm/);
    const a = n1(p.prompt, /다른 한 변의 길이가 (\d+) cm/);
    return whole(otherLeg(a, c), p.id);
  },
  (p) => {
    const [a, b] = [...p.prompt.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
    const [A, B] = rightTri(a, b);
    return whole(dist(A, B) ** 2, p.id);
  },
  (p) => {
    const S = n1(p.prompt, /빗변 위의 정사각형의 넓이가 (\d+) cm²/);
    const T = n1(p.prompt, /다른 한 변 위의 정사각형의 넓이가 (\d+) cm²/);
    const leg = otherLeg(Math.sqrt(T), Math.sqrt(S));
    return whole(leg * leg, p.id);
  },
  (p) => {
    const [x, y, z] = [...p.prompt.matchAll(/(\d+) cm/g)].map((m) =>
      Number(m[1]),
    );
    const T = triBySides(z, x, y); // 가장 긴 변 z 의 맞은편 각은 A
    const big = angle(T[1], T[0], T[2]);
    if (p.answer.kind !== "choice") throw new Error("선택형");
    const kind =
      Math.abs(big - 90) < 1e-9
        ? "직각삼각형"
        : big < 90
          ? "예각삼각형"
          : "둔각삼각형";
    return p.answer.options.indexOf(kind);
  },
  (p) => whole(dist(point(p.prompt, "A"), point(p.prompt, "B")), p.id),
  (p) => {
    const [a, b, c] = [...p.prompt.matchAll(/(\d+) cm/g)].map((m) =>
      Number(m[1]),
    );
    return whole(dist3([0, 0, 0], [a, b, c]), p.id);
  },
  (p) => {
    const L = n1(p.prompt, /길이가 (\d+) m인 사다리/);
    const a = n1(p.prompt, /벽에서 (\d+) m/);
    // 벽 x = 0, 바닥 y = 0: 아래 끝 (a, 0), 위 끝 (0, h)
    const h = bisect((t) => dist([a, 0], [0, t]) - L, 0, L);
    return whole(h, p.id);
  },
  // 응용
  (p) => {
    const d = n1(p.prompt, /대각선의 길이가 (\d+) cm/);
    const a = n1(p.prompt, /가로가 (\d+) cm/);
    const h = bisect((t) => dist([0, 0], [a, t]) - d, 0, d);
    return whole(
      area([
        [0, 0],
        [a, 0],
        [a, h],
        [0, h],
      ]),
      p.id,
    );
  },
  (p) => {
    const s = n1(p.prompt, /AB = AC = (\d+) cm/);
    const b = n1(p.prompt, /BC = (\d+) cm/);
    return whole(area(triBySides(b, s, s)), p.id);
  },
  (p) => {
    const a = n1(p.prompt, /한 변의 길이가 (\d+) cm/);
    const T = triBySides(a, a, a);
    return whole(T[0][1] ** 2, p.id); // BC 가 x축이니 A 의 높이
  },
  (p) => {
    const a = n1(p.prompt, /AC = (\d+) cm/);
    const b = n1(p.prompt, /BC = (\d+) cm/);
    const [A, B, C] = rightTri(a, b);
    const u = sub(B, A);
    const H = add(A, mul(u, dot(sub(C, A), u) / dot(u, u)));
    return whole(dist(C, H), p.id);
  },
  (p) => {
    const a = n1(p.prompt, /AD = (\d+) cm/);
    const b = n1(p.prompt, /BC = (\d+) cm/);
    const c = n1(p.prompt, /CD = (\d+) cm/);
    // B(0,0), C(b,0), A(0,h), D(a,h): CD = c 가 되는 h
    const h = bisect((t) => dist([a, t], [b, 0]) - c, 0, c);
    return whole(h, p.id);
  },
  (p) => {
    const [a, b] = p.prompt
      .match(/세 변의 길이가 (\d+), (\d+), x/)!
      .slice(1)
      .map(Number);
    return range(b, a + b - 1).filter((x) => {
      const T = triBySides(x, a, b);
      return angle(T[1], T[0], T[2]) > 90 + 1e-9;
    }).length;
  },
  (p) => {
    const A = point(p.prompt, "A");
    const B = point(p.prompt, "B");
    // x축 위 P(t, 0): PA − PB 는 t 에 대해 증가(A 가 왼쪽)
    const t = bisect((x) => dist([x, 0], A) - dist([x, 0], B), -1000, 1000);
    return whole(t, p.id);
  },
  // 복합
  (p) => {
    const L = n1(p.prompt, /AB = (\d+) cm/);
    const W = n1(p.prompt, /BC = (\d+) cm/);
    const A: V = [0, W];
    const B: V = [0, 0];
    const C: V = [L, 0];
    const D: V = [L, W];
    // B 를 직선 AC 에 대해 대칭이동
    const u = sub(C, A);
    const foot = add(A, mul(u, dot(sub(B, A), u) / dot(u, u)));
    const B2 = sub(mul(foot, 2), B);
    const E = cross(A, sub(D, A), C, sub(B2, C));
    return whole(dist(A, E), p.id);
  },
  (p) => {
    const [a, b, c] = [...p.prompt.matchAll(/(\d+) cm/g)].map((m) =>
      Number(m[1]),
    );
    // 두 면을 지나는 경로: 모서리 위의 한 점을 지나는 꺾은선의 길이를 최소화
    const via = (x: number, y: number, h: number) => {
      // (0,0,0) → 모서리 위 점 → (x, y, h). 세 경우 각각 이분법 대신 촘촘히 찾는다
      let best = Infinity;
      for (let k = 0; k <= 4000; k++) {
        const t = (h * k) / 4000;
        best = Math.min(best, Math.hypot(x, t) + Math.hypot(y, h - t));
      }
      return best;
    };
    const best = Math.min(
      via(a, b, c),
      via(a, c, b),
      via(b, c, a),
      via(b, a, c),
      via(c, a, b),
      via(c, b, a),
    );
    expect(Math.abs(best - Math.round(best))).toBeLessThan(1e-3);
    return Math.round(best);
  },
  (p) => {
    const A = point(p.prompt, "A");
    const B = point(p.prompt, "B");
    let best = Infinity;
    for (let k = -20000; k <= 20000; k++) {
      const P: V = [k / 100, 0];
      best = Math.min(best, dist(A, P) + dist(P, B));
    }
    expect(Math.abs(best - Math.round(best))).toBeLessThan(1e-3);
    return Math.round(best);
  },
  (p) => {
    const circ = n1(p.prompt, /밑면의 둘레가 (\d+) cm/);
    const h = n1(p.prompt, /높이가 (\d+) cm/);
    const n = n1(p.prompt, /(\d+)바퀴/);
    // 실 위의 점을 잘게 나눠 원기둥 위에서 실제 길이를 더한다(반지름 r = 둘레 ÷ 2π)
    const r = circ / (2 * Math.PI);
    const N = 200000;
    let len = 0;
    let prev = [r, 0, 0];
    for (let k = 1; k <= N; k++) {
      const th = (2 * Math.PI * n * k) / N;
      const cur = [r * Math.cos(th), r * Math.sin(th), (h * k) / N];
      len += dist3(prev, cur);
      prev = cur;
    }
    expect(Math.abs(len - Math.round(len))).toBeLessThan(1e-3);
    return Math.round(len);
  },
  (p) => {
    const c = n1(p.prompt, /AB = (\d+) cm/);
    const a = n1(p.prompt, /BC = (\d+) cm/);
    const b = n1(p.prompt, /CA = (\d+) cm/);
    return whole(area(triBySides(a, b, c)), p.id);
  },
  // 영재
  (p) => {
    const n = n1(p.prompt, /한 변의 길이가 (\d+)이고/);
    // 다른 다리 b 를 하나씩 넣어 빗변이 자연수인지
    return range(1, (n * n) / 2).filter((b) =>
      Number.isInteger(Math.sqrt(n * n + b * b)),
    ).length;
  },
  (p) => {
    const pa = n1(p.prompt, /PA = (\d+)/);
    const pb = n1(p.prompt, /PB = (\d+)/);
    const pc = n1(p.prompt, /PC = (\d+)/);
    // P(0,0), 변이 x = −p, x = q, y = −r, y = s 인 직사각형을 실제로 만든다
    const r = 1.5;
    const pp = Math.sqrt(pa * pa - r * r);
    const q = Math.sqrt(pb * pb - r * r);
    const s = Math.sqrt(pc * pc - q * q);
    const [A, B, C, D]: V[] = [
      [-pp, -r],
      [q, -r],
      [q, s],
      [-pp, s],
    ];
    expect(dist(A, [0, 0])).toBeCloseTo(pa, 9);
    expect(dist(B, [0, 0])).toBeCloseTo(pb, 9);
    expect(dist(C, [0, 0])).toBeCloseTo(pc, 9);
    expect(angle(A, B, C)).toBeCloseTo(90, 9);
    return whole(dist(D, [0, 0]) ** 2, p.id);
  },
  (p) => {
    const ab = n1(p.prompt, /AB = (\d+)/);
    const bc = n1(p.prompt, /BC = (\d+)/);
    const cd = n1(p.prompt, /CD = (\d+)/);
    // 대각선이 O 에서 수직: A(0,a), B(b,0), C(0,−c), D(−d,0)
    // 네 길이가 모두 실제로 생기도록 OA² 를 가능한 범위의 가운데로 잡는다
    const lo = Math.max(0, ab * ab - bc * bc);
    const hi = Math.min(ab * ab, ab * ab - bc * bc + cd * cd);
    expect(lo).toBeLessThan(hi);
    const a = Math.sqrt((lo + hi) / 2);
    const b = Math.sqrt(ab * ab - a * a);
    const c = Math.sqrt(bc * bc - b * b);
    const d = Math.sqrt(cd * cd - c * c);
    const [A, B, C, D]: V[] = [
      [0, a],
      [b, 0],
      [0, -c],
      [-d, 0],
    ];
    expect(dist(A, B)).toBeCloseTo(ab, 9);
    expect(dist(C, D)).toBeCloseTo(cd, 9);
    return whole(dist(A, D) ** 2, p.id);
  },
  // 올림피아드
  (p) => {
    const P = n1(p.prompt, /둘레가 (\d+)인/);
    let count = 0;
    for (const a of range(1, P))
      for (const b of range(a, P)) {
        const c = P - a - b;
        if (c <= b) continue;
        const T = triBySides(c, a, b);
        if (a + b > c && Math.abs(angle(T[1], T[0], T[2]) - 90) < 1e-9) count++;
      }
    return count;
  },
  (p) => {
    const A = point(p.prompt, "A");
    const r = n1(p.prompt, /거리가 (\d+)인/);
    let count = 0;
    for (const x of range(A[0] - r, A[0] + r))
      for (const y of range(A[1] - r, A[1] + r))
        if (Math.abs(dist([x, y], A) - r) < 1e-9) count++;
    return count;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T101 중2 피타고라스 정리 단원 평가", () => {
  it("75문항 정답을 좌표로 그린 도형과 모든 경우 세기로 확인한다", () => {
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

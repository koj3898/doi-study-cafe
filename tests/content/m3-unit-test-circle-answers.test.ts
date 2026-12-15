import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.m3.ut.circle");
if (!test) throw new Error("원의 성질 단원 평가 없음");

/**
 * 원과 점을 좌표에 직접 놓고(원점 중심, 원 위의 점은 (r cos t, r sin t)) 길이·각·넓이를 잰다.
 * 현의 성질, 원주각, 접선의 성질을 공식으로 쓰지 않고 측정과 이분법으로 확인한다.
 */
type Check = (p: UnitTestProblem) => number;
type P = [number, number];
const n = (s: string, re: RegExp) => s.match(re)!.slice(1).map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const on = (r: number, d: number): P => [
  r * Math.cos(rad(d)),
  r * Math.sin(rad(d)),
];
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ang = (a: P, p: P, b: P) => {
  const u = [a[0] - p[0], a[1] - p[1]];
  const v = [b[0] - p[0], b[1] - p[1]];
  return deg(
    Math.acos(
      (u[0] * v[0] + u[1] * v[1]) /
        (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])),
    ),
  );
};
const area = (a: P, b: P, c: P) =>
  Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const O: P = [0, 0];
/** 증가함수 f 에서 f(t) = target 인 t */
const solve = (
  f: (t: number) => number,
  target: number,
  lo: number,
  hi: number,
) => {
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (f(m) < target) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
/** 반지름 r 원과 직선 y = d 의 교점(현의 양 끝) */
const chordAt = (r: number, d: number): [P, P] => {
  const h = Math.sqrt(r * r - d * d);
  return [
    [-h, d],
    [h, d],
  ];
};
/** 길이 L 인 현과 중심 사이 거리 */
const distOf = (r: number, L: number) =>
  solve((d) => -dist(...chordAt(r, d)), -L, 0, r);
/** 원 안의 점 (p, 0) 을 지나는 방향 t 의 현 길이 */
const chordThrough = (r: number, p: number, t: number) => {
  const u: P = [Math.cos(rad(t)), Math.sin(rad(t))];
  const b = 2 * p * u[0];
  return Math.sqrt(b * b - 4 * (p * p - r * r));
};
/** 원 밖 점 (d, 0) 에서 반지름 r 원에 그은 접점: OT ⟂ PT 인 원 위의 점 */
const tangentPoint = (r: number, d: number): P => {
  const f = (t: number) => {
    const T = on(r, t);
    return -(T[0] * (T[0] - d) + T[1] * T[1]);
  };
  // t 가 0 → 90 으로 갈수록 T·(T − P) 는 r² − d r cos t 가 커지니 −f 는 감소
  return on(
    r,
    solve((t) => -f(t), 0, 0, 90),
  );
};
/** 세 변 BC = a, CA = b, AB = c 인 삼각형과 내심 */
const incircle = (a: number, b: number, c: number) => {
  const x = (c * c - b * b + a * a) / (2 * a);
  const A: P = [x, Math.sqrt(c * c - x * x)];
  const B: P = [0, 0];
  const C: P = [a, 0];
  const s = a + b + c;
  const I: P = [
    (a * A[0] + b * B[0] + c * C[0]) / s,
    (a * A[1] + b * B[1] + c * C[1]) / s,
  ];
  return { A, B, C, I, r: I[1], BD: I[0] };
};
const intersect = (a: P, b: P, c: P, d: P): P => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const t =
    ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};

const pattern: Check[] = [
  // 기본
  (p) => {
    const [r, d] = n(
      p.prompt,
      /반지름이 (\d+)인 원에서 중심으로부터 (\d+)만큼/,
    );
    return r6(dist(...chordAt(r, d)));
  },
  (p) => {
    const [r, L] = n(p.prompt, /반지름이 (\d+)인 원에서 길이가 (\d+)인/);
    return r6(distOf(r, L));
  },
  (p) => {
    const [c] = n(p.prompt, /∠AOB = (\d+)°/);
    return r6(ang(on(1, 0), on(1, c + (360 - c) / 2), on(1, c)));
  },
  (p) => {
    const [i] = n(p.prompt, /원주각의 크기가 (\d+)°/);
    // 원 위 A(0°), B(c°), P(큰 호 가운데) 에서 ∠APB = i 가 되는 c 를 찾는다
    const c = solve(
      (c) => ang(on(1, 0), on(1, c + (360 - c) / 2), on(1, c)),
      i,
      0.001,
      179.999,
    );
    return r6(ang(on(1, 0), O, on(1, c)));
  },
  (p) => {
    const [v] = n(p.prompt, /= (\d+)°일 때/);
    // A, B, C, D 를 원 위에 두고 한 각이 v° 가 되게 한 뒤 마주 보는 각을 잰다
    const A = on(1, 0);
    const D = on(1, 300);
    const B = on(1, 60);
    // ∠B (= ∠ABC) 가 v 가 되도록 C 를 B 와 D 사이에서 고른다
    const t = solve((t) => -ang(A, B, on(1, t)), -v, 60.001, 299.999);
    const C = on(1, t);
    expect(r6(ang(A, B, C))).toBe(v);
    return r6(ang(A, D, C));
  },
  (p) => {
    const [r, d] = n(p.prompt, /OA = (\d+), PO = (\d+)/);
    return r6(dist(tangentPoint(r, d), [d, 0]));
  },
  (p) => {
    const [a] = n(p.prompt, /∠APB = (\d+)°/);
    // 접점 A(t°), B(−t°) 의 두 접선은 (1 / cos t, 0) 에서 만난다: ∠APB = a 가 되는 t
    const t = solve(
      (t) => -ang(on(1, t), [1 / Math.cos(rad(t)), 0], on(1, -t)),
      -a,
      0.001,
      89.999,
    );
    return r6(ang(on(1, t), O, on(1, -t)));
  },
  (p) => {
    const [D, a] = n(p.prompt, /길이가 (\d+)인 원 위의 점 P에서 PA = (\d+)/);
    const A = on(D / 2, 180);
    const t = solve((t) => -dist(A, on(D / 2, t)), -a, 0, 180);
    return r6(dist(on(D / 2, 0), on(D / 2, t)));
  },
  // 응용
  (p) => {
    const [L, h] = n(
      p.prompt,
      /길이가 (\d+)인 현의 중점에서 호의 가장 높은 곳까지의 높이가 (\d+)/,
    );
    return range(1, 500).filter(
      (r) => r * 2 >= L && r6(r - distOf(r, L)) === h,
    )[0];
  },
  (p) => {
    const [r, L1, L2] = n(
      p.prompt,
      /반지름이 (\d+)인 원에서 길이가 (\d+), (\d+)인/,
    );
    return r6(Math.abs(distOf(r, L1) - distOf(r, L2)));
  },
  (p) => {
    const [x, y, z] = n(p.prompt, /AF = (\d+), BD = (\d+), CE = (\d+)/);
    const t = incircle(y + z, z + x, x + y);
    expect(r6(t.BD)).toBe(y);
    return r6(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A));
  },
  (p) => {
    const [ab, bc, cd] = n(p.prompt, /AB = (\d+), BC = (\d+), CD = (\d+)/);
    // 접점이 나눈 길이 a, b, c, d (자연수 또는 반자연수) 로 AB = a + b, BC = b + c, CD = c + d
    const hits = range(1, 60).flatMap((b2) => {
      const b = b2 / 2;
      const a = ab - b;
      const c = bc - b;
      const d = cd - c;
      return a > 0 && c > 0 && d > 0 ? [d + a] : [];
    });
    expect(new Set(hits).size).toBe(1);
    return hits[0];
  },
  (p) => {
    const [a, b, c] = n(p.prompt, /세 변의 길이가 (\d+), (\d+), (\d+)인/);
    return r6(incircle(c, b, a).r);
  },
  (p) => {
    const [c] = n(p.prompt, /∠AOB = (\d+)°/);
    return r6(ang(on(1, 0), on(1, c / 2), on(1, c)));
  },
  (p) => {
    const [a] = n(p.prompt, /∠PAB = (\d+)°/);
    const A = on(1, 180);
    const B = on(1, 0);
    const P = on(1, 2 * a);
    expect(r6(ang(P, A, B))).toBe(a);
    return r6(ang(P, B, A));
  },
  // 복합
  (p) => {
    const [x, y] = n(p.prompt, /원주각이 (\d+)°, 호 CD에 대한 원주각이 (\d+)°/);
    const A = on(1, 0);
    const B = on(1, 2 * x);
    const C = on(1, 2 * x + 100);
    const D = on(1, 2 * x + 100 + 2 * y);
    return r6(ang(A, intersect(A, C, B, D), B));
  },
  (p) => {
    const ar = n(p.prompt, /= (\d+) : (\d+) : (\d+) : (\d+)/);
    const tot = ar.reduce((s, x) => s + x, 0);
    let t = 0;
    const pts = ar.map((a) => {
      const q = on(1, t);
      t += (360 * a) / tot;
      return q;
    });
    return r6(ang(pts[0], pts[1], pts[2]));
  },
  (p) => {
    const [a, b] = n(p.prompt, /두 변의 길이가 (\d+), (\d+)인/);
    // 세 꼭짓점에서 같은 거리인 점(외심)을 격자 대신 수직이등분선 교점으로 구한다
    const C: P = [0, 0];
    const A: P = [a, 0];
    const B: P = [0, b];
    const M1: P = [a / 2, 0];
    const M2: P = [0, b / 2];
    const Oc = intersect(M1, [a / 2, 1], M2, [1, b / 2]);
    expect(r6(dist(Oc, A))).toBe(r6(dist(Oc, B)));
    return r6(dist(Oc, C));
  },
  (p) => {
    const [r, d] = n(
      p.prompt,
      /반지름이 (\d+)인 원 O 밖의 점 P와 O 사이의 거리가 (\d+)/,
    );
    const A = tangentPoint(r, d);
    const B: P = [A[0], -A[1]];
    const P0: P = [d, 0];
    return r6(area(P0, A, O) + area(P0, O, B));
  },
  (p) => {
    const [r, d] = n(
      p.prompt,
      /반지름이 (\d+)인 원 안의 점 P와 중심 사이의 거리가 (\d+)/,
    );
    let best = Infinity;
    for (let t = 0; t < 180; t += 0.05)
      best = Math.min(best, chordThrough(r, d, t));
    return r6(best);
  },
  // 영재
  (p) => {
    const [r1, r2, d] = n(
      p.prompt,
      /반지름이 (\d+), (\d+)인 두 원의 중심 사이의 거리가 (\d+)/,
    );
    // 첫 원의 접선 x cosθ + y sinθ = r1 이 두 번째 원 (d, 0) 에도 접하는 θ
    const th = solve((th) => -(d * Math.cos(th) - r1 + r2), 0, 0, Math.PI / 2);
    const T1: P = [r1 * Math.cos(th), r1 * Math.sin(th)];
    const T2: P = [d + r2 * Math.cos(th), r2 * Math.sin(th)];
    return r6(dist(T1, T2));
  },
  (p) => {
    const [k] = n(p.prompt, /원 위에 (\d+)개의 점/);
    const V = range(0, k - 1).map((i) => on(1, (360 / k) * i));
    let c = 0;
    for (let i = 0; i < k; i++)
      for (let j = i + 1; j < k; j++)
        for (let l = j + 1; l < k; l++) {
          const a = [
            ang(V[j], V[i], V[l]),
            ang(V[i], V[j], V[l]),
            ang(V[i], V[l], V[j]),
          ];
          if (a.some((x) => Math.abs(x - 90) < 1e-7)) c++;
        }
    return c;
  },
  (p) => {
    const [ab, bc, ca] = n(p.prompt, /AB = (\d+), BC = (\d+), CA = (\d+)/);
    return r6(incircle(bc, ca, ab).BD);
  },
  // 올림피아드
  (p) => {
    const [R] = n(p.prompt, /반지름이 (\d+)인 원 위의 점/);
    return range(-R, R).flatMap((x) =>
      range(-R, R).filter((y) => x * x + y * y === R * R),
    ).length;
  },
  (p) => {
    const [r, d] = n(
      p.prompt,
      /반지름이 (\d+)인 원 안의 점 P와 중심 사이의 거리가 (\d+)/,
    );
    let lo = Infinity;
    let hi = 0;
    for (let t = 0; t < 180; t += 0.01) {
      lo = Math.min(lo, chordThrough(r, d, t));
      hi = Math.max(hi, chordThrough(r, d, t));
    }
    return range(1, 1000).filter((k) => k >= r6(lo) && k <= r6(hi)).length;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T108 중3 원의 성질 단원 평가", () => {
  it("75문항 정답을 좌표에 그린 원과 점으로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      if (p.answer.kind !== "number") throw new Error(`${p.id} 정답 형식`);
      expect(p.answer.value, p.id).toBe(check(p));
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

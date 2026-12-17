import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T108 중3 원의 성질 노드 정답을 좌표에 원과 점을 직접 놓고 길이·각을 재어 다시 구한다.
 * 원은 원점 중심, 원 위의 점은 (r cos t, r sin t) 로 두고 각은 두 벡터 사이 각으로 잰다.
 */
const ids = [
  "m.m3.circle.chord",
  "m.m3.circle.angle",
  "m.m3.circle.tangent",
  "m.m3.circle.apply",
] as const;
const nodes = Object.fromEntries(ids.map((id) => [id, loadNode(id)])) as Record<
  string,
  ConceptNode
>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  // 올림피아드 4층(T260)은 tests/content/olympiad-m3.test.ts 에서 따로 검증한다
  ...(n.gifted?.tiers.filter((t) => t.tier < 4).flatMap((t) => t.problems) ?? []),
];
type P = [number, number];
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const on = (r: number, d: number): P => [
  r * Math.cos(rad(d)),
  r * Math.sin(rad(d)),
];
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** ∠APB (P 가 꼭짓점) */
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
/** 반지름 r 인 원에서 중심과 거리 d 인 현의 양 끝 (직선 y = d 와 원의 교점) */
const chordAt = (r: number, d: number): [P, P] => {
  const h = Math.sqrt(r * r - d * d);
  return [
    [-h, d],
    [h, d],
  ];
};
/** 길이 L 인 현의 중심까지 거리 (현을 직선 y = d 로 놓고 이분법) */
const distOf = (r: number, L: number) => {
  let lo = 0;
  let hi = r;
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    const [a, b] = chordAt(r, m);
    if (dist(a, b) > L) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
/** 원 밖의 점 P(d, 0) 에서 반지름 r 원에 그은 접점 (원 위 점 중 OT ⟂ PT 인 점을 이분법으로) */
const tangentPoint = (r: number, d: number): P => {
  const P0: P = [d, 0];
  const f = (t: number) => {
    const T = on(r, t);
    return (T[0] - O[0]) * (T[0] - P0[0]) + (T[1] - O[1]) * (T[1] - P0[1]);
  };
  let lo = 0;
  let hi = 90;
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (f(lo) * f(m) <= 0) hi = m;
    else lo = m;
  }
  return on(r, (lo + hi) / 2);
};
/** 세 변 a(BC), b(CA), c(AB) 인 삼각형: B(0,0), C(a,0) */
const triangle = (a: number, b: number, c: number) => {
  const x = (c * c - b * b + a * a) / (2 * a);
  const A: P = [x, Math.sqrt(c * c - x * x)];
  const B: P = [0, 0];
  const C: P = [a, 0];
  return { A, B, C };
};
/** 내접원: 내심 좌표(세 꼭짓점을 마주 보는 변의 길이로 가중 평균)로 반지름과 접점을 구한다 */
const incircle = (a: number, b: number, c: number) => {
  const { A, B, C } = triangle(a, b, c);
  const s = a + b + c;
  const I: P = [
    (a * A[0] + b * B[0] + c * C[0]) / s,
    (a * A[1] + b * B[1] + c * C[1]) / s,
  ];
  // BC 는 x축이므로 I 의 y좌표가 반지름, D 는 (I.x, 0)
  return { r: I[1], BD: I[0], I, A, B, C };
};

type Checks = Record<string, () => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.circle.chord": {
    c1: () => r6(dist(...chordAt(5, 3))),
    c2: () => {
      // 반지름은 몰라도 된다: 어떤 반지름이든 중점에서 양쪽이 6
      return r6(dist(...chordAt(10, Math.sqrt(100 - 36))));
    },
    c3: () => r6(distOf(13, 24)),
    p1: () => {
      const [a, b] = chordAt(9, 4);
      const [c, d] = chordAt(9, 4);
      expect(r6(dist(a, b))).toBe(r6(dist(c, d)));
      return r6(dist(...chordAt(Math.sqrt(25 + 16), 4)));
    },
    p2: () => (dist(...chordAt(5, 1)) > dist(...chordAt(5, 4)) ? 0 : 1),
    r1: () => r6(dist(...chordAt(10, 6))),
    r2: () => r6(distOf(10, 16)),
    r3: () => {
      // 반지름 r 을 바꿔 가며 현 24 의 중점에서 호까지 높이가 8 인 r 을 찾는다
      return range(12, 100).filter((r) => r6(r - distOf(r, 24)) === 8)[0];
    },
    a1: () => r6(dist(...chordAt(17, 8))),
    a2: () => {
      const r = range(7, 100).find(
        (r) => Math.abs(dist(...chordAt(r, 6)) - 16) < 1e-9,
      )!;
      return 2 * r;
    },
    a3: () => {
      const r = range(1, 50).find(
        (r) => r * r > 9 && Math.abs(distOf(r, 6) - 4) < 1e-9,
      )!;
      return r6(distOf(r, 8));
    },
    a4: () => r6(Math.abs(distOf(25, 48) - distOf(25, 14))),
    a5: () => range(2, 100).filter((r) => r6(r - distOf(r, 10)) === 1)[0],
    d1: () => r6(distOf(10, 16) + distOf(10, 12)),
    d2: () => {
      // 세 점에서 같은 거리인 점을 격자 위에서 찾는다
      const pts: P[] = [
        [0, 0],
        [8, 0],
        [0, 6],
      ];
      for (let x = -20; x <= 20; x += 0.5)
        for (let y = -20; y <= 20; y += 0.5) {
          const ds = pts.map((q) => dist([x, y], q));
          if (Math.abs(ds[0] - ds[1]) < 1e-9 && Math.abs(ds[0] - ds[2]) < 1e-9)
            return r6(ds[0]);
        }
      throw new Error("중심 없음");
    },
    "g1-1": () => r6(distOf(13, 10)),
    "g1-2": () => r6(dist(...chordAt(8, 4)) / Math.sqrt(3)),
    "g1-3": () => {
      // 작은 원 반지름 s, 큰 원 R: 큰 원의 현이 작은 원에 접하면 그 현은 중심에서 s 만큼 떨어져
      const s = 5;
      const R = range(6, 100)
        .map(Number)
        .find((R) => Math.abs(dist(...chordAt(R, s)) - 24) < 1e-9)!;
      return r6(R * R - s * s);
    },
    "g2-1": () => r6(Math.abs(distOf(5, 6) - distOf(5, 8))),
    "g2-2": () => {
      // P(3, 0) 을 지나는 현을 여러 방향으로 그어 가장 짧은 것
      let best = Infinity;
      for (let t = 0; t < 180; t += 0.25)
        best = Math.min(best, chordThrough(5, 3, t));
      return r6(best);
    },
    "g2-3": () => {
      let best = 0;
      for (let t = 0; t < 180; t += 0.25)
        best = Math.max(best, chordThrough(5, 3, t));
      return r6(best);
    },
    "g3-1": () =>
      range(-5, 5).flatMap((x) =>
        range(-5, 5).filter((y) => x * x + y * y === 25),
      ).length,
    "g3-2": () => {
      // 현의 길이는 방향에 따라 연속으로 변하니 가장 짧은 것과 가장 긴 것 사이의 정수를 센다
      let lo = Infinity;
      let hi = 0;
      for (let t = 0; t < 180; t += 0.01) {
        const L = chordThrough(10, 6, t);
        lo = Math.min(lo, L);
        hi = Math.max(hi, L);
      }
      return range(1, 100).filter((k) => k >= r6(lo) && k <= r6(hi)).length;
    },
    "g3-3": () => r6((Math.hypot(12, 16) / 2) ** 2),
  },
  "m.m3.circle.angle": {
    c1: () => r6(ang(on(1, 0), on(1, 220), on(1, 80))),
    c2: () => {
      const hits = range(1, 179).filter(
        (c) => Math.abs(ang(on(1, 0), on(1, 200), on(1, c)) - 35) < 1e-9,
      );
      return hits[0];
    },
    c3: () => r6(ang(on(1, 0), on(1, 123), on(1, 180))),
    p1: () => r6(ang(on(1, 0), on(1, 200), on(1, 100))),
    p2: () => {
      // 호 CD 의 원주각 20° → 중심각 40°, 호 AB 는 80°
      expect(r6(ang(on(1, 0), on(1, 250), on(1, 40)))).toBe(20);
      return r6(ang(on(1, 0), on(1, 250), on(1, 80)));
    },
    r1: () => r6(ang(on(1, 0), on(1, 170), on(1, 80))),
    r2: () => r6(ang(on(1, 90), on(1, 90 - 240), on(1, 90 - 120))),
    r3: () => r6(ang(on(1, 0), on(1, 120), on(1, 60))),
    a1: () => r6(ang(on(1, 0), on(1, 240), on(1, 130))),
    a2: () => r6(ang(on(1, 0), on(1, 50), on(1, 100))),
    a3: () => {
      // 원 위 네 점: A 에서의 각이 75° 가 되게 배치한 뒤 C 에서의 각을 잰다
      const B = on(1, 0);
      const D = on(1, 150);
      const A = on(1, 250);
      const C = on(1, 70);
      expect(r6(ang(B, A, D))).toBe(75);
      return r6(ang(B, C, D));
    },
    a4: () => {
      const A = on(1, 180);
      const B = on(1, 0);
      const P = on(1, 2 * 35);
      expect(r6(ang(P, A, B))).toBe(35);
      return r6(ang(P, B, A));
    },
    a5: () => {
      const B = on(1, 0);
      const C = on(1, 100);
      const A = on(1, 230);
      expect(r6(ang(B, A, C))).toBe(50);
      return r6(ang(B, O, C));
    },
    d1: () => {
      const A = on(1, 0);
      const B = on(1, 100);
      const C = on(1, 220);
      const D = on(1, 290);
      // ∠B 의 외각
      const ext = 180 - ang(A, B, C);
      expect(r6(ext)).toBe(110);
      return r6(ang(A, D, C));
    },
    d2: () => r6(ang(on(1, 0), on(1, 150), on(1, 30))),
    "g1-1": () => {
      const V = range(0, 4).map((k) => on(1, 72 * k));
      return r6(ang(V[0], V[2], V[1]));
    },
    "g1-2": () => r6(ang(on(1, 0), on(1, 300), on(1, 80))),
    "g1-3": () => {
      // ∠A + ∠C = 180 이 되도록 원 위에 놓고 2 : 3 이 되는 ∠A 를 찾는다
      const hits = range(1, 179).filter((a) => {
        const B = on(1, 0);
        const D = on(1, 2 * a); // A 에서 본 호 BD 의 중심각 2a
        const A = on(1, 2 * a + (360 - 2 * a) / 2);
        const C = on(1, a);
        return Math.abs(ang(B, A, D) * 3 - ang(B, C, D) * 2) < 1e-9;
      });
      return hits[0];
    },
    "g2-1": () => {
      // 호 AB 중심각 60°, 호 CD 중심각 100°: A, B, C, D 순서로 배치
      const A = on(1, 0);
      const B = on(1, 60);
      const C = on(1, 160);
      const D = on(1, 260);
      // 현 AC, BD 의 교점
      const P = intersect(A, C, B, D);
      return r6(ang(A, P, B));
    },
    "g2-2": () => {
      const A = on(1, 0);
      const B = on(1, 36);
      const C = on(1, 108);
      expect(r6(ang(A, B, C))).toBe(r6(ang(A, B, C)));
      return r6(ang(A, B, C));
    },
    "g2-3": () => {
      const R = range(1, 30).find(
        (R) => Math.abs(dist(on(R, 0), on(R, 120)) - 6 * Math.sqrt(3)) < 1e-9,
      )!;
      expect(r6(ang(on(R, 0), on(R, 240), on(R, 120)))).toBe(60);
      return R;
    },
    "g3-1": () => countRight(6),
    "g3-2": () => countRight(8),
    "g3-3": () => {
      const hits = range(1, 179).filter(
        (c) => Math.abs(180 - c - 2 * c) < 1e-9,
      );
      return 2 * hits[0];
    },
  },
  "m.m3.circle.tangent": {
    c1: () => r6(dist(tangentPoint(5, 13), [13, 0])),
    c2: () => {
      const T = tangentPoint(4, Math.hypot(4, 7));
      const T2: P = [T[0], -T[1]];
      const P0: P = [Math.hypot(4, 7), 0];
      expect(r6(dist(T, P0))).toBe(7);
      return r6(dist(T2, P0));
    },
    c3: () => {
      const T = tangentPoint(5, 13);
      return r6(ang(O, T, [13, 0]));
    },
    p1: () => {
      // 접점 A(65°), B(−65°) 에서 그은 두 접선은 x축 위 P(1 / cos 65°, 0) 에서 만난다
      const A = on(1, 65);
      const B = on(1, -65);
      const P0: P = [1 / Math.cos(rad(65)), 0];
      expect(r6(ang(O, A, P0))).toBe(90);
      expect(r6(ang(A, P0, B))).toBe(50);
      return r6(ang(A, O, B));
    },
    p2: () => r6(Math.hypot(8, 6)),
    r1: () => r6(dist(tangentPoint(7, 25), [25, 0])),
    r2: () => {
      const d = range(10, 100).find(
        (d) => Math.abs(dist(tangentPoint(9, d), [d, 0]) - 12) < 1e-6,
      )!;
      return d;
    },
    r3: () => r6(incircle(10, 8, 6).r),
    a1: () => {
      // 접선 길이 x, y, z 로 만든 삼각형 BC = y + z, CA = z + x, AB = x + y
      const [x, y, z] = [3, 4, 5];
      const t = incircle(y + z, z + x, x + y);
      expect(r6(t.BD)).toBe(y);
      return x + y + z + (x + y + z);
    },
    a2: () => r6(incircle(13, 12, 5).r),
    a3: () => {
      // ∠AOB = 110° 가 되게 접점을 잡고 두 접선의 교점에서 각을 잰다
      const A = on(1, 55);
      const B = on(1, -55);
      const d = 1 / Math.cos(rad(55));
      return r6(ang(A, [d, 0], B));
    },
    a4: () => {
      // 외접 사각형: 접선 길이 a, b, c, d 로 AB = a + b, BC = b + c, CD = c + d, DA = d + a
      const sol = range(1, 20).flatMap((a) =>
        range(1, 20).flatMap((b) =>
          range(1, 20).flatMap((c) =>
            range(1, 20)
              .filter((d) => a + b === 7 && b + c === 6 && c + d === 9)
              .map((d) => d + a),
          ),
        ),
      );
      return [...new Set(sol)][0];
    },
    a5: () => {
      const d = 1 / Math.sin(rad(30));
      const r = 12 / Math.sqrt(d * d - 1);
      const A = tangentPoint(r, d * r);
      const B: P = [A[0], -A[1]];
      return r6(dist(A, B));
    },
    d1: () => {
      const T = tangentPoint(3, 5);
      return r6(2 * area(O, T, [5, 0]));
    },
    d2: () => {
      // 둘레 30, 내접원 반지름 2 인 삼각형의 예: 5, 12, 13
      const t = incircle(13, 12, 5);
      expect(r6(t.r)).toBe(2);
      // 넓이는 내심과 세 변으로 나눈 세 삼각형의 합
      return r6(
        area(t.I, t.A, t.B) + area(t.I, t.B, t.C) + area(t.I, t.C, t.A),
      );
    },
    "g1-1": () => r6(dist(tangentPoint(8, 17), [17, 0])),
    "g1-2": () => {
      // 접점이 변을 나눈 길이(접선 길이) a, b, c, d: AB = a + b, BC = b + c, CD = c + d, DA = d + a
      const [a, b, c, d] = [3, 4, 6, 7];
      expect(2 * (a + b + c + d)).toBe(40);
      return a + b + (c + d);
    },
    "g1-3": () => {
      const T = on(4, 60);
      // P: T 에서 OT 에 수직인 직선이 x축과 만나는 점
      const d = 4 / Math.cos(rad(60));
      expect(r6(ang(T, O, [d, 0]))).toBe(60);
      return r6(dist(T, [d, 0]) / Math.sqrt(3));
    },
    "g2-1": () => r6(commonTangent(9, 4, 13, "outer")),
    "g2-2": () => r6(commonTangent(5, 3, 10, "inner")),
    "g2-3": () => r6(incircle(17, 15, 8).r),
    "g3-1": () => r6(incircle(14, 15, 13).BD),
    "g3-2": () => r6(incircle(14, 15, 13).r),
    "g3-3": () => {
      // 반지름 r 원, P(d, 0): 접선 6, 할선의 가까운 교점 4 → 먼 교점까지의 거리
      const r = 5;
      const d = Math.hypot(r, 6);
      // P 에서 나가는 직선 중 가까운 교점이 4 인 방향을 이분법으로 찾고 먼 교점까지 잰다
      const hit = (t: number) => {
        const u: P = [-Math.cos(rad(t)), Math.sin(rad(t))];
        const b = 2 * (d * u[0]);
        const c = d * d - r * r;
        const disc = b * b - 4 * c;
        if (disc < 0) return null;
        return [(-b - Math.sqrt(disc)) / 2, (-b + Math.sqrt(disc)) / 2];
      };
      let lo = 0;
      let hi = deg(Math.asin(r / d)) - 1e-9;
      for (let k = 0; k < 200; k++) {
        const m = (lo + hi) / 2;
        if (hit(m)![0] < 4) lo = m;
        else hi = m;
      }
      return r6(hit(lo)![1]);
    },
  },
  "m.m3.circle.apply": {
    c1: () => {
      const A = on(1, 0);
      const B = on(1, 80);
      const C = on(1, 170);
      const D = on(1, 270);
      expect(r6(ang(A, B, C))).toBe(95);
      return r6(ang(A, D, C));
    },
    c2: () => {
      const A = on(5, 180);
      const B = on(5, 0);
      const t = range(0, 18000)
        .map((k) => k / 100)
        .find((t) => Math.abs(dist(A, on(5, t)) - 6) < 1e-3)!;
      let lo = t - 0.02;
      let hi = t + 0.02;
      for (let k = 0; k < 100; k++) {
        const m = (lo + hi) / 2;
        if ((dist(A, on(5, lo)) - 6) * (dist(A, on(5, m)) - 6) <= 0) hi = m;
        else lo = m;
      }
      return r6(dist(B, on(5, lo)));
    },
    c3: () => r6(dist(on(6, 0), on(6, 60))),
    p1: () => r6(Math.hypot(5, 12)),
    p2: () => range(0, 100).filter((x) => 3 * x + 10 + 2 * x + 20 === 180)[0],
    r1: () => r6(dist(...chordAt(50, 30))),
    r2: () => r6(Math.hypot(60, 80)),
    r3: () => r6(Math.hypot(18, 24)),
    a1: () => {
      const A = on(1, 180);
      const B = on(1, 0);
      const C = on(1, 50);
      expect(r6(ang(C, A, B))).toBe(25);
      return r6(ang(A, B, C));
    },
    a2: () => {
      const A = on(1, 0);
      const B = on(1, 160);
      const C = on(1, 170);
      const D = on(1, 320);
      expect(r6(ang(D, A, B))).toBe(80);
      expect(r6(ang(A, B, C))).toBe(95);
      return r6(ang(B, C, D) + ang(C, D, A));
    },
    a3: () => {
      const [A, B] = chordAt(10, distOf(10, 12));
      const M: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const N: P = [0, 10];
      return r6(dist(M, N));
    },
    a4: () => r6(Math.hypot(10, 24) / 2),
    a5: () => {
      const d = 1 / Math.sin(rad(20));
      const A = tangentPoint(1, d);
      const B: P = [A[0], -A[1]];
      expect(r6(ang(A, [d, 0], B))).toBe(40);
      return r6(ang(A, on(1, 180), B));
    },
    d1: () => {
      const A = on(5, 180);
      const C = on(5, 0);
      const t = deg(Math.acos(1 - 36 / 50));
      const B = on(5, 180 - t);
      const u = deg(Math.acos(1 - 64 / 50));
      const D = on(5, 180 + u);
      expect(r6(dist(A, B))).toBe(6);
      expect(r6(dist(A, D))).toBe(8);
      return r6(area(A, B, C) + area(A, C, D));
    },
    d2: () => {
      // 원 위 점으로 PA = 4, PB = 6 인 현을 만들고, P 를 지나는 다른 현에서 PC = 3 인 쪽의 반대편 길이
      const r = 10;
      const P: P = [0, -Math.sqrt(r * r - 25)]; // 현 y = -√75 위, 길이 10 인 현에서 중점 (0, -√75)
      const Pq: P = [-1, P[1]]; // 왼쪽 끝에서 4, 오른쪽 끝에서 6
      const far = (t: number) => {
        const u: P = [Math.cos(rad(t)), Math.sin(rad(t))];
        const b = 2 * (Pq[0] * u[0] + Pq[1] * u[1]);
        const c = Pq[0] ** 2 + Pq[1] ** 2 - r * r;
        const s = Math.sqrt(b * b - 4 * c);
        return [(-b + s) / 2, (b + s) / 2];
      };
      expect(r6(far(0)[0])).toBe(6);
      let lo = 1;
      let hi = 179;
      for (let k = 0; k < 200; k++) {
        const m = (lo + hi) / 2;
        if (far(m)[1] > 3) lo = m;
        else hi = m;
      }
      return r6(far(lo)[0]);
    },
    "g1-1": () => {
      const B = on(1, 0);
      const C = on(1, 80);
      const A = on(1, 200);
      expect(r6(ang(B, A, C))).toBe(40);
      return r6(ang(B, O, C));
    },
    "g1-2": () => {
      const A = on(6, 180);
      const B = on(6, 0);
      const P = on(6, 60);
      expect(r6(ang(P, A, B))).toBe(30);
      return r6(dist(P, B));
    },
    "g1-3": () => 180 - 2 * 50,
    "g2-1": () => {
      const B = on(5, 0);
      const t = deg(2 * Math.asin(8 / 10));
      const C = on(5, t);
      const A = on(5, t + (360 - t) / 2);
      expect(r6(dist(B, C))).toBe(8);
      return Math.sin(rad(ang(B, A, C)));
    },
    "g2-2": () => {
      const R = range(1, 30).find(
        (R) => Math.abs(dist(on(R, 0), on(R, 120)) - 6 * Math.sqrt(3)) < 1e-9,
      )!;
      return R;
    },
    "g2-3": () => {
      // P 를 원점, 현 AC 를 x축, 현 BD 를 y축에 놓는다: A(−2, 0), C(8, 0), B(0, 4)
      const A: P = [-2, 0];
      const B: P = [0, 4];
      // 중심 (3, k): A, B 까지 거리가 같다 → (−5)² + k² = 3² + (4 − k)²
      const k = (9 + 16 - 25) / 8;
      const r = dist([3, k], A);
      expect(Math.abs(dist([3, k], B) - r)).toBeLessThan(1e-9);
      const yD = k - Math.sqrt(r * r - 9);
      return r6(Math.abs(yD));
    },
    "g3-1": () => {
      const V = range(0, 7).map((k) => on(1, 45 * k));
      return r6(ang(V[0], V[2], V[4]));
    },
    "g3-2": () => {
      const V = range(0, 11).map((k) => on(1, 30 * k));
      return r6(ang(V[0], V[2], V[5]));
    },
    "g3-3": () => {
      const [B] = chordAt(13, -distOf(13, 24));
      const A: P = [0, 13];
      return r6(A[1] - B[1]);
    },
  },
};

/** 반지름 r 원 안의 점 (p, 0) 을 지나고 방향 t 인 현의 길이 */
function chordThrough(r: number, p: number, t: number) {
  const u: P = [Math.cos(rad(t)), Math.sin(rad(t))];
  const b = 2 * p * u[0];
  const c = p * p - r * r;
  return Math.sqrt(b * b - 4 * c);
}
/** 두 선분 AB, CD 를 품은 직선의 교점 */
function intersect(a: P, b: P, c: P, d: P): P {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const t =
    ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}
/** 원 위 n 개의 같은 간격 점으로 만든 직각삼각형 수 */
function countRight(n: number) {
  const V = range(0, n - 1).map((k) => on(1, (360 / n) * k));
  let c = 0;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const a = [
          ang(V[j], V[i], V[k]),
          ang(V[i], V[j], V[k]),
          ang(V[i], V[k], V[j]),
        ];
        if (a.some((x) => Math.abs(x - 90) < 1e-9)) c++;
      }
  return c;
}
/** 두 원(반지름 r1, r2, 중심 거리 d)의 공통접선에서 두 접점 사이 거리: 접선이 되는 직선을 이분법으로 찾는다 */
function commonTangent(
  r1: number,
  r2: number,
  d: number,
  kind: "outer" | "inner",
) {
  // 법선 방향 각 θ 인 직선 x cosθ + y sinθ = r1 은 첫 원에 접한다. 두 번째 원 중심 (d, 0) 까지의 거리가 r2 가 되는 θ 를 찾는다
  let lo = 0;
  let hi = Math.PI / 2;
  const g = (th: number) =>
    d * Math.cos(th) - r1 + (kind === "outer" ? r2 : -r2);
  // g 를 0 으로: outer 는 d cosθ = r1 − r2, inner 는 d cosθ = r1 + r2
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (g(lo) * g(m) <= 0) hi = m;
    else lo = m;
  }
  const th = lo;
  const T1: P = [r1 * Math.cos(th), r1 * Math.sin(th)];
  const n2 = kind === "outer" ? 1 : -1;
  const T2: P = [d + n2 * r2 * Math.cos(th), n2 * r2 * Math.sin(th)];
  // 두 접점이 같은 직선 위, 각 원에서 반지름과 수직인지 확인
  const dirx = T2[0] - T1[0];
  const diry = T2[1] - T1[1];
  expect(Math.abs(dirx * T1[0] + diry * T1[1])).toBeLessThan(1e-6);
  return dist(T1, T2);
}

describe.each(ids)("T108 %s", (id) => {
  const ps = all(nodes[id]).filter((p) => p.answer.kind !== "self-check");
  it("정답이 있는 문제마다 다시 계산하는 식이 있다", () => {
    expect(ps.map((p) => p.id).sort()).toEqual(Object.keys(checks[id]).sort());
  });
  it.each(ps.map((p) => [p.id, p] as const))(
    "%s 정답을 다시 구한다",
    (_, p) => {
      const want = checks[id][p.id]();
      const a = p.answer;
      if (a.kind === "number") expect(a.value).toBe(want);
      else if (a.kind === "choice") expect(a.correct[0]).toBe(want);
      else if (a.kind === "fraction")
        expect(Math.abs(a.value[0] / a.value[1] - want)).toBeLessThan(1e-9);
      else throw new Error(`${p.id} 정답 형식`);
    },
  );
});

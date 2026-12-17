import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T107 중3 삼각비 노드 정답을 좌표에 직각삼각형을 직접 그려 다시 구한다.
 * C(0, 0), A(AC, 0), B(0, BC) 로 놓고 변의 길이는 두 점 사이 거리, 각은 Math.atan2 로 구한다.
 * 특수한 각의 삼각비도 표가 아니라 Math.sin·cos·tan 으로 계산한다.
 */
const ids = [
  "m.m3.trig.meaning",
  "m.m3.trig.values",
  "m.m3.trig.apply",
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
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
type P = [number, number];
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** ∠C = 90° 인 직각삼각형: 각 A 의 sin, cos, tan 과 꼭짓점 */
function right(AC: number, BC: number) {
  const C: P = [0, 0];
  const A: P = [AC, 0];
  const B: P = [0, BC];
  const AB = dist(A, B);
  const angA = Math.atan2(BC, AC);
  return {
    A,
    B,
    C,
    AB,
    sinA: Math.sin(angA),
    cosA: Math.cos(angA),
    tanA: Math.tan(angA),
    sinB: Math.cos(angA),
    degA: deg(angA),
  };
}
/** 두 변과 끼인각(도)으로 삼각형을 좌표에 놓는다: A 를 원점, AB 를 x축 */
function sas(b: number, c: number, angDeg: number) {
  const A: P = [0, 0];
  const B: P = [c, 0];
  const C: P = [b * cos(angDeg), b * sin(angDeg)];
  const area = Math.abs(B[0] * C[1] - B[1] * C[0]) / 2;
  return { A, B, C, a: dist(B, C), area };
}
/** 넓은 범위에서 조건을 만족하는 직각삼각형 변 AC, BC 를 찾는다 (정수) */
const findRight = (f: (AC: number, BC: number) => boolean) =>
  range(1, 60).flatMap((x) =>
    range(1, 60)
      .filter((y) => f(x, y))
      .map((y) => [x, y]),
  );
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** x 가 a√b 일 때 (b 가 가장 작은) a, b */
function surd(x: number): [number, number] {
  for (const b of range(1, 100))
    for (const a of range(1, 300))
      if (Math.abs(a * Math.sqrt(b) - x) < 1e-7) return [a, b];
  throw new Error(`a√b 꼴 아님: ${x}`);
}
const onlyAngle = (f: (d: number) => boolean) => {
  const hits = range(1, 89).filter(f);
  expect(hits.length).toBe(1);
  return hits[0];
};

type Checks = Record<string, () => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.trig.meaning": {
    c1: () => right(4, 3).sinA,
    c2: () => right(4, 3).cosA,
    c3: () => right(4, 3).tanA,
    p1: () => right(12, 5).sinB,
    p2: () => {
      // AB = 10, sin A = 3/5 인 직각삼각형을 찾는다
      const t = findRight(
        (x, y) => close(Math.hypot(x, y), 10) && close(right(x, y).sinA, 3 / 5),
      );
      expect(t.length).toBe(1);
      return t[0][1];
    },
    r1: () => right(12, 5).tanA,
    r2: () => {
      const t = findRight(
        (x, y) =>
          close(Math.hypot(x, y), 13) && close(right(x, y).cosA, 5 / 13),
      );
      expect(t.length).toBe(1);
      return t[0][0];
    },
    r3: () => right(12, 9).sinA,
    a1: () => {
      const t = findRight((x, y) => y === 6 && close(right(x, y).tanA, 3 / 4));
      return r6(right(t[0][0], t[0][1]).AB);
    },
    a2: () => {
      const A = Math.asin(8 / 17);
      return Math.cos(A);
    },
    a3: () => Math.tan(Math.acos(12 / 13)),
    a4: () => {
      // cos B = BC/AB = 7/25, AB = 25
      const t = findRight(
        (x, y) => close(Math.hypot(x, y), 25) && close(y / 25, 7 / 25),
      );
      return t[0][0];
    },
    a5: () => right(4, 3).sinA * right(4, 3).cosA,
    d1: () => {
      const t = findRight((x, y) => close(right(x, y).sinA, 5 / 13));
      const { tanA } = right(t[0][0], t[0][1]);
      return tanA + 1 / tanA;
    },
    d2: () => r6(right(15, 8).sinA ** 2 + right(15, 8).cosA ** 2),
    "g1-1": () => r6(right(1, 2).tanA),
    "g1-2": () => onlyAngle((d) => close(sin(d), cos(d))),
    "g1-3": () => Math.tan(Math.asin(0.6)),
    "g2-1": () => {
      const t = findRight(
        (x, y) =>
          close(Math.hypot(x, y), 26) && close(right(x, y).sinA, 5 / 13),
      );
      return (t[0][0] * t[0][1]) / 2;
    },
    "g2-2": () => {
      const { sinA, cosA } = right(2, 1);
      return sinA * cosA;
    },
    "g2-3": () => {
      const t = findRight((x, y) => {
        const r = right(x, y);
        return close(r.tanA, 7 / 24) && close(x + y + r.AB, 112);
      });
      return r6(right(t[0][0], t[0][1]).AB);
    },
    "g3-1": () => {
      const { A, B } = right(15, 20);
      // C(0,0) 에서 직선 AB 까지의 거리
      return r6(Math.abs(A[0] * B[1] - A[1] * B[0]) / dist(A, B));
    },
    "g3-2": () => {
      const { A, B, C } = right(15, 20);
      // H: C 에서 AB 에 내린 수선의 발
      const t =
        ((C[0] - A[0]) * (B[0] - A[0]) + (C[1] - A[1]) * (B[1] - A[1])) /
        dist(A, B) ** 2;
      const H: P = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
      const v1 = [A[0] - C[0], A[1] - C[1]];
      const v2 = [H[0] - C[0], H[1] - C[1]];
      const ang = Math.acos(
        (v1[0] * v2[0] + v1[1] * v2[1]) /
          (Math.hypot(...v1) * Math.hypot(...v2)),
      );
      return Math.sin(ang);
    },
    "g3-3": () => Math.cos(Math.atan2(15, 8)),
  },
  "m.m3.trig.values": {
    c1: () => sin(30),
    c2: () => r6(tan(45)),
    c3: () => onlyAngle((d) => close(sin(d), 1 / 2)),
    p1: () => {
      const [, b] = surd(cos(30) * 2);
      // cos 30° = √a / b 꼴: 분모 2 로 놓고 확인
      expect(close(Math.sqrt(b) / 2, cos(30))).toBe(true);
      return b + 2;
    },
    p2: () => onlyAngle((d) => close(tan(d), Math.sqrt(3))),
    r1: () => r6(10 * sin(30)),
    r2: () => r6(20 * tan(45)),
    r3: () => r6(8 * cos(60)),
    a1: () => r6(8 * sin(30) * cos(60)),
    a2: () => r6(tan(60) * tan(30)),
    a3: () => r6(10 * sin(45) ** 2),
    a4: () => r6(12 * sin(30)),
    a5: () => onlyAngle((d) => close(cos(d), 1 / 2)),
    d1: () => r6(5 / cos(60)),
    d2: () => r6(Math.sin(0) + Math.cos(0) + tan(45)),
    "g1-1": () => r6(6 * Math.SQRT2 * cos(45)),
    "g1-2": () => onlyAngle((d) => close(tan(d), 1)),
    "g1-3": () => r6(sin(30) + cos(60) + tan(45) + sin(90)),
    "g2-1": () => r6(sas(6, 8, 30).area),
    "g2-2": () => {
      const [a, b] = surd((sas(4, 4, 60).area * 2) / 4);
      return a + b;
    },
    "g2-3": () => r6(3 / cos(60)),
    "g3-1": () => r6(sas(12, 10, 150).area),
    "g3-2": () => {
      const [a, b] = surd(2 * sas(6, 8, 60).area);
      return a + b;
    },
    "g3-3": () => {
      const [a, b] = surd(sas(4, 4, 120).a);
      return a + b;
    },
  },
  "m.m3.trig.apply": {
    c1: () => r6(10 * 0.7),
    c2: () => r6(20 * 0.3),
    c3: () => r6(sas(6, 10, 30).area),
    p1: () => r6(sas(8, 9, 60).area / Math.sqrt(3)),
    p2: () => r6((12 * tan(30)) / Math.sqrt(3)),
    r1: () => r6(30 * tan(45) + 2),
    r2: () => r6(50 * 0.6),
    r3: () => r6(40 * tan(45)),
    a1: () => r6(sas(8, 5, 60).a),
    a2: () => r6(2 * sas(6, 10, 30).area),
    a3: () => r6(6 / tan(30) / Math.sqrt(3)),
    a4: () => r6(20 / tan(45)),
    a5: () => r6(sas(4, 7, 150).area),
    d1: () => {
      // 산꼭대기 P(x, h): A(0,0) 에서 30°, B(100,0) 에서 60°
      const h = (x: number) => x * tan(30);
      let lo = 100;
      let hi = 10000;
      for (let k = 0; k < 200; k++) {
        const m = (lo + hi) / 2;
        if (h(m) / (m - 100) > tan(60)) lo = m;
        else hi = m;
      }
      return r6(h((lo + hi) / 2) / Math.sqrt(3));
    },
    d2: () => r6((6 * sas(4, 4, 60).area) / Math.sqrt(3)),
    "g1-1": () => r6(sas(10, 6, 60).area / Math.sqrt(3)),
    "g1-2": () => r6(30 * Math.sqrt(3) * tan(30)),
    "g1-3": () => r6((10 * 0.8 * (10 * 0.6)) / 2),
    "g2-1": () => onlyAngle((d) => close(sas(5, 8, d).area, 10)),
    "g2-2": () => r6(sas(15, 8, 60).a),
    "g2-3": () => r6((3 * sas(6, 6, 120).area) / Math.sqrt(3)),
    "g3-1": () => {
      // 대각선이 점 O 에서 만나며 30° 를 이룬다: 네 조각 넓이의 합 (대각선을 3:5, 4:6 으로 나눠도 같다)
      const parts = [
        [3, 4, 30],
        [4, 5, 150],
        [5, 6, 30],
        [6, 3, 150],
      ];
      return r6(parts.reduce((s, [p, q, a]) => s + sas(p, q, a).area, 0));
    },
    "g3-2": () => r6(sas(3, 5, 120).a),
    "g3-3": () => {
      // B(0,0), C(14,0), A 는 AB = 13, AC = 15 를 만족하는 점
      const x = (13 ** 2 - 15 ** 2 + 14 ** 2) / (2 * 14);
      const y = Math.sqrt(13 ** 2 - x ** 2);
      expect(close(dist([x, y], [14, 0]), 15)).toBe(true);
      return r6((14 * y) / 2);
    },
  },
};

describe.each(ids)("T107 %s", (id) => {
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
      else if (a.kind === "fraction") {
        const [n, d] = a.value;
        expect(close(n / d, want)).toBe(true);
        const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
        expect(g(n, d)).toBe(1);
      } else throw new Error(`${p.id} 정답 형식`);
    },
  );
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import { data, mean, median, mode, r6, sd, surd, variance } from "./stats-calc";

/**
 * T109 중3 대푯값과 산포도 노드 정답을 정의대로(정렬해서 가운데, 개수 세기, 편차 제곱의 평균) 다시 구하고,
 * 모르는 값은 정수를 모두 대입해 조건을 만족하는 것을 찾는다.
 */
const ids = [
  "m.m3.stat.representative",
  "m.m3.stat.deviation",
  "m.m3.stat.standard",
  "m.m3.stat.compare",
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
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const rep = (v: number, k: number) => Array<number>(k).fill(v);
/** 평균이 m 이고 분산이 v 인 자료를 직접 하나 만든다: m ± √v 를 반씩 (짝수 개) */
const sample = (n: number, m: number, v: number) =>
  range(1, n).map((i) => m + (i % 2 ? 1 : -1) * Math.sqrt(v));

type Checks = Record<string, (s: string) => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.stat.representative": {
    c1: (s) => median(data(s)),
    c2: (s) => mode(data(s))!,
    c3: (s) => median(data(s)),
    p1: () => only(range(-50, 50).filter((x) => mean([4, 5, x, 7, 8]) === 6)),
    p2: (s) => mode(data(s))! + median(data(s)),
    r1: (s) => median(data(s)),
    r2: (s) => mode(data(s))!,
    r3: (s) => median(data(s)),
    a1: () => only(range(8, 12).filter((x) => median([5, 8, x, 12]) === 9)),
    a2: () =>
      only(
        range(10, 100).filter(
          (a) => mean([3, 5, 7, 9, a]) === median([3, 5, 7, 9, a]),
        ),
      ),
    a3: () => median([...rep(6, 3), ...rep(7, 5), ...rep(8, 5), 9]),
    a4: () =>
      only(
        range(1, 50).filter(
          (x) => mode([4, 6, 6, x, 9]) === 6 && mean([4, 6, 6, x, 9]) === 7,
        ),
      ),
    a5: () => mean([...rep(72, 9), 82]),
    d1: () =>
      only(
        range(1, 99).filter((n) => n % 2 === 1 && median(range(1, n)) === 15),
      ),
    d2: () => {
      const firsts: number[] = [];
      for (const a of range(1, 20))
        for (const b of range(a, 20))
          for (const c of range(b, 20))
            for (const d of range(c, 20))
              for (const e of range(d, 20)) {
                const xs = [a, b, c, d, e];
                if (mean(xs) === 6 && median(xs) === 7 && mode(xs) === 8)
                  firsts.push(a);
              }
      return Math.max(...firsts);
    },
    "g1-1": (s) => mean(data(s)) + median(data(s)) + mode(data(s))!,
    "g1-2": () => 2 * median(range(1, 10)),
    "g1-3": () => {
      const x = only(
        range(-50, 50).filter(
          (x) => median([x, x + 2, x + 4, x + 6, x + 8]) === 12,
        ),
      );
      return mean([x, x + 2, x + 4, x + 6, x + 8]);
    },
    "g2-1": () => 5 * 10 - 4 * 9,
    "g2-2": () =>
      only(
        range(8, 100).filter(
          (x) => median([3, 5, 7, x]) === mean([3, 5, 7, x]),
        ),
      ),
    "g2-3": () => (20 * 65 - 8 * 59) / 12,
    "g3-1": () => {
      const firsts: number[] = [];
      for (const a of range(1, 20))
        for (const b of range(a, 20))
          for (const c of range(b, 20))
            for (const d of range(c, 20))
              for (const e of range(d, 20)) {
                const xs = [a, b, c, d, e];
                if (median(xs) === 5 && mode(xs) === 7 && mean(xs) === 5)
                  firsts.push(a);
              }
      return only(firsts);
    },
    "g3-2": () =>
      only(
        range(1, 99).filter(
          (n) => mean(range(1, n)) === 8 && median(range(1, n)) === 8,
        ),
      ),
    "g3-3": () => {
      const xs = [1, 5, 9, 20, 21, 30, 40];
      expect(median(xs)).toBe(20);
      return median(xs.map((x, i) => (i >= 4 ? x + 10 : x)));
    },
  },
  "m.m3.stat.deviation": {
    c1: (s) => {
      const xs = data(s);
      expect(mean(xs)).toBe(7);
      return 10 - mean(xs);
    },
    c2: () => only(range(-20, 20).filter((x) => -2 + 3 + x + 1 === 0)),
    c3: (s) => variance(data(s)),
    p1: (s) => mean(data(s).map((d) => d * d)),
    p2: () => 70 - 8,
    r1: (s) => 18 - mean(data(s)),
    r2: () => only(range(-20, 20).filter((x) => 2 - 1 - 3 + x + 0 === 0)),
    r3: (s) => variance(data(s)),
    a1: (s) => variance(data(s)),
    a2: () => {
      const x = only(range(-20, 20).filter((x) => -3 + x + 1 + 1 === 0));
      return mean([-3, x, 1, 1].map((d) => d * d));
    },
    a3: () => {
      const r = Math.sqrt(5);
      const xs = [10 - r, 10 - r, 10, 10 + r, 10 + r];
      expect([r6(mean(xs)), r6(variance(xs))]).toEqual([10, 4]);
      return r6(xs.reduce((t, x) => t + (x - 10) ** 2, 0));
    },
    a4: () => {
      // 평균 5, 분산 2 인 세 수 하나: 5 − √3, 5, 5 + √3
      const xs = [5 - Math.sqrt(3), 5, 5 + Math.sqrt(3)];
      expect(r6(variance(xs))).toBe(2);
      return r6(xs.reduce((s, x) => s + x * x, 0));
    },
    a5: () => {
      const x = only(range(-20, 40).filter((x) => mean([x, 6, 8, 10]) === 8));
      return variance([x, 6, 8, 10]);
    },
    d1: () => {
      const xs = sample(4, 3, 5);
      return r6(variance(xs.map((x) => x + 3)));
    },
    d2: () => r6(variance(sample(4, 1, 3).map((x) => 2 * x))),
    "g1-1": (s) => variance(data(s)),
    "g1-2": () => only(range(-20, 20).filter((a) => a - 2 + 4 + a === 0)),
    "g1-3": () =>
      only(
        range(-50, 50).flatMap((x) =>
          range(x + 1, 60)
            .filter(
              (y) =>
                mean([4, 6, 8, x, y]) === 6 && variance([4, 6, 8, x, y]) === 8,
            )
            .map((y) => y),
        ),
      ),
    "g2-1": (s) => variance(data(s)),
    "g2-2": () => variance(range(1, 7)),
    "g2-3": () => {
      const a = sample(6, 50, 4);
      const b = sample(6, 50, 6);
      return r6(variance([...a, ...b]));
    },
    "g3-1": () => r6(variance(sample(4, 4, 3).map((x) => 2 * x + 1))),
    "g3-2": () => variance([7, 10, 13]),
    "g3-3": () => {
      const best: number[] = [];
      for (const a of range(-5, 15))
        for (const b of range(a + 1, 15))
          for (const c of range(b + 1, 15))
            for (const d of range(c + 1, 15))
              for (const e of range(d + 1, 15)) {
                const xs = [a, b, c, d, e];
                if (mean(xs) === 5 && variance(xs) === 2) best.push(e);
              }
      return only(best);
    },
  },
  "m.m3.stat.standard": {
    c1: () => r6(sd(sample(4, 0, 16))),
    c2: (s) => r6(sd(data(s)) ** 2),
    c3: (s) => {
      const [a, b] = surd(sd(data(s)));
      return a + b;
    },
    p1: () => r6(variance(sample(4, 0, 9))),
    p2: () => r6(sd(sample(4, 0, 4).map((x) => x + 5))),
    r1: () => Math.sqrt(45 / 5),
    r2: (s) => r6(mean(data(s).map((d) => d * d))),
    r3: (s) => r6(variance(data(s))),
    a1: (s) => {
      const [a, b] = surd(sd(data(s)));
      return a + b;
    },
    a2: () => {
      const x = only(range(-20, 20).filter((x) => mean([x, 5, 7, 9]) === 6));
      return r6(variance([x, 5, 7, 9]));
    },
    a3: () => r6(sd(sample(4, 0, 16).map((x) => 3 * x))),
    a4: () => r6(sample(4, 10, 9).reduce((s, x) => s + x * x, 0)),
    a5: (s) => {
      const [a, b] = surd(sd(data(s)));
      return a + b;
    },
    d1: () => Math.min(2, 5),
    d2: () => r6(variance(sample(4, 4, 2).map((x) => 3 * x))),
    "g1-1": (s) => r6(sd(data(s))),
    "g1-2": (s) => r6(variance(data(s))),
    "g1-3": () => r6(variance([0, 3, 6])),
    "g2-1": () => {
      const xs = sample(4, 5, 4).map((x) => 2 * x - 3);
      return r6(mean(xs) + sd(xs));
    },
    "g2-2": () => r6(6.4 * 10),
    "g2-3": () => r6(sd([2, 6, 10]) / sd([4, 6, 8])),
    "g3-1": () => {
      const r = Math.sqrt(5);
      const xs = [6 - r, 6 - r, 6, 6 + r, 6 + r];
      expect([r6(mean(xs)), r6(sd(xs))]).toEqual([6, 2]);
      return variance([...xs, 6]);
    },
    "g3-2": () =>
      only(
        range(1, 30).flatMap((a) =>
          range(a + 1, 30)
            .filter(
              (b) =>
                mean([a, b, 5, 6, 7]) === 6 && variance([a, b, 5, 6, 7]) === 4,
            )
            .map((b) => a * b),
        ),
      ),
    "g3-3": () => only(range(-20, 20).filter((x) => sd([3, 3, 3, x, 3]) === 0)),
  },
  "m.m3.stat.compare": {
    c1: () => (3 < 5 ? 0 : 1),
    c2: () => variance([1, 3, 5, 7, 9]) - variance([5, 5, 5, 5, 5]),
    c3: () => {
      // 평균이 같아도 흩어짐이 다른 두 자료에서 차이가 나는 것은 표준편차뿐
      const A = [4, 5, 6];
      const B = [2, 5, 8];
      const vals = [
        [mode(A), mode(B)],
        [sd(A), sd(B)],
        [median(A), median(B)],
      ];
      return only(vals.flatMap(([x, y], i) => (x !== y ? [i] : [])));
    },
    p1: () => r6(variance([0, 4, 8]) / variance([2, 4, 6])),
    p2: () => (80 - 70) / 5,
    r1: () => (0.5 < 1.2 ? 0 : 1),
    r2: () => Math.sqrt(25) - Math.sqrt(9),
    r3: () =>
      Math.max(variance([7, 8, 9]), variance([6, 8, 10]), variance([5, 8, 11])),
    a1: () => variance([3, 5, 7, 9]) + variance([1, 5, 7, 11]),
    a2: () => Math.max((76 - 60) / 8, (85 - 70) / 5),
    a3: () => variance([2, 6, 6, 10, 6]) / variance([4, 6, 6, 8, 6]),
    a4: () => (4 < 12 ? 1 : 0),
    a5: () => r6(variance(sample(4, 0, 7).map((x) => x + 10))),
    d1: () => r6(variance([...sample(10, 70, 4), ...sample(10, 70, 16)])),
    d2: () => {
      // A: 평균 4, 분산 2 (2, 3, 4, 5, 6) / B: 평균 6, 분산 2 (4, 5, 6, 7, 8)
      const A = [2, 3, 4, 5, 6];
      const B = [4, 5, 6, 7, 8];
      expect([mean(A), variance(A), mean(B), variance(B)]).toEqual([
        4, 2, 6, 2,
      ]);
      return variance([...A, ...B]);
    },
    "g1-1": () => r6(sd([2, 4, 6]) / sd([1, 2, 3])),
    "g1-2": () => {
      const xs = [-Math.sqrt(7.5), 0, Math.sqrt(7.5)];
      expect(r6(variance(xs))).toBe(5);
      return r6(sd(xs.map((x) => x + 2)) ** 2);
    },
    "g1-3": () => variance([10, 20, 30, 40, 50]) / variance([1, 2, 3, 4, 5]),
    "g2-1": () => r6(variance([...sample(4, 6, 3), ...sample(6, 6, 8)])),
    "g2-2": () => {
      const r = Math.sqrt(5);
      const a = [10 - r, 10 - r, 10, 10 + r, 10 + r];
      expect(r6(variance(a))).toBe(4);
      const b = a.map((x) => x + 4);
      return r6(variance([...a, ...b]));
    },
    "g2-3": () => 50 + 1.5 * 10,
    "g3-1": () => {
      let best = Infinity;
      let arg = 0;
      for (let k = 0; k <= 1000; k++) {
        const x = k / 100;
        const v = variance([2, 4, 6, 8, x]);
        if (v < best - 1e-12) {
          best = v;
          arg = x;
        }
      }
      return r6(arg);
    },
    "g3-2": () =>
      only(range(6, 50).filter((x) => variance([1, 3, 5, x]) === 5)),
    "g3-3": () =>
      only(range(2, 50).filter((n) => variance(range(1, n)) === 10)),
  },
};

describe.each(ids)("T109 %s", (id) => {
  const ps = all(nodes[id]).filter((p) => p.answer.kind !== "self-check");
  it("정답이 있는 문제마다 다시 계산하는 식이 있다", () => {
    expect(ps.map((p) => p.id).sort()).toEqual(Object.keys(checks[id]).sort());
  });
  it.each(ps.map((p) => [p.id, p] as const))(
    "%s 정답을 다시 구한다",
    (_, p) => {
      const want = checks[id][p.id](p.prompt);
      const a = p.answer;
      if (a.kind === "number") expect(a.value).toBe(want);
      else if (a.kind === "choice") expect(a.correct[0]).toBe(want);
      else if (a.kind === "fraction")
        expect(Math.abs(a.value[0] / a.value[1] - want)).toBeLessThan(1e-9);
      else throw new Error(`${p.id} 정답 형식`);
    },
  );
});

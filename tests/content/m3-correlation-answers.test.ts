import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import {
  devProducts,
  line,
  outlier,
  pairs,
  pearson,
  relation,
  type Pt,
} from "./corr-calc";

/**
 * T110 중3 상관관계 노드 정답을 지문의 순서쌍으로 다시 구한다.
 * 점을 세고, 상관관계의 방향은 상관계수의 부호로, 경향은 한 직선 위에 놓이는지로 확인한다.
 */
const ids = [
  "m.m3.corr.scatter",
  "m.m3.corr.relation",
  "m.m3.corr.interpret",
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
const count = (ps: Pt[], f: (p: Pt) => boolean) => ps.filter(f).length;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const grid = (n: number): Pt[] =>
  range(1, n).flatMap((x) => range(1, n).map((y): Pt => [x, y]));
const perms = (xs: number[]): number[][] =>
  xs.length <= 1
    ? [xs]
    : xs.flatMap((x, i) =>
        perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]),
      );
const ups = (ps: Pt[]) =>
  range(1, ps.length - 1).filter((i) => ps[i][1] > ps[i - 1][1]).length;
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
/** 지문의 점에 (k, a) 를 넣어 한 직선이 되는 a */
const fillLine = (s: string, k: number) =>
  only(
    range(-200, 200).filter((a) => {
      const ps = [...pairs(s), [k, a] as Pt].sort((p, q) => p[0] - q[0]);
      return line(ps) !== null;
    }),
  );
const lineOf = (ps: Pt[]) => {
  const l = line(ps);
  if (!l) throw new Error("한 직선 위에 있지 않음");
  return (x: number) => l[0] * x + l[1];
};
/** 원인 판단: 상관관계만으로는 원인이라고 말할 수 없다 */
const cause = (s: string) => {
  expect(s).toMatch(/말할 수 있을까/);
  return 1;
};

type Checks = Record<string, (s: string) => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.corr.scatter": {
    c1: (s) => count(pairs(s), ([x]) => x > 5),
    c2: (s) => count(pairs(s), ([x, y]) => y > x),
    c3: (s) => count(pairs(s), ([x, y]) => x >= 160 && y >= 50),
    p1: (s) => count(pairs(s), ([x, y]) => x + y >= 10),
    p2: (s) =>
      mean(
        pairs(s)
          .filter(([x]) => x > 3)
          .map(([, y]) => y),
      ),
    r1: (s) =>
      sum(
        pairs(s)
          .filter(([x]) => x >= 28)
          .map(([, y]) => y),
      ),
    r2: (s) => pairs(s).reduce((b, p) => (p[1] > b[1] ? p : b))[0],
    r3: (s) => count(pairs(s), ([x, y]) => y > x),
    a1: (s) =>
      count(pairs(s), ([x, y]) => y > x) - count(pairs(s), ([x, y]) => y < x),
    a2: (s) => count(pairs(s), ([x, y]) => Math.abs(x - y) <= 5),
    a3: (s) => {
      const ps = pairs(s);
      return 2 * mean(ps.map((p) => p[0])) + 2 * mean(ps.map((p) => p[1]));
    },
    a4: (s) => {
      const t = pairs(s).map(([x, y]) => x + y);
      return Math.max(...t) - Math.min(...t);
    },
    a5: (s) =>
      sum(
        pairs(s)
          .filter(([x, y]) => x > y)
          .map(([x]) => x),
      ),
    d1: (s) => count(pairs(s), ([x, y]) => y >= 2 * x),
    d2: () => {
      // 10명을 네 영역에 직접 놓고 남는 영역을 센다
      const both = 4;
      const first = 2;
      const second = 3;
      return 10 - both - first - second;
    },
    "g1-1": () => count(grid(5), ([x, y]) => y > x),
    "g1-2": () => count(grid(6), ([x, y]) => x + y === 7),
    "g1-3": (s) => ups(pairs(s)),
    "g2-1": () => count(grid(6), ([x, y]) => Math.abs(x - y) <= 1),
    "g2-2": () => count(grid(5), ([x, y]) => (x * y) % 2 === 0),
    "g2-3": () => {
      // 30명: (수학 이상, 과학 이상) 인원을 a 로 두고 조건을 만족하는 a
      return only(range(0, 30).filter((a) => 18 - a + (15 - a) + a + 5 === 30));
    },
    "g3-1": () => count(grid(10), ([x, y]) => y >= 2 * x),
    "g3-2": () => count(grid(8), ([x, y]) => x + y <= 6),
    "g3-3": () => {
      const ok = perms([1, 2, 3, 4, 5]).filter((ys) =>
        ys.every((y, i) => y <= i + 1),
      );
      return only(ok.map((ys) => ys.filter((y, i) => y === i + 1).length));
    },
  },
  "m.m3.corr.relation": {
    c1: (s) => relation(pairs(s)),
    c2: (s) => relation(pairs(s)),
    c3: (s) => relation(pairs(s)),
    p1: (s) => {
      expect(s).toContain("대체로 작아지는");
      return relation(range(1, 5).map((x): Pt => [x, 10 - x]));
    },
    p2: (s) => {
      const ps = pairs(s);
      return Math.abs(pearson(ps.slice(0, 5))) > Math.abs(pearson(ps.slice(5)))
        ? 0
        : 1;
    },
    r1: (s) => relation(pairs(s)),
    r2: (s) => relation(pairs(s)),
    r3: (s) => relation(pairs(s)),
    a1: (s) => ups(pairs(s)),
    a2: (s) => {
      const ps = pairs(s);
      const rs = [0, 1, 2].map((k) => pearson(ps.slice(5 * k, 5 * k + 5)));
      return rs.indexOf(Math.max(...rs));
    },
    a3: (s) => relation(pairs(s)),
    a4: (s) => fillLine(s, 3),
    a5: (s) => outlier(pairs(s))[0],
    d1: (s) => devProducts(pairs(s)).filter((v) => v > 1e-12).length,
    d2: (s) => sum(devProducts(pairs(s))),
    "g1-1": () => sum(devProducts(range(1, 5).map((x): Pt => [x, 2 * x + 1]))),
    "g1-2": (s) => fillLine(s, 1),
    "g1-3": () =>
      perms([1, 2, 3]).filter((ys) => {
        const u = ups(ys.map((y, i): Pt => [i + 1, y]));
        return u === 1;
      }).length,
    "g2-1": () => sum(devProducts(range(1, 5).map((x): Pt => [x, 10 - 2 * x]))),
    "g2-2": (s) => sum(devProducts(pairs(s))),
    "g2-3": (s) =>
      only(
        range(-50, 50).filter(
          (a) =>
            Math.abs(
              sum(
                devProducts(
                  [...pairs(s), [4, a] as Pt].sort((p, q) => p[0] - q[0]),
                ),
              ),
            ) < 1e-9,
        ),
      ),
    "g3-1": () =>
      Math.max(
        ...perms([1, 2, 3, 4, 5]).map((ys) =>
          sum(ys.map((y, i) => (i + 1 - 3) * (y - 3))),
        ),
      ),
    "g3-2": () =>
      Math.min(
        ...perms([1, 2, 3, 4, 5]).map((ys) =>
          sum(ys.map((y, i) => (i + 1 - 3) * (y - 3))),
        ),
      ),
    "g3-3": () =>
      perms([1, 2, 3]).filter(
        (ys) => sum(ys.map((y, i) => (i + 1 - 2) * (y - 2))) > 0,
      ).length,
  },
  "m.m3.corr.interpret": {
    c1: cause,
    c2: (s) => outlier(pairs(s))[0],
    c3: (s) => lineOf(pairs(s))(5),
    p1: (s) => {
      expect(s).toContain("원인");
      return 1;
    },
    p2: (s) => {
      const ps = pairs(s);
      const o = outlier(ps);
      const [a, b] = line(ps.filter((p) => p !== o))!;
      return a + b;
    },
    r1: (s) => lineOf(pairs(s))(30),
    r2: cause,
    r3: (s) => outlier(pairs(s))[0],
    a1: (s) => lineOf(pairs(s))(15),
    a2: (s) => {
      const f = lineOf(pairs(s));
      return only(range(0, 200).filter((x) => f(x) === 20));
    },
    a3: (s) => outlier(pairs(s))[0],
    a4: (s) => {
      const ps = pairs(s);
      const o = outlier(ps);
      return lineOf(ps.filter((p) => p !== o))(o[0]);
    },
    a5: () => 9 + 6,
    d1: (s) => {
      const ps = pairs(s);
      const o = outlier(ps);
      return (
        mean(ps.map((p) => p[1])) -
        mean(ps.filter((p) => p !== o).map((p) => p[1]))
      );
    },
    d2: (s) => {
      const f = lineOf(pairs(s));
      return range(1, 100).find((x) => f(x) > 30)!;
    },
    "g1-1": () => {
      const f = (x: number) => 17 + 4 * (x - 3);
      return f(10);
    },
    "g1-2": () => range(1, 100).find((x) => 100 - 7 * x < 0)!,
    "g1-3": (s) => fillLine(s, 5),
    "g2-1": () => 20 - 7 - 8,
    "g2-2": (s) => lineOf(pairs(s))(6) + 6,
    "g2-3": (s) => count(pairs(s), ([x, y]) => Math.abs(y - (2 * x + 1)) >= 3),
    "g3-1": () =>
      only(
        range(-50, 50).filter(
          (b) => mean(range(1, 5).map((x) => 3 * x + b)) === 14,
        ),
      ),
    "g3-2": () =>
      count(
        range(1, 100).map((x): Pt => [x, -2 * x + 30]),
        ([, y]) => y >= 1,
      ),
    "g3-3": () =>
      only(
        range(1, 50).filter(
          (n) => sum(range(1, n).map((x) => 4 * x - 3)) === 66,
        ),
      ),
  },
};

describe.each(ids)("T110 %s", (id) => {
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
      else throw new Error(`${p.id} 정답 형식`);
    },
  );
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import { R, eq, evalTex, type Env } from "./tex-eval";
import { coefInt, coefs } from "./poly-coef";
import { nearInt, realEval } from "./real-eval";

/** T104 중3 다항식의 곱셈과 인수분해 노드 정답을 직접 전개(계수 복원)·항등식 탐색·대입으로 다시 구한다 */
const ids = [
  "m.m3.poly.multiply",
  "m.m3.poly.identities",
  "m.m3.poly.factor",
  "m.m3.poly.factor-apply",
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
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const C = coefInt;
const V = (tex: string, env: Env = {}) => {
  const f = evalTex(tex, env);
  if (f[1] !== 1) throw new Error(`정수 아님: ${tex}`);
  return f[0];
};
/** 좌변 = 우변 이 모든 x, y 에서 성립하는지 */
const XY = range(0, 5).map((x) => [x, ((3 * x + 1) % 7) - 2]);
const holds = (eqTex: string, env: Env) => {
  const [l, r] = eqTex.split(" = ");
  return XY.every(([x, y]) =>
    eq(evalTex(l, { ...env, x, y }), evalTex(r, { ...env, x, y })),
  );
};
/** 항등식이 되는 정수 매개변수 조합을 모두 찾는다 */
function ident(eqTex: string, names: string[], lo = -30, hi = 30) {
  const hits: number[][] = [];
  const rec = (k: number, env: Record<string, number>) => {
    if (k === names.length) {
      if (holds(eqTex, env)) hits.push(names.map((n) => env[n]));
      return;
    }
    for (const v of range(lo, hi)) rec(k + 1, { ...env, [names[k]]: v });
  };
  rec(0, {});
  return hits;
}
/** 값이 하나뿐일 때 그 값 */
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const pairs = (f: (a: number, b: number) => boolean, lo = -50, hi = 50) =>
  range(lo, hi).flatMap((a) =>
    range(lo, hi)
      .filter((b) => f(a, b))
      .map((b) => [a, b]),
  );
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let k = 2; k * k <= n; k++) if (n % k === 0) return false;
  return true;
};

type Checks = Record<string, (m: string[]) => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.poly.multiply": {
    c1: (m) => C(m[0], 1),
    c2: (m) => C(m[0], 1),
    c3: (m) => V(m[0], { a: 0, b: 0 }),
    p1: (m) => C(m[0], 2),
    p2: (m) => C(m[0], 1),
    r1: () => {
      const c = coefs("(x + 4)(x + 2)");
      return V("p + q", { p: c[1], q: c[0] });
    },
    r2: () => {
      const c = coefs("(x + 3)(x - 1)");
      return V("p + q", { p: c[1], q: c[0] });
    },
    r3: () => V("(2x + 1)(x + 3)", { x: 2 }),
    a1: (m) => V(m[0], { x: 1 }),
    a2: () =>
      only(range(-30, 30).filter((a) => C("(x + a)(x - 2)", 1, { a }) === 5)),
    a3: (m) => only([1, 2, 3].map((y) => C(m[0], 1, { y }) / y)),
    a4: (m) => C(m[0], 2),
    a5: () =>
      only(
        ident("(ax + 1)(x + b) = 3x^2 + 7x + 2", ["a", "b"]).map(
          ([a, b]) => a + b,
        ),
      ),
    d1: (m) => C(m[0], 2),
    d2: () =>
      only(
        range(-30, 30).filter(
          (k) =>
            C("(x + 2)(x + k)", 0, { k }) === C("(x + 2)(x + k)", 1, { k }) + 4,
        ),
      ),
    "g1-1": (m) => V(m[0], { x: 0 }),
    "g1-2": (m) => only([-2, 0, 3].map((y) => C(m[0], 1, { y }))),
    "g1-3": (m) => V(m[0], { x: 3 }),
    "g2-1": () =>
      Math.max(
        ...range(1, 10).flatMap((a) =>
          range(1, 10)
            .filter((b) => C("(x + a)(x + b)", 1, { a, b }) === 5)
            .map((b) => C("(x + a)(x + b)", 0, { a, b })),
        ),
      ),
    "g2-2": (m) => C(m[0], 4),
    "g2-3": (m) => V(m[0], { x: 1 }),
    "g3-1": (m) => coefs(m[0], 8).filter((c) => c[0] !== 0).length,
    "g3-2": () =>
      only(
        range(-30, 30).filter(
          (a) => C("(x^2 + ax + 6)(x - 2)", 1, { a }) === 0,
        ),
      ),
    "g3-3": (m) => C(m[0], 2),
  },
  "m.m3.poly.identities": {
    c1: () => C("(x + 4)^2", 1),
    c2: (m) => C(m[0], 0),
    c3: () => -C("(x + 6)(x - 6)", 0),
    p1: (m) => C(m[0], 1),
    p2: () => C("(2x + 3)(3x - 1)", 1),
    r1: () => V("(100 - 1)^2"),
    r2: () => V("102 \\times 98"),
    r3: () => {
      const c = coefs("(x + 5)^2");
      return V("p + q", { p: c[1], q: c[0] });
    },
    a1: (m) => only([1, 2, 3].map((y) => C(m[0], 1, { y }) / y)),
    a2: () =>
      only(
        pairs((a, b) => a + b === 7 && a * b === 10).map(
          ([a, b]) => a * a + b * b,
        ),
      ),
    a3: () =>
      only(
        pairs((x, y) => x - y === 3 && x * y === 4).map(
          ([x, y]) => x * x + y * y,
        ),
      ),
    a4: (m) => {
      const c = coefs(m[0]);
      expect(c.length).toBe(2);
      return V("p + q", { p: c[1], q: c[0] });
    },
    a5: (m) => V(m[0]),
    d1: () => {
      const x = (5 + Math.sqrt(21)) / 2;
      return nearInt(x * x + 1 / (x * x));
    },
    d2: () =>
      only(
        pairs((a, b) => a + b === 4, -5, 9).map(([a, b]) =>
          V("(a + b + 1)(a + b - 1)", { a, b }),
        ),
      ),
    "g1-1": (m) => V(m[0]),
    "g1-2": () =>
      only(
        pairs((a, b) => a - b === 2 && a * a + b * b === 20).map(
          ([a, b]) => a * b,
        ),
      ),
    "g1-3": () => V("(2x + 5)^2", { x: 1 }),
    "g2-1": (m) => V(m[0]),
    "g2-2": () => {
      const r = Math.sqrt(36 - 28);
      const [x, y] = [(6 + r) / 2, (6 - r) / 2];
      return nearInt(x ** 3 + y ** 3);
    },
    "g2-3": () => {
      const x = (3 + Math.sqrt(13)) / 2;
      return nearInt(x * x + 1 / (x * x));
    },
    "g3-1": (m) => only(ident(m[0], ["a", "b"], 0, 12).map(([a, b]) => a + b)),
    "g3-2": () =>
      only(
        range(-10, 10).flatMap((a) =>
          pairs(
            (b, c) => a + b + c === 6 && a * b + b * c + c * a === 11,
            -10,
            10,
          ).map(([b, c]) => a * a + b * b + c * c),
        ),
      ),
    "g3-3": (m) => V(m[0]),
  },
  "m.m3.poly.factor": {
    c1: (m) =>
      only(
        ident(m[0], ["a", "b"])
          .filter(([a, b]) => a < b)
          .map(([, b]) => b),
      ),
    c2: (m) =>
      only(
        ident(m[0], ["a"])
          .filter(([a]) => a > 0)
          .map(([a]) => a),
      ),
    c3: (m) => only(ident(m[0], ["a"]).map(([a]) => a)),
    p1: (m) =>
      only(
        ident(m[0], ["a", "b"])
          .filter(([a, b]) => a < b)
          .map(([a]) => a),
      ),
    p2: () =>
      only(
        ident("x^2 + 10x + k = (x + h)^2", ["k", "h"], -100, 100).map(
          ([k]) => k,
        ),
      ),
    r1: () =>
      only(ident("x^2 + 7x + 12 = (x + 4)(x + a)", ["a"]).map(([a]) => a)),
    r2: () =>
      only(
        ident("x^2 + 6x + 9 = (x + a)^2", ["a"])
          .filter(([a]) => a > 0)
          .map(([a]) => a),
      ),
    r3: (m) => V(m[0]),
    a1: (m) => only(ident(m[0], ["a", "b"]).map(([a, b]) => a + b)),
    a2: (m) => only(ident(m[0], ["a", "b"], 1, 20).map(([a, b]) => a + b)),
    a3: () =>
      new Set(pairs((p, q) => p * q === 12, 1, 12).map(([p, q]) => p + q)).size,
    a4: (m) =>
      only(
        ident(m[0], ["a"])
          .filter(([a]) => a > 0)
          .map(([a]) => a),
      ),
    a5: (m) => only(ident(m[0], ["a", "b"], 1, 20).map(([a, b]) => a + b)),
    d1: (m) => {
      const hits: number[] = [];
      for (const a of range(1, 6))
        for (const c of range(1, a - 1))
          for (const b of range(-6, 6))
            for (const d of range(-6, 6))
              if (holds(m[0], { a, b, c, d })) hits.push(a + b + c + d);
      return only(hits);
    },
    d2: () =>
      only(
        ident("x^2 - kx + 16 = (x + h)^2", ["k", "h"], -50, 50)
          .filter(([k]) => k > 0)
          .map(([k]) => k),
      ),
    "g1-1": (m) =>
      only(
        ident(m[0], ["a", "b"])
          .filter(([a, b]) => a > b)
          .map(([a, b]) => a - b),
      ),
    "g1-2": () => V("a^2 - b^2", { a: R(13, 2), b: R(5, 2) }),
    "g1-3": () =>
      only(
        ident("x^2 - 8x + k = (x + h)^2", ["k", "h"], -100, 100).map(
          ([k]) => k,
        ),
      ),
    "g2-1": (m) => only(ident(m[0], ["a"]).map(([a]) => a)),
    "g2-2": () =>
      new Set(pairs((p, q) => p * q === -24, -24, 24).map(([p, q]) => p + q))
        .size,
    "g2-3": (m) =>
      only(
        ident(m[0], ["a", "b"])
          .filter(([a, b]) => a > b)
          .map(([a, b]) => a * b),
      ),
    "g3-1": (m) => only(ident(m[0], ["a", "b"]).map(([a, b]) => a - b)),
    "g3-2": (m) => V(m[0]),
    "g3-3": () =>
      only(
        range(1, 500).filter((n) =>
          Number.isInteger(Math.sqrt(n * n + 12 * n)),
        ),
      ),
  },
  "m.m3.poly.factor-apply": {
    c1: (m) => V(m[0]),
    c2: () => V("x^2 + 4x + 4", { x: 47 }),
    c3: (m) => V(m[0]),
    p1: () =>
      only(
        pairs((a, b) => a + b === 5 && a - b === 3).map(
          ([a, b]) => a * a - b * b,
        ),
      ),
    p2: () => nearInt(realEval("x^2 - 2x + 1", { x: Math.sqrt(3) + 1 })),
    r1: () => V("8^2 - 6^2"),
    r2: () => V("51^2 - 49^2"),
    r3: () => V("\\frac{x^2 - 16}{x - 4}", { x: 10 }),
    a1: () =>
      only(
        pairs((x, y) => x + y === 6 && x * y === 8).map(
          ([x, y]) => x * x * y + x * y * y,
        ),
      ),
    a2: () =>
      only(
        pairs((x, y) => x * x - y * y === 24 && x + y === 6).map(
          ([x, y]) => x - y,
        ),
      ),
    a3: (m) => V(m[0]),
    a4: () => {
      const [x, y] = [2 + Math.sqrt(5), 2 - Math.sqrt(5)];
      return nearInt(x * x + 2 * x * y + y * y);
    },
    a5: (m) => V(m[0]),
    d1: () => range(1, 100).filter((n) => n * n + 6 * n + 9 <= 100).length,
    d2: () => pairs((a, b) => a * a - b * b === 21, 1, 100).length,
    "g1-1": (m) => V(m[0]),
    "g1-2": () =>
      only(
        pairs((x, y) => x * x - y * y === 45 && x - y === 5).map(([x]) => x),
      ),
    "g1-3": (m) => V(m[0]),
    "g2-1": () => only(range(1, 100).filter((n) => isPrime(n * n - 1))),
    "g2-2": () =>
      range(1, 100).reduce((s, k) => s + (k % 2 === 0 ? k * k : -k * k), 0),
    "g2-3": () => {
      const r = Math.sqrt(25 - 4 * 6);
      const [a, b] = [(5 + r) / 2, (5 - r) / 2];
      expect(a * a + b * b).toBeCloseTo(13, 9);
      return nearInt(a ** 3 + b ** 3);
    },
    "g3-1": () => only(range(1, 60).filter((n) => isPrime(n ** 4 + 4))),
    "g3-2": () =>
      only(
        pairs(
          (x, y) => x > y && x * x - 2 * x * y + y * y - 4 === 0,
          -20,
          20,
        ).map(([x, y]) => x - y),
      ),
    "g3-3": () => range(1, 30).filter((n) => (n * n - 1) % 8 === 0).length,
  },
};

describe.each(ids)("T104 %s", (id) => {
  const ps = all(nodes[id]).filter((p) => p.answer.kind === "number");
  it("수 정답 문제마다 다시 계산하는 식이 있다", () => {
    expect(ps.map((p) => p.id).sort()).toEqual(Object.keys(checks[id]).sort());
  });
  it.each(ps.map((p) => [p.id, p] as const))(
    "%s 정답을 다시 구한다",
    (_, p) => {
      if (p.answer.kind !== "number") throw new Error();
      expect(checks[id][p.id](maths(p.prompt))).toBe(p.answer.value);
    },
  );
});

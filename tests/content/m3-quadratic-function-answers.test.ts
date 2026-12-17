import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import { R, eq, evalTex, type Env } from "./tex-eval";
import { affineCoefs, eqCoefs, intRoots, rootCount } from "./quad-solve";

/** T106 중3 이차함수 노드 정답을 함숫값 계산·대칭점 탐색·모든 경우 대입으로 다시 구한다 */
const ids = [
  "m.m3.qfunc.meaning",
  "m.m3.qfunc.graph",
  "m.m3.qfunc.transform",
  "m.m3.qfunc.expression",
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
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
/** "y = 식" 또는 "f(x) = 식" 의 우변 */
const rhs = (m: string) => m.split(" = ").slice(1).join(" = ");
const V = (tex: string, env: Env = {}) => {
  const f = evalTex(tex, env);
  if (f[1] !== 1) throw new Error(`정수 아님: ${tex}`);
  return f[0];
};
/** 꼭짓점: x 를 0.5 간격으로 옮기며 양옆 값이 같은(대칭인) 점을 찾는다 */
function vertex(tex: string, env: Env = {}, v = "x"): [number, number] {
  for (let k = -200; k <= 200; k++) {
    const x = k / 2;
    const l = evalTex(tex, { ...env, [v]: R(2 * x - 1, 2) });
    const r = evalTex(tex, { ...env, [v]: R(2 * x + 1, 2) });
    if (eq(l, r)) {
      const y = evalTex(tex, { ...env, [v]: R(2 * x, 2) });
      return [x, y[0] / y[1]];
    }
  }
  throw new Error(`꼭짓점 없음: ${tex}`);
}
/** 등식이 x 에 대한 항등식인지 */
const identical = (eqTex: string, env: Env) =>
  eqCoefs(eqTex, env).every((c) => c === 0);
/** 꼭짓점이 (p, q) 인지: f(p) = q 이고 x = p 에 대해 대칭 */
const vertexIs = (tex: string, env: Env, p: number, q: number) => {
  const f = (x: number) => {
    const y = evalTex(tex, { ...env, x });
    return y[0] / y[1];
  };
  return (
    f(p) === q &&
    f(p + 1) === f(p - 1) &&
    f(p + 2) === f(p - 2) &&
    f(p + 1) !== q
  );
};
const dist = (xs: number[]) => Math.max(...xs) - Math.min(...xs);

type Checks = Record<string, (m: string[]) => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.qfunc.meaning": {
    c1: () => {
      const opts = ["2x + 1", "x^2 - 3x", "x(x + 1) - x^2"].map((t) =>
        eqCoefs(`${t} = 0`),
      );
      // 1/x² 은 다항식이 아니라 제외(보기 2)
      const q = opts.map((c) => c.length === 3);
      expect(q).toEqual([false, true, false]);
      return 1;
    },
    c2: (m) => V(rhs(m[0]), { x: 3 }),
    c3: (m) => V(rhs(m[0]), { x: -3 }),
    p1: () =>
      only(range(-30, 30).filter((a) => V("x^2 + ax - 4", { x: 2, a }) === 6)),
    p2: () =>
      only(
        range(-30, 30).filter(
          (a) => eqCoefs("(a - 3)x^2 + 2x + 1 = 0", { a }).length < 3,
        ),
      ),
    r1: () => V("x^2", { x: 7 }),
    r2: () =>
      only(
        range(-10, 10).filter((a) => identical("x(x + 3) = x^2 + ax", { a })),
      ),
    r3: () => V("5t^2", { t: 4 }),
    a1: (m) => V(rhs(m[0]), { x: 1 }) + V(rhs(m[0]), { x: -1 }),
    a2: () => {
      const k = only(
        range(-30, 30).filter((k) => V("x^2 - 3x + k", { x: 1, k }) === 4),
      );
      return V("x^2 - 3x + k", { x: 2, k });
    },
    a3: () =>
      only(
        range(-20, 20).flatMap((a) =>
          range(-20, 20)
            .filter(
              (b) =>
                V("ax^2 + bx", { a, b, x: 1 }) === 5 &&
                V("ax^2 + bx", { a, b, x: 2 }) === 14,
            )
            .map((b) => a * b),
        ),
      ),
    a4: (m) => V(rhs(m[0]), { n: 12 }),
    a5: () => only(range(1, 50).filter((a) => V("2x^2 - x", { x: a }) === 15)),
    d1: () =>
      only(
        range(-20, 20).flatMap((p) =>
          range(-20, 20)
            .filter((q) =>
              identical("(x + 1)^2 + 2(x + 1) = x^2 + px + q", { p, q }),
            )
            .map((q) => p + q),
        ),
      ),
    d2: () =>
      only(
        range(-50, 50).filter(
          (k) => k !== 1 && V("x^2 - 4x", { x: k }) === V("x^2 - 4x", { x: 1 }),
        ),
      ),
    "g1-1": () => {
      const a = only(
        range(-20, 20).filter((a) => V("ax^2", { a, x: 2 }) === 12),
      );
      return V("ax^2", { a, x: -3 });
    },
    "g1-2": () => V("x^2 + 1", { x: V("x^2 + 1", { x: 1 }) }),
    "g1-3": () => only(range(1, 100).filter((n) => (n * (n + 1)) / 2 === 55)),
    "g2-1": () => {
      const pairs = range(-20, 20).flatMap((b) =>
        range(-20, 20)
          .filter(
            (c) =>
              V("x^2 + bx + c", { b, c, x: 0 }) === 3 &&
              V("x^2 + bx + c", { b, c, x: 1 }) === 6,
          )
          .map((c) => [b, c]),
      );
      expect(pairs.length).toBe(1);
      const [b, c] = pairs[0];
      return V("x^2 + bx + c", { b, c, x: 2 });
    },
    "g2-2": () =>
      only(range(-30, 30).filter((a) => V("(a + 1)^2 - a^2", { a }) === 9)),
    "g2-3": () => range(1, 5).reduce((s, x) => s + V("x^2 - x", { x }), 0),
    "g3-1": () => {
      const hits = range(-10, 10).flatMap((a) =>
        range(-10, 10).flatMap((b) =>
          range(-10, 10)
            .filter((c) => {
              const f = (x: number) => V("ax^2 + bx + c", { a, b, c, x });
              return f(0) === 1 && f(1) === 4 && f(-1) === 0;
            })
            .map((c) => V("ax^2 + bx + c", { a, b, c, x: 2 })),
        ),
      );
      return only(hits);
    },
    "g3-2": () => {
      const f = affineCoefs("x^2 + 5 = 2x + k", ["k"]);
      return only(range(-50, 50).filter((k) => rootCount(f([k])) === 1));
    },
    "g3-3": () => range(-100, 100).filter((n) => n * n - 10 * n < 0).length,
  },
  "m.m3.qfunc.graph": {
    c1: (m) => V(rhs(m[0]), { x: 3 }),
    c2: () => (V("-3x^2", { x: 1 }) < 0 && V("-3x^2", { x: -1 }) < 0 ? 1 : 0),
    c3: () => only(range(-20, 20).filter((a) => V("ax^2", { a, x: 2 }) === 12)),
    p1: () => {
      // 폭이 좁을수록 x = 1 에서 |y| 가 크다
      const ys = ["x^2", "-4x^2", "\\frac{1}{2}x^2", "3x^2"].map((t) => {
        const f = evalTex(t, { x: 1 });
        return Math.abs(f[0] / f[1]);
      });
      return ys.indexOf(Math.max(...ys));
    },
    p2: () =>
      only(
        range(-20, 20).filter((a) =>
          range(-3, 3).every((x) => V("ax^2", { a, x }) === -V("5x^2", { x })),
        ),
      ),
    r1: (m) => V(rhs(m[0]), { x: 4 }),
    r2: () => only(range(1, 50).filter((x) => V("5x^2", { x }) === 45)),
    r3: (m) => V(rhs(m[0]), { x: 8 }),
    a1: () => {
      const a = only(
        range(-20, 20).filter((a) => V("ax^2", { a, x: -2 }) === 8),
      );
      return V("ax^2", { a, x: 3 });
    },
    a2: () => only(range(1, 50).filter((x) => V("-x^2", { x }) === -16)),
    a3: () => dist(intRoots("x^2 = 9")),
    a4: () => {
      const [A, B] = [
        [-2, V("2x^2", { x: -2 })],
        [2, V("2x^2", { x: 2 })],
      ];
      return Math.abs(A[0] * B[1] - B[0] * A[1]) / 2;
    },
    a5: () =>
      only(
        range(1, 10).filter(
          (a) => V("ax^2", { a, x: 1 }) < V("2x^2", { x: 1 }),
        ),
      ),
    d1: () => only(range(1, 50).filter((t) => t * t === 3 * t)),
    d2: () => (V("x^2", { x: 3 }) - V("x^2", { x: 1 })) / (3 - 1),
    "g1-1": () => {
      const a = only(
        range(-20, 20).filter((a) => V("ax^2", { a, x: 2 }) === -8),
      );
      return V("ax^2", { a, x: -1 });
    },
    "g1-2": () =>
      only(intRoots("x^2 = 16").filter((x) => x > 0)) -
      only(intRoots("4x^2 = 16").filter((x) => x > 0)),
    "g1-3": () => only(intRoots("x^2 = 25").filter((x) => x > 0)),
    "g2-1": () =>
      only(range(1, 100).filter((y) => dist(intRoots(`x^2 = ${y}`)) === 8)),
    "g2-2": () =>
      V("x^2", { x: only(intRoots("x^2 = x + 6").filter((x) => x > 0)) }),
    "g2-3": () => {
      const A = [-1, V("x^2", { x: -1 })];
      const B = [2, V("x^2", { x: 2 })];
      return Math.abs(A[0] * B[1] - B[0] * A[1]);
    },
    "g3-1": () => range(-100, 100).filter((x) => x * x <= 50).length,
    "g3-2": () => dist(intRoots("x^2 = -x^2 + 8")),
    "g3-3": () => only(range(1, 50).filter((t) => t * t * t === 27)),
  },
  "m.m3.qfunc.transform": {
    c1: (m) => vertex(rhs(m[0])).reduce((a, b) => a + b, 0),
    c2: () => {
      // y = x² 위의 점 (t, t²) 를 (t + 4, t² − 1) 로 옮긴 점이 (x − p)² + q 위에 있어야 한다
      return only(
        range(-20, 20).flatMap((p) =>
          range(-20, 20)
            .filter((q) =>
              range(-3, 3).every(
                (t) => V("(x - p)^2 + q", { p, q, x: t + 4 }) === t * t - 1,
              ),
            )
            .map((q) => p + q),
        ),
      );
    },
    c3: (m) => vertex(rhs(m[0]))[0],
    p1: () =>
      only(
        range(-20, 20).flatMap((p) =>
          range(-30, 30)
            .filter((q) => identical("x^2 - 6x + 5 = (x - p)^2 + q", { p, q }))
            .map((q) => p + q),
        ),
      ),
    p2: (m) => vertex(rhs(m[0]))[1],
    r1: (m) => vertex(rhs(m[0]))[1],
    r2: (m) => vertex(rhs(m[0]), {}, "t")[0],
    r3: (m) => only(intRoots(`${rhs(m[0])} = 0`).filter((x) => x !== 0)),
    a1: () =>
      only(
        range(-50, 50).filter((k) => vertex("x^2 - 4x + k", { k })[1] === 0),
      ),
    a2: (m) => vertex(rhs(m[0]))[1],
    a3: (m) => dist(intRoots(`${rhs(m[0])} = 0`)),
    a4: (m) => {
      const [p, q] = vertex(rhs(m[0]));
      return p - 3 + (q + 5);
    },
    a5: (m) => {
      const [p, q] = vertex(rhs(m[0]));
      return p * p + q * q;
    },
    d1: () =>
      only(
        range(-20, 20).flatMap((a) =>
          range(-20, 20)
            .filter((b) => {
              return vertexIs("x^2 + ax + b", { a, b }, 3, -2);
            })
            .map((b) => a + b),
        ),
      ),
    d2: () =>
      only(
        range(-30, 30).filter((k) => vertex("-2x^2 + 4x + k", { k })[1] === 5),
      ),
    "g1-1": (m) => {
      const t = rhs(m[0]);
      const [, q] = vertex(t);
      return (dist(intRoots(`${t} = 0`)) * Math.abs(q)) / 2;
    },
    "g1-2": () =>
      only(
        range(-20, 20).filter((a) => {
          const [p, q] = vertex("(x - a)^2 + 2a - 1", { a });
          return q === p + 2;
        }),
      ),
    "g1-3": () => {
      const f = affineCoefs("x^2 - 6x + c = 0", ["c"]);
      return range(1, 200).filter((c) => rootCount(f([c])) === 2).length;
    },
    "g2-1": () => {
      let best = -Infinity;
      for (let k = 0; k <= 500; k++) {
        const y = evalTex("x^2 - 4x + 1", { x: R(k, 100) });
        best = Math.max(best, y[0] / y[1]);
      }
      return best;
    },
    "g2-2": () => {
      let best = 0;
      for (let k = 0; k <= 1000; k++) {
        const x = k / 100;
        best = Math.max(best, x * (10 - x));
      }
      return Math.round(best * 1e6) / 1e6;
    },
    "g2-3": () => {
      const k = only(
        range(-50, 50).filter((k) => vertex("x^2 + 4x + k", { k })[1] === 0),
      );
      return only(
        range(-50, 50).filter(
          (m) => V("x^2 + 4x + k + m", { k, m, x: 0 }) === 9,
        ),
      );
    },
    "g3-1": () =>
      only(
        range(-20, 20).flatMap((p) =>
          range(-20, 20)
            .filter(
              (q) =>
                V("(x - p)^2 + q", { p, q, x: 0 }) === 5 &&
                V("(x - p)^2 + q", { p, q, x: 4 }) === 5,
            )
            .map((q) => p + q),
        ),
      ),
    "g3-2": () => vertex("x(x - 6)")[1],
    "g3-3": () =>
      only(
        range(-20, 20).filter(
          (k) => vertex("-x^2 + 2kx - k^2 + 2k", { k })[1] === 8,
        ),
      ),
  },
  "m.m3.qfunc.expression": {
    c1: () =>
      only(
        range(-20, 20).filter((a) => V("a(x - 2)^2 + 3", { a, x: 3 }) === 5),
      ),
    c2: () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter(
              (c) =>
                V("x^2 + bx + c", { b, c, x: 0 }) === 4 &&
                V("x^2 + bx + c", { b, c, x: 1 }) === 7,
            )
            .map(() => b),
        ),
      ),
    c3: () =>
      only(
        range(-20, 20).filter((a) => {
          const t = "a(x + 1)^2 + 2";
          const [p, q] = a === 0 ? [99, 99] : vertex(t, { a });
          return p === -1 && q === 2 && V(t, { a, x: 1 }) === 14;
        }),
      ),
    p1: () =>
      only(
        range(-20, 20).filter((a) => V("a(x - 1)(x - 5)", { a, x: 0 }) === 10),
      ),
    p2: () =>
      only(
        range(-20, 20).flatMap((a) =>
          range(-20, 20)
            .filter(
              (q) =>
                V("a(x - 2)^2 + q", { a, q, x: 0 }) === 1 &&
                V("a(x - 2)^2 + q", { a, q, x: 1 }) === -2,
            )
            .map((q) => a + q),
        ),
      ),
    r1: () => {
      // a = −1/k 를 넣었을 때 (0, 0) 을 지나는 자연수 k
      return only(
        range(1, 100).filter((k) =>
          eq(evalTex("a(x - 10)^2 + 10", { a: R(-1, k), x: 0 }), R(0)),
        ),
      );
    },
    r2: () =>
      only(
        range(-20, 20).filter((a) => V("a(t - 3)^2 + 45", { a, t: 0 }) === 0),
      ),
    r3: () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x - 2)^2 + 8", { a, x: 0 }) === 0,
        ),
      );
      return only(intRoots(`${a}(x - 2)^2 + 8 = 0`).filter((x) => x !== 0));
    },
    a1: () => {
      const hits = range(-10, 10).flatMap((a) =>
        range(-10, 10).flatMap((b) =>
          range(-10, 10)
            .filter((c) => {
              const f = (x: number) => V("ax^2 + bx + c", { a, b, c, x });
              return f(0) === 3 && f(1) === 6 && f(-1) === 4;
            })
            .map(() => a),
        ),
      );
      return only(hits);
    },
    a2: () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x - 1)^2 - 4", { a, x: 0 }) === -3,
        ),
      );
      return dist(intRoots(`${a}(x - 1)^2 - 4 = 0`));
    },
    a3: () =>
      only(
        range(-20, 20).filter(
          (a) => a !== 0 && vertex("a(x + 2)(x - 4)", { a })[1] === -9,
        ),
      ),
    a4: () =>
      only(range(-20, 20).filter((k) => V("(x - 3)^2 + k", { k, x: 5 }) === 7)),
    a5: () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter((c) => {
              return vertexIs("2x^2 + bx + c", { b, c }, -1, 3);
            })
            .map((c) => b + c),
        ),
      ),
    d1: () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter((c) => {
              return vertexIs("-x^2 + bx + c", { b, c }, 3, 10);
            })
            .map((c) => c),
        ),
      ),
    d2: () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x - 1)(x - 3)", { a, x: 2 }) === -1,
        ),
      );
      return V("a(x - 1)(x - 3)", { a, x: 0 });
    },
    "g1-1": () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x - 2)^2 + 1", { a, x: 4 }) === 9,
        ),
      );
      return V("a(x - 2)^2 + 1", { a, x: 0 });
    },
    "g1-2": () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter(
              (c) =>
                V("x^2 + bx + c", { b, c, x: 1 }) === 0 &&
                V("x^2 + bx + c", { b, c, x: 2 }) === 0,
            )
            .map((c) => V("x^2 + bx + c", { b, c, x: 4 })),
        ),
      ),
    "g1-3": () =>
      only(
        range(-20, 20).flatMap((a) =>
          range(-20, 20)
            .filter(
              (q) =>
                V("a(x - 1)^2 + q", { a, q, x: 0 }) === 3 &&
                V("a(x - 1)^2 + q", { a, q, x: 3 }) === 15,
            )
            .map((q) => q),
        ),
      ),
    "g2-1": () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter((c) => {
              return vertexIs("x^2 + bx + c", { b, c }, 2, -9);
            })
            .map((c) => c),
        ),
      ),
    "g2-2": () =>
      only(
        range(-20, 20).flatMap((p) =>
          range(-20, 20)
            .filter(
              (q) =>
                V("2(x - p)^2 + q", { p, q, x: 0 }) === 1 &&
                V("2(x - p)^2 + q", { p, q, x: 2 }) === 1,
            )
            .map((q) => q),
        ),
      ),
    "g2-3": () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x + 1)(x - 3)", { a, x: 0 }) === 6,
        ),
      );
      return vertex("a(x + 1)(x - 3)", { a })[1];
    },
    "g3-1": () =>
      only(
        range(-20, 20).flatMap((b) =>
          range(-20, 20)
            .filter((c) => {
              const f = (x: number) => V("x^2 + bx + c", { b, c, x });
              return f(1) === f(5) && f(0) === 7;
            })
            .map((c) => V("x^2 + bx + c", { b, c, x: 3 })),
        ),
      ),
    "g3-2": () => {
      const hits = range(-10, 10).flatMap((a) =>
        range(-10, 10).flatMap((b) =>
          range(-10, 10)
            .filter((c) => {
              const f = (x: number) => V("ax^2 + bx + c", { a, b, c, x });
              return a !== 0 && f(0) === 1 && f(1) === 3 && f(2) === 7;
            })
            .map((c) => V("ax^2 + bx + c", { a, b, c, x: 3 })),
        ),
      );
      return only(hits);
    },
    "g3-3": () => {
      const a = only(
        range(-20, 20).filter(
          (a) => a !== 0 && V("a(x - 1)(x - 7)", { a, x: 0 }) === 7,
        ),
      );
      return vertex("a(x - 1)(x - 7)", { a })[1];
    },
  },
};

describe.each(ids)("T106 %s", (id) => {
  const ps = all(nodes[id]).filter((p) => p.answer.kind !== "self-check");
  it("정답이 있는 문제마다 다시 계산하는 식이 있다", () => {
    expect(ps.map((p) => p.id).sort()).toEqual(Object.keys(checks[id]).sort());
  });
  it.each(ps.map((p) => [p.id, p] as const))(
    "%s 정답을 다시 구한다",
    (_, p) => {
      const want = checks[id][p.id](maths(p.prompt));
      if (p.answer.kind === "number") expect(p.answer.value).toBe(want);
      else if (p.answer.kind === "choice")
        expect(p.answer.correct[0]).toBe(want);
      else throw new Error(`${p.id} 정답 형식`);
    },
  );
});

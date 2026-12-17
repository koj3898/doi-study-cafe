import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import { evalTex } from "./tex-eval";
import { eqCoefs, intRoots, realRoots } from "./quad-solve";

/** T105 중3 이차방정식 노드 정답을 정수 대입·이분법으로 해를 직접 찾아 다시 구한다 */
const ids = [
  "m.m3.quad.meaning",
  "m.m3.quad.solve",
  "m.m3.quad.apply",
] as const;
const nodes = Object.fromEntries(ids.map((id) => [id, loadNode(id)])) as Record<
  string,
  ConceptNode
>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  // 올림피아드 4층(T257)은 tests/content/olympiad-m3.test.ts 에서 따로 검증한다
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
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const pos = (xs: number[]) => xs.filter((x) => x > 0);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 해가 p ± √q 꼴일 때 정수 p, q */
function pq(rs: number[]): [number, number] {
  expect(rs.length).toBe(2);
  const p = (rs[0] + rs[1]) / 2;
  const q = ((rs[1] - rs[0]) / 2) ** 2;
  expect(close(p, Math.round(p)) && close(q, Math.round(q))).toBe(true);
  return [Math.round(p), Math.round(q)];
}
/** 해가 (m ± √a) / d 꼴일 때 정수 a */
const radicand = (rs: number[], d: number) => {
  const a = (((rs[1] - rs[0]) * d) / 2) ** 2;
  expect(close(a, Math.round(a))).toBe(true);
  return Math.round(a);
};
const isQuad = (tex: string) => {
  const c = eqCoefs(tex);
  return c.length === 3 && c[2] !== 0;
};

type Checks = Record<string, (m: string[]) => number>;
const checks: Record<(typeof ids)[number], Checks> = {
  "m.m3.quad.meaning": {
    c1: () => {
      const opts = ["x^2 + 3x = x^2 - 1", "2x^2 - 5 = 0", "3x + 4 = 0"];
      const quad = opts.map(isQuad);
      // x^3 - x = 0 은 삼차라 계수가 4개
      expect(eqCoefs("x^3 - x = 0").length).toBe(4);
      return only(quad.flatMap((q, i) => (q ? [i] : [])));
    },
    c2: () =>
      only(
        range(-30, 30).filter((a) =>
          intRoots("x^2 + ax - 10 = 0", { a }).includes(2),
        ),
      ),
    c3: (m) => Math.max(...intRoots(m[0])),
    p1: (m) => sum(intRoots(m[0])),
    p2: (m) => realRoots(m[0]).length,
    r1: () => only(pos(intRoots("x^2 = 6x"))),
    r2: () => only(pos(intRoots("x(x + 3) = 40"))),
    r3: () => only(pos(intRoots("x(x + 1) = 56"))),
    a1: (m) => intRoots(m[0]).reduce((a, b) => a * b, 1),
    a2: (m) => Math.min(...intRoots(m[0])),
    a3: (m) => only(intRoots(m[0])),
    a4: () => {
      const k = only(
        range(-30, 30).filter((k) =>
          intRoots("x^2 + kx - 6 = 0", { k }).includes(-3),
        ),
      );
      return only(intRoots("x^2 + kx - 6 = 0", { k }).filter((x) => x !== -3));
    },
    a5: () =>
      only(
        range(1, 50).filter(
          (k) => realRoots("x^2 + kx + 9 = 0", { k }).length === 1,
        ),
      ),
    d1: (m) => Math.max(...realRoots(m[0])),
    d2: (m) => only(intRoots(m[0]).filter((x) => intRoots(m[1]).includes(x))),
    "g1-1": () =>
      only(
        range(-20, 20).flatMap((a) =>
          range(-20, 20)
            .filter((b) => {
              const r = intRoots("x^2 + ax + b = 0", { a, b }, -10, 10);
              return r.includes(1) && r.includes(2);
            })
            .map((b) => b),
        ),
      ),
    "g1-2": () =>
      only(
        range(-50, 50).filter((k) => {
          const r = realRoots("x^2 - 6x + k = 0", { k });
          return (
            r.length === 2 && (close(r[1], 2 * r[0]) || close(r[0], 2 * r[1]))
          );
        }),
      ),
    "g1-3": (m) => Math.max(...intRoots(m[0])),
    "g2-1": (m) => intRoots(m[0]).reduce((a, b) => a * b, 1),
    "g2-2": () =>
      only(
        range(-30, 30).filter((a) => {
          const r = intRoots("x^2 - (a + 1)x + a = 0", { a });
          return r.length === 2 && r.includes(1) && r.includes(5);
        }),
      ),
    "g2-3": () =>
      only(
        range(-30, 30).flatMap((a) =>
          range(-30, 30)
            .filter((b) => {
              const r = intRoots("x^2 + ax + b = 0", { a, b }, -10, 10);
              return r.length === 2 && r.includes(2) && r.includes(-5);
            })
            .map((b) => a - b),
        ),
      ),
    "g3-1": () => {
      const r = intRoots("x^2 - 2x - 8 = 0").map((x) => x + 1);
      return only(
        range(-30, 30).flatMap((p) =>
          range(-30, 30)
            .filter((q) => {
              const s = intRoots("x^2 + px + q = 0", { p, q }, -20, 20);
              return s.length === 2 && r.every((x) => s.includes(x));
            })
            .map((q) => p + q),
        ),
      );
    },
    "g3-2": (m) => sum(pos(intRoots(m[0].replaceAll("n", "x")))),
    "g3-3": () =>
      range(-50, 50).filter((k) => {
        const r = intRoots("x^2 + kx + 12 = 0", { k }, -20, 20);
        return r.length === 2;
      }).length,
  },
  "m.m3.quad.solve": {
    c1: (m) => Math.min(...intRoots(m[0])),
    c2: (m) => Math.max(...intRoots(m[0])),
    c3: (m) => only(realRoots(m[0]).map((x) => Math.round(x * x * 1e6) / 1e6)),
    p1: () => {
      const hits = range(-20, 20).flatMap((p) =>
        range(-50, 50)
          .filter((q) => {
            // x^2 + 6x + 2 = 0 과 (x + p)^2 = q 가 같은 방정식(계수 비교)
            const a = eqCoefs("x^2 + 6x + 2 = 0");
            const b = eqCoefs("(x + p)^2 = q", { p, q });
            return a.every((c, i) => c === b[i]);
          })
          .map((q) => p + q),
      );
      return only(hits);
    },
    p2: (m) => radicand(realRoots(m[0]), 2),
    r1: () => {
      const x = only(pos(realRoots("x^2 = 50")));
      return only(range(1, 50).filter((a) => close(a * Math.SQRT2, x)));
    },
    r2: () => Math.max(...intRoots("20x - 5x^2 = 15")),
    r3: () => only(pos(intRoots("x(x + 2) = 48"))),
    a1: (m) => {
      const [p, q] = pq(realRoots(m[0]));
      return p + q;
    },
    a2: (m) => radicand(realRoots(m[0]), 4),
    a3: (m) => Math.round(sum(realRoots(m[0])) * 1e6) / 1e6,
    a4: () =>
      only(
        range(-50, 50).filter((k) => {
          const r = realRoots("x^2 - 6x + k = 0", { k });
          return (
            r.length === 2 &&
            close(r[0], 3 - Math.SQRT2) &&
            close(r[1], 3 + Math.SQRT2)
          );
        }),
      ),
    a5: (m) => Math.max(...intRoots(m[0])),
    d1: (m) => {
      const a = Math.max(...realRoots(m[0]));
      return Math.round((a - 1) ** 2 * 1e6) / 1e6;
    },
    d2: () =>
      range(1, 100).filter(
        (k) => realRoots("x^2 + 4x + k = 0", { k }).length === 2,
      ).length,
    "g1-1": (m) => {
      const [p, q] = pq(realRoots(m[0]));
      return p + q;
    },
    "g1-2": () =>
      only(
        range(-50, 50).filter((k) =>
          realRoots("x^2 + 8x + k = 0", { k }).some((x) =>
            close(x, -4 + Math.sqrt(3)),
          ),
        ),
      ),
    "g1-3": (m) => Math.max(...intRoots(m[0])),
    "g2-1": (m) => {
      const [a, b] = realRoots(m[0]);
      return Math.round(a * a + b * b);
    },
    "g2-2": (m) => Math.floor(Math.max(...realRoots(m[0]))),
    "g2-3": () =>
      range(1, 100).filter(
        (k) => realRoots("x^2 + kx + 16 = 0", { k }).length === 0,
      ).length,
    "g3-1": (m) => {
      const rs = realRoots(m[0]);
      return only(rs.map((a) => Math.round((a + 1 / a) * 1e6) / 1e6));
    },
    "g3-2": (m) => realRoots(m[0]).length,
    "g3-3": (m) => {
      const [b, a] = realRoots(m[0]);
      return only(range(1, 20).filter((k) => close(k * Math.SQRT2, a - b)));
    },
  },
  "m.m3.quad.apply": {
    c1: () => only(pos(intRoots("x^2 - x = 30"))),
    c2: () => only(pos(intRoots("x^2 + (x + 1)^2 = 41")).map((x) => x + 1)),
    c3: () => only(pos(intRoots("x \\times 2x = 72"))),
    p1: () => only(range(3, 100).filter((n) => (n * (n - 3)) / 2 === 35)),
    p2: () => only(range(1, 100).filter((n) => (n * (n + 1)) / 2 === 78)),
    r1: () => {
      // 길을 낸 뒤 남은 칸을 1 m × 1 m 격자로 직접 센다(정수 폭)
      return only(
        range(1, 9).filter((w) => {
          let cells = 0;
          for (let i = 0; i < 12; i++)
            for (let j = 0; j < 10; j++) if (i >= w && j >= w) cells++;
          return cells === 80;
        }),
      );
    },
    r2: () => only(pos(intRoots("30t - 5t^2 = 0", {}, -200, 200, "t"))),
    r3: () => only(range(5, 100).filter((s) => (s - 4) ** 2 === 36)),
    a1: () =>
      only(
        range(2, 100)
          .filter((n) => (n + 1) ** 2 === (n - 1) ** 2 + n ** 2)
          .map((n) => n + 1),
      ),
    a2: () => only(pos(intRoots("(x + 3)^2 = 10x + 9"))),
    a3: () =>
      only(
        range(1, 12)
          .filter((x) => x * (13 - x) === 40)
          .map((x) => Math.max(x, 13 - x)),
      ),
    a4: () => only(range(2, 100).filter((n) => (n * (n - 1)) / 2 === 45)),
    a5: () =>
      only(range(1, 100).filter((x) => x * x + (x + 7) ** 2 === (x + 8) ** 2)),
    d1: () =>
      only(
        range(10, 99).filter(
          (n) =>
            Math.floor(n / 10) === (n % 10) - 2 &&
            n === 3 * Math.floor(n / 10) * (n % 10),
        ),
      ),
    d2: () => only(pos(intRoots("x^2 - 2x = 24"))),
    "g1-1": () =>
      only(
        range(1, 100)
          .filter((x) => x % 2 === 0 && x * (x + 2) === 168)
          .map((x) => 2 * x + 2),
      ),
    "g1-2": () => only(range(1, 100).filter((x) => x * (x + 5) === 84)),
    "g1-3": () =>
      only(range(1, 14).filter((w) => 20 * w + 15 * w - w * w === 66)),
    "g2-1": () =>
      only(range(3, 100).filter((n) => (n * (n - 3)) / 2 === 3 * n)),
    "g2-2": () => {
      let t0 = -1;
      let t1 = -1;
      for (let i = 0; i <= 8000; i++) {
        const t = i / 1000;
        if (40 * t - 5 * t * t >= 60 - 1e-9) {
          if (t0 < 0) t0 = t;
          t1 = t;
        }
      }
      return Math.round(t1 - t0);
    },
    "g2-3": () => only(range(2, 100).filter((n) => n * (n - 1) === 90)),
    "g3-1": () =>
      Math.max(
        ...range(10, 99).filter((n) => {
          const [a, b] = [Math.floor(n / 10), n % 10];
          return a + b === 10 && a * b === 21;
        }),
      ),
    "g3-2": () => {
      let s = 0;
      for (let n = 1; ; n++) if ((s += n) > 200) return n;
    },
    "g3-3": () => {
      const x = only(pos(realRoots("x^2 - x - 1 = 0")));
      // x 를 깎은 직사각형 비율로 확인
      expect(close(x / 1, 1 / (x - 1))).toBe(true);
      return only(
        range(-10, 10).flatMap((a) =>
          range(1, 50)
            .filter(
              (b) =>
                close((a + Math.sqrt(b)) / 2, x) &&
                !Number.isInteger(Math.sqrt(b)),
            )
            .map((b) => a + b),
        ),
      );
    },
  },
};

describe.each(ids)("T105 %s", (id) => {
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
  it("수식 안의 식은 모두 계산할 수 있다", () => {
    for (const p of ps)
      for (const m of maths(p.prompt))
        if (
          !m.includes("=") &&
          !m.includes("\\pm") &&
          !m.includes("\\sqrt") &&
          /x/.test(m)
        )
          expect(
            () => evalTex(m, { x: 1, a: 1, k: 1 }),
            `${p.id} ${m}`,
          ).not.toThrow();
  });
});

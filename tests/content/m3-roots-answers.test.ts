import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";
import { nearInt, realEval } from "./real-eval";

/** T103 중3 제곱근과 실수 개념 노드의 정답을 근호 식 계산·완전 탐색으로 다시 구한다 */
const ids = ["m.m3.root.meaning", "m.m3.root.real", "m.m3.root.calc"];
const nodes = Object.fromEntries(ids.map((id) => [id, loadNode(id)])) as Record<
  string,
  ConceptNode
>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? []),
];
const prob = (node: string, id: string) => {
  const p = all(nodes[node]).find((q) => q.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const num = (node: string, id: string) => {
  const a = prob(node, id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const choice = (node: string, id: string) => {
  const a = prob(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a;
};
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const isSq = (n: number) => Number.isInteger(Math.sqrt(n));
const ipart = (x: number) => Math.floor(x + 1e-12);
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);

/** "$식$의 값은 얼마일까?" 꼴은 식을 그대로 계산한다 */
function directValues(node: string) {
  return all(nodes[node]).filter(
    (p) =>
      p.answer.kind === "number" &&
      /^\$[^$]+\$의 값은 얼마일까\?/.test(p.prompt) &&
      !/\\[cl]dots/.test(p.prompt),
  );
}

describe("T103 제곱근과 실수 노드 정답", () => {
  it("'식의 값' 문제는 식을 그대로 계산한 값과 같다", () => {
    let count = 0;
    for (const id of ids)
      for (const p of directValues(id)) {
        if (p.answer.kind !== "number") continue;
        expect(nearInt(realEval(maths(p.prompt)[0])), `${id} ${p.id}`).toBe(
          p.answer.value,
        );
        count++;
      }
    expect(count).toBeGreaterThanOrEqual(10);
  });

  it("제곱근의 뜻과 성질", () => {
    const N = ids[0];
    expect(choice(N, "c1").correct).toEqual([2]);
    expect(num(N, "r1") ** 2).toBe(81);
    expect(num(N, "r3") ** 2).toBe(9 + 16);
    const a2 = choice(N, "a2");
    const vals = a2.options.map((o) => realEval(o));
    expect(a2.correct[0]).toBe(vals.indexOf(Math.max(...vals)));
    expect(num(N, "a3")).toBe(range(10, 99).filter(isSq).length);
    expect(num(N, "a4")).toBe(Math.sqrt((-4) ** 2));
    const least = (k: number) => range(1, 1000).find((x) => isSq(k * x));
    expect(num(N, "a5")).toBe(least(48));
    expect(num(N, "d1")).toBe(least(180));
    expect(num(N, "d2")).toBe(range(1, 39).filter((x) => isSq(40 - x)).length);
    expect(num(N, "g1-2")).toBe(
      range(1, 49)
        .filter((n) => isSq(n))
        .reduce((a, b) => a + b, 0),
    );
    expect(num(N, "g1-3")).toBe(
      range(1, 72).filter((n) => 72 % n === 0 && isSq(72 / n)).length,
    );
    expect(num(N, "g2-1")).toBe(least(3 ** 5 * 2 ** 3));
    expect(num(N, "g2-2")).toBe(range(1, 100).filter((n) => !isSq(n)).length);
    expect(num(N, "g2-3")).toBe(
      nearInt(Math.sqrt((-1.3 + 3) ** 2) + Math.sqrt((-1.3) ** 2)),
    );
    expect(num(N, "g3-1")).toBe(
      range(1, 200)
        .filter((n) => isSq(n * n + 15))
        .reduce((a, b) => a + b, 0),
    );
    expect(num(N, "g3-2")).toBe(
      range(1, 150)
        .filter((a) => 150 % a === 0 && isSq(150 / a) && isSq(6 * a))
        .reduce((x, y) => x + y, 0),
    );
    expect(num(N, "g3-3")).toBe(range(1, 50).filter(isSq).length);
  });

  it("무리수와 실수", () => {
    const N = ids[1];
    const irr = (o: string) => {
      const m = o.match(/^\$\\sqrt\{(\d+)\}\$$/);
      return !!m && !isSq(Number(m[1]));
    };
    const c1 = choice(N, "c1");
    expect(c1.options.flatMap((o, i) => (irr(o) ? [i] : []))).toEqual(
      c1.correct,
    );
    expect(num(N, "c2")).toBe(range(1, 20).filter((n) => !isSq(n)).length);
    expect(num(N, "p1")).toBe(
      range(1, 10).filter((k) => 2 < k * k && k * k < 30).length,
    );
    const between = (n: number, opts: string[]) =>
      opts.findIndex((o) => {
        const [a, b] = o.match(/\d+/g)!.map(Number);
        return b === a + 1 && a <= Math.sqrt(n) && Math.sqrt(n) < b;
      });
    expect(choice(N, "p2").correct[0]).toBe(
      between(7, choice(N, "p2").options),
    );
    expect(choice(N, "r1").correct[0]).toBe(
      between(10, choice(N, "r1").options),
    );
    expect(num(N, "r3")).toBe(ipart(Math.sqrt(40)));
    const a1 = choice(N, "a1");
    const v = a1.options.map((o) => realEval(o));
    expect(a1.correct[0]).toBe(v.indexOf(Math.min(...v)));
    expect(num(N, "a2")).toBe(
      range(1, 50).filter((n) => 3 < Math.sqrt(n) && Math.sqrt(n) < 4).length,
    );
    expect(num(N, "a3")).toBe(ipart(Math.sqrt(50)));
    expect(num(N, "a4")).toBe(range(-10, 10).find((k) => k > -Math.sqrt(10)));
    const ints = (lo: number, hi: number) =>
      range(-20, 20).filter((k) => lo < k && k < hi).length;
    expect(num(N, "a5")).toBe(ints(-Math.sqrt(8), Math.sqrt(15)));
    expect(num(N, "d1")).toBe(
      range(1, 100).filter((n) => ipart(Math.sqrt(n)) === 5).length,
    );
    const frac2 = Math.sqrt(2) - 1;
    expect(num(N, "d2")).toBe(nearInt((frac2 + 1) ** 2));
    expect(num(N, "g1-1")).toBe(
      Math.max(...range(1, 100).filter((n) => ipart(Math.sqrt(n)) === 3)),
    );
    expect(num(N, "g1-3")).toBe(ints(-Math.sqrt(13), Math.sqrt(29)));
    const a = Math.sqrt(5) - 2;
    expect(num(N, "g2-1")).toBe(nearInt(a * (a + 4)));
    expect(num(N, "g2-3")).toBe(
      range(1, 100).filter((n) => ipart(Math.sqrt(n)) % 2 === 0).length,
    );
    expect(num(N, "g3-1")).toBe(
      range(1, 30).reduce((s, n) => s + ipart(Math.sqrt(n)), 0),
    );
    expect(num(N, "g3-2")).toBe(
      range(1, 100)
        .filter((n) => ipart(Math.sqrt(n)) === 3)
        .reduce((x, y) => x + y, 0),
    );
    expect(num(N, "g3-3")).toBe(
      range(1, 100).filter((n) => isSq(2 * n)).length,
    );
  });

  it("근호를 포함한 식의 계산", () => {
    const N = ids[2];
    // "식 = a√b" 꼴은 양변을 실수로 계산해 a 를 구한다
    const coef = (id: string, rootOf: number) => {
      const [lhs] = maths(prob(N, id).prompt)[0].split(" = ");
      return nearInt(realEval(lhs) / Math.sqrt(rootOf));
    };
    expect(num(N, "c2")).toBe(coef("c2", 2));
    expect(num(N, "p1")).toBe(coef("p1", 5));
    expect(num(N, "a2")).toBe(coef("a2", 3));
    expect(num(N, "g1-1")).toBe(coef("g1-1", 2));
    expect(num(N, "g1-2")).toBe(coef("g1-2", 2));
    expect(num(N, "g2-2")).toBe(coef("g2-2", 2));
    const p2 = choice(N, "p2");
    const target = Math.sqrt(2) + Math.sqrt(8);
    expect(
      p2.options.findIndex((o) => Math.abs(realEval(o) - target) < 1e-9),
    ).toBe(p2.correct[0]);
    expect(num(N, "r1")).toBe(
      nearInt((Math.sqrt(8) + Math.sqrt(18)) / Math.sqrt(2)),
    );
    expect(num(N, "r2")).toBe(nearInt(Math.sqrt(6) * Math.sqrt(24)));
    expect(num(N, "r3")).toBe(
      nearInt((Math.sqrt(12) * Math.sqrt(2)) / Math.sqrt(6)),
    );
    expect(num(N, "a1")).toBe(nearInt(6 / Math.sqrt(3) / Math.sqrt(3)));
    // (√3 + 1)² = a + b√3: a, b 정수를 찾는다
    const sq = (Math.sqrt(3) + 1) ** 2;
    const ab = range(-20, 20).flatMap((a) =>
      range(-20, 20)
        .filter((b) => Math.abs(a + b * Math.sqrt(3) - sq) < 1e-9)
        .map((b) => a + b),
    );
    expect(ab).toEqual([num(N, "a4")]);
    const x = Math.sqrt(3) + 1;
    expect(num(N, "d2")).toBe(nearInt(x * x - 2 * x));
    const [gx, gy] = [Math.sqrt(5) + 2, Math.sqrt(5) - 2];
    expect(num(N, "g2-1")).toBe(nearInt(gx * gx + gy * gy));
    expect(num(N, "g2-3")).toBe(nearInt((3 * Math.sqrt(5)) ** 2));
    let tele = 0;
    for (const n of range(1, 99)) tele += 1 / (Math.sqrt(n) + Math.sqrt(n + 1));
    expect(num(N, "g3-1")).toBe(nearInt(tele));
    const x3 = 2 - Math.sqrt(3);
    expect(num(N, "g3-2")).toBe(nearInt(x3 * x3 - 4 * x3 + 5));
    const inv = 1 / (Math.sqrt(2) - 1);
    const bc = range(-10, 10).flatMap((b) =>
      range(-10, 10)
        .filter((c) => Math.abs(b + c * Math.sqrt(2) - inv) < 1e-9)
        .map((c) => b + c),
    );
    expect(bc).toEqual([num(N, "g3-3")]);
  });
});

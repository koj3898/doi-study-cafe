import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Problem, VisualBlock } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { fiveNumber, iqr } from "@/lib/stats/boxplot";

/** T268 중3 상자그림 [9수04-08]: 정답을 다섯 수 정의대로 다시 구한다 */
const n = loadNode("m.m3.stat.boxplot");
const all: Problem[] = [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const p = (id: string) => all.find((x) => x.id === id)!;
const value = (id: string) => {
  const a = p(id).answer;
  if (a.kind !== "number") throw new Error(id);
  return a.value;
};
const choice = (id: string) => {
  const a = p(id).answer;
  if (a.kind !== "choice") throw new Error(id);
  return a.options[a.correct[0]!];
};
const A = [3, 5, 7, 9, 11, 13, 15, 17];
const P1 = [12, 4, 17, 9, 20, 6, 15, 10];
const P2 = [1, 3, 4, 6, 8, 9, 12, 14];
const C1 = [18, 22, 26, 30, 34, 38, 42, 46];
const C2 = [10, 14, 29, 31, 33, 35, 50, 54];
const A1 = [21, 8, 15, 30, 12, 26, 18, 5, 24, 10, 28, 16];
const B1 = [40, 44, 46, 50, 52, 54, 56, 60];
const B2 = [30, 38, 42, 50, 52, 58, 64, 70];
const range = (v: number[]) => Math.max(...v) - Math.min(...v);
const seq = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe("중3 상자그림 정답 (T268)", () => {
  it("문제 속 자료가 그림 도구의 자료와 같다", () => {
    const sets = Object.values(n.stages)
      .flatMap((s) => s.intro)
      .filter((b): b is VisualBlock => b.type === "visual" && b.tool === "box-plot")
      .flatMap((b) => (b.config as { sets: { values: number[] }[] }).sets.map((s) => s.values.join(",")));
    expect(sets).toEqual([A, C1, C2, B1, B2].map((v) => v.join(",")));
    for (const [id, data] of [["c2", A], ["p1", P1], ["p2", P2], ["r1", C1], ["a1", A1], ["a3", B1], ["a5", B2]] as const) expect(p(id).prompt, id).toContain(data.join(", "));
  });

  it("개념·원리", () => {
    expect(choice("c1")).toBe("중앙값");
    expect(value("c2")).toBe(fiveNumber(A).q1);
    expect(value("p1")).toBe(fiveNumber(P1).q3);
    expect(value("p2")).toBe(iqr(P2));
  });

  it("실생활: 중앙값이 같고 사분위수 범위가 작은 반이 더 좁게 모였다", () => {
    expect(fiveNumber(C1).median).toBe(fiveNumber(C2).median);
    expect(choice("r1")).toBe("두 반이 같다");
    expect(value("r2")).toBe(iqr(C2));
    expect(iqr(C1)).toBeLessThan(iqr(C2));
    expect(choice("r3")).toBe("1반");
  });

  it("응용", () => {
    expect(value("a1")).toBe(fiveNumber(A1).q1);
    expect(value("a2")).toBe(range(A1) - iqr(A1));
    expect(iqr(B2)).toBeGreaterThan(iqr(B1));
    expect(Math.min(...B1)).not.toBe(Math.min(...B2));
    expect(choice("a3")).toBe("나 모둠의 걸음 수가 더 넓게 흩어져 있다");
    expect(value("a4")).toBe(10);
    expect(value("a5")).toBe(fiveNumber(B2).median);
  });

  it("심화", () => {
    const base = seq(1, 8);
    expect(value("d1")).toBe(fiveNumber([...base.slice(0, 7), 80]).median - fiveNumber(base).median);
    expect(value("d2")).toBe(iqr(P2.map((v) => v + 5)));
  });

  it("영재 층", () => {
    const g = [2, 4, 6, 8, 10, 12, 14, 16];
    expect(value("g1-1")).toBe(iqr(g.map((v) => v * 3)) / iqr(g));
    expect(value("g1-2")).toBe(iqr(seq(1, 12)));
    expect(value("g1-3")).toBe(fiveNumber(seq(1, 9)).q3);
    expect(value("g2-1")).toBe(seq(9, 15).find((x) => fiveNumber([4, 7, 9, x, 15, 18, 20, 23]).median === 13));
    expect(value("g2-2")).toBe(seq(6, 12).find((a) => fiveNumber([2, 5, 6, a, 12, 13, 17, 20]).median === 11));
    expect(value("g2-3")).toBe(15 - 3 - (12 - 5));
    expect(value("g3-1")).toBe(6 * 2 + 14 * 2);
    // 자연수 8개, 최솟값 1·최댓값 10·Q1 3·중앙값 5·Q3 8 인 자료를 모두 찾아 합이 하나로 정해지는지 본다
    const sums = new Set<number>();
    for (const b of seq(1, 10)) for (const c of seq(b, 10)) for (const d of seq(c, 10)) for (const e of seq(d, 10)) for (const f of seq(e, 10)) for (const h of seq(f, 10)) {
      const v = [1, b, c, d, e, f, h, 10];
      const s = fiveNumber(v);
      if (s.q1 === 3 && s.median === 5 && s.q3 === 8) sums.add(v.reduce((x, y) => x + y, 0));
    }
    expect([...sums]).toEqual([value("g3-2")]);
    expect(value("g3-3")).toBe(3);
  });

  it("정답만 채점 엔진에서 맞다", () => {
    for (const q of all) {
      if (q.answer.kind === "choice") q.answer.options.forEach((_, i) => expect(grade(q, { kind: "choice", selected: [i] }).status, `${q.id} ${i}`).toBe(q.answer.kind === "choice" && q.answer.correct.includes(i) ? "correct" : "wrong"));
    }
  });
});

import { describe, expect, it } from "vitest";
import { loadAllNodes, loadNode } from "@/lib/content/loader";
import { GIFTED_TIERS, type Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { tierData } from "@/lib/learn/gifted";

/**
 * 영재 트랙 정답 검증 (T11 §3): Claude가 쓴 정답을 컴퓨터로 전부 세어 다시 확인한다.
 * 문제를 고치거나 추가하면 여기에도 같은 계산을 넣는다.
 */
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const count = (xs: number[], f: (x: number) => boolean) => xs.filter(f).length;

const node = loadNode("m.e5.frac.simplify");
const problem = (tier: 1 | 2 | 3, id: string): Problem => {
  const p = tierData(node, tier)?.problems.find((x) => x.id === id);
  if (!p) throw new Error(`${tier}층 ${id} 없음`);
  return p;
};
const numberOf = (p: Problem) => (p.answer.kind === "number" ? p.answer.value : NaN);

describe("약분 영재 트랙 정답", () => {
  it("1층: 분모 12 기약분수 개수", () => {
    expect(numberOf(problem(1, "g1-1"))).toBe(count(range(1, 11), (k) => gcd(k, 12) === 1));
  });
  it("1층: 3/5·합 48, 2/7·차 15 를 만족하는 분수는 하나뿐", () => {
    const find = (ok: (n: number, d: number) => boolean) =>
      range(1, 100).flatMap((d) => range(1, d - 1).filter((n) => ok(n, d)).map((n) => [n, d]));
    expect(find((n, d) => n * 5 === d * 3 && n + d === 48)).toEqual([[18, 30]]);
    expect(find((n, d) => n * 7 === d * 2 && d - n === 15)).toEqual([[6, 21]]);
    expect(grade(problem(1, "g1-2"), { kind: "fraction", value: [18, 30] }).status).toBe("correct");
    expect(grade(problem(1, "g1-2"), { kind: "fraction", value: [3, 5] }).status).toBe("wrong");
    expect(grade(problem(1, "g1-3"), { kind: "fraction", value: [6, 21] }).status).toBe("correct");
  });
  it("2층: 분모 30 기약분수 / 1/2이 되는 한 자리 분수", () => {
    expect(numberOf(problem(2, "g2-1"))).toBe(count(range(1, 29), (k) => gcd(k, 30) === 1));
    const pairs = range(1, 9).flatMap((n) => range(1, 9).filter((d) => n * 2 === d));
    expect(numberOf(problem(2, "g2-3"))).toBe(pairs.length);
  });
  it("2층: k/60 을 약분한 분모 모음", () => {
    const dens = [...new Set(range(1, 59).map((k) => 60 / gcd(k, 60)))].sort((a, b) => a - b);
    const p = problem(2, "g2-2");
    expect(p.answer.kind === "number-set" && [...p.answer.values].sort((a, b) => a - b)).toEqual(dens);
    expect(grade(p, { kind: "number-set", values: dens }).status).toBe("correct");
    expect(grade(p, { kind: "number-set", values: dens.slice(1) }).status).toBe("wrong");
  });
  it("3층: 분모 2~12 기약분수 합 / n/(n+6) 약분 개수", () => {
    const total = range(2, 12).reduce((s, n) => s + count(range(1, n - 1), (k) => gcd(k, n) === 1), 0);
    expect(numberOf(problem(3, "g3-1"))).toBe(total);
    expect(numberOf(problem(3, "g3-2"))).toBe(count(range(1, 30), (n) => gcd(n, n + 6) > 1));
  });
  it("3층 설명 문제: 분모 25 진분수 중 약분되는 것 4개 (기준표 내용 확인)", () => {
    expect(count(range(1, 24), (k) => gcd(k, 25) > 1)).toBe(4);
    expect(problem(3, "g3-3").answer.kind).toBe("self-check");
  });
});

describe("모든 영재 트랙 공통 규칙", () => {
  const nodes = loadAllNodes();
  it("문제마다 태그·힌트 3개 이상·풀이가 있고, 통과 기준이 문제 수 이하", () => {
    for (const n of nodes) {
      for (const tier of GIFTED_TIERS) {
        const t = tierData(n, tier);
        if (!t) continue;
        expect(t.pass.minCorrect).toBeLessThanOrEqual(t.problems.length);
        for (const p of t.problems) {
          expect(p.tags?.length, `${n.id} ${p.id}`).toBeGreaterThan(0);
          expect(p.hints?.length ?? 0, `${n.id} ${p.id}`).toBeGreaterThanOrEqual(3);
          expect(p.solution, `${n.id} ${p.id}`).toBeTruthy();
        }
      }
    }
  });
  it("층 번호는 1부터 차례로", () => {
    for (const n of nodes) {
      const tiers = n.gifted?.tiers.map((t) => t.tier) ?? [];
      expect(tiers).toEqual(range(1, tiers.length));
    }
  });
});

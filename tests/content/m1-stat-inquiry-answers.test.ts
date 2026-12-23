import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Problem } from "@/lib/content/types";

/** T271 중1 통계적 탐구와 공학 도구 [9수04-04]: 표 속 자료를 문제 글에서 읽어 평균·중앙값·상대도수를 정의대로 다시 구한다 */
const node = loadNode("m.m1.stat.inquiry");
const all: Problem[] = [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const p = (id: string) => all.find((x) => x.id === id) ?? (() => { throw new Error(`${id} 없음`); })();
const num = (id: string) => {
  const a = p(id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const choice = (id: string) => {
  const a = p(id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct.map((i) => a.options[i]);
};
const order = (id: string) => {
  const a = p(id).answer;
  if (a.kind !== "order") throw new Error(`${id} order 아님`);
  return a.correct.map((i) => a.items[i]);
};
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
/** KaTeX 표의 "\text{이름} & 수" 행 → [이름, 수, ...] */
const rows = (prompt: string) =>
  [...prompt.matchAll(/\\text\{([^}]+)\}((?: & [\d.]+)+)/g)].map((m) => [m[1], ...m[2].split(" & ").filter(Boolean).map(Number)] as [string, ...number[]]);
const row = (prompt: string, name: string) => {
  const r = rows(prompt).find((x) => x[0] === name);
  if (!r) throw new Error(`${name} 행 없음`);
  return r.slice(1) as number[];
};
/** 문제 글 속 "수, 수, 수…" 자료 */
const listIn = (prompt: string) => (prompt.match(/\d+(?:, \d+){4,}/)?.[0] ?? "").split(", ").map(Number);

const STEPS = ["탐구 문제 정하기", "계획 세우기", "자료 모으기", "정리하고 분석하기", "해석하고 결론 내리기"];

describe("중1 통계적 탐구와 공학 도구 정답 (T271)", () => {
  it("탐구 순서와 판단", () => {
    expect(order("c1")).toEqual(STEPS);
    expect(choice("c2")).toEqual(["우리 반 학생들은 하루에 스마트폰을 몇 분쯤 쓸까?"]);
    expect(choice("c3")).toEqual(["많은 자료의 표·그래프·평균을 빠르고 정확하게 만든다"]);
    expect(choice("p2")).toEqual(["모든 학년에서 고르게 뽑은 학생"]);
    expect(choice("r2")).toEqual(["우리 반에서는 축구를 좋아하는 학생이 가장 많다"]);
    expect(choice("r3")).toEqual(["막대그래프"]);
    expect(choice("d2")).toEqual(["답을 한쪽으로 이끈다"]);
    expect(choice("g1-3")).toEqual(["다른 값보다 아주 큰 값이 있을 가능성이 크다"]);
    expect(choice("g3-1")).toEqual(["학년과 반마다 고르게 무작위로 뽑는다"]);
  });

  it("표의 자료로 평균·중앙값·상대도수를 다시 구한다", () => {
    const d1 = row(p("p1").prompt, "시간(분)");
    expect(d1).toHaveLength(10);
    expect(num("p1")).toBe(mean(d1));
    expect(listIn(p("a4").prompt)).toEqual(d1);
    expect(num("a4")).toBe(median(d1));
    // 90 → 900 이면 평균은 크게 바뀌고 중앙값은 그대로
    const typo = d1.map((x) => (x === 90 ? 900 : x));
    expect(median(typo)).toBe(median(d1));
    expect(mean(typo) - mean(d1)).toBeGreaterThan(50);
    expect(choice("a5")).toEqual(["중앙값"]);

    const sport = rows(p("r1").prompt).filter((r) => r.length === 2);
    const total = sport.reduce((s, r) => s + (r[1] as number), 0);
    expect(total).toBe(25);
    expect(num("r1")).toBe(r4(Math.max(...sport.map((r) => r[1] as number)) / total));

    const [aTotal, aRead] = row(p("a1").prompt, "A반");
    const [bTotal, bRead] = row(p("a1").prompt, "B반");
    expect(num("a1")).toBe(r4(aRead / aTotal));
    expect(num("a2")).toBe(r4(bRead / bTotal));
    expect(aRead).toBeGreaterThan(bRead); // 도수는 A반이 많지만
    expect(choice("a3")).toEqual([bRead / bTotal > aRead / aTotal ? "B반" : "A반"]);

    // 값 하나를 40 → 70 으로 고치면 평균은 (70 − 40) ÷ 10
    expect(num("d1")).toBe((70 - 40) / 10);
  });

  it("영재: 합으로 다시 계산", () => {
    expect(num("g1-1")).toBe(6 * 13 - 5 * 12);
    expect(num("g1-2")).toBe(11 * 52 - 10 * 50);
    expect(num("g2-1")).toBe(r4(20 * (12 / 30)));
    expect(num("g2-2")).toBe(r4(40 * 0.15));
    expect(num("g2-3")).toBe(r4((5 + 10) / 50));
    expect(num("g3-2")).toBe(r4(600 * (24 / 60)));
    expect(num("g3-3")).toBe(6 * 8 - (3 + 5 + 9 + 11 + 13));
  });
});

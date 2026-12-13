import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T38 원의 넓이: 원주율 3.14 를 314/100 정수로 두고 100 배 값으로 정확히 계산한다. */
const IDS = ["m.e6.circle.circumference", "m.e6.circle.area", "m.e6.circle.composite"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const find = (node: string, id: string) => {
  const p = all(nodes[node]).find((x) => x.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const num = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

/** 100 배 값(정수 계산 결과)을 원래 수로 */
const H = (cents: number) => Number((cents / 100).toFixed(6));
const PI = 314; // 3.14 × 100
const circ = (d: number) => H(d * PI); // 원주
const area = (r: number) => H(r * r * PI); // 원 넓이
/** 덧셈·뺄셈·나눗셈은 10000 배 정수로 (3.14 × 반지름² ÷ 4 도 소수 넷째 자리 안에서 끝난다) */
const U = (x: number) => Math.round(x * 10000);
const B = (u: number) => Number((u / 10000).toFixed(6));
const plus = (...xs: number[]) => B(xs.reduce((s, x) => s + U(x), 0));
const minus = (a: number, b: number) => B(U(a) - U(b));
const part = (x: number, k: number) => B(U(x) / k);
const argmax = (xs: number[]) => xs.indexOf(Math.max(...xs));

describe("T38 원의 넓이 정답", () => {
  it("원주와 원주율", () => {
    const N = "m.e6.circle.circumference";
    expect(num(N, "c1")).toBe(circ(10));
    expect(wrong(N, "c1")).toEqual([circ(5)]);
    expect(num(N, "c2")).toBe(circ(6));
    expect(wrong(N, "c2")).toEqual([circ(3)]);
    expect(choice(N, "c3")).toEqual([0]);
    expect(range(1, 100).filter((d) => circ(d) === 25.12)).toEqual([num(N, "p1")]);
    expect(wrong(N, "p1")).toEqual([num(N, "p1") / 2]);
    expect(range(1, 100).filter((d) => circ(d) === 37.68).map((d) => d / 2)).toEqual([num(N, "p2")]);
    expect(wrong(N, "p2")).toEqual([num(N, "p2") * 2]);
    expect(num(N, "r1")).toBe(circ(60));
    expect(num(N, "r2")).toBe(H((60 * PI * 10) / 100));
    expect(range(1, 1000).filter((d) => circ(d) === 314)).toEqual([num(N, "r3")]);
    expect(num(N, "a1")).toBe(circ(14));
    expect(wrong(N, "a1")).toEqual([circ(7)]);
    expect(num(N, "a2")).toBe(H(20 * 310));
    expect(num(N, "a3")).toBe(plus(part(circ(10), 2), 10));
    expect(choice(N, "a4")).toEqual([argmax([circ(12), circ(11), 36])]);
    expect(range(1, 500).filter((d) => H(d * PI * 5) === 942)).toEqual([num(N, "a5")]);
    expect(num(N, "d1")).toBe(circ(8));
    expect(num(N, "d2")).toBe(2);
    expect(num(N, "g1-1")).toBe(minus(circ(11), circ(10)));
    expect(num(N, "g1-2")).toBe(plus(circ(10), circ(10)));
    expect(num(N, "g1-3")).toBe(minus(part(circ(12), 2), plus(part(circ(6), 2), part(circ(6), 2))));
    expect(num(N, "g2-1")).toBe(circ(2)); // 반지름 +1 m → 지름 +2 m
    expect(num(N, "g2-2")).toBe(minus(circ(22), circ(20)));
    expect(num(N, "g2-3")).toBe(H((50 * PI * 120) / 100));
    expect(num(N, "g3-1")).toBe(plus(3 * 2, circ(2))); // 곧은 부분 3 × 2 + 원 한 바퀴
    expect(num(N, "g3-2")).toBe(plus(4 * 2, circ(2)));
    expect(num(N, "g3-3")).toBe((30 + 10) / 10); // 중심이 그리는 원의 지름 ÷ 동전 지름
  });

  it("원의 넓이", () => {
    const N = "m.e6.circle.area";
    expect(num(N, "c1")).toBe(area(5));
    expect(wrong(N, "c1")).toEqual([circ(10)]);
    expect(num(N, "c2")).toBe(area(10));
    expect(wrong(N, "c2")).toEqual([circ(20)]);
    expect(num(N, "c3")).toBe(area(4));
    expect(wrong(N, "c3")).toEqual([area(8)]);
    expect(num(N, "p1")).toBe(part(circ(8), 2));
    expect(num(N, "p2")).toBe(area(5));
    expect(wrong(N, "p2")).toEqual([area(10)]);
    expect(num(N, "r1")).toBe(area(20));
    expect(num(N, "r2")).toBe(area(15));
    expect(wrong(N, "r2")).toEqual([area(30)]);
    expect(num(N, "r3")).toBe(H(9 * 310));
    expect(num(N, "a1")).toBe(area(9));
    expect(range(1, 50).filter((x) => area(x) === 28.26)).toEqual([num(N, "a2")]);
    expect(num(N, "a3")).toBe(part(area(6), 2));
    const r4 = range(1, 100).find((d) => circ(d) === 25.12)! / 2;
    expect(choice(N, "a4")).toEqual([argmax([area(5), H(4.5 * 4.5 * PI), area(r4)])]);
    expect(num(N, "a5")).toBe(area(5));
    expect(num(N, "d1")).toBe(area(2) / area(1));
    expect(num(N, "d2")).toBe(part(area(10), 4));
    expect(num(N, "g1-1")).toBe(minus(area(6), area(3)));
    const r = range(1, 50).find((x) => area(x) === 314)!;
    expect(num(N, "g1-2")).toBe(circ(2 * r));
    expect(range(1, 100).filter((x) => circ(2 * x) === area(x))).toEqual([num(N, "g1-3")]);
    expect(num(N, "g2-1")).toBe(minus(area(10), plus(area(5), area(5))));
    expect(num(N, "g2-2")).toBe(plus(area(1), area(2), area(3)));
    expect(num(N, "g2-3")).toBe(minus(area(11), area(10)));
    expect(num(N, "g3-1")).toBe(minus(100, plus(...Array(4).fill(part(area(5), 4)))));
    expect(num(N, "g3-2")).toBe(minus(area(3), area(2)));
    expect(num(N, "g3-3")).toBe((10 * 10) / 2); // 대각선이 지름 10 인 정사각형
  });

  it("원을 이용한 여러 가지 넓이", () => {
    const N = "m.e6.circle.composite";
    expect(num(N, "c1")).toBe(part(area(4), 2));
    expect(num(N, "c2")).toBe(part(area(6), 4));
    expect(num(N, "c3")).toBe(minus(area(5), area(3)));
    expect(wrong(N, "c3")).toEqual([area(5 - 3)]);
    expect(num(N, "p1")).toBe(minus(64, area(4)));
    expect(num(N, "p2")).toBe(minus(area(10), area(7)));
    expect(wrong(N, "p2")).toEqual([area(10 - 7)]);
    expect(num(N, "r1")).toBe(plus(100 * 60, area(30)));
    expect(num(N, "r2")).toBe(plus(200, circ(60)));
    expect(num(N, "r3")).toBe(minus(area(25), area(20)));
    expect(wrong(N, "r3")).toEqual([area(5)]);
    expect(num(N, "a1")).toBe(minus(400, part(area(20), 4)));
    expect(num(N, "a2")).toBe(plus(part(circ(12), 2), 12));
    expect(num(N, "a3")).toBe(minus(area(5), plus(H(2.5 * 2.5 * PI), H(2.5 * 2.5 * PI))));
    expect(choice(N, "a4")).toEqual([argmax([area(4), part(area(6), 2), part(area(8), 4)])]);
    expect(num(N, "a5")).toBe(minus(area(7), area(5)));
    expect(wrong(N, "a5")).toEqual([area(2)]);
    expect(num(N, "d1")).toBe(minus(plus(part(area(10), 4), part(area(10), 4)), 100));
    expect(num(N, "d2")).toBe(minus(144, H(4 * 9 * PI)));
    expect(num(N, "g1-1")).toBe(minus(plus(part(area(4), 4), part(area(4), 4)), 16));
    expect(num(N, "g1-2")).toBe(minus(area(10), (20 * 20) / 2));
    expect(num(N, "g1-3")).toBe(minus(part(area(6), 2), area(3)));
    expect(num(N, "g2-1")).toBe(plus(2 * 100 * 5, minus(area(35), area(30))));
    expect(num(N, "g2-2")).toBe(part(area(6), 6));
    expect(num(N, "g2-3")).toBe(minus(H(4 * 36 * PI / 2), 144));
    // 히포크라테스의 초승달: 작은 반원 둘 + 삼각형 − 큰 반원
    expect(num(N, "g3-1")).toBe(minus(plus(part(area(3), 2), part(area(4), 2), 24), part(area(5), 2)));
    expect(num(N, "g3-2")).toBe(H(50 * PI)); // 안쪽 원: 반지름 × 반지름 = 200 ÷ 4
    // 원이 닿지 못한 곳: 가운데 2 × 2 정사각형 + 네 모서리 (2 × 2 − 1/4 원)
    expect(num(N, "g3-3")).toBe(minus(minus(100, 4), H(4 * (400 - PI))));
  });
});

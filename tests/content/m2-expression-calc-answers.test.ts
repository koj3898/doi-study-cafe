import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

const ids = ["m.m2.expr.exponent", "m.m2.expr.monomial", "m.m2.expr.polynomial", "m.m2.expr.mixed"];
const nodes = Object.fromEntries(ids.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (node: ConceptNode): Problem[] => [...Object.values(node.stages).flatMap((s) => s.problems), ...(node.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
const num = (node: string, id: string) => {
  const answer = all(nodes[node]).find((p) => p.id === id)?.answer;
  if (answer?.kind !== "number") throw new Error(`${node} ${id} number 아님`);
  return answer.value;
};

describe("T52 지수법칙", () => {
  const N = ids[0];
  it("지수의 합·차·곱으로 정답을 다시 계산한다", () => {
    expect(num(N, "c1")).toBe(3 + 4);
    expect(num(N, "c2")).toBe(8 - 5);
    expect(num(N, "c3")).toBe(2 * 3);
    expect(num(N, "a4")).toBe(2 ** 3 * 4 ** 2);
    expect(num(N, "d1")).toBe((2 ** 2) ** 3 / 2 ** 4);
    expect(num(N, "g3-3")).toBe(3 + 2 * 2 + 3);
  });
});

describe("T52 단항식의 곱셈과 나눗셈", () => {
  const N = ids[1];
  it("계수와 지수를 분리해 정답을 다시 계산한다", () => {
    expect(num(N, "c1")).toBe(3 * 4);
    expect(num(N, "c2")).toBe(12 / 3);
    expect(num(N, "c3")).toBe((-2) ** 3);
    expect(num(N, "r1")).toBe(2 * 3 * 2 ** 3);
    expect(num(N, "a1")).toBe(4 * -2);
    expect(num(N, "g3-3")).toBe(2 + 3 - 1);
  });
});

describe("T52 다항식의 덧셈과 뺄셈", () => {
  const N = ids[2];
  it("동류항의 계수와 대입값을 다시 계산한다", () => {
    expect(num(N, "c1")).toBe(3 + 5);
    expect(num(N, "c2")).toBe(7 - 2);
    expect(num(N, "r1")).toBe((3 * 2 + 4) + (2 * 2 - 1));
    expect(num(N, "a1")).toBe(4 - 1);
    expect(num(N, "d1")).toBe(3);
    expect(num(N, "g3-3")).toBe(4);
  });
});

describe("T52 혼합 계산", () => {
  const N = ids[3];
  it("분배법칙과 대입으로 정답을 다시 계산한다", () => {
    expect(num(N, "c1")).toBe(2 * 4);
    expect(num(N, "c2")).toBe(6 / 3);
    expect(num(N, "r1")).toBe(2 * 3 * (3 + 1));
    expect(num(N, "r3")).toBe(-2 * -1 * (3 * -1 - 4));
    expect(num(N, "a1")).toBe(3 * 2 - 4);
    expect(num(N, "g3-3")).toBe(4);
  });
});

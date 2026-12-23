import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/** T272 분수와 소수의 크기 비교: 소수로 바꿔 다시 비교해 정답을 확인한다. */
const node = loadNode("m.e5.frac.compare");
const find = (id: string): Problem => {
  for (const s of stagesOf(node)) {
    const p = stageOf(node, s).problems.find((x) => x.id === id);
    if (p) return p;
  }
  throw new Error(`${id} 없음`);
};
const choice = (id: string) => {
  const a = find(id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a;
};
/** "3/5" 같은 분수 글이나 "0.65" 같은 소수 글을 수로 */
const toNumber = (s: string) => {
  const [a, b] = s.split("/").map(Number);
  return b === undefined ? a : a / b;
};

describe("분수와 소수의 크기 비교", () => {
  it("우유 0.8 L 와 3/4 L", () => {
    const a = choice("r1");
    expect(a.correct.map((i) => a.options[i])).toEqual([0.8 > 3 / 4 ? "민지" : "준호"]);
  });

  it("비교 방법", () => {
    const a = choice("a2");
    expect(a.correct.map((i) => a.options[i])).toEqual(["분수를 소수로 바꾸거나 소수를 분수로 바꾸어 같은 꼴로 만든 뒤 비교한다"]);
  });

  it("3/5, 0.65, 5/8 중 가장 큰 수", () => {
    const a = choice("a5");
    const values = a.options.map(toNumber);
    expect(a.correct).toEqual([values.indexOf(Math.max(...values))]);
  });
});

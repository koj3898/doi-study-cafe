import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";

describe("T268 중3 사분위수와 상자그림", () => {
  const node = loadNode("m.m3.stat.boxplot");

  it("9수04-08의 다섯 수 요약·공학 도구·분포 비교를 다룬다", () => {
    expect(node.summary).toContain("상자그림");
    expect(node.stages.concept.intro.some((block) => block.type === "text" && block.md.includes("다섯 수 요약"))).toBe(true);
    expect(node.stages.reallife.intro.some((block) => block.type === "text" && block.md.includes("스프레드시트"))).toBe(true);
    expect(node.stages.apply.intro.some((block) => block.type === "text" && block.md.includes("두 상자그림"))).toBe(true);
  });

  it("5단계 문제 수와 선수 관계가 계획과 같다", () => {
    expect(node.prerequisites).toEqual(["m.m3.stat.representative", "m.m3.stat.compare"]);
    expect(Object.fromEntries(Object.entries(node.stages).map(([stage, data]) => [stage, data.problems.length]))).toEqual({
      concept: 3,
      principle: 3,
      reallife: 3,
      apply: 5,
      deepen: 2,
    });
  });

  it("대푯값과 산포도 단원 평가 3회에 상자그림 문항이 있다", () => {
    const test = loadUnitTest("m.m3.ut.dispersion");
    expect(test?.nodes).toContain(node.id);
    for (const round of test?.rounds ?? []) {
      expect(round.problems.some((problem) => /사분위|가운데 50%/.test(problem.prompt)), `round ${round.round}`).toBe(true);
    }
  });
});

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";

const LIFE_CONTEXT = /사과|배 |연필|공책|초콜릿|사탕|버스|벽|타일|톱니바퀴|카드/;

describe("T269 9수01-02 최대공약수·최소공배수 적용 범위", () => {
  const node = loadNode("m.m1.prime.gcd-lcm");

  it("정규 실생활·응용 단계는 계산과 수의 관계만 다룬다", () => {
    for (const stage of [node.stages.reallife, node.stages.apply]) {
      for (const problem of stage.problems) expect(problem.prompt, problem.id).not.toMatch(LIFE_CONTEXT);
    }
  });

  it("생활 활용은 교육과정 밖 선택 심화로 명시한다", () => {
    expect(node.stages.deepen.intro.some((block) => block.type === "text" && block.md.includes("정규 범위가 아닌 선택 심화"))).toBe(true);
    expect(node.stages.deepen.problems.some((problem) => LIFE_CONTEXT.test(problem.prompt))).toBe(true);
  });

  it("단원 평가의 기본·응용 수준에는 생활 활용 문제가 없다", () => {
    const test = loadUnitTest("m.m1.ut.prime");
    const core = test?.rounds.flatMap((round) => round.problems).filter((problem) => problem.level === "basic" || problem.level === "apply") ?? [];
    for (const problem of core) expect(problem.prompt, problem.id).not.toMatch(LIFE_CONTEXT);
  });
});

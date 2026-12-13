import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { loadNode } from "@/lib/content/loader";

describe("스스로 확인 항목의 수식", () => {
  it("rubric 의 $\\frac{}{}$ 를 KaTeX 로 그린다 (m.m1.circle.measure p3)", () => {
    const node = loadNode("m.m1.circle.measure");
    const problem = Object.values(node.stages).flatMap((s) => s.problems).find((p) => p.id === "p3");
    if (!problem || problem.answer.kind !== "self-check") throw new Error("p3 self-check 없음");
    expect(problem.answer.rubric.some((r) => r.includes("\\frac"))).toBe(true);
    const html = renderToStaticMarkup(createElement(AnswerInput, { problem, disabled: false, onChange: () => {} }));
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("$\\frac");
  });
});

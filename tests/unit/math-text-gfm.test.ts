import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MathText } from "@/components/ui/MathText";

const render = (md: string) => renderToStaticMarkup(createElement(MathText, { md }));

describe("MathText 표·취소선 (T264, remark-gfm)", () => {
  it("마크다운 표를 표로 그린다", () => {
    const html = render("| 낱말 | 뜻 |\n| --- | --- |\n| apple | 사과 |\n| $\\frac{1}{2}$ | 절반 |");
    expect(html).toContain('data-testid="md-table"');
    expect(html).toContain("<th");
    expect(html).toContain(">apple</td>");
    expect(html).not.toContain("| --- |");
    // 표 칸 안의 수식도 KaTeX 로 그린다
    expect(html).toContain('class="katex"');
  });

  it("물결표 두 개는 취소선, 하나는 글자 그대로 (\"~하다\" 같은 한글 글)", () => {
    expect(render("틀린 문장: ~~made us to practice~~")).toContain("<del>made us to practice</del>");
    const one = render("I believe that ~ 처럼 쓰고, ~하기 위해 라고 읽어.");
    expect(one).not.toContain("<del>");
    expect(one).toContain("I believe that ~ 처럼");
  });

  it("링크는 밖으로 나가지 않게 글자로만 보여 준다", () => {
    const html = render("[사전](https://example.com) 과 www.example.com");
    expect(html).not.toContain("<a");
    expect(html).toContain("사전");
  });

  it("수식은 그대로 그린다", () => {
    expect(render("$x^2$")).toContain('class="katex"');
  });
});

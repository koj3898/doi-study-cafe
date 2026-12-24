import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import katex from "katex";
import { describe, expect, it } from "vitest";

/**
 * T302 고등 수학 수식 표시: MathText 가 쓰는 KaTeX 로 그릴 때 오류가 없는지 본다.
 * 화면은 throwOnError: false 라 잘못된 식이 빨간 글자로 보이므로, 여기서는 throwOnError: true 로 미리 잡는다.
 */
const render = (tex: string, display = false) =>
  katex.renderToString(display ? tex : `\\displaystyle ${tex}`, { displayMode: display, throwOnError: true });

/** 고등 수학 단원에서 쓰는 기호 (지수·로그·삼각함수·극한·미분·적분·시그마·행렬·순열·조합·집합·명제) */
const SAMPLES = [
  "x^{10} - 1",
  "\\sqrt[3]{8} = 2",
  "a^{\\frac{2}{3}}",
  "\\log_{2} 8 = 3",
  "\\log 1000",
  "\\sin^2 \\theta + \\cos^2 \\theta = 1",
  "\\tan \\frac{\\pi}{4}",
  "\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}",
  "\\lim_{x \\to \\infty} \\frac{1}{x} = 0",
  "f'(x) = 3x^2",
  "\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}",
  "\\int_{0}^{1} (3x^2 + 1)\\,dx",
  "\\int f(x)\\,dx = F(x) + C",
  "\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}",
  "{}_{5}\\mathrm{P}_{2} = 20",
  "{}_{5}\\mathrm{C}_{2} = 10",
  "{}_{3}\\mathrm{H}_{2}",
  "A \\cap B, \\; A \\cup B, \\; A^{C}, \\; A \\subset B",
  "p \\Rightarrow q, \\; \\sim p",
  "i^2 = -1, \\; \\overline{z}",
  "|x - 3| < 2",
  "P(A \\mid B)",
  "\\mathrm{E}(X), \\; \\mathrm{V}(X), \\; \\sigma(X)",
  "\\overline{X}",
];

function* jsonFiles(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* jsonFiles(p);
    else if (f.endsWith(".json")) yield p;
  }
}

/** JSON 안의 모든 글에서 $...$ 와 $$...$$ 를 꺼낸다 */
function texIn(value: unknown, out: string[]) {
  if (typeof value === "string") {
    for (const m of value.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) out.push(m[1] ?? m[2]!);
  } else if (Array.isArray(value)) value.forEach((v) => texIn(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => texIn(v, out));
}

describe("T302 고등 수학 수식 표시 (KaTeX)", () => {
  it.each(SAMPLES)("%s", (tex) => {
    expect(() => render(tex)).not.toThrow();
  });

  it("고등 수학 콘텐츠의 모든 수식이 오류 없이 그려진다", () => {
    const root = join(process.cwd(), "content/math/high");
    const bad: string[] = [];
    let count = 0;
    for (const file of jsonFiles(root)) {
      const tex: string[] = [];
      texIn(JSON.parse(readFileSync(file, "utf8")), tex);
      for (const t of tex) {
        count++;
        try {
          render(t);
        } catch (e) {
          bad.push(`${file.replace(root, "")}: ${t} (${(e as Error).message})`);
        }
      }
    }
    expect(bad).toEqual([]);
    expect(count).toBeGreaterThan(0);
  });
});

import { expect, test } from "@playwright/test";
import { startFromBeginning } from "./helpers";

// 1024px 가로 태블릿(2단 학습 화면)에서도 좌표평면 글자가 18px 이상으로 보여야 한다 (AGENTS.md 5절, T44 Codex P1).
test.use({ viewport: { width: 1024, height: 768 } });

test("좌표평면 글자는 1024px 학습 화면에서도 18px 이상 (T44)", async ({ page }) => {
  await page.goto("/learn/m.m1.coord.graph");
  await startFromBeginning(page);
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  const svg = page.getByTestId("coord-plane").first();
  await expect(svg).toBeVisible();
  const px = await svg.evaluate((el) => {
    const s = el as SVGSVGElement;
    const vbw = s.viewBox.baseVal.width;
    const font = Math.min(...[...s.querySelectorAll("text")].map((t) => Number(t.getAttribute("font-size"))).filter((n) => n > 0));
    return (font * s.getBoundingClientRect().width) / vbw;
  });
  expect(px).toBeGreaterThanOrEqual(18);
});

import { expect, test } from "@playwright/test";

test("UI 견본: 분수 입력과 피드백", async ({ page }) => {
  await page.goto("/dev/ui");
  await page.getByRole("button", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: /^분모/ }).click();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await expect(page.getByText("입력값: 3/4")).toBeVisible();
});

test("UI 견본: 터치 대상은 48px 이상", async ({ page }) => {
  await page.goto("/dev/ui");
  const sizes = await page.locator("main button:visible").evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { label: el.getAttribute("aria-label") ?? el.textContent, w: r.width, h: r.height };
    }),
  );
  for (const s of sizes) {
    expect(s.w, `${s.label} 너비`).toBeGreaterThanOrEqual(48);
    expect(s.h, `${s.label} 높이`).toBeGreaterThanOrEqual(48);
  }
});

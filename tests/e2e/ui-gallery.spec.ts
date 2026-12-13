import { expect, test } from "@playwright/test";

test("UI 견본: 분수 입력과 피드백", async ({ page }) => {
  await page.goto("/dev/ui");
  await page.getByRole("button", { name: "3", exact: true }).first().click();
  await page.getByRole("button", { name: /^분모/ }).first().click();
  await page.getByRole("button", { name: "4", exact: true }).first().click();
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

test("UI 견본: 부호 버튼으로 음수 답을 쓴다 (T41)", async ({ page }) => {
  await page.goto("/dev/ui");
  const n = page.getByTestId("signed-number");
  await n.getByRole("textbox", { name: "답" }).fill("3");
  await expect(n.getByText("입력값: 3")).toBeVisible();
  await n.getByRole("button", { name: /^부호/ }).click();
  await expect(n.getByText("입력값: -3")).toBeVisible();
  const f = page.getByTestId("signed-fraction");
  await f.getByRole("button", { name: /^부호/ }).click();
  await f.getByRole("button", { name: "3", exact: true }).click();
  await f.getByRole("button", { name: /^분모/ }).click();
  await f.getByRole("button", { name: "4", exact: true }).click();
  await expect(f.getByText("입력값: -3/4")).toBeVisible();
  await page.screenshot({ path: "test-results/signed-input.png", fullPage: false });
});

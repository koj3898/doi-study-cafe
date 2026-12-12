import { expect, test } from "@playwright/test";

test("첫 화면에 제목이 보인다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "DOI STUDY CAFE" })).toBeVisible();
});

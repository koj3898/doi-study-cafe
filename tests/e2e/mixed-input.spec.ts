import { expect, test, type Page } from "@playwright/test";
import { startFromBeginning } from "./helpers";

/** 대분수 입력 (T14 §4): 자연수 칸이 있고, 분수 부분이 분모 이상이면 대분수로 다시 쓰게 안내한다 */
async function typeSlot(page: Page, slot: "자연수" | "분자" | "분모", digits: string) {
  await page.getByRole("button", { name: new RegExp(`^${slot}`) }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "지우기" }).click();
  for (const ch of digits) await page.getByRole("button", { name: ch, exact: true }).click();
}

test("대분수 덧셈: 자연수 칸에 쓰고, 분수 부분이 크면 안내", async ({ page }) => {
  await page.goto("/learn/m.e5.frac.add-mixed");
  await startFromBeginning(page);
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  await expect(page.getByLabel("대분수 입력")).toBeVisible();

  // 1과 1/4 + 2와 1/3: 2와 19/12 처럼 분수 부분이 크면 다시 쓰기 안내
  await typeSlot(page, "자연수", "2");
  await typeSlot(page, "분자", "19");
  await typeSlot(page, "분모", "12");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByRole("status")).toContainText("대분수로 바르게 써 볼까?");

  await typeSlot(page, "자연수", "3");
  await typeSlot(page, "분자", "7");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByRole("status")).toContainText("맞았어!");
});

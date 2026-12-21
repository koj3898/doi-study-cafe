import { expect, test } from "@playwright/test";

test("가상 펜팔: 개인정보 안내를 보고 영어 편지를 보내면 준비된 답장이 열린다 (T251)", async ({ page }) => {
  await page.goto("/dev/english-penpal");
  await expect(page.getByRole("heading", { name: /가상 펜팔 Milo/ })).toBeVisible();
  await expect(page.getByText(/전체 이름, 학교, 주소, 사진, 연락처/)).toBeVisible();
  await page.getByLabel("영어 편지").fill("Hi! You can call me Star. I like music and drawing.");
  await page.getByRole("button", { name: /편지 보내기/ }).click();
  await expect(page.getByTestId("penpal-reply")).toContainText("That sounds fun!");
});

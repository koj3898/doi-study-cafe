import { expect, test } from "@playwright/test";

test("개발 경로에서 고른 상황을 연다 (T246)", async ({ page }) => {
  await page.goto("/dev/english-dialogue");
  await page.getByRole("link", { name: /도서관 찾기/ }).click();

  await expect(page).toHaveURL(/id=en\.dialogue\.e5\.directions/);
  await expect(page.getByRole("heading", { name: "도서관 찾기" })).toBeVisible();
});

test("상황 영어 대화: 세 차례 자연스러운 답을 고르고 따라 말한다 (T246)", async ({ page }) => {
  await page.goto("/dev/english-dialogue");
  await expect(page.getByRole("heading", { name: /상황 영어 대화/ })).toBeVisible();
  await page.getByRole("button", { name: /대화 시작/ }).click();

  for (const answer of ["I'd like a sandwich, please.", "Yes, apple juice, please.", "Thank you!"]) {
    await page.getByRole("button", { name: answer, exact: true }).click();
    await expect(page.getByText("자연스러운 대답이야!")).toBeVisible();
    await page.getByRole("button", { name: /다음 대화|따라 말하기/ }).click();
  }

  await expect(page.getByTestId("dialogue-speaking")).toContainText("I'd like a sandwich and apple juice, please.");
  await expect(page.getByTestId("speak-answer")).toBeVisible();
  await expect(page.getByText("녹음은 이 기기에서만 들어 보고, 어디에도 저장하지 않아요.")).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("수학·과학을 영어로: 용어를 듣고 수학 개념 한 문제를 푼다 (T248)", async ({ page }) => {
  await page.goto("/dev/english-stem");
  await expect(page.getByRole("heading", { name: "수학·과학을 영어로" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Equivalent Fractions", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /한 문제 확인하기/ }).click();
  await page.getByRole("button", { name: "two fourths", exact: true }).click();
  await expect(page.getByText("개념을 영어로도 잘 찾았어!")).toBeVisible();
  await page.getByRole("button", { name: "마무리" }).click();
  await expect(page.getByTestId("stem-complete")).toContainText("크기가 같은 분수");
});

test("수학·과학을 영어로: 학년과 과목을 바꾸면 해당 미니 수업을 연다 (T248)", async ({ page }) => {
  await page.goto("/dev/english-stem");
  await page.getByRole("link", { name: "중2" }).click();
  await expect(page).toHaveURL(/level=m2&subject=math/);
  await page.getByRole("link", { name: /과학/ }).click();
  await expect(page).toHaveURL(/level=m2&subject=science/);
  await expect(page.getByRole("heading", { name: "Inside an Atom", exact: true })).toBeVisible();
  await expect(page.getByText("원자의 구조")).toBeVisible();
});

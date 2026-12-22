import { expect, test } from "@playwright/test";

test("한 줄 영어 일기: 개인정보 안내 뒤 문장을 쓰고 스스로 살펴본다 (T247)", async ({ page }) => {
  await page.goto("/dev/english-diary?level=m1");
  await expect(page.getByRole("heading", { name: "한 줄 영어 일기" })).toBeVisible();
  await expect(page.getByText(/전체 이름, 학교, 주소, 사진, 연락처/)).toBeVisible();
  await expect(page.getByText(/서버·AI·외부로 보내거나 저장하지 않아요/)).toBeVisible();
  await page.getByLabel("오늘의 한 줄").fill("I am thankful for my book because it was interesting.");
  await page.getByRole("button", { name: /내 문장 살펴보기/ }).click();
  await expect(page.getByTestId("diary-review")).toContainText("I am thankful for my book");
  await expect(page.getByText(/첫 글자를 큰 글자로/)).toBeVisible();
  await expect(page.getByText(/문장 끝 표시/)).toBeVisible();
});

test("한 줄 영어 일기: 학년을 바꾸면 도움과 입력을 새로 시작한다 (T247)", async ({ page }) => {
  await page.goto("/dev/english-diary");
  await page.getByLabel("오늘의 한 줄").fill("Today I feel very happy.");
  await page.getByRole("link", { name: "중2" }).click();
  await expect(page).toHaveURL(/level=m2/);
  await expect(page.getByLabel("오늘의 한 줄")).toHaveValue("");
  await expect(page.getByText("7낱말부터 · 점수를 매기지 않아요.")).toBeVisible();
});

test("한 줄 영어 일기: 도움 낱말도 200자 한도를 넘기지 않는다 (T247)", async ({ page }) => {
  await page.goto("/dev/english-diary");
  const diary = page.getByLabel("오늘의 한 줄");
  const full = "a".repeat(199);
  await diary.fill(full);
  await expect(page.getByLabel("낱말 도움").getByRole("button").first()).toBeDisabled();
  await expect(diary).toHaveValue(full);
});

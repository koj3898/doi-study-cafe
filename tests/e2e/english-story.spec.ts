import { expect, test } from "@playwright/test";

test("매일 3분 영어 이야기: 글자 없이 듣기 → 글자 보며 듣기 → 한 문제 → 결과 (T249)", async ({ page }) => {
  await page.goto("/dev/english-story?day=2026-12-18&level=e5");
  const intro = page.getByTestId("story-intro");
  await expect(intro.getByText("A Rainy Saturday", { exact: false })).toBeVisible();
  const start = page.getByRole("button", { name: "시작" });
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await start.click();

  // ① 글자 없이 듣기: 이야기 글이 보이지 않는다 (소리를 못 내는 기기는 글을 보여 준다)
  const listen = page.getByTestId("story-listen");
  await expect(listen).toBeVisible();
  await expect(page.getByTestId("story-text")).toHaveCount(0);
  await page.getByRole("button", { name: "글자 보며 듣기" }).click();

  // ② 글자 보며 듣기: 이야기와 단어 상자가 보인다
  await expect(page.getByTestId("story-text").getByText("Let's make pancakes!", { exact: false })).toBeVisible();
  await expect(page.getByRole("list", { name: "단어 상자" }).getByText("밀가루")).toBeVisible();
  await page.getByRole("button", { name: "문제 풀기" }).click();

  // 한 문제: 일부러 틀린 보기를 고르면 부정 문구 없이 정답과 풀이를 보여 준다
  const q = page.getByTestId("story-question");
  await q.getByRole("radio", { name: "pizza" }).click();
  await page.getByRole("button", { name: "다 풀었어" }).click();
  const result = page.getByTestId("story-result");
  await expect(result.getByText("정답을 같이 볼까?", { exact: false })).toBeVisible();
  await expect(result.getByText("pancakes", { exact: true })).toBeVisible();
});

test("매일 3분 영어 이야기: 다른 학년 이야기로 바꾸고 맞히면 축하한다 (T249)", async ({ page }) => {
  await page.goto("/dev/english-story?day=2026-12-18&level=e5");
  await page.getByRole("navigation", { name: "이야기 학년" }).getByRole("link", { name: "중1" }).click();
  await expect(page.getByTestId("story-intro").getByText("The Beach Clean-up", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "시작" }).click();
  await page.getByRole("button", { name: "글자 보며 듣기" }).click();
  await page.getByRole("button", { name: "문제 풀기" }).click();
  await page.getByTestId("story-question").getByRole("radio", { name: "Many people came to clean the beach." }).click();
  await page.getByRole("button", { name: "다 풀었어" }).click();
  await expect(page.getByTestId("story-result").getByText("맞았어!", { exact: false })).toBeVisible();
});

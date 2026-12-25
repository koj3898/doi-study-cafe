import { expect, test, type Page } from "@playwright/test";

// T339: cacheComponents 는 떠난 화면을 숨겨 두었다가 돌아오면 상태 그대로 보여 준다.
// 학습 전에 열어 둔 개념 시트가 돌아왔을 때 예전 숙달도·자물쇠를 그대로 보이면 안 되고,
// 같은 개념을 다시 열면 지난번 학습 화면이 아니라 처음부터 보여야 한다.

async function startFromSheet(page: Page) {
  const map = page.getByRole("region", { name: "개념 지도" });
  await map.getByRole("button", { name: /^약수:/ }).click();
  await page.getByRole("dialog", { name: "약수" }).getByRole("link", { name: /시작하기/ }).click();
  await expect(page).toHaveURL(/\/learn\/m\.e5\.divisor\.meaning$/);
}

async function leaveToProgress(page: Page) {
  // 확인 문제 제안을 넘기고 개념부터 시작한 뒤, 나가기 → 홈 → 이동 막대의 나의 진도
  await page.getByRole("button", { name: "처음부터 할래" }).click();
  await expect(page.getByRole("heading", { name: /약수 · 개념/ })).toBeVisible();
  await page.getByRole("link", { name: "나가기" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("navigation", { name: "이동" }).getByRole("link", { name: /나의 진도/ }).click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByRole("heading", { name: /나의 진도/ })).toBeVisible();
}

test("나의 진도: 시트에서 학습을 시작했다 돌아오면 예전 시트가 떠 있지 않다", async ({ page }) => {
  await page.goto("/progress");
  await startFromSheet(page);
  await leaveToProgress(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("학습 화면: 같은 개념을 링크로 다시 열면 처음부터 보인다", async ({ page }) => {
  await page.goto("/progress");
  await startFromSheet(page);
  await expect(page.getByRole("button", { name: /확인 문제 풀기/ })).toBeVisible();
  await leaveToProgress(page);
  await startFromSheet(page);
  // 지난번에 고른 "처음부터 할래" 다음 화면이 남아 있지 않고, 들어올 때의 첫 화면이 다시 보인다
  await expect(page.getByRole("button", { name: /확인 문제 풀기/ })).toBeVisible();
});

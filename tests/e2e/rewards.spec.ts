import { expect, test } from "@playwright/test";

test("홈에 레벨과 쓸 수 있는 포인트가 보이고 보상 가게로 간다", async ({ page }) => {
  await page.goto("/dev/home/learning");
  await expect(page.getByText("레벨 2 · 씨앗")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "다음 레벨까지" })).toBeVisible();
  await expect(page.getByRole("link", { name: /보상 가게/ })).toHaveAttribute("href", "/rewards");
});

test("보상 가게: 포인트가 모자라면 신청 대신 남은 점수를 보여 준다", async ({ page }) => {
  await page.goto("/dev/rewards");
  const shop = page.getByRole("region", { name: "보상" });
  await expect(shop.getByRole("button", { name: "신청하기" })).toHaveCount(2);
  await expect(shop.getByRole("button", { name: "2580점 더 모으자" })).toBeDisabled();
  await expect(page.getByText("보호자 확인 기다리는 중")).toBeVisible();
  const badges = page.getByRole("region", { name: "배지" });
  for (const title of ["첫 완주", "영어 1,000단어", "영어 10,000단어", "영어 50,000단어"]) {
    await expect(badges.getByRole("listitem").filter({ hasText: title })).toHaveCount(1);
  }
});

test("노드 완료 뒤 받은 포인트와 레벨 업, 새 배지를 보여 준다", async ({ page }) => {
  await page.goto("/dev/reward-summary");
  await expect(page.getByRole("heading", { name: /레벨 업! 레벨 3/ })).toBeVisible();
  await expect(page.getByText("+288점")).toBeVisible();
  await expect(page.getByText("스스로 맞힌 문제 ×9")).toBeVisible();
  await expect(page.getByText("새 배지: 첫 완주")).toBeVisible();
  await page.getByRole("button", { name: /홈으로/ }).click();
  await expect(page).toHaveURL("/");
});

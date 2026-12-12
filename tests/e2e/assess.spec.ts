import { expect, test } from "@playwright/test";

test("나의 진도에 학습 레벨과 다음 목표가 보인다 (기록 없음 = 알아보는 중)", async ({ page }) => {
  await page.goto("/progress");
  const levels = page.getByRole("region", { name: "학습 레벨" });
  await expect(levels.getByText("알아보는 중").first()).toBeVisible();
  await expect(levels.getByText("🎯 문제를 10개 더 풀면 나의 학습 레벨을 알 수 있어!")).toBeVisible();
});

test("학습 레벨이 오르면 홈에서 축하한다", async ({ page }) => {
  await page.goto("/dev/home/review?levelup=1");
  await expect(page.getByRole("region", { name: "학습 레벨 올라감" })).toContainText("🔍 심화 단계로 올라왔어!");
});

test("보호자 주간 리포트: 6개 항목과 설정", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/dev/report");
  for (const name of ["이번 주 요약", "학습 레벨", "강점", "보완할 점", "자동 조정 기록", "다음 주 추천", "조정 설정"]) {
    await expect(page.getByRole("region", { name })).toBeVisible();
  }
  await expect(page.getByRole("img", { name: /전체 4주 추이/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "보완할 점" })).toContainText("분모와 분자에서 같은 수를 빼면 크기가 같다고 생각함 (2번)");
  await expect(page.getByRole("button", { name: "되돌리기" })).toBeVisible();
  await expect(page.getByLabel("학습 레벨 지정")).toBeVisible();
});

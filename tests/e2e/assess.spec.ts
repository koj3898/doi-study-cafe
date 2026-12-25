import { expect, test } from "@playwright/test";

test("나의 진도에 학습 레벨과 다음 목표가 보인다 (기록 없음 = 알아보는 중)", async ({ page }) => {
  await page.goto("/progress");
  const levels = page.getByRole("region", { name: "학습 레벨" });
  await expect(levels.getByText("알아보는 중").first()).toBeVisible();
  await expect(levels.getByText("🎯 문제를 10개 더 풀면 나의 학습 레벨을 알 수 있어!")).toBeVisible();
});

test("학습 레벨은 고른 과목의 영역과 5단계 뜻을 보여 준다 (T411)", async ({ page }) => {
  await page.goto("/progress?subject=science&school=elementary");
  const levels = page.getByRole("region", { name: "학습 레벨" });
  await expect(levels).toContainText("🔬 초등 과학");
  await expect(levels).toContainText("운동과 에너지");
  await expect(levels).not.toContainText("수와 연산");
  await levels.getByText("📖 단계 뜻 보기").click();
  const guide = levels.getByRole("list", { name: "학습 레벨 단계 뜻" });
  await expect(guide.getByRole("listitem")).toHaveCount(5);
  await expect(guide).toContainText("5단계 최고 도전");
});

test("휴대폰 폭에서도 이번 주 요일 7칸이 카드 안에 들어간다 (T411)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/progress");
  const week = page.getByRole("region", { name: "이번 주" });
  const card = await week.boundingBox();
  const sunday = await week.getByRole("listitem").last().boundingBox();
  expect(card && sunday && sunday.x + sunday.width <= card.x + card.width).toBe(true);
});

test("학습 레벨이 오르면 홈에서 축하한다", async ({ page }) => {
  await page.goto("/dev/home/review?levelup=1");
  await expect(page.getByRole("region", { name: "학습 레벨 올라감" })).toContainText("🧩 3단계 생각 넓히기에 올라왔어!");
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

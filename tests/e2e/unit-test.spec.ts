import { expect, test } from "@playwright/test";

test("단원 평가: 푸는 동안 정답을 알려 주지 않고, 제출하면 점수·수준별 결과·정답과 풀이", async ({ page }) => {
  await page.goto("/dev/unit-test");
  await expect(page.getByText("답한 문제 0 / 25")).toBeVisible();
  await expect(page.getByText("🌱 기본").and(page.locator(":visible"))).toBeVisible();

  // 1번: 48 − 19 + 23 = 52 (맞음). 입력이 화면에 붙을 때까지 다시 시도
  const answer = page.getByRole("textbox", { name: "답" }).and(page.locator(":visible"));
  await expect(async () => {
    await answer.fill("");
    await answer.fill("52");
    await expect(page.getByText("답한 문제 1 / 25")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByText(/맞았|아깝다|다시 해 볼까/)).toHaveCount(0);

  // 2번: 72 − (25 + 18) = 29 → 일부러 다르게
  await page.getByRole("button", { name: /다음 문제/ }).click();
  await page.getByRole("textbox", { name: "답" }).and(page.locator(":visible")).fill("30");
  await expect(page.getByText("답한 문제 2 / 25")).toBeVisible();

  // 1번으로 돌아가도 적은 답이 그대로 남는다
  const nav = page.getByRole("navigation", { name: "문제 번호" });
  await nav.getByRole("button", { name: "1번 (답함)" }).click();
  await expect(page.getByRole("textbox", { name: "답" }).and(page.locator(":visible"))).toHaveValue("52");
  await nav.getByRole("button", { name: "2번 (답함)" }).click();
  await expect(page.getByRole("textbox", { name: "답" }).and(page.locator(":visible"))).toHaveValue("30");

  // 25번으로 건너뛰어 제출
  await page.getByRole("navigation", { name: "문제 번호" }).getByRole("button", { name: "25번" }).click();
  await expect(page.getByText("🌟 올림피아드").and(page.locator(":visible"))).toBeVisible();
  await page.getByRole("button", { name: /다 풀었어/ }).click();
  await expect(page.getByText("아직 23문제가 비어 있어. 이대로 제출할까?")).toBeVisible();
  await page.getByRole("button", { name: /제출/ }).click();

  await expect(page.getByRole("heading", { name: /1회 · 4점/ })).toBeVisible();
  await expect(page.getByText("25문제 중 1문제 맞힘 · 🪙 +50점")).toBeVisible();
  const levels = page.getByRole("region", { name: "수준별 결과" });
  await expect(levels.getByText("1 / 8")).toBeVisible();
  await expect(page.getByText("다시 볼 문제").first()).toBeVisible();
  await expect(page.getByText("비워 둔 문제").first()).toBeVisible();
  await expect(page.getByText("정답:").first()).toBeVisible();
  // 빨간 X 같은 부정 표시는 쓰지 않는다
  await expect(page.getByText("❌")).toHaveCount(0);
});

test("단원 평가 목록: 회차별 최고 점수, 잠긴 단원은 이유", async ({ page }) => {
  await page.goto("/dev/unit-test?list=1");
  await expect(page.getByRole("link", { name: /1회\s*최고 84점/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /2회\s*풀기/ })).toBeVisible();
  await expect(page.getByText("단원 개념을 모두 익히면 열려요. 남은 개념: 공배수와 최소공배수")).toBeVisible();
});

test("나의 진도에서 단원 평가로 간다", async ({ page }) => {
  await page.goto("/progress");
  await expect(page.getByRole("link", { name: /단원 평가/ })).toHaveAttribute("href", "/unit-test");
});

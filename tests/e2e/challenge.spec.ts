import { expect, test } from "@playwright/test";

test("단원 도전: 힌트는 3개까지, 풀이는 맞힌 뒤에만, 맞히면 다음 문제", async ({ page }) => {
  await page.goto("/dev/challenge");
  await expect(page.getByText("우리 팀이 함께 푼 단원 도전: 2 / 3")).toBeVisible();
  await expect(page.getByText("내가 푼 문제 0 / 3")).toBeVisible();
  for (let i = 1; i <= 3; i += 1) await page.getByRole("button", { name: `💡 힌트 보기 (${i}/3)` }).click();
  await expect(page.getByRole("button", { name: /힌트 보기/ })).toHaveCount(0);
  await expect(page.getByText("풀이는 맞힌 뒤에 볼 수 있어")).toBeVisible();
  await expect(page.getByText("📖 풀이")).toHaveCount(0);

  // 틀리면 다시 해 볼까
  await page.getByRole("textbox", { name: "답" }).fill("3");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("아깝다! 다시 해 볼까?")).toBeVisible();
  await expect(page.getByText("📖 풀이")).toHaveCount(0);

  await page.getByRole("textbox", { name: "답" }).fill("4");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("📖 풀이")).toBeVisible();
  await expect(page.getByText("내가 푼 문제 1 / 3")).toBeVisible();
  await page.getByRole("button", { name: /다음 문제/ }).click();
  await expect(page.getByRole("navigation", { name: "문제 고르기" }).getByRole("button", { name: /문제 2/ })).toHaveAttribute("aria-current", "step");
});

test("단원 도전: 푼 문제는 다시 들어와도 풀이와 함께 남는다", async ({ page }) => {
  await page.goto("/dev/challenge?solved=c1");
  await expect(page.getByText("내가 푼 문제 1 / 3")).toBeVisible();
  await page.getByRole("button", { name: /✅ 문제 1/ }).click();
  await expect(page.getByText("📖 풀이")).toBeVisible();
});

test("단원 도전 목록: 잠긴 단원은 이유를 보여 준다", async ({ page }) => {
  await page.goto("/dev/challenge?list=1");
  await expect(page.getByRole("link", { name: "도전하기" })).toHaveCount(1);
  await expect(page.getByText(/단원 개념을 모두 익히면 열려요/)).toBeVisible();
});

test("나의 진도에서 단원 도전으로 간다", async ({ page }) => {
  await page.goto("/progress");
  await page.getByRole("link", { name: /단원 도전/ }).click();
  await expect(page).toHaveURL(/\/challenge\?subject=math&school=elementary/);
  await expect(page.getByText(/로그인하면 단원 도전을 볼 수 있어요/)).toBeVisible();
});

test("과목과 학교급을 바꾸면 단원 도전 목록이 분리되고 준비 중인 단원만 표시된다", async ({ page }) => {
  await page.goto("/challenge?subject=math&school=elementary");
  await expect(page.getByText("약분과 통분 단원 도전")).toBeVisible();
  await page.getByRole("button", { name: "과학", exact: true }).click();
  await expect(page).toHaveURL(/subject=science&school=elementary/);
  await expect(page.getByText("약분과 통분 단원 도전")).toHaveCount(0);
  await expect(page.getByText("우리 몸의 구조와 기능 단원 도전")).toBeVisible();
  await page.getByRole("button", { name: "고등", exact: true }).click();
  await expect(page.getByRole("heading", { name: "고3", exact: true })).toBeVisible();
  await expect(page.getByText("우리 몸의 구조와 기능 단원 도전")).toHaveCount(0);
  await page.getByRole("link", { name: "나의 진도로" }).click();
  await expect(page).toHaveURL(/progress\?subject=science&school=high/);
});

test("학년·단원 번호가 실제 학습 순서에 맞고 계획 단원도 번호가 표시된다", async ({ page }) => {
  await page.goto("/challenge?subject=math&school=elementary");
  const e5 = page.getByRole("region", { name: "초5", exact: true });
  const e6 = page.getByRole("region", { name: "초6", exact: true });
  await expect(e5.getByText("초5 · 1단원", { exact: true })).toBeVisible();
  await expect(e5.getByText("초5 · 4단원", { exact: true }).locator("..").getByText("약분과 통분 단원 도전")).toBeVisible();
  await expect(e5.getByText("초5 · 5단원", { exact: true }).locator("..").getByText("분수의 덧셈과 뺄셈 단원 도전")).toBeVisible();
  await expect(e6.getByText("초6 · 7단원", { exact: true }).locator("..").getByText("분수의 나눗셈 확장 단원 도전")).toBeVisible();
  await page.goto("/challenge?subject=science&school=high");
  const h3 = page.getByRole("region", { name: "고3", exact: true });
  await expect(h3.getByText(/고3 · 1단원 · 역학과 에너지/)).toBeVisible();
  await expect(h3.getByText("힘의 합성과 포물선 운동 단원 도전")).toBeVisible();
  await expect(h3.getByText(/고등.*전체 30단원|과학 · 전체 30단원/)).toBeVisible();
});

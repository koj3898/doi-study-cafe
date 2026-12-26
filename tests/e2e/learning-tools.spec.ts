import { expect, test } from "@playwright/test";

const NODE = "m.e5.frac.simplify";

test("단계 고르기: 안 연 단계는 잠김, 지나온 단계는 눌러서 다시 시작", async ({ page }) => {
  await page.goto(`/learn/${NODE}?stage=principle`);
  await expect(page.getByRole("heading", { name: /약분 · 원리/ })).toBeVisible();
  const steps = page.getByRole("list", { name: "학습 단계" });
  await expect(steps.getByRole("button", { name: "개념 단계부터 하기" })).toBeVisible();
  await expect(steps.getByRole("button", { name: /실생활/ })).toHaveCount(0);
  await expect(steps.getByLabel("실생활 단계 (아직 잠김)")).toBeVisible();
  await steps.getByRole("button", { name: "개념 단계부터 하기" }).click();
  await expect(page.getByRole("heading", { name: /약분 · 개념/ })).toBeVisible();
  // 학습 화면에는 이동 막대가 없다
  await expect(page.getByRole("navigation", { name: "이동" })).toHaveCount(0);
});

test("나의 진도: 레벨·이번 주·개념 지도, 노드 시트에서 시작", async ({ page }) => {
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: /나의 진도/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "이번 주" })).toBeVisible();
  const map = page.getByRole("region", { name: "개념 지도" });
  await expect(map.getByText("초5 · 수와 연산")).toBeVisible();
  await map.getByRole("button", { name: /약수: 시작 전/ }).click();
  const sheet = page.getByRole("dialog", { name: "약수" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("link", { name: "개념 단계부터 하기" })).toBeVisible();
  await sheet.getByRole("link", { name: /시작하기/ }).click();
  await expect(page).toHaveURL(/\/learn\/m\.e5\.divisor\.meaning$/);
});

test("다시 풀기: 비었으면 안내, 이동 막대로 화면 이동", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.getByText("지금은 다시 풀 문제가 없어요")).toBeVisible();
  const nav = page.getByRole("navigation", { name: "이동" });
  await expect(nav.getByRole("link", { name: /다시 풀기/ })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: /나의 진도/ }).click();
  await expect(page).toHaveURL(/\/progress$/);
  await page.getByRole("navigation", { name: "이동" }).getByRole("link", { name: /홈/ }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("이동 막대 항목은 48px 이상", async ({ page }) => {
  await page.goto("/practice");
  for (const link of await page.getByRole("navigation", { name: "이동" }).getByRole("link").all()) {
    const box = await link.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
  }
});

test("다시 풀기: 과목·학교급·학년·단원 필터, 지문 포함 학습, 오늘 복습 구역 제거",async({page})=>{
  await page.goto("/dev/practice");
  await expect(page.getByRole("region",{name:"오늘 복습"})).toHaveCount(0);
  await expect(page.getByText("선택한 다시 도전 문제 2개")).toBeVisible();
  await page.getByRole("combobox",{name:"과목",exact:true}).selectOption("english");
  await page.getByRole("combobox",{name:"학교급",exact:true}).selectOption("high");
  await page.getByRole("combobox",{name:"학년",exact:true}).selectOption("h3");
  await expect(page.getByText("선택한 다시 도전 문제 1개")).toBeVisible();
  await page.getByRole("combobox",{name:"단원",exact:true}).selectOption("en.h3.ut.details");
  await expect(page.getByRole("paragraph").filter({hasText:/영어 · 고3 · 1단원/})).toBeVisible();
  await page.getByRole("button",{name:/다시 도전/}).click();
  await expect(page.getByTestId("passage")).toBeVisible();
  await expect(page.getByRole("paragraph").filter({hasText:/영어 · 고3 · 1단원/})).toBeVisible();
});

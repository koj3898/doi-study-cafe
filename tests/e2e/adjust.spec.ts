import { expect, test } from "@playwright/test";
import { startFromBeginning, typeFraction } from "./helpers";

const NODE = "/learn/m.e5.frac.simplify";

test("확인 문제 2개를 맞히면 실생활 단계부터 시작한다", async ({ page }) => {
  await page.goto(NODE);
  await page.getByRole("button", { name: /확인 문제 풀기/ }).click();
  await typeFraction(page, [3, 4]);
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  await typeFraction(page, [2, 3]);
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  await expect(page.getByRole("heading", { name: "이미 잘 알고 있네! 실생활 단계부터 해 보자." })).toBeVisible();
  await page.getByRole("button", { name: /실생활 단계 시작/ }).click();
  await expect(page.getByRole("heading", { name: /실생활/ })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("doi-study-cafe:progress:v0") ?? "{}"));
  expect(saved.stages.map((s: { stage: string }) => s.stage)).toEqual(["concept", "principle"]);
});

test("확인 문제를 틀리면 다시 풀게 하지 않고 개념부터 차근차근", async ({ page }) => {
  await page.goto(NODE);
  await page.getByRole("button", { name: /확인 문제 풀기/ }).click();
  await typeFraction(page, [6, 8]);
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("좋아, 다음으로 가 보자!")).toBeVisible();
  await page.getByRole("button", { name: /다음/ }).click();
  await typeFraction(page, [2, 3]);
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  await page.getByRole("button", { name: /개념부터 시작/ }).click();
  await expect(page.getByRole("button", { name: /문제 풀기/ })).toBeVisible();
});

test("같은 오개념이 두 번 나오면 안내 카드를 보여 준다", async ({ page }) => {
  await page.goto(NODE);
  await startFromBeginning(page);
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  await typeFraction(page, [3, 4]);
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  for (let i = 0; i < 2; i++) {
    await page.getByRole("radio", { name: /^보기 3:/ }).click();
    await page.getByRole("button", { name: /확인/ }).click();
  }
  const card = page.getByRole("note", { name: "오개념 안내" });
  await expect(card).toContainText("분모나 분자 한쪽만 나누는 실수를 조심하자.");
  await page.screenshot({ path: "test-results/misconception-card.png" });
});

test("확인 문제에도 그 단계 지문이 보인다 (T451)", async ({ page }) => {
  await page.goto("/learn/en.h3.details.read");
  await page.getByRole("button", { name: /확인 문제 풀기/ }).click();
  const passage = page.getByTestId("passage");
  // 1번은 문제 글에 지문이 이미 있어 따로 보이지 않는다
  await expect(page.getByText(/Do Teens Still Read\?/).first()).toBeVisible();
  await expect(passage).toHaveCount(0);
  await page.getByRole("radio", { name: /^보기 1:/ }).click();
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  await expect(page.getByText("확인 문제 2 / 2")).toBeVisible();
  await expect(passage.getByRole("heading", { name: /Do Teens Still Read\?/ })).toBeVisible();
  await page.screenshot({ path: "test-results/test-out-passage.png" });
});

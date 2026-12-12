import { expect, test } from "@playwright/test";
import { completeSimplifyNode, node, typeFraction } from "./helpers";

test("약분 노드를 처음부터 끝까지 정답으로 진행한다", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/learn/m.e5.frac.simplify");
  await completeSimplifyNode(page);
  await page.getByRole("radio", { name: "별 4개" }).click();
  await page.screenshot({ path: "test-results/learn-done.png" });
  await page.getByRole("button", { name: /저장하고 나가기/ }).click();
  await expect(page).toHaveURL("/");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("doi-study-cafe:progress:v0") ?? "{}"));
  expect(saved.results[0].confidence).toBe(4);
  expect(saved.results[0].passedStages).toEqual(["concept", "principle", "reallife", "apply", "deepen"]);
});

test("틀리면 다시 해 보기 문구와 힌트가 나온다", async ({ page }) => {
  await page.goto("/learn/m.e5.frac.simplify");
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  await typeFraction(page, [6, 8]);
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByRole("status")).toContainText("문제에서 말한 분모로");
  await page.getByRole("button", { name: /힌트 보기/ }).click();
  await expect(page.getByText(node.stages.concept.problems[0].id === "c1" ? "분모가 4라는 건" : "", { exact: false })).toBeVisible();
  await page.screenshot({ path: "test-results/learn-hint.png" });
});

import { expect, test } from "@playwright/test";
import { completeSimplifyNode, node, startFromBeginning, typeFraction } from "./helpers";

test("약분 노드를 처음부터 끝까지 정답으로 진행한다", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/learn/m.e5.frac.simplify");
  await completeSimplifyNode(page);
  // 오늘의 한마디 (T13): 잘한 점 1 + 다음 목표 1
  const feedback = page.getByRole("region", { name: "오늘의 한마디" });
  await expect(feedback.getByText("👏 힌트 없이 16문제나 맞혔어!")).toBeVisible();
  await expect(feedback.getByText("🎯 🧩 생각 넓히기에도 도전해 볼래?")).toBeVisible();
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
  await startFromBeginning(page);
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  await typeFraction(page, [6, 8]);
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByRole("status")).toContainText("문제에서 말한 분모로");
  await page.getByRole("button", { name: /힌트 보기/ }).click();
  await expect(page.getByText(node.stages.concept.problems[0].id === "c1" ? "분모가 4라는 건" : "", { exact: false })).toBeVisible();
  await page.screenshot({ path: "test-results/learn-hint.png" });
});

test("T18 넓이의 단위: 3행 5열 모두 정사각형으로 보인다", async ({ page }) => {
  await page.goto("/learn/m.e5.area.rectangle");
  await startFromBeginning(page);
  const model = page.getByRole("img", { name: /^넓이 모형 15칸/ });
  await expect(model.locator('rect[data-testid^="cell-"]')).toHaveCount(15);
  const cell = model.getByTestId("cell-0");
  await expect(cell).toBeVisible();
  const box = await cell.boundingBox();
  if (!box) throw new Error("단위 넓이 칸을 찾지 못함");
  expect(box.width).toBeCloseTo(box.height, 0);
});

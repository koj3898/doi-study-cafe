import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

type Ans =
  | { kind: "fraction"; value: [number, number] }
  | { kind: "choice"; correct: number[] }
  | { kind: "fraction-set"; values: [number, number][] }
  | { kind: "rule"; params: { to: [number, number] } }
  | { kind: "self-check"; rubric: string[] };
type Prob = { id: string; answer: Ans };
const node = JSON.parse(readFileSync(join(process.cwd(), "content/math/e5/fractions/m.e5.frac.simplify.json"), "utf8")) as {
  stages: Record<string, { problems: Prob[] }>;
};

async function typeFraction(page: Page, [n, d]: [number, number]) {
  await page.getByRole("button", { name: /^분자/ }).click();
  for (const ch of String(n)) await page.getByRole("button", { name: ch, exact: true }).click();
  await page.getByRole("button", { name: /^분모/ }).click();
  for (const ch of String(d)) await page.getByRole("button", { name: ch, exact: true }).click();
}

async function answer(page: Page, p: Prob) {
  const a = p.answer;
  if (a.kind === "fraction") await typeFraction(page, a.value);
  else if (a.kind === "rule") await typeFraction(page, [a.params.to[0] * 10, a.params.to[1] * 10]);
  else if (a.kind === "choice") await page.getByRole("radio", { name: new RegExp(`^보기 ${a.correct[0] + 1}:`) }).click();
  else if (a.kind === "fraction-set") {
    for (const v of a.values) {
      await typeFraction(page, v);
      await page.getByRole("button", { name: "＋ 답 추가" }).click();
    }
  } else {
    await page.getByRole("textbox", { name: "내 설명" }).fill("조각이 커지고 조각 수가 줄어서 전체 크기는 그대로야");
    for (const r of a.rubric) await page.getByRole("checkbox", { name: r }).check();
  }
  await page.getByRole("button", { name: /확인/ }).click();
}

test("약분 노드를 처음부터 끝까지 정답으로 진행한다", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/learn/m.e5.frac.simplify");
  for (const stage of ["concept", "principle", "reallife", "apply"]) {
    await page.getByRole("button", { name: /문제 풀기/ }).click();
    for (const p of node.stages[stage].problems) {
      await answer(page, p);
      await expect(page.getByRole("status")).toBeVisible();
      await page.getByRole("button", { name: /다음/ }).click();
    }
    await expect(page.getByRole("heading", { name: /통과!/ })).toBeVisible();
    await page.getByRole("button", { name: /계속하기/ }).click();
    if (stage === "apply") {
      await expect(page.getByText("쉬어가기")).toBeVisible();
      await page.getByRole("button", { name: /계속하기/ }).click();
    }
  }
  await page.getByRole("button", { name: /도전!/ }).click();
  for (const p of node.stages.deepen.problems) {
    await answer(page, p);
    await page.getByRole("button", { name: /다음/ }).click();
  }
  await expect(page.getByRole("heading", { name: /학습을 마쳤어/ })).toBeVisible();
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

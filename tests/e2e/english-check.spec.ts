import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

type P = { id: string; audio: string; answer: { kind: "choice"; options: string[]; correct: number[] } | { kind: "text"; accept: string[] } };
type Area = { id: string; check: P[]; practice: P[] };
const data = JSON.parse(readFileSync(join(process.cwd(), "content/meta/english-phonics-check.json"), "utf8")) as { areas: Area[] };

/** 한 문제에 답한다. wrong 이면 다른 보기를 고른다 */
async function answer(page: Page, p: P, wrong = false) {
  if (p.answer.kind === "choice") {
    const i = wrong ? (p.answer.correct[0]! + 1) % 3 : p.answer.correct[0]!;
    await page.getByRole("radio", { name: `보기 ${i + 1}: ${p.answer.options[i]}`, exact: true }).click();
  } else {
    await page.getByRole("textbox", { name: "답" }).fill(wrong ? "zzz" : p.answer.accept[0]!);
  }
}

test("소리·철자 진단: 18문제 → 영역별 판정 → 보충 카드 끝 (T243)", async ({ page }) => {
  await page.goto("/dev/english-check");
  await expect(page.getByText("10분쯤 걸리고, 몰라도 괜찮아", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "시작" }).click();

  const problems = data.areas.flatMap((a) => a.check);
  for (const [i, p] of problems.entries()) {
    await expect(page.getByText(`${i + 1} / ${problems.length}`)).toBeVisible();
    // 들려줄 단어는 화면에 글자로 나오지 않는다 (첫소리 문제의 한 글자 보기는 예외)
    if (p.audio.length > 1) await expect(page.getByText(p.audio, { exact: true })).toHaveCount(p.answer.kind === "choice" && p.answer.options.includes(p.audio) ? 1 : 0);
    await answer(page, p, p.id === "c-short-2");
    await page.getByRole("button", { name: i === problems.length - 1 ? "다 풀었어" : "다음 문제" }).click();
  }

  const result = page.getByTestId("phonics-result");
  await expect(result.getByTestId("area-letters").getByText("잘 알고 있어요")).toBeVisible();
  await expect(result.getByTestId("area-short").getByText("3개 중 2개")).toBeVisible();
  await expect(result.getByTestId("area-short").getByRole("link", { name: /보충 카드 연습하기/ })).toBeVisible();
  await expect(result.getByText("보충 카드 1장만", { exact: false })).toBeVisible();
  await result.getByRole("link", { name: /보충 카드 시작/ }).click();

  // 보충 카드: 설명·예시 단어 → 연습 6문제 (하나 틀려도 5개면 끝)
  await expect(page).toHaveURL(/area=short/);
  await expect(page.getByTestId("examples").getByText("cat", { exact: true })).toBeVisible();
  const start = page.getByRole("button", { name: "연습 시작" });
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await start.click();
  const practice = data.areas.find((a) => a.id === "short")!.practice;
  for (const [i, p] of practice.entries()) {
    await answer(page, p, i === 0);
    await page.getByRole("button", { name: i === practice.length - 1 ? "다 풀었어" : "다음 문제" }).click();
  }
  const done = page.getByTestId("practice-result");
  await expect(done.getByText("6개 중 5개! 보충 끝이야.")).toBeVisible();
  await expect(done.getByRole("link", { name: /다음으로/ })).toBeVisible();
});

test("보충 카드: 기준보다 적게 맞히면 다시 해 볼 수 있다 (T243)", async ({ page }) => {
  await page.goto("/dev/english-check?area=digraph");
  await page.getByRole("button", { name: "연습 시작" }).click();
  const practice = data.areas.find((a) => a.id === "digraph")!.practice;
  for (const [i, p] of practice.entries()) {
    await answer(page, p, i < 2);
    await page.getByRole("button", { name: i === practice.length - 1 ? "다 풀었어" : "다음 문제" }).click();
  }
  const done = page.getByTestId("practice-result");
  await expect(done.getByText("6개 중 4개 맞혔어. 다시 해 볼까?", { exact: false })).toBeVisible();
  await done.getByRole("button", { name: "다시 해 볼래" }).click();
  await expect(page.getByText("1 / 6")).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("오늘의 영어 5분: 단어 문제 → 결과 → 따라 말하기 3문장 → 끝 (T242)", async ({ page }) => {
  await page.goto("/dev/english-daily?day=2026-12-17");
  const intro = page.getByTestId("daily-intro");
  await expect(intro.getByText("배운 단어 5개를", { exact: false })).toBeVisible();
  const start = page.getByRole("button", { name: "시작" });
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await start.click();

  // 단어 문제: 고르기는 첫 보기, 받아쓰기는 일부러 틀리게. 듣기 단어는 글자로 보이지 않는다
  const words = page.getByTestId("daily-words");
  const counter = await words.getByText(/^1 \/ \d+$/).textContent();
  const total = Number(counter!.split("/")[1]);
  expect(total).toBeGreaterThanOrEqual(5);
  expect(total).toBeLessThanOrEqual(10);
  for (let i = 0; i < total; i++) {
    await expect(words.getByText(`${i + 1} / ${total}`)).toBeVisible();
    const radio = words.getByRole("radio").first();
    if (await radio.isVisible()) await radio.click();
    else await words.getByRole("textbox", { name: "답" }).fill("zzz");
    await words.getByRole("button", { name: i === total - 1 ? "다 풀었어" : "다음 문제" }).click();
  }

  const result = page.getByTestId("daily-result");
  await expect(result.getByText(`${total}개 중`, { exact: false })).toBeVisible();
  await expect(result.getByText("다시 한번 들어 볼까?")).toBeVisible();
  await result.getByRole("button", { name: "따라 말하기" }).click();

  // 따라 말하기: 저장하지 않는다는 안내, 따라 말하고 느낌을 골라야 다음으로
  const speak = page.getByTestId("daily-speak");
  for (let i = 0; i < 3; i++) {
    await expect(speak.getByText(`${i + 1} / 3`)).toBeVisible();
    await expect(speak.getByText("어디에도 저장하지 않아요", { exact: false })).toBeVisible();
    const next = speak.getByRole("button", { name: i === 2 ? "다 했어" : "다음 문장" });
    await expect(next).toBeDisabled();
    const say = speak.getByRole("button", { name: /소리 내어 따라 말했어요|녹음하기/ });
    if ((await say.textContent())?.includes("녹음")) test.skip(true, "마이크가 있는 브라우저에서는 녹음 흐름이라 건너뜀");
    await say.click();
    await speak.getByRole("button", { name: /비슷했어요/ }).click();
    await next.click();
  }
  await expect(page.getByTestId("daily-end").getByText("오늘의 영어 5분 끝!", { exact: false })).toBeVisible();
});

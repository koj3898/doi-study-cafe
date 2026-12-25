import { expect, test } from "@playwright/test";
import { startFromBeginning, typeFraction } from "./helpers";

// T410: 휴대폰 폭에서 "다음 문제로 넘어가기"가 글자 단위로 세 줄로 끊기던 문제
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("휴대폰 폭에서도 넘어가기 버튼 글자가 한 줄로 보인다", async ({ page }) => {
  await page.goto("/learn/m.e5.frac.simplify");
  await startFromBeginning(page);
  await page.getByRole("button", { name: /문제 풀기/ }).click();
  await typeFraction(page, [3, 4]);
  await page.getByRole("button", { name: /확인/ }).click();
  await page.getByRole("button", { name: /다음/ }).click();
  for (let i = 0; i < 2; i++) {
    await page.getByRole("radio", { name: /^보기 3:/ }).click();
    await page.getByRole("button", { name: /확인/ }).click();
  }
  const skip = page.getByRole("button", { name: "다음 문제로 넘어가기" });
  await expect(skip).toBeVisible();
  const skipBox = await skip.boundingBox();
  const checkBox = await page.getByRole("button", { name: "확인", exact: true }).boundingBox();
  if (!skipBox || !checkBox) throw new Error("하단 버튼을 찾지 못함");
  // 한 줄이면 버튼 높이는 최소 높이(48px) 그대로다. 두 줄 이상이면 56px 이상이 된다.
  expect(skipBox.height).toBeLessThan(52);
  // 두 버튼이 겹치지 않고 화면 안에 있다
  const overlapX = skipBox.x < checkBox.x + checkBox.width && checkBox.x < skipBox.x + skipBox.width;
  const overlapY = skipBox.y < checkBox.y + checkBox.height && checkBox.y < skipBox.y + skipBox.height;
  expect(overlapX && overlapY).toBe(false);
  expect(skipBox.x).toBeGreaterThanOrEqual(0);
  expect(skipBox.x + skipBox.width).toBeLessThanOrEqual(390);
  expect(checkBox.x + checkBox.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/phone-skip-button.png" });
});

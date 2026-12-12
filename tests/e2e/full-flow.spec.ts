import { expect, test } from "@playwright/test";
import { completeSimplifyNode } from "./helpers";

/**
 * 실제 Supabase에 연결된 배포(미리보기 주소 등)에서 도는 전체 흐름 테스트.
 * 필요한 값: E2E_BASE_URL, E2E_CHILD_NICKNAME, E2E_CHILD_PIN (보호자가 /parent 에서 만든 테스트용 아이 계정)
 * 실행 방법은 docs/deploy.md. 값이 없으면(일반 CI) 이 파일만 건너뛰고 나머지 화면 테스트는 그대로 돈다.
 */
const nickname = process.env.E2E_CHILD_NICKNAME ?? "";
const pin = process.env.E2E_CHILD_PIN ?? "";

test.skip(!nickname || !pin || !process.env.E2E_BASE_URL, "실제 Supabase 테스트 계정 값이 없어 건너뜀");

test("로그인 → 홈 → 학습 1개 노드 완료 → 홈에 오늘 학습 반영", async ({ page }) => {
  test.setTimeout(180_000);

  // 로그인 안 한 상태로 홈에 오면 로그인 화면으로
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("내 별명").fill(nickname);
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await page.getByRole("button", { name: /들어가기/ }).click();

  await expect(page.getByRole("heading", { name: new RegExp(`${nickname}.*오늘은 뭘 해 볼까`) })).toBeVisible();
  await page.getByRole("button", { name: /시작/ }).click();
  await expect(page).toHaveURL(/\/learn\/m\.e5\.frac\.simplify$/);

  await completeSimplifyNode(page);
  await page.getByRole("radio", { name: "별 4개" }).click();
  await page.getByRole("button", { name: /저장하고 나가기/ }).click();

  // 기록이 Supabase에 저장되어 홈에 연속 학습일이 생기고, 추천 카드가 다시 나온다
  await expect(page.getByRole("heading", { name: /오늘은 뭘 해 볼까/ })).toBeVisible();
  await expect(page.getByText(/🔥 \d+일 연속/)).toBeVisible();
  await expect(page.getByRole("region", { name: "오늘의 추천" }).getByRole("button").first()).toHaveAccessibleName(/약분/);
});

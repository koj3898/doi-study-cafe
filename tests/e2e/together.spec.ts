import { expect, test } from "@playwright/test";

test("같이 도전: 팀 목표가 먼저, 친구 줄은 가나다순이고 등수 표시가 없다", async ({ page }) => {
  await page.goto("/dev/together");
  const goal = page.getByRole("region", { name: "이번 주 우리 팀 목표" });
  await expect(goal.getByText("다 같이 공부한 날 5일 / 목표 12일")).toBeVisible();
  await expect(goal.getByRole("progressbar", { name: "우리 팀 목표까지" })).toBeVisible();
  await expect(goal.getByText("팀 도전 성공")).toHaveCount(0);

  // 팀 목표 영역이 친구 목록보다 위에 있다
  const goalBox = await goal.boundingBox();
  const listBox = await page.getByRole("region", { name: "이번 주 함께한 친구" }).boundingBox();
  expect(goalBox!.y).toBeLessThan(listBox!.y);

  const rows = page.getByRole("region", { name: "이번 주 함께한 친구" }).locator(":scope > ul > li");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toHaveAccessibleName("달");
  await expect(rows.nth(1)).toHaveAccessibleName("도이 (나)");
  await expect(rows.nth(2)).toHaveAccessibleName("별");
  await expect(rows.nth(1).getByRole("list", { name: "공부한 날 2일" })).toBeVisible();

  // 레벨·포인트·정답률·등수는 보이지 않는다
  const body = await page.locator("main").innerText();
  expect(body).not.toMatch(/레벨|포인트|정답률|\d+등|1위|👑/);

  await expect(page.getByText("지난주 우리 팀: 공부한 날 12일 / 목표 12일 🏅 성공!")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "이동" }).getByRole("link", { name: /같이 도전/ })).toHaveAttribute("aria-current", "page");
});

test("같이 도전: 팀 목표를 이루면 다 같이 성공 표시", async ({ page }) => {
  await page.goto("/dev/together?reached=1");
  await expect(page.getByRole("region", { name: "이번 주 우리 팀 목표" }).getByText("팀 도전 성공!")).toBeVisible();
  await expect(page.getByText("우리 팀 목표를 이뤘어!")).toBeVisible();
});

test("친구가 없으면 이동 막대에 같이 도전이 없다", async ({ page }) => {
  await page.goto("/progress");
  await expect(page.getByRole("navigation", { name: "이동" }).getByRole("link")).toHaveCount(4);
  await expect(page.getByRole("link", { name: /같이 도전/ })).toHaveCount(0);
});

test("로그인 전 /together 는 친구가 없다고 안내한다", async ({ page }) => {
  await page.goto("/together");
  await expect(page.getByText("아직 같이 도전하는 친구가 없어요")).toBeVisible();
});

test("보호자: 친구 목록·끊기·주간 도전 끄기·코드 만들기·입력", async ({ page }) => {
  await page.goto("/dev/parent-friends");
  const sec = page.getByRole("region", { name: "친구와 주간 도전" });
  await expect(sec.getByRole("list", { name: "도이의 친구" }).getByRole("listitem")).toHaveCount(2);
  await expect(sec.getByRole("button", { name: "별과 친구 끊기" })).toBeVisible();
  await expect(sec.getByRole("button", { name: "주간 도전 끄기" })).toBeVisible();
  await expect(sec.getByRole("button", { name: "도이 친구 초대 코드 만들기" })).toBeVisible();
  await expect(sec.getByRole("textbox", { name: "받은 초대 코드" })).toBeVisible();
  await expect(sec.getByText(/K7MP2QXA/)).toBeVisible();
});

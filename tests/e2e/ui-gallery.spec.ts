import { expect, test } from "@playwright/test";

test("UI 견본: 분수 입력과 피드백", async ({ page }) => {
  await page.goto("/dev/ui");
  await page.getByRole("button", { name: "3", exact: true }).first().click();
  await page.getByRole("button", { name: /^분모/ }).first().click();
  await page.getByRole("button", { name: "4", exact: true }).first().click();
  await expect(page.getByText("입력값: 3/4")).toBeVisible();
});

test("UI 견본: 터치 대상은 48px 이상", async ({ page }) => {
  await page.goto("/dev/ui");
  const sizes = await page.locator("main button:visible").evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { label: el.getAttribute("aria-label") ?? el.textContent, w: r.width, h: r.height };
    }),
  );
  for (const s of sizes) {
    expect(s.w, `${s.label} 너비`).toBeGreaterThanOrEqual(48);
    expect(s.h, `${s.label} 높이`).toBeGreaterThanOrEqual(48);
  }
});

test("UI 견본: 부호 버튼으로 음수 답을 쓴다 (T41)", async ({ page }) => {
  await page.goto("/dev/ui");
  const n = page.getByTestId("signed-number");
  await n.getByRole("textbox", { name: "답" }).fill("3");
  await expect(n.getByText("입력값: 3")).toBeVisible();
  await n.getByRole("button", { name: /^부호/ }).click();
  await expect(n.getByText("입력값: -3")).toBeVisible();
  const f = page.getByTestId("signed-fraction");
  await f.getByRole("button", { name: /^부호/ }).click();
  await f.getByRole("button", { name: "3", exact: true }).click();
  await f.getByRole("button", { name: /^분모/ }).click();
  await f.getByRole("button", { name: "4", exact: true }).click();
  await expect(f.getByText("입력값: -3/4")).toBeVisible();
  await page.screenshot({ path: "test-results/signed-input.png", fullPage: false });
});

test("UI 견본: 과학 6단계 표시줄·결과표·순서·짝 맞추기 (T113)", async ({ page }) => {
  await page.goto("/dev/ui");
  const stepper = page.getByTestId("science-stepper");
  for (const name of ["기본 개념", "원리", "탐구", "추리", "창의 사고", "더 생각해 보기"]) await expect(stepper.getByText(name, { exact: true })).toBeAttached();
  const table = page.getByTestId("demo-data-table");
  await expect(table.getByRole("columnheader", { name: "물의 온도(°C)" })).toBeVisible();
  await expect(table.getByRole("cell", { name: "?" })).toBeVisible();

  const order = page.getByTestId("science-order");
  await order.getByRole("button", { name: /물에 실려 온 .* 놓기/ }).click();
  await expect(order.getByText("채점: 다 골라 줘")).toBeVisible();
  await order.getByRole("button", { name: /그 위에 또 쌓이며 .* 놓기/ }).click();
  await order.getByRole("button", { name: /오랜 시간 .* 놓기/ }).click();
  await expect(order.getByText("채점: 맞았어")).toBeVisible();
  // 놓은 카드를 누르면 빠진다
  await order.getByRole("button", { name: /^1번째 .* 빼기/ }).click();
  await expect(order.getByRole("button", { name: /물에 실려 온 .* 놓기/ })).toBeVisible();

  const match = page.getByTestId("science-match");
  await match.getByRole("radio", { name: "진흙 - 이암" }).click();
  await match.getByRole("radio", { name: "모래 - 사암" }).click();
  await expect(match.getByText("채점: 다 골라 줘")).toBeVisible();
  await match.getByRole("radio", { name: "자갈 - 사암" }).click();
  await expect(match.getByText("채점: 다시 해 볼까?")).toBeVisible();
  await match.getByRole("radio", { name: "자갈 - 역암" }).click();
  await expect(match.getByText("채점: 맞았어")).toBeVisible();
  await page.getByTestId("science-order").screenshot({ path: "test-results/science-order.png" });
});

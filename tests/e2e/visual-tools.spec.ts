import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/ui");
});

test("분수 막대: 6/8을 2조각씩 묶으면 3/4", async ({ page }) => {
  const demo = page.getByTestId("demo-fraction-bar");
  await expect(demo.getByTestId("bar-status")).toContainText("6/8");
  const slider = demo.getByRole("slider", { name: "몇 조각씩 묶을지" });
  // 약수 [1,2,4,8] 중 두 번째 = 2조각씩.
  // 페이지가 서버 HTML 로 먼저 보이고 React 가 붙기(hydration) 전에 fill 하면 input 이벤트가 사라진다.
  // 그때 슬라이더 칸 값은 이미 "1" 이라 같은 값을 다시 넣어도 React 가 바뀐 줄 모른다.
  // 그래서 매번 0 으로 되돌렸다가 1 을 넣고, React 가 붙어 반영될 때까지 다시 해 본다.
  await expect(async () => {
    await slider.fill("0");
    await slider.fill("1");
    await expect(demo.getByTestId("group-label")).toHaveText("2조각씩", { timeout: 1000 });
  }).toPass({ timeout: 10000 });
  await expect(demo.getByTestId("bar-status")).toContainText("4묶음 중 3묶음 = 3/4");
  await page.screenshot({ path: "test-results/fraction-bar-grouped.png", fullPage: false });
});

test("분수 막대: 조각을 누르면 색칠이 바뀐다", async ({ page }) => {
  const demo = page.getByTestId("demo-fraction-bar");
  await demo.getByTestId("bar-0-seg-7").click();
  await expect(demo.getByTestId("bar-status")).toContainText("7/8");
});

test("수직선: 누른 위치의 가장 가까운 눈금에 점이 놓인다", async ({ page }) => {
  const demo = page.getByTestId("demo-number-line");
  const svg = demo.locator("svg");
  await expect(svg).toBeVisible(); // boundingBox 는 기다려 주지 않으므로 먼저 화면에 뜰 때까지 기다린다
  await svg.scrollIntoViewIfNeeded();
  const box = await svg.boundingBox();
  if (!box) throw new Error("svg 없음");
  // 전체 폭 720 중 PAD 40 + (3/8 지점) → 3/4 (0~2, 1을 4칸)
  const x = (box.width * (40 + 640 * (3 / 8))) / 720;
  await svg.click({ position: { x, y: box.height / 2 } });
  await expect(demo.getByTestId("nl-status")).toContainText("3/4");
});

test("넓이 모형: 칸을 누르면 색칠 개수가 바뀐다", async ({ page }) => {
  const demo = page.getByTestId("demo-area-model");
  await expect(demo.getByTestId("area-status")).toContainText("6칸");
  await demo.getByTestId("cell-11").click();
  await expect(demo.getByTestId("area-status")).toContainText("7칸");
});

test("모눈 도형: 대칭축이 보이고, 칸을 누르면 색칠한 칸이 늘어난다", async ({ page }) => {
  const demo = page.getByTestId("demo-grid-figure");
  await expect(demo.getByTestId("grid-axis")).toHaveCount(1);
  await expect(demo.getByTestId("grid-status")).toContainText("4칸");
  await demo.getByTestId("grid-cell-9").click(); // 1행 3열 = 1행 2열의 대칭 칸
  await expect(demo.getByTestId("grid-status")).toContainText("5칸");
});

test("모눈 도형: 전개도 칸에 숫자가 보인다", async ({ page }) => {
  const demo = page.getByTestId("demo-grid-net");
  await expect(demo.getByTestId("grid-label")).toHaveCount(6);
  await expect(demo.getByTestId("grid-status")).toContainText("6칸");
});

test("띠그래프·원그래프: 항목마다 조각과 백분율이 보인다", async ({ page }) => {
  const band = page.getByTestId("demo-percent-band");
  await expect(band.getByTestId("percent-graph-part")).toHaveCount(4);
  await expect(band.getByTestId("percent-graph")).toHaveAttribute("aria-label", /기타 \?/);
  const circle = page.getByTestId("demo-percent-circle");
  await expect(circle.getByTestId("percent-graph-part")).toHaveCount(4);
  await expect(circle.getByTestId("percent-graph")).toHaveAttribute("aria-label", /원그래프: 사과 35%/);
});

test("좌표평면: 점 이름과 좌표, 그래프가 보인다 (T44)", async ({ page }) => {
  const demo = page.getByTestId("demo-coord-plane");
  await expect(demo.getByTestId("coord-point")).toHaveCount(2);
  await expect(demo.getByTestId("coord-plane")).toHaveAttribute("aria-label", /A\(2, 3\), B\(−3, −1\)/);
  await expect(demo.getByTestId("coord-curve")).toHaveCount(1);
  const life = page.getByTestId("demo-coord-life");
  await expect(life.getByTestId("coord-polyline")).toHaveCount(1);
  await expect(life.getByText("시간(분)")).toBeVisible();
});

test("좌표평면: 모눈·축 없이 도형 그림으로 쓴다 (T45)", async ({ page }) => {
  const demo = page.getByTestId("demo-coord-figure");
  await expect(demo.getByTestId("coord-polyline")).toHaveCount(2);
  await expect(demo.getByTestId("coord-text")).toHaveText("40°");
  await expect(demo.getByTestId("coord-plane")).toHaveAttribute("aria-label", /^도형 그림/);
});

test("넓이 모형: 누를 수 있으면 안내가 보이고, 누를 수 없는 빈 그림은 색칠 개수를 보이지 않는다", async ({ page }) => {
  const demo = page.getByTestId("demo-area-model");
  await expect(demo.getByTestId("figure-caption")).toContainText("칸을 눌러");
  const plain = page.getByTestId("demo-area-plain");
  await expect(plain.getByTestId("cell-0")).toBeVisible();
  await expect(plain.getByTestId("figure-caption")).toHaveCount(0);
  await expect(plain.getByTestId("area-status")).toHaveCount(0);
});

test("단계 표시: 휴대폰 폭에서도 단계 버튼 글자가 한 줄로 보인다", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // 수학 5단계와 과학 6단계(T113, 과학 견본 카드 안) 표시줄을 모두 본다
  for (const [stepper, count, current] of [
    [page.getByTestId("stage-stepper").first(), 5, "실생활"],
    [page.getByTestId("science-stepper").getByTestId("stage-stepper"), 6, "탐구"],
  ] as const) {
    await stepper.scrollIntoViewIfNeeded();
    await expect(stepper).toBeVisible();
    const items = stepper.locator(":scope > li > span:first-child, :scope > li > button");
    const n = await items.count();
    expect(n).toBe(count);
    for (let i = 0; i < n; i++) {
      const box = await items.nth(i).boundingBox();
      expect(box?.height ?? 0).toBeLessThan(64); // 한 줄이면 48px 안팎, 글자가 세로로 깨지면 훨씬 커진다
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
    }
    await expect(stepper.getByText(current, { exact: true })).toBeVisible(); // 지금 단계 이름은 보인다
  }
  await page.screenshot({ path: "test-results/stepper-phone.png" });
});

test("넓이 모형: 좁은 휴대폰 폭에서도 누르는 칸은 48px 이상이고 듣기 버튼이 있다", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const demo = page.getByTestId("demo-area-model");
  const cell = demo.getByTestId("cell-0");
  await cell.scrollIntoViewIfNeeded();
  const box = await cell.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
  await expect(demo.getByRole("button", { name: "소리로 듣기" })).toBeVisible();
});

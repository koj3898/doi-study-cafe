import { expect, test } from "@playwright/test";

const NODE = "m.e5.frac.simplify";

test("영재 심화 1층: 풀고, 힌트를 다 본 뒤에만 풀이가 보인다", async ({ page }) => {
  await page.goto(`/learn/${NODE}/gifted?tier=1`);
  await expect(page.getByText("약분 · 생각 넓히기")).toBeVisible();
  await page.getByRole("button", { name: /도전 시작/ }).click();

  // 1번: 바로 맞히면 풀이 보기 가능
  await page.getByLabel("답", { exact: true }).fill("4");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("맞았어!")).toBeVisible();
  await page.getByRole("button", { name: /풀이 보기/ }).click();
  await expect(page.getByText("📖 풀이")).toBeVisible();
  await page.getByRole("button", { name: /다음/ }).click();

  // 2번: 힌트를 다 보기 전에는 풀이 버튼이 없다
  await expect(page.getByText("2 / 3")).toBeVisible();
  await expect(page.getByRole("button", { name: /풀이 보기/ })).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /힌트 보기/ }).click();
  await expect(page.getByRole("button", { name: /풀이 보기/ })).toBeVisible();
  // 메모 칸
  await expect(page.getByRole("img", { name: /메모 칸/ }).or(page.getByLabel(/메모 칸/))).toBeVisible();
});

test("영재 심화 3층은 앞 층을 통과하기 전에는 잠겨 있다", async ({ page }) => {
  await page.goto(`/learn/${NODE}/gifted?tier=3`);
  await expect(page.getByText("🚀 도전 문제를 통과하면 열려요.")).toBeVisible();
  await expect(page.getByRole("link", { name: /나의 진도로/ })).toBeVisible();
});

test("나의 진도 노드 시트에 영재 심화 줄", async ({ page }) => {
  await page.goto("/progress");
  await page.getByRole("region", { name: "개념 지도" }).getByRole("button", { name: /약수: 배우는 중/ }).click();
  const rows = page.getByRole("dialog", { name: "약수" }).getByRole("list", { name: "영재 심화 층" });
  await expect(rows.getByLabel("생각 넓히기: 아직 잠김")).toBeVisible();
  await expect(rows.getByLabel("영재 문제: 아직 잠김")).toBeVisible();
});

test("영재 문제가 바뀌면 모눈 그림도 새 문제 그림으로 바뀐다", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "doi-study-cafe:progress:v0",
      JSON.stringify({ attempts: [], stages: [], results: [], gifted: [{ nodeId: "m.e5.cuboid.net", tier: 1, passed: true }] }),
    );
  });
  await page.goto("/learn/m.e5.cuboid.net/gifted?tier=2");
  await page.getByRole("button", { name: /도전 시작/ }).click();
  await expect(page.getByRole("img", { name: /모눈 3×4칸 중 6칸 색칠/ })).toBeVisible();
  await page.getByLabel("답", { exact: true }).fill("5");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("맞았어!")).toBeVisible();
  await page.getByRole("button", { name: /다음/ }).click();
  await expect(page.getByText("2 / 3")).toBeVisible();
  await expect(page.getByRole("img", { name: /모눈 2×5칸 중 6칸 색칠/ })).toBeVisible();
  await expect(page.getByTestId(/^grid-cell-/)).toHaveCount(10);
});

test("올림피아드 4층(T60)은 3층을 통과해야 열리고, 열리면 문제를 풀 수 있다", async ({ page }) => {
  await page.goto("/learn/m.e5.multiple.lcm/gifted?tier=4");
  await expect(page.getByText("🏔️ 영재 문제를 통과하면 열려요.")).toBeVisible();

  await page.addInitScript(() => {
    localStorage.setItem(
      "doi-study-cafe:progress:v0",
      JSON.stringify({ attempts: [], stages: [], results: [], gifted: [1, 2, 3].map((tier) => ({ nodeId: "m.e5.multiple.lcm", tier, passed: true })) }),
    );
  });
  await page.goto("/learn/m.e5.multiple.lcm/gifted?tier=4");
  await expect(page.getByText(/올림피아드 층이야/)).toBeVisible();
  await page.getByRole("button", { name: /도전 시작/ }).click();
  await expect(page.getByText("1 / 3")).toBeVisible();
  await page.getByLabel("답", { exact: true }).fill("16");
  await page.getByRole("button", { name: /확인/ }).click();
  await expect(page.getByText("맞았어!")).toBeVisible();
});

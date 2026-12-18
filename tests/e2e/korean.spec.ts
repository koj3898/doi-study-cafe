import { expect, test } from "@playwright/test";

test("UI 견본: 국어 단계 표시줄·지문·짧은 답·근거 고르기·긴 글 (T155)", async ({ page }) => {
  await page.goto("/dev/ui");
  const stepper = page.getByTestId("korean-stepper");
  for (const name of ["기본 개념", "원리", "실제 글 읽기", "응용", "내 생각 쓰기", "더 생각해 보기"]) await expect(stepper.getByText(name, { exact: true })).toBeAttached();
  const theme = page.getByTestId("korean-theme-stepper");
  for (const name of ["읽고 확인", "쟁점 찾기", "근거 나누기", "내 생각 쓰기", "반대편 생각", "예시 글 견주기"]) await expect(theme.getByText(name, { exact: true })).toBeAttached();

  // 지문: 문단 번호와 문단마다 듣기 버튼, 만든 이야기 표시
  const passage = page.getByTestId("demo-passage");
  await expect(passage.getByRole("heading", { name: /용돈 기입장을 쓰기 시작한 민준이/ })).toBeVisible();
  await expect(passage.getByLabel("3문단")).toBeVisible();
  await expect(passage.getByText("공부를 위해 만든 이야기예요")).toBeVisible();
  const fontSize = await passage.locator("li").first().locator("div, p").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(18);

  // 짧은 답: 띄어쓰기는 보지 않는다
  const text = page.getByTestId("korean-text");
  await text.getByRole("textbox", { name: "답" }).fill("용돈공책");
  await expect(text.getByText("채점: 다시 해 볼까?")).toBeVisible();
  await text.getByRole("textbox", { name: "답" }).fill("용돈기입장");
  await expect(text.getByText("채점: 맞았어")).toBeVisible();

  // 근거 고르기: 누르면 칠해지고 다시 누르면 지워진다
  const hl = page.getByTestId("korean-highlight");
  const s3 = hl.getByRole("checkbox", { name: /문장 3:/ });
  const s1 = hl.getByRole("checkbox", { name: /문장 1:/ });
  await s1.click();
  await expect(hl.getByText("채점: 다시 해 볼까?")).toBeVisible();
  await s1.click();
  await expect(s1).toHaveAttribute("aria-checked", "false");
  await s3.click();
  await expect(hl.getByText("채점: 맞았어")).toBeVisible();
  const box = await s3.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(48);

  // 긴 글: 짧으면 "조금만 더", 충분하면 스스로 점검
  const essay = page.getByTestId("korean-essay");
  await expect(essay.getByText("이름·학교·사는 곳은 쓰지 않아요")).toBeVisible();
  await expect(essay.getByText(/나는 ___라고 생각한다/)).toBeVisible();
  await essay.getByRole("textbox", { name: "내 글" }).fill("모아야 한다.");
  await expect(essay.getByText("채점: 조금만 더 써 볼까?")).toBeVisible();
  await essay.getByRole("textbox", { name: "내 글" }).fill("나는 용돈의 일부는 꼭 모아야 한다고 생각한다. 왜냐하면 큰 물건을 살 수 있기 때문이다.");
  await expect(essay.getByText("채점: 스스로 점검")).toBeVisible();
  await expect(essay.getByText(/자 \/ 30자 이상 써 보기/)).toBeVisible();
  await page.getByTestId("demo-passage").screenshot({ path: "test-results/korean-passage.png" });
});

test("보호자 글 모아 보기 견본 (T155)", async ({ page }) => {
  await page.goto("/dev/writing");
  await expect(page.getByRole("heading", { name: /글 모아 보기/ })).toBeVisible();
  const items = page.getByRole("list", { name: "쓴 글 목록" }).getByRole("listitem").filter({ hasText: "❓" });
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText("반대편 생각");
  await expect(items.first()).toContainText("스스로 점검 2 / 3");
  await page.screenshot({ path: "test-results/parent-writing.png", fullPage: true });
});

test("고전 서재: 학년 책장 5개·20편, 책을 누르면 줄거리부터 (T197)", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /고전 서재/ })).toBeVisible();
  for (const g of ["e5", "e6", "m1", "m2", "m3"]) await expect(page.getByTestId(`shelf-${g}`).getByTestId("library-book")).toHaveCount(4);
  const book = page.getByTestId("shelf-e5").getByTestId("library-book").filter({ hasText: "피노키오" });
  await expect(book).toBeVisible();
  const box = await book.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  await page.screenshot({ path: "test-results/korean-library.png", fullPage: true });
  await book.click();
  await expect(page).toHaveURL(/\/learn\/k\.e5\.lib\.pinocchio/);
  await page.getByRole("button", { name: "처음부터 할래" }).click();
  await expect(page.getByRole("heading", { name: /줄거리 다시 들려주기/ })).toBeVisible();
  await expect(page.getByText(/줄거리를 공부용으로 새로 풀어 썼어요/)).toBeVisible();
});

test("이달의 생각거리: 이번 달 초등·중등 두 편, 누르면 기사부터 (T198)", async ({ page }) => {
  await page.goto("/issues");
  await expect(page.getByRole("heading", { name: /이달의 생각거리/ }).first()).toBeVisible();
  const first = page.getByTestId("issue-bundle-2027-01");
  await expect(first.getByTestId("issue-card")).toHaveCount(2);
  const card = first.getByTestId("issue-card").filter({ hasText: "초등" });
  await expect(card).toBeVisible();
  expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await page.screenshot({ path: "test-results/korean-issues.png", fullPage: true });
  await card.click();
  await expect(page).toHaveURL(/\/learn\/k\.e5\.issue\.2027-01/);
  await page.getByRole("button", { name: "처음부터 할래" }).click();
  await expect(page.getByText(/작성일 \d{4}-\d{2}-\d{2}/)).toBeVisible();
});

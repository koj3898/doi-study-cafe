import { expect, test } from "@playwright/test";

test("UI 견본: 영어 단계 표시줄·단어 상자·듣기·받아쓰기·문장 만들기·따라 말하기 (T200)", async ({ page }) => {
  await page.goto("/dev/ui");
  const stepper = page.getByTestId("english-stepper");
  for (const name of ["단어와 소리", "문장 규칙", "듣고 읽기", "응용", "말하고 쓰기", "더 해 보기"]) await expect(stepper.getByText(name, { exact: true })).toBeAttached();
  const theme = page.getByTestId("english-theme-stepper");
  for (const name of ["읽고 확인", "핵심 표현", "의견 표현", "내 생각 쓰기", "반대편 생각", "예시 글 듣기"]) await expect(theme.getByText(name, { exact: true })).toBeAttached();

  // 지문과 단어 상자
  const passage = page.getByTestId("demo-english-passage");
  await expect(passage.getByRole("heading", { name: /Mina's Day/ })).toBeVisible();
  const glossary = passage.getByTestId("glossary");
  await expect(glossary.getByText("breakfast")).toBeVisible();
  await expect(glossary.getByText("아침밥")).toBeVisible();

  // 듣고 고르기: 듣기·천천히 버튼, 들려줄 문장은 화면에 없다
  const listen = page.getByTestId("english-choice");
  await expect(listen.getByRole("button", { name: "영어 문장 듣기" })).toBeVisible();
  const slow = listen.getByRole("button", { name: "천천히 듣기" });
  await expect(slow).toBeVisible();
  expect((await slow.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await expect(listen.getByText("Mina gets up at seven.")).toHaveCount(0);
  await listen.getByRole("radio", { name: "7시" }).click();
  await expect(listen.getByText("채점: 맞았어")).toBeVisible();

  // 받아쓰기: 대소문자·문장 부호는 너그럽게, 붙여 쓰면 다시
  const dictation = page.getByTestId("english-text");
  const box = dictation.getByRole("textbox", { name: "답" });
  await box.fill("ilikeartclass");
  await expect(dictation.getByText("채점: 다시 해 볼까?")).toBeVisible();
  await box.fill("i like art class");
  await expect(dictation.getByText("채점: 맞았어")).toBeVisible();

  // 문장 만들기: 단어 카드를 이어 붙이고, 누르면 빠진다
  const sentence = page.getByTestId("english-order");
  for (const w of ["I", "go to", "school"]) await sentence.getByRole("button", { name: `${w} 놓기` }).click();
  await sentence.getByRole("button", { name: "3번째 school 빼기" }).click();
  for (const w of ["school", "at eight."]) await sentence.getByRole("button", { name: `${w} 놓기` }).click();
  await expect(sentence.getByText("채점: 맞았어")).toBeVisible();

  // 따라 말하기: 저장하지 않는다는 안내, 따라 말하기 전에는 채점되지 않는다
  const speak = page.getByTestId("english-speak");
  await expect(speak.getByText("What time do you get up?")).toBeVisible();
  await expect(speak.getByText("어디에도 저장하지 않아요")).toBeVisible();
  await expect(speak.getByText("채점: (비어 있음)")).toBeVisible();
});

test("영어 서재: 학년 책장 5개·30편, 국어 서재와 나뉘고 책을 누르면 이야기부터 (T244)", async ({ page }) => {
  await page.goto("/library?subject=english");
  await expect(page.getByRole("heading", { name: /영어 서재/ })).toBeVisible();
  for (const g of ["e5", "e6", "m1", "m2", "m3"]) await expect(page.getByTestId(`shelf-${g}`).getByTestId("library-book")).toHaveCount(6);
  const again = page.getByTestId("shelf-e5").getByTestId("library-book").filter({ hasText: "Pinocchio" });
  await expect(again).toContainText("영어로 다시 만나기");
  const book = page.getByTestId("shelf-e5").getByTestId("library-book").filter({ hasText: "Ugly Duckling" });
  const box = await book.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  await page.screenshot({ path: "test-results/english-library.png", fullPage: true });
  await book.click();
  await expect(page).toHaveURL(/\/learn\/en\.e5\.lib\.ugly-duckling/);
  await page.getByRole("button", { name: "처음부터 할래" }).click();
  await expect(page.getByRole("heading", { name: /The Ugly Duckling \(Story\)/ })).toBeVisible();
  await expect(page.getByText(/쉬운 영어로 새로 풀어 썼어요/)).toBeVisible();
});

test("이달의 영어 뉴스: 국어 생각거리와 나뉘고, 달마다 초등·중등 두 편, 누르면 기사부터 (T245)", async ({ page }) => {
  await page.goto("/issues?subject=english");
  await expect(page.getByRole("heading", { name: /이달의 영어 뉴스/ })).toBeVisible();
  const jan = page.getByTestId("issue-bundle-2027-01");
  await expect(jan.getByTestId("issue-card")).toHaveCount(2);
  const card = jan.getByTestId("issue-card").filter({ hasText: "Phones in Class" });
  await expect(card).toBeVisible();
  expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await page.screenshot({ path: "test-results/english-news.png", fullPage: true });
  await card.click();
  await expect(page).toHaveURL(/\/learn\/en\.e5\.news\.2027-01/);
  await page.getByRole("button", { name: "처음부터 할래" }).click();
  await expect(page.getByText(/작성일 \d{4}-\d{2}-\d{2}/)).toBeVisible();
});

import { expect, test } from "@playwright/test";
import { startFromBeginning } from "./helpers";

// 교육과정 순서의 첫 노드: 초5 1단원 자연수의 혼합 계산 (T256: 단원 폴더 번호 순서)
const FIRST = "m.e5.mixed.add-sub";
const FIRST_TITLE = "덧셈과 뺄셈이 섞여 있는 식";
const NODE = "m.e5.divisor.meaning";

test("처음 시작: 새 개념 카드 하나, 시작 한 번으로 학습 화면", async ({ page }) => {
  await page.goto("/dev/home/new");
  await expect(page.getByRole("heading", { name: "도이야, 오늘은 뭘 해 볼까?" })).toBeVisible();
  const cards = page.getByRole("region", { name: "오늘의 추천" }).getByRole("button");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAccessibleName(new RegExp(`새 개념 ${FIRST_TITLE}`));
  await expect(page.getByText(/일 연속/)).toHaveCount(0);
  await page.getByRole("button", { name: /시작/ }).click(); // 터치 1번
  await expect(page).toHaveURL(new RegExp(`/learn/${FIRST}$`));
});

test("학습 중: 연속 학습일과 이어 하기 카드, 멈춘 단계부터 시작", async ({ page }) => {
  await page.goto("/dev/home/learning");
  await expect(page.getByText("🔥 3일 연속")).toBeVisible();
  await expect(page.getByRole("region", { name: "오늘의 추천" }).getByRole("button").first()).toHaveAccessibleName(new RegExp(`이어 하기 ${FIRST_TITLE}`));
  await expect(page.getByText("실생활 단계부터")).toBeVisible();
  await page.getByRole("button", { name: /이어 하기/ }).last().click();
  await expect(page).toHaveURL(new RegExp(`/learn/${FIRST}\\?stage=reallife$`));
  await expect(page.getByRole("heading", { name: new RegExp(`${FIRST_TITLE} · 실생활`) })).toBeVisible();
});

test("복습 있음: 복습 카드, 다른 개념 고르기로 바꿔 3번 안에 학습 시작", async ({ page }) => {
  await page.goto("/dev/home/review");
  const region = page.getByRole("region", { name: "오늘의 추천" });
  await expect(region.getByRole("button", { name: new RegExp(`복습 ${FIRST_TITLE}`) })).toBeVisible();
  await page.getByRole("button", { name: /다른 개념 고르기/ }).click(); // 1
  await page.getByRole("region", { name: "개념 목록" }).getByRole("button", { name: /^약수(?!와)/ }).click(); // 2
  await expect(region.getByRole("button").first()).toHaveAccessibleName(/약수/);
  await page.getByRole("button", { name: /시작/ }).click(); // 3
  await expect(page).toHaveURL(new RegExp(`/learn/${NODE}$`));
});

test("오늘 목표 60분·20문제 진행 막대, 다 채우면 달성 표시", async ({ page }) => {
  await page.goto("/dev/home/learning");
  const goal = page.getByRole("region", { name: "오늘 목표" });
  await expect(goal.getByText("오늘 공부 35분 / 60분")).toBeVisible();
  await expect(goal.getByText("오늘 목표 문제 12개 / 20개")).toBeVisible();
  await expect(goal.getByRole("progressbar", { name: "오늘 목표 문제" })).toHaveAttribute("aria-valuenow", "12");
  await page.goto("/dev/home/review");
  await expect(page.getByText(/오늘 목표 달성!/)).toBeVisible();
});

test("Supabase 연결 전에는 / 가 미리보기 홈을 보여 준다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /오늘은 뭘 해 볼까/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /시작/ })).toBeEnabled();
});

test("아이 로그인 화면: PIN 4자리를 눌러야 들어가기가 켜진다", async ({ page }) => {
  await page.goto("/login");
  const enter = page.getByRole("button", { name: /들어가기/ });
  await expect(enter).toBeDisabled();
  for (const k of ["1", "2", "3"]) await page.getByRole("button", { name: k, exact: true }).click();
  await expect(enter).toBeDisabled();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await expect(enter).toBeEnabled();
  await page.getByRole("button", { name: "지우기" }).click();
  await expect(enter).toBeDisabled();
});

test("T112 과목 탭 → 학교급: 중등을 고르면 중등 기준으로 보여 주고, 다음에도 기억한다", async ({ page }) => {
  await page.goto("/");
  const subjects = page.getByRole("navigation", { name: "과목" });
  await expect(subjects.getByRole("button", { name: "수학" })).toHaveAttribute("aria-pressed", "true");
  await expect(subjects.getByRole("button", { name: "영어", exact: true })).toBeEnabled();
  const schools = page.getByRole("navigation", { name: "학교급" });
  await expect(schools.getByRole("button", { name: "초등" })).toHaveAttribute("aria-pressed", "true");
  // T303: 고등 수학 첫 단원이 들어와서 수학의 고등 탭도 누를 수 있다
  await expect(schools.getByRole("button", { name: "고등", exact: true })).toBeEnabled();
  await schools.getByRole("button", { name: "중등" }).click();
  await expect(page).toHaveURL(/\?subject=math&school=middle$/);
  await expect(page.getByRole("navigation", { name: "학교급" }).getByRole("button", { name: "중등" })).toHaveAttribute("aria-pressed", "true");
  // 처음 시작한 아이는 초등 개념을 익혀야 중등이 열린다
  await expect(page.getByRole("region", { name: "아직 열리지 않음" })).toContainText("중등 개념은 앞에서 배우는 개념을 익히면 하나씩 열려요");
  await expect(page.getByRole("button", { name: /시작/ })).toBeDisabled();
  // 주소 없이 다시 와도 이 기기에서 고른 중등이 열린다
  await page.goto("/progress");
  await expect(page.getByRole("region", { name: "개념 지도" }).getByText("중1 · 수와 연산")).toBeVisible();
});

test("T114 과학 탭: 과학을 누르면 초등 과학 첫 개념(지층)으로 시작할 수 있다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "과목" }).getByRole("button", { name: "과학" }).click();
  await expect(page).toHaveURL(/\?subject=science&school=elementary$/);
  await expect(page.getByRole("navigation", { name: "과목" }).getByRole("button", { name: "과학" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("지층", { exact: true }).first()).toBeVisible();
  await page.goto("/learn/s.e5.strata.layer");
  await startFromBeginning(page);
  const stepper = page.getByTestId("stage-stepper");
  await expect(stepper.locator(":scope > li")).toHaveCount(6);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("지층 · 기본 개념");
  // T116: 과학 개념은 장면 그림으로 먼저 본다
  await expect(page.getByTestId("science-scene").first().getByRole("img", { name: /절벽에 지층이 줄무늬처럼/ })).toBeVisible();
});

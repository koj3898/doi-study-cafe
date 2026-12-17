import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";

type Ans =
  | { kind: "fraction"; value: [number, number] }
  | { kind: "choice"; correct: number[] }
  | { kind: "fraction-set"; values: [number, number][] }
  | { kind: "rule"; params: { to: [number, number] } }
  | { kind: "self-check"; rubric: string[] };
type Prob = { id: string; answer: Ans };
export const node = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json"), "utf8")) as {
  stages: Record<string, { problems: Prob[] }>;
  breakCards?: { after: string; type: string; title: string; reviewed: boolean }[];
};

export async function typeFraction(page: Page, [n, d]: [number, number]) {
  await page.getByRole("button", { name: /^분자/ }).click();
  for (const ch of String(n)) await page.getByRole("button", { name: ch, exact: true }).click();
  await page.getByRole("button", { name: /^분모/ }).click();
  for (const ch of String(d)) await page.getByRole("button", { name: ch, exact: true }).click();
}

async function answer(page: Page, p: Prob) {
  const a = p.answer;
  if (a.kind === "fraction") await typeFraction(page, a.value);
  else if (a.kind === "rule") await typeFraction(page, [a.params.to[0] * 10, a.params.to[1] * 10]);
  else if (a.kind === "choice") await page.getByRole("radio", { name: new RegExp(`^보기 ${a.correct[0] + 1}:`) }).click();
  else if (a.kind === "fraction-set") {
    for (const v of a.values) {
      await typeFraction(page, v);
      await page.getByRole("button", { name: "＋ 답 추가" }).click();
    }
  } else {
    await page.getByRole("textbox", { name: "내 설명" }).fill("조각이 커지고 조각 수가 줄어서 전체 크기는 그대로야");
    for (const r of a.rubric) await page.getByRole("checkbox", { name: r }).check();
  }
  await page.getByRole("button", { name: /확인/ }).click();
}

/** 처음 여는 개념에서 나오는 확인 문제 제안(T13)을 넘기고 처음부터 시작한다 */
export async function startFromBeginning(page: Page) {
  const fromStart = page.getByRole("button", { name: "처음부터 할래" });
  await expect(fromStart.or(page.getByRole("button", { name: /문제 풀기/ })).first()).toBeVisible();
  if (await fromStart.isVisible()) await fromStart.click();
}

/** 예시 노드(약분)를 처음부터 심화까지 모두 정답으로 진행한다. 노드 시작 화면에서 호출 */
export async function completeSimplifyNode(page: Page) {
  await startFromBeginning(page);
  for (const stage of ["concept", "principle", "reallife", "apply"]) {
    await page.getByRole("button", { name: /문제 풀기/ }).click();
    for (const p of node.stages[stage].problems) {
      await answer(page, p);
      await expect(page.getByRole("status")).toBeVisible();
      await page.getByRole("button", { name: /다음/ }).click();
    }
    await expect(page.getByRole("heading", { name: /통과!/ })).toBeVisible();
    await page.getByRole("button", { name: /계속하기/ }).click();
    // 검수된 쉬어가기 카드는 그 단계 뒤에 한 장씩 나온다
    for (const card of (node.breakCards ?? []).filter((c) => c.after === stage && c.reviewed)) {
      await expect(page.getByText("쉬어가기")).toBeVisible();
      await expect(page.getByText(card.title)).toBeVisible();
      if (card.type === "history") await page.screenshot({ path: "test-results/break-history.png" });
      await page.getByRole("button", { name: /계속하기/ }).click();
    }
  }
  await page.getByRole("button", { name: /도전!/ }).click();
  for (const p of node.stages.deepen.problems) {
    await answer(page, p);
    await page.getByRole("button", { name: /다음/ }).click();
  }
  await expect(page.getByRole("heading", { name: /학습을 마쳤어/ })).toBeVisible();
}

import { describe, expect, it } from "vitest";
import { loadAllNodes, loadIssueNodes, loadLearnableNodes } from "@/lib/content/loader";
import { issueMonth } from "@/lib/issues/monthly";

/**
 * 이달의 영어 뉴스 (T245): 국어 이달의 생각거리(T198)와 같은 달·같은 주제를 쉬운 영어 기사로.
 * 달마다 초등 한 편(e5 폴더) + 중등 한 편(m1 폴더). 기사는 공개 자료를 바탕으로 새로 쓰고 출처와 작성일을 밝힌다.
 */
const news = loadIssueNodes().filter((n) => n.subject === "english");
const korean = loadIssueNodes().filter((n) => n.subject === "korean");

describe("이달의 영어 뉴스 (T245)", () => {
  it("2027년 1월호부터 있고, 달마다 초등 한 편과 중등 한 편이 있다", () => {
    const months = [...new Set(news.map((n) => issueMonth(n.id)))];
    expect(months).toContain("2027-01");
    // 2027년 12월호까지 달마다 있다 (3~12월호는 2026-12-22 추가, 그달 1일부터 보인다)
    for (let i = 1; i <= 12; i++) expect(months, `2027-${String(i).padStart(2, "0")}`).toContain(`2027-${String(i).padStart(2, "0")}`);
    for (const m of months) {
      const of = news.filter((n) => issueMonth(n.id) === m);
      expect(of.filter((n) => n.grade === "e5"), `${m} 초등`).toHaveLength(1);
      expect(of.filter((n) => n.grade === "m1"), `${m} 중등`).toHaveLength(1);
    }
  });

  it("같은 달의 국어 생각거리가 있다 (같은 주제를 영어로)", () => {
    for (const n of news) {
      const krId = n.id.replace(/^en\.(e5|m1)\.news\./, "k.$1.issue.");
      expect(korean.some((k) => k.id === krId), `${n.id} → ${krId}`).toBe(true);
    }
  });

  it.each(news.map((n) => [n.id, n] as const))("%s: id 형식·영어 테마 형식·기사 출처와 작성일·단어 상자", (_id, n) => {
    expect(n.id).toMatch(/^en\.(e5|m1)\.news\.\d{4}-(0[1-9]|1[0-2])$/);
    expect(n.kind).toBe("theme");
    expect(n.prerequisites).toEqual([]);
    const article = n.stages.concept.intro.find((b) => b.type === "passage");
    expect(article?.type === "passage" && article.made).toBeFalsy();
    expect(article?.type === "passage" ? article.source : "", "출처·작성일").toMatch(/작성일 \d{4}-\d{2}-\d{2}/);
    expect(article?.type === "passage" ? (article.glossary?.length ?? 0) : 0).toBeGreaterThanOrEqual(5);
    // 두 친구의 생각·예시 글은 지어낸 글
    const made = Object.values(n.stages).flatMap((s) => s.intro).filter((b) => b.type === "passage" && b.made);
    expect(made.length).toBeGreaterThanOrEqual(1);
  });

  it("단원 지도·추천에는 없고 학습 화면에서는 열린다", () => {
    const unit = new Set(loadAllNodes().map((n) => n.id));
    const learnable = new Set(loadLearnableNodes().map((n) => n.id));
    for (const n of news) {
      expect(unit.has(n.id), n.id).toBe(false);
      expect(learnable.has(n.id), n.id).toBe(true);
    }
  });
});

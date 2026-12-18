import { describe, expect, it } from "vitest";
import { loadAllNodes, loadIssueNodes, loadLearnableNodes } from "@/lib/content/loader";
import { issueMonth } from "@/lib/issues/monthly";

/**
 * 이달의 생각거리 (T198): 달마다 초등 한 편(초등 학년 폴더) + 중등 한 편(중등 학년 폴더).
 * 기사 지문은 공개 자료를 바탕으로 새로 쓰고, 출처와 작성일을 밝힌다.
 */
const issues = loadIssueNodes().filter((n) => n.subject === "korean"); // 이달의 영어 뉴스(T245)는 en-news.test.ts

describe("이달의 생각거리 (T198)", () => {
  it("첫 묶음은 2027년 1월호이고, 달마다 초등 한 편과 중등 한 편이 있다", () => {
    const months = [...new Set(issues.map((n) => issueMonth(n.id)))];
    expect(months).toContain("2027-01");
    for (const m of months) {
      const of = issues.filter((n) => issueMonth(n.id) === m);
      expect(of.filter((n) => n.grade.startsWith("e")), `${m} 초등`).toHaveLength(1);
      expect(of.filter((n) => n.grade.startsWith("m")), `${m} 중등`).toHaveLength(1);
    }
  });

  it.each(issues.map((n) => [n.id, n] as const))("%s: id 형식·생각 테마 형식·기사 출처와 작성일", (_id, n) => {
    expect(n.id).toMatch(/^k\.(e5|e6|m1|m2|m3)\.issue\.\d{4}-(0[1-9]|1[0-2])$/);
    expect(n.subject).toBe("korean");
    expect(n.kind).toBe("theme");
    expect(n.prerequisites).toEqual([]);
    const article = n.stages.concept.intro.find((b) => b.type === "passage");
    expect(article?.type === "passage" && article.made).toBeFalsy();
    expect(article?.type === "passage" ? article.source : "", "출처·작성일").toMatch(/작성일 \d{4}-\d{2}-\d{2}/);
  });

  it("단원 지도·추천에는 없고 학습 화면에서는 열린다", () => {
    const unit = new Set(loadAllNodes().map((n) => n.id));
    const learnable = new Set(loadLearnableNodes().map((n) => n.id));
    for (const n of issues) {
      expect(unit.has(n.id), n.id).toBe(false);
      expect(learnable.has(n.id), n.id).toBe(true);
    }
  });
});

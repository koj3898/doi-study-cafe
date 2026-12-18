import { describe, expect, it } from "vitest";
import { englishNewsCard } from "@/lib/home/cards";

describe("홈 영어 탭의 이달의 영어 뉴스 카드 (T245)", () => {
  it("최신 묶음이 있을 때만, 영어 뉴스 화면으로 간다", () => {
    expect(englishNewsCard(undefined)).toBeUndefined();
    expect(englishNewsCard("2027년 1월")).toMatchObject({ href: "/issues?subject=english", title: "이달의 영어 뉴스 (2027년 1월)" });
  });
});

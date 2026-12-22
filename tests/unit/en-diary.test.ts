import { describe, expect, it } from "vitest";
import { appendDiaryWord, diaryIssues, diaryPromptFor, diaryReady, diaryWords } from "@/lib/english/diary";
import { loadDiaryBook } from "@/lib/english/diary-content";
import { STORY_LEVELS } from "@/lib/english/story";

describe("T247 한 줄 영어 일기", () => {
  const book = loadDiaryBook();
  it("학년마다 질문이 두 개 이상이고 콘텐츠 기준을 통과한다", () => {
    expect(diaryIssues(book)).toEqual([]);
    for (const level of STORY_LEVELS) expect(book.prompts.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(2);
  });
  it("같은 날짜와 학년에는 같은 질문을 고른다", () => {
    expect(diaryPromptFor(book, "m2", "2027-03-10")).toEqual(diaryPromptFor(book, "m2", "2027-03-10"));
  });
  it("영어 낱말 수로 쓰기 준비 여부를 판단하고 점수는 만들지 않는다", () => {
    const prompt = diaryPromptFor(book, "e5", "2027-03-10");
    expect(diaryWords("Today I'm very happy.")).toEqual(["Today", "I'm", "very", "happy"]);
    expect(diaryReady("Today I'm very happy.", prompt)).toBe(true);
    expect(diaryReady("I feel good.", prompt)).toBe(false);
    expect(diaryReady("a ".repeat(101), prompt)).toBe(false);
  });
  it("도움 낱말도 200자를 넘겨 넣지 않는다", () => {
    expect(appendDiaryWord("Today", "happy")).toBe("Today happy");
    const full = "a".repeat(199);
    expect(appendDiaryWord(full, "happy")).toBe(full);
  });
});

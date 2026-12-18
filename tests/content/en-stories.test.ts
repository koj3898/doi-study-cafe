import { describe, expect, it } from "vitest";
import { grade } from "@/lib/engine/grade";
import { STORY_LEVELS, storyIssues } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";

describe("매일 3분 영어 이야기 콘텐츠 (T249)", () => {
  const book = loadStoryBook();

  it("검사를 통과하고 학년마다 이야기가 4편 이상이다", () => {
    expect(storyIssues(book)).toEqual([]);
    for (const l of STORY_LEVELS) expect(book.stories.filter((s) => s.level === l).length).toBeGreaterThanOrEqual(4);
  });

  it("정답 보기를 고르면 채점 엔진이 맞다고 하고, 다른 보기는 틀리다고 한다", () => {
    for (const s of book.stories) {
      const a = s.question.answer;
      if (a.kind !== "choice") throw new Error(s.id);
      a.options.forEach((_, i) => {
        const status = grade(s.question, { kind: "choice", selected: [i] }).status;
        expect(status, `${s.id} 보기 ${i}`).toBe(a.correct.includes(i) ? "correct" : "incorrect");
      });
    }
  });

  it("정답 자리가 한쪽으로 몰리지 않는다", () => {
    const counts = [0, 0, 0];
    for (const s of book.stories) {
      const a = s.question.answer;
      if (a.kind === "choice") counts[a.correct[0]!] = (counts[a.correct[0]!] ?? 0) + 1;
    }
    for (const c of counts) expect(c).toBeGreaterThanOrEqual(3);
  });

  it("단어 상자 뜻은 비어 있지 않고 이야기마다 단어가 겹치지 않는다", () => {
    for (const s of book.stories) {
      const words = s.glossary.map((g) => g.word.toLowerCase());
      expect(new Set(words).size, s.id).toBe(words.length);
      for (const g of s.glossary) expect(g.meaning.trim().length, `${s.id} ${g.word}`).toBeGreaterThan(0);
    }
  });
});

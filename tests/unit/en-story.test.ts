import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { englishStoryCard } from "@/lib/home/cards";
import { publicStory, scoreStory, storyCardInfo, storyDoneOn, storyFor, storyIssues, storyLevelFor, storyWords, type Story, type StoryBook } from "@/lib/english/story";

const mk = (level: Story["level"], slug: string, correct = 0): Story => ({
  id: `en.story.${level}.${slug}`,
  level,
  title: "A Day",
  titleKo: "하루",
  text: "Tom has a red cap. ".repeat(level === "e5" ? 14 : level === "e6" ? 20 : level === "m1" ? 25 : level === "m2" ? 30 : 35).trim(),
  glossary: [{ word: "cap", meaning: "모자" }],
  question: { id: `en.story.${level}.${slug}.q`, type: "choice", level: "basic", prompt: "What does Tom have?", answer: { kind: "choice", options: ["a cap", "a dog", "a bag"], correct: [correct] }, solution: "모자를 가지고 있어요." },
});

const book: StoryBook = { id: "t", title: "t", stories: [mk("e5", "a"), mk("e5", "b", 1), mk("e6", "a"), mk("m1", "a"), mk("m2", "a"), mk("m3", "a")] };
const node = (grade: ConceptNode["grade"]) => ({ id: `en.${grade}.x`, subject: "english", grade }) as unknown as ConceptNode;

describe("매일 3분 영어 이야기 (T249)", () => {
  it("만든 이야기는 검사를 통과하고, 틀린 이야기는 걸러진다", () => {
    expect(storyIssues(book)).toEqual([]);
    const bad: StoryBook = { ...book, stories: [{ ...mk("e5", "a"), glossary: [{ word: "zebra", meaning: "얼룩말" }] }, { ...mk("e6", "a"), text: "Too short." }] };
    const issues = storyIssues(bad).join(" ");
    expect(issues).toContain("zebra");
    expect(issues).toContain("낱말 2개");
    expect(issues).toContain("m3: 이야기가 없어요");
  });

  it("낱말 수를 센다", () => {
    expect(storyWords("I'm Mina. I like cats!")).toBe(5);
  });

  it("이야기 학년은 익힌 영어 노드 가운데 가장 높은 학년 (없으면 초5, 고등은 중3)", () => {
    expect(storyLevelFor([])).toBe("e5");
    expect(storyLevelFor([node("e5"), node("m1"), node("e6")])).toBe("m1");
    expect(storyLevelFor([node("h1")])).toBe("m3");
  });

  it("같은 날은 같은 이야기, 다음 날은 학년 안에서 다음 이야기", () => {
    const a = storyFor(book, "e5", "2026-12-18")!;
    expect(storyFor(book, "e5", "2026-12-18")!.id).toBe(a.id);
    expect(storyFor(book, "e5", "2026-12-19")!.id).not.toBe(a.id);
    expect(storyFor(book, "e5", "2026-12-20")!.id).toBe(a.id);
    expect(storyFor({ ...book, stories: [] }, "e5", "2026-12-18")).toBeNull();
  });

  it("브라우저로 보낼 이야기에는 정답과 풀이가 없다", () => {
    const s = publicStory(mk("e5", "b", 2));
    expect(s.question.answer).toEqual({ kind: "choice", options: ["a cap", "a dog", "a bag"], correct: [0] });
    expect(s.question.solution).toBeUndefined();
  });

  it("채점 엔진으로 채점한다: 맞힘·틀림·안 고름", () => {
    const s = mk("e5", "a", 0);
    expect(scoreStory(s, { kind: "choice", selected: [0] })).toEqual({ correct: true, correctAnswer: "a cap", solution: "모자를 가지고 있어요." });
    expect(scoreStory(s, { kind: "choice", selected: [1] }).correct).toBe(false);
    expect(scoreStory(s, undefined).correct).toBe(false);
  });

  it("홈 카드: 오늘 들었으면 없고, 안 들었으면 오늘의 이야기 제목", () => {
    const now = new Date("2026-12-18T12:00:00+09:00");
    const info = storyCardInfo(book, "m1", [], now);
    expect(info).toEqual({ title: "A Day", level: "m1" });
    expect(englishStoryCard(info)).toMatchObject({ href: "/english/story", title: "매일 3분 영어 이야기", summary: "오늘의 이야기: A Day" });
    expect(storyCardInfo(book, "m1", [{ items: [], created_at: "2026-12-18T01:00:00Z" }], now)).toBeNull();
    expect(storyCardInfo(book, "m1", [{ items: [], created_at: "2026-12-17T01:00:00Z" }], now)).not.toBeNull();
    expect(englishStoryCard(null)).toBeUndefined();
    // 어제 시작해 자정 넘어 낸 답은 어제 이야기로 센다 (오늘 카드는 그대로 보인다)
    const lateRow = { items: [{ day: "2026-12-17" }], created_at: "2026-12-17T15:10:00Z" };
    expect(storyCardInfo(book, "m1", [lateRow], now)).not.toBeNull();
    expect(storyDoneOn([lateRow], "2026-12-17")).toBe(true);
    expect(storyDoneOn([{ items: [{ day: "2026-12-18" }], created_at: "2026-12-17T10:00:00Z" }], "2026-12-18")).toBe(true);
  });
});

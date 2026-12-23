import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { englishStoryCard } from "@/lib/home/cards";
import { heardDays, publicStory, scoreStory, storyCardInfo, storyDoneOn, storyFor, storyIssues, storyLevelFor, storyWords, type Story, type StoryBook } from "@/lib/english/story";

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

  it("기록이 없으면 같은 날은 같은 이야기, 다음 날은 학년 안에서 다음 이야기", () => {
    const a = storyFor(book, "e5", "2026-12-18")!;
    expect(storyFor(book, "e5", "2026-12-18")!.id).toBe(a.id);
    expect(storyFor(book, "e5", "2026-12-19")!.id).not.toBe(a.id);
    expect(storyFor(book, "e5", "2026-12-20")!.id).toBe(a.id);
    expect(storyFor({ ...book, stories: [] }, "e5", "2026-12-18")).toBeNull();
  });

  it("기록이 있으면 안 들은 이야기를 먼저, 다 들었으면 가장 오래전에 들은 이야기 (T276)", () => {
    const four: StoryBook = { ...book, stories: [mk("e5", "a"), mk("e5", "b"), mk("e5", "c"), mk("e5", "d"), ...book.stories.filter((s) => s.level !== "e5")] };
    const heard = (story: string, day: string) => ({ items: [{ story, day }], created_at: `${day}T10:00:00Z` });
    // 날짜 차례만으로는 12-19 와 12-23 이 같은 이야기 (4일마다 돈다)
    const d19 = storyFor(four, "e5", "2026-12-19")!.id;
    expect(storyFor(four, "e5", "2026-12-23")!.id).toBe(d19);
    // 12-19·12-20 에 들은 기록이 있으면 12-23 에는 안 들은 이야기가 나온다
    const d20 = storyFor(four, "e5", "2026-12-20", [heard(d19, "2026-12-19")])!.id;
    expect(d20).not.toBe(d19);
    const rows = [heard(d19, "2026-12-19"), heard(d20, "2026-12-20")];
    const d23 = storyFor(four, "e5", "2026-12-23", rows)!.id;
    expect([d19, d20]).not.toContain(d23);
    // 그날 들은 뒤에 다시 열어도 같은 이야기
    expect(storyFor(four, "e5", "2026-12-23", [...rows, heard(d23, "2026-12-23")])!.id).toBe(d23);
    // 네 편을 다 들었으면 가장 오래전에 들은 이야기
    const all = ["a", "b", "c", "d"].map((x, i) => heard(`en.story.e5.${x}`, `2026-12-1${i + 1}`));
    expect(storyFor(four, "e5", "2026-12-20", all)!.id).toBe("en.story.e5.a");
    // 다른 학년에서 들은 기록은 이 학년 고르기에 영향이 없다
    expect(storyFor(four, "m1", "2026-12-20", all)!.id).toBe("en.story.m1.a");
  });

  it("들은 날: 기록의 이야기 날짜가 있으면 그것, 없으면 저장 시각의 한국 날짜, 여러 번이면 마지막 날", () => {
    const days = heardDays([
      { items: [{ story: "x", day: "2026-12-17" }], created_at: "2026-12-17T15:10:00Z" },
      { items: [{ story: "y" }], created_at: "2026-12-17T15:10:00Z" },
      { items: [{ story: "x", day: "2026-12-20" }], created_at: "2026-12-20T01:00:00Z" },
      { items: "bad", created_at: "2026-12-20T01:00:00Z" },
    ]);
    expect(days.get("x")).toBe("2026-12-20");
    expect(days.get("y")).toBe("2026-12-18");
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

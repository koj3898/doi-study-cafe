import { describe, expect, it } from "vitest";
import { dialogueFor, dialogueIssues, dialoguesFor, spreadDialogue } from "@/lib/english/dialogue";
import { loadDialogueBook } from "@/lib/english/dialogue-content";

describe("T246 상황 영어 대화", () => {
  const book = loadDialogueBook();

  it("학년마다 두 상황, 상황마다 세 차례가 있다", () => {
    expect(dialogueIssues(book)).toEqual([]);
    for (const level of ["e5", "e6", "m1", "m2", "m3"] as const) {
      const list = dialoguesFor(book, level);
      expect(list).toHaveLength(2);
      expect(list.every((d) => d.turns.length === 3)).toBe(true);
    }
  });

  it("보기를 돌려도 정답 문장은 그대로다", () => {
    for (const original of book.dialogues) {
      const spread = spreadDialogue(original);
      original.turns.forEach((turn, i) => expect(spread.turns[i]!.options[spread.turns[i]!.correct]).toBe(turn.options[turn.correct]));
    }
  });

  it("주소의 상황 id가 학년과 맞을 때만 고른다", () => {
    expect(dialogueFor(book, "e5", "en.dialogue.e5.directions").id).toBe("en.dialogue.e5.directions");
    expect(dialogueFor(book, "e5", "en.dialogue.m3.travel").level).toBe("e5");
  });

  it("정답 자리가 한 곳에만 몰리지 않는다", () => {
    const places = new Set(book.dialogues.flatMap((d) => spreadDialogue(d).turns.map((t) => t.correct)));
    expect(places.size).toBe(3);
  });
});

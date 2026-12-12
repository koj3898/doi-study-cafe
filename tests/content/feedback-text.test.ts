import { describe, expect, it } from "vitest";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes } from "@/lib/content/loader";

describe("오늘의 한마디 문장 (content/meta/feedback.json)", () => {
  const text = loadFeedbackText();
  it("모든 노드의 오개념에 아이용 문장이 있다", () => {
    const missing = loadAllNodes().flatMap((n) => (n.misconceptions ?? []).filter((m) => !text.misconceptions[m.id]).map((m) => `${n.id}:${m.id}`));
    expect(missing).toEqual([]);
  });
  it("부정적 문구를 쓰지 않는다 (AGENTS.md 5절)", () => {
    const all = JSON.stringify(text);
    for (const word of ["틀렸어", "못했", "실패", "❌", "빨리"]) expect(all).not.toContain(word);
  });
});

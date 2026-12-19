import { describe, expect, it } from "vitest";
import { nextLetter, penpalFor, penpalLevel, savedLetters, validLetter } from "@/lib/english/penpal";
import { loadPenpalBook } from "@/lib/english/penpal-content";

describe("T251 가상 펜팔", () => {
  const pals = loadPenpalBook().pals;
  it("학년에 맞는 이야기 친구를 고른다", () => {
    expect(penpalLevel([])).toBe("e5");
    expect(penpalLevel(["e5", "m2"])).toBe("m2");
    expect(penpalLevel(["h1"])).toBe("m3");
    expect(penpalFor(pals, undefined, "e6").level).toBe("e6");
  });

  it("친구마다 안전 안내가 든 편지 세 편이 있다", () => {
    expect(pals).toHaveLength(5);
    for (const p of pals) {
      expect(p.letters).toHaveLength(3);
      expect(p.letters.map((l) => `${l.text} ${l.prompt}`).join(" ")).toMatch(/name|real|contact|school|address/i);
    }
  });

  it("저장 기록을 정리하고 같은 편지를 두 번 세지 않는다", () => {
    const rows = [{ items: [{ pal: "milo", letter: 0, text: "Hello, I like music and books.", day: "2026-12-18" }] }, { items: [{ pal: "milo", letter: 0, text: "duplicate", day: "2026-12-18" }] }];
    const saved = savedLetters(rows);
    expect(saved).toHaveLength(1);
    expect(nextLetter(pals[0]!, saved)).toBe(1);
    expect(nextLetter(pals[0]!, [saved[0]!, { ...saved[0]!, letter: 1 }, { ...saved[0]!, letter: 2 }])).toBe(3);
  });

  it("20~800자, 차례대로 한 번만 보낸 편지만 받는다", () => {
    const p = pals[0]!;
    const text = "Hello! I like music and drawing.";
    expect(validLetter(p, 0, text, [])).toBe(true);
    expect(validLetter(p, 1, text, [])).toBe(false);
    const saved = [{ pal: p.id, letter: 0, text, day: "2026-12-18" }];
    expect(validLetter(p, 0, text, saved)).toBe(false);
    expect(validLetter(p, 1, text, saved)).toBe(true);
    expect(validLetter(p, 1, "too short", saved)).toBe(false);
  });
});

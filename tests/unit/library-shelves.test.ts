import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { librarySubject, libraryShelves } from "@/lib/library/shelves";

const book = (id: string, grade: ConceptNode["grade"]): ConceptNode =>
  ({ id, version: "0.1", subject: "korean", grade, domain: "literature", kind: "theme", title: id, summary: `${id} 요약`, prerequisites: [], estimatedMinutes: 30, stages: {} }) as unknown as ConceptNode;

describe("고전 서재 책장 (T197)", () => {
  const books = [book("k.m1.lib.a", "m1"), book("k.e5.lib.b", "e5"), book("k.e5.lib.c", "e5"), book("k.e5.lib.d", "e5")];

  it("학년 순서로 책장을 묶고, 책이 없는 학년은 뺀다", () => {
    const shelves = libraryShelves(books);
    expect(shelves.map((s) => [s.grade, s.label])).toEqual([
      ["e5", "초5"],
      ["m1", "중1"],
    ]);
    expect(shelves[0].books.map((b) => b.nodeId)).toEqual(["k.e5.lib.b", "k.e5.lib.c", "k.e5.lib.d"]);
  });

  it("안 펼친 책 · 읽는 중(멈춘 단계로) · 다 읽은 책을 가른다", () => {
    const reading: NodeProgress = { ...newProgress("k.e5.lib.c", true), currentStage: "reallife", lastStudiedAt: "2026-12-18T00:00:00Z" };
    const done: NodeProgress = { ...newProgress("k.e5.lib.d", true), status: "mastered" };
    const opened: NodeProgress = newProgress("k.e5.lib.b", true); // 기록만 있고 한 문제도 안 풀었음
    const [e5] = libraryShelves(books, [reading, done, opened]);
    expect(e5.books.map((b) => [b.nodeId, b.state, b.href])).toEqual([
      ["k.e5.lib.b", "new", "/learn/k.e5.lib.b"],
      ["k.e5.lib.c", "reading", "/learn/k.e5.lib.c?stage=reallife"],
      ["k.e5.lib.d", "done", "/learn/k.e5.lib.d"],
    ]);
  });
});

describe("홈 국어 탭의 고전 서재 카드 (T197)", () => {
  it("책이 없으면 카드도 없고, 다 읽은 책 수를 함께 보여 준다", async () => {
    const { libraryCard } = await import("@/lib/home/cards");
    expect(libraryCard(0, 0)).toBeUndefined();
    expect(libraryCard(20, 0)).toMatchObject({ href: "/library", title: "고전 서재" });
    expect(libraryCard(20, 3)?.summary).toContain("20편 가운데 3편");
  });
});

describe("영어 서재 (T244)", () => {
  it("주소 ?subject=english 면 영어 서재, 그 밖에는 국어 고전 서재", () => {
    expect(librarySubject("english")).toBe("english");
    expect(librarySubject(["english", "korean"])).toBe("english");
    expect(librarySubject(undefined)).toBe("korean");
    expect(librarySubject("math")).toBe("korean");
  });

  it("홈 영어 탭 카드는 영어 서재로 가고, 다 읽은 수를 보여 준다", async () => {
    const { englishLibraryCard } = await import("@/lib/home/cards");
    expect(englishLibraryCard(0, 0)).toBeUndefined();
    expect(englishLibraryCard(30, 0)).toMatchObject({ href: "/library?subject=english", title: "영어 서재" });
    expect(englishLibraryCard(30, 2)?.summary).toContain("30편 가운데 2편");
  });
});

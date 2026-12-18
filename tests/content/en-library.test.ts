import { describe, expect, it } from "vitest";
import { loadAllNodes, loadLearnableNodes, loadLibraryNodes, loadNode } from "@/lib/content/loader";
import type { Grade } from "@/lib/content/types";

/**
 * 영어 서재 (T244): 학년마다 6편, 모두 30편. 저작권이 끝난 고전·동화를 쉬운 영어로 새로 쓴 읽을거리.
 * 국어 고전 서재(T197)와 같은 작품은 "영어로 다시 만나기" 표시를 단다.
 */
const books = loadLibraryNodes().filter((b) => b.subject === "english");

const PLAN: Record<string, string[]> = {
  e5: ["tortoise-hare", "ugly-duckling", "pinocchio", "oz", "elves-shoemaker", "secret-garden"],
  e6: ["robinson", "tom-sawyer", "eighty-days", "alice", "heidi", "jungle-book"],
  m1: ["treasure-island", "sherlock", "little-women", "christmas-carol", "happy-prince", "anne"],
  m2: ["frankenstein", "don-quixote", "twenty-thousand", "call-wild", "black-beauty", "gift-magi"],
  m3: ["pride-prejudice", "les-miserables", "romeo-juliet", "jane-eyre", "time-machine", "last-leaf"],
};

/** 국어 고전 서재에도 있는 작품 (영어 id → 국어 id) */
const AGAIN: Record<string, string> = {
  "en.e5.lib.pinocchio": "k.e5.lib.pinocchio",
  "en.e5.lib.oz": "k.e5.lib.oz",
  "en.e5.lib.secret-garden": "k.e5.lib.secret-garden",
  "en.e6.lib.robinson": "k.e6.lib.robinson",
  "en.e6.lib.tom-sawyer": "k.e6.lib.tom-sawyer",
  "en.e6.lib.eighty-days": "k.e6.lib.eighty-days",
  "en.m1.lib.treasure-island": "k.m1.lib.treasure-island",
  "en.m1.lib.sherlock": "k.m1.lib.sherlock",
  "en.m1.lib.little-women": "k.m1.lib.little-women",
  "en.m2.lib.frankenstein": "k.m2.lib.frankenstein",
  "en.m2.lib.don-quixote": "k.m2.lib.don-quixote",
  "en.m3.lib.pride-prejudice": "k.m3.lib.pride-prejudice",
  "en.m3.lib.les-miserables": "k.m3.lib.les-miserables",
};

describe("영어 서재 작품 (T244)", () => {
  it("학년마다 계획한 6편이 있다 (모두 30편)", () => {
    for (const [grade, slugs] of Object.entries(PLAN)) {
      expect(new Set(books.filter((b) => b.grade === (grade as Grade)).map((b) => b.id)), grade).toEqual(new Set(slugs.map((s) => `en.${grade}.lib.${s}`)));
    }
    expect(books).toHaveLength(30);
  });

  it.each(books.map((b) => [b.id, b] as const))("%s: 영어 읽기 테마 형식, 선수 없음, 지문에 출처와 단어 상자", (_id, b) => {
    expect(b.kind).toBe("theme");
    expect(b.domain).toBe("reading");
    expect(b.prerequisites).toEqual([]);
    const passages = Object.values(b.stages).flatMap((s) => s.intro.filter((x) => x.type === "passage"));
    for (const p of passages) {
      if (p.type !== "passage") continue;
      expect(p.made, `${b.id} ${p.title}`).toBeFalsy();
      expect(p.source, `${b.id} ${p.title} 출처`).toMatch(/쉬운 영어로 새로 (풀어|옮겨) 썼어요/);
      expect(p.glossary?.length ?? 0, `${b.id} ${p.title} 단어 상자`).toBeGreaterThanOrEqual(3);
    }
    // 긴 글 쓰는 단계에서 줄거리와 장면을 다시 볼 수 있다
    for (const s of ["apply", "creative"] as const) expect(b.stages[s]?.intro.filter((x) => x.type === "passage")).toHaveLength(2);
    // 장면 고르기의 정답 대사는 장면 지문에 있는 줄이다
    const scene = b.stages.reallife.intro.find((x) => x.type === "passage");
    const hl = b.stages.reallife.problems.find((p) => p.answer.kind === "highlight");
    if (scene?.type === "passage" && hl?.answer.kind === "highlight") expect(hl.answer.sentences).toEqual(scene.paragraphs);
  });

  it("국어 고전 서재와 같은 작품은 '영어로 다시 만나기' 표시를 단다", () => {
    const korean = new Set(loadLibraryNodes().filter((b) => b.subject === "korean").map((b) => b.id));
    for (const b of books) {
      const again = AGAIN[b.id];
      if (again) {
        expect(korean.has(again), `${again} 이 국어 서재에 있다`).toBe(true);
        expect(b.summary, b.id).toMatch(/^🔁 영어로 다시 만나기/);
      } else expect(b.summary, b.id).not.toMatch(/다시 만나기/);
    }
  });

  it("단원 지도·추천(loadAllNodes)에는 들어가지 않고, 학습 화면(loadNode·loadLearnableNodes)에서는 열린다", () => {
    const unitIds = new Set(loadAllNodes().map((n) => n.id));
    for (const b of books) expect(unitIds.has(b.id), b.id).toBe(false);
    expect(loadNode(books[0].id).id).toBe(books[0].id);
    const learnable = new Set(loadLearnableNodes().map((n) => n.id));
    for (const b of books) expect(learnable.has(b.id), b.id).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { loadAllNodes, loadLearnableNodes, loadLibraryNodes, loadNode } from "@/lib/content/loader";
import type { Grade } from "@/lib/content/types";

/**
 * 고전 서재 (T197): 학년마다 고전 4편, 모두 20편. 계획 문서의 작품 목록 그대로.
 * 작품은 생각 테마 형식이고, 줄거리·장면은 원작을 바탕으로 새로 쓴 글이라 출처를 밝힌다.
 */
const books = loadLibraryNodes().filter((b) => b.subject === "korean"); // 영어 서재(T244)는 en-library.test.ts

const PLAN: Record<string, string[]> = {
  e5: ["k.e5.lib.pinocchio", "k.e5.lib.oz", "k.e5.lib.secret-garden", "k.e5.lib.heungbu"],
  e6: ["k.e6.lib.robinson", "k.e6.lib.tom-sawyer", "k.e6.lib.eighty-days", "k.e6.lib.simcheong"],
  m1: ["k.m1.lib.treasure-island", "k.m1.lib.sherlock", "k.m1.lib.little-women", "k.m1.lib.hong-gildong"],
  m2: ["k.m2.lib.frankenstein", "k.m2.lib.old-man-sea", "k.m2.lib.don-quixote", "k.m2.lib.chunhyang"],
  m3: ["k.m3.lib.demian", "k.m3.lib.les-miserables", "k.m3.lib.pride-prejudice", "k.m3.lib.yangban"],
};

describe("고전 서재 작품 (T197)", () => {
  it("학년마다 계획한 4편이 있다 (모두 20편)", () => {
    for (const [grade, ids] of Object.entries(PLAN)) {
      expect(new Set(books.filter((b) => b.grade === (grade as Grade)).map((b) => b.id)), grade).toEqual(new Set(ids));
    }
    expect(books).toHaveLength(20);
  });

  it.each(books.map((b) => [b.id, b] as const))("%s: 국어 생각 테마 형식, 선수 없음, 줄거리·장면 지문에 출처", (_id, b) => {
    expect(b.subject).toBe("korean");
    expect(b.kind).toBe("theme");
    expect(b.domain).toBe("literature");
    expect(b.prerequisites).toEqual([]);
    const passages = Object.values(b.stages).flatMap((s) => s.intro.filter((x) => x.type === "passage"));
    // 원작을 바탕으로 새로 쓴 줄거리·장면은 출처를 밝히고, '만든 이야기' 표시는 예시 글에만
    for (const p of passages) {
      if (p.type !== "passage") continue;
      if (p.made) expect(p.title, `${b.id} 만든 글은 예시 글`).toBe("예시 글 두 편");
      else expect(p.source, `${b.id} ${p.title} 출처`).toMatch(/새로 (풀어|옮겨) 썼어요/);
    }
    // 내 생각 쓰기·반대편 생각 단계에 줄거리와 장면이 다시 나온다 (긴 글 쓰는 화면에서 볼 수 있게)
    for (const s of ["apply", "creative"] as const) expect(b.stages[s]?.intro.filter((x) => x.type === "passage")).toHaveLength(2);
  });

  it("단원 지도·추천(loadAllNodes)에는 들어가지 않고, 학습 화면(loadNode·loadLearnableNodes)에서는 열린다", () => {
    const unitIds = new Set(loadAllNodes().map((n) => n.id));
    for (const b of books) expect(unitIds.has(b.id), b.id).toBe(false);
    expect(loadNode(books[0].id).id).toBe(books[0].id);
    const learnable = new Set(loadLearnableNodes().map((n) => n.id));
    for (const b of books) expect(learnable.has(b.id), b.id).toBe(true);
  });

  it("초6 네 작품은 6국02-06 읽기 습관 점검과 다음 읽기 계획 활동을 제공한다", () => {
    const e6 = books.filter((book) => book.grade === "e6");
    expect(e6).toHaveLength(4);
    for (const book of e6) {
      const activity = book.stages.deepen.problems.find((problem) => problem.id === "d1");
      expect(activity?.prompt, book.id).toContain("읽기 습관");
      expect(activity?.prompt, book.id).toContain("스스로 찾아 읽을 글");
      expect(activity?.answer.kind, book.id).toBe("essay");
      if (activity?.answer.kind !== "essay") continue;
      expect(activity.answer.rubric, book.id).toEqual(expect.arrayContaining([
        expect.stringContaining("고치고 싶은 읽기 습관"),
        expect.stringContaining("스스로 고르고"),
        expect.stringContaining("구체적으로 계획"),
      ]));
    }
  });
});

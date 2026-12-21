import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadStemBook } from "@/lib/english/stem-content";
import { spreadStemLesson, stemIssues, stemLessonFor } from "@/lib/english/stem";
import { STORY_LEVELS } from "@/lib/english/story";

describe("T248 수학·과학을 영어로", () => {
  const book = loadStemBook();
  it("학년마다 수학·과학 한 수업이 있고 콘텐츠 기준을 통과한다", () => {
    expect(stemIssues(book)).toEqual([]);
    for (const level of STORY_LEVELS) for (const subject of ["math", "science"] as const) expect(stemLessonFor(book, level, subject).subject).toBe(subject);
  });
  it("모든 수업이 실제 수학·과학 노드를 가리킨다", () => {
    const nodes = new Map(loadAllNodes().map((node) => [node.id, node]));
    for (const lesson of book.lessons) {
      const node = nodes.get(lesson.sourceNodeId);
      expect(node, lesson.id).toBeDefined();
      expect(node?.subject, lesson.id).toBe(lesson.subject);
      expect(node?.grade, lesson.id).toBe(lesson.level);
    }
  });
  it("보기 순서를 돌려도 정답 문장을 보존하고 자리가 고르게 섞인다", () => {
    const positions = new Set<number>();
    for (const lesson of book.lessons) {
      const answer = lesson.options[lesson.correct];
      const spread = spreadStemLesson(lesson);
      expect(spread.options[spread.correct]).toBe(answer);
      positions.add(spread.correct);
    }
    expect(positions).toEqual(new Set([0, 1, 2]));
  });
});

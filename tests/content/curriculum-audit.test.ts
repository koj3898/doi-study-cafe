import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";

/** T277: 고등(h1~h3) 칸을 더했다. 고등 영어 단원 PR 마다 영어 고등 칸을 늘린다(en-high-sequence.md). T302~: 고등 수학 단원 PR 마다 수학 고등 칸을 늘린다(h-math-sequence.md). T341~: 고등 과학 단원 PR 마다 과학 고등 칸을 늘린다(h-science-sequence.md). T421~: 고등 국어 단원 PR 마다 국어 고등 칸을 늘린다(k-high-sequence.md) */
const grades = ["e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"] as const;
const expected = {
  korean: { nodes: [32, 32, 32, 32, 32, 32, 28, 0], units: [8, 8, 8, 8, 8, 8, 7, 0] },
  english: { nodes: [32, 32, 32, 32, 32, 32, 32, 32], units: [8, 8, 8, 8, 8, 8, 8, 8] },
  math: { nodes: [50, 33, 41, 31, 29, 47, 40, 20], units: [12, 12, 10, 9, 8, 15, 13, 6] },
  science: { nodes: [25, 27, 28, 33, 33, 48, 52, 0], units: [8, 8, 7, 8, 8, 12, 13, 0] },
} as const;

describe("T266 초5~중3 교육과정 구현 수량", () => {
  const nodes = loadAllNodes();
  const unitTests = loadUnitTests();

  for (const [subject, counts] of Object.entries(expected)) {
    it(`${subject}의 학년별 노드와 단원 평가 수를 고정한다`, () => {
      expect(grades.map((grade) => nodes.filter((node) => node.subject === subject && node.grade === grade).length)).toEqual(counts.nodes);
      expect(grades.map((grade) => unitTests.filter((test) => test.subject === subject && test.grade === grade).length)).toEqual(counts.units);
    });
  }

  it("전체 267단원, 1009노드, 267단원 평가다 (T268 중3 상자그림, T271 성취기준 보완 노드 5개, T278~ 고등 영어, T303~ 고등 수학 포함, T341~ 고등 과학 포함, T421~ 고등 국어 포함)", () => {
    expect(nodes).toHaveLength(1009);
    expect(unitTests).toHaveLength(267);
    expect(Object.values(expected).reduce((sum, item) => sum + item.units.reduce<number>((a, b) => a + b, 0), 0)).toBe(267);
  });
});


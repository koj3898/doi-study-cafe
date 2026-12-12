import { describe, expect, it } from "vitest";
import { buildGraph, loadAllNodes } from "@/lib/content/loader";
import { STAGE_ORDER as STAGES } from "@/lib/content/types";

/** T14 §2 노드 작성 기준: 모든 교과 노드가 같은 분량·형식을 지킨다 */
const nodes = loadAllNodes();
const COUNTS = { concept: 3, principle: 3, reallife: 3, apply: 5, deepen: 2 } as const;

describe("노드 작성 기준 (T14 §2)", () => {
  it.each(nodes.map((n) => [n.id, n] as const))("%s", (_id, n) => {
    for (const s of STAGES) {
      const st = n.stages[s];
      expect(st.problems.length, `${s} 문제 수`).toBe(COUNTS[s]);
      expect(st.pass.of).toBe(st.problems.length);
      expect(new Set(st.problems.map((p) => p.id)).size).toBe(st.problems.length);
    }
    expect(n.stages.deepen.pass.optional).toBe(true);
    expect(n.stages.principle.problems.some((p) => p.answer.kind === "self-check"), "원리 설명 문제").toBe(true);
    const cards = n.breakCards ?? [];
    expect(cards.length).toBeGreaterThanOrEqual(2);
    expect(cards.some((c) => c.type === "puzzle"), "퍼즐 카드").toBe(true);
    // T15: 역사·인물 카드는 출처를 확인한 뒤에만 보인다
    for (const c of cards) {
      if (c.reviewed && (c.type === "history" || c.type === "person")) {
        expect(c.sources?.length ?? 0, `${c.title} 출처`).toBeGreaterThan(0);
        for (const u of c.sources ?? []) expect(u).toMatch(/^https:\/\//);
      }
    }
    const ids = new Set((n.misconceptions ?? []).map((m) => m.id));
    expect(ids.size).toBeGreaterThan(0);
    const used = STAGES.flatMap((s) => n.stages[s].problems.flatMap((p) => (p.wrongAnswers ?? []).map((w) => w.misconception)));
    for (const m of used) expect(ids.has(m), `${m} 정의`).toBe(true);
    for (const m of ids) expect(used.includes(m), `${m} 연결된 오답`).toBe(true);
    expect(n.gifted?.tiers.length).toBe(3);
  });

  it("MVP 안의 선수 노드는 모두 콘텐츠에 있다", () => {
    expect(buildGraph(nodes).missingPrerequisites.filter((m) => m.missing.startsWith("m.e5."))).toEqual([]);
  });

  it("MVP 13개 노드가 모두 있다", () => {
    expect(nodes.filter((n) => n.grade === "e5").length).toBeGreaterThanOrEqual(13);
  });
});

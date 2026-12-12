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
    expect(n.breakCards?.length ?? 0).toBe(2);
    const ids = new Set((n.misconceptions ?? []).map((m) => m.id));
    expect(ids.size).toBeGreaterThan(0);
    const used = STAGES.flatMap((s) => n.stages[s].problems.flatMap((p) => (p.wrongAnswers ?? []).map((w) => w.misconception)));
    for (const m of used) expect(ids.has(m), `${m} 정의`).toBe(true);
    for (const m of ids) expect(used.includes(m), `${m} 연결된 오답`).toBe(true);
    expect(n.gifted?.tiers.length).toBe(3);
  });

  it("MVP 안의 선수 노드는 모두 콘텐츠에 있다", () => {
    const g = buildGraph(nodes);
    const ids = new Set(nodes.map((n) => n.id));
    expect(g.missingPrerequisites.filter((m) => m.missing.startsWith("m.e5.") && !ids.has(m.missing)).map((m) => m.missing)).toEqual(
      // 아직 작성 전인 묶음 2·3 노드만 남는다
      g.missingPrerequisites.filter((m) => m.missing.startsWith("m.e5.frac.")).map((m) => m.missing),
    );
  });
});

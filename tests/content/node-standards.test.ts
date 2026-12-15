import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildGraph, loadAllNodes } from "@/lib/content/loader";
import { stageOf, stagesOf, type StageName } from "@/lib/content/types";

/** T14 §2 노드 작성 기준: 모든 교과 노드가 같은 분량·형식을 지킨다 */
const nodes = loadAllNodes();
/** 단계별 문제 수. 과학은 탐구(reallife)·추리(apply) 다음에 창의 사고(creative) 2문제가 있다 (T113) */
const COUNTS: Record<StageName, number> = { concept: 3, principle: 3, reallife: 3, apply: 5, creative: 2, deepen: 2 };

describe("노드 작성 기준 (T14 §2, 과학 T113)", () => {
  it.each(nodes.map((n) => [n.id, n] as const))("%s", (_id, n) => {
    const STAGES = stagesOf(n);
    expect(Object.keys(n.stages).sort(), "단계 목록").toEqual([...STAGES].sort());
    for (const s of STAGES) {
      const st = stageOf(n, s);
      expect(st.problems.length, `${s} 문제 수`).toBe(COUNTS[s]);
      expect(st.pass.of).toBe(st.problems.length);
      expect(new Set(st.problems.map((p) => p.id)).size).toBe(st.problems.length);
    }
    expect(n.stages.deepen.pass.optional).toBe(true);
    expect(n.stages.principle.problems.some((p) => p.answer.kind === "self-check"), "원리 설명 문제").toBe(true);
    const cards = n.breakCards ?? [];
    if (n.subject === "science") {
      // 창의 사고는 정답이 없는 열린 질문: 스스로 점검만 한다
      expect(stageOf(n, "creative").problems.every((p) => p.answer.kind === "self-check"), "창의 사고는 스스로 점검").toBe(true);
      expect(cards.length, "흥미 카드").toBeGreaterThanOrEqual(1);
      expect(cards.every((c) => ["story", "person", "field", "history", "puzzle"].includes(c.type))).toBe(true);
    } else {
      expect(cards.length).toBeGreaterThanOrEqual(2);
      expect(cards.some((c) => c.type === "puzzle"), "퍼즐 카드").toBe(true);
    }
    // T15: 역사·인물 카드는 출처를 확인한 뒤에만 보인다
    for (const c of cards) {
      if (c.reviewed && (c.type === "history" || c.type === "person")) {
        expect(c.sources?.length ?? 0, `${c.title} 출처`).toBeGreaterThan(0);
        for (const u of c.sources ?? []) expect(u).toMatch(/^https:\/\//);
      }
    }
    const ids = new Set((n.misconceptions ?? []).map((m) => m.id));
    expect(ids.size).toBeGreaterThan(0);
    const used = STAGES.flatMap((s) => stageOf(n, s).problems.flatMap((p) => (p.wrongAnswers ?? []).map((w) => w.misconception)));
    for (const m of used) expect(ids.has(m), `${m} 정의`).toBe(true);
    for (const m of ids) expect(used.includes(m), `${m} 연결된 오답`).toBe(true);
    expect(n.gifted?.tiers.map((t) => t.tier).slice(0, 3)).toEqual([1, 2, 3]);
    const t4 = n.gifted?.tiers.find((t) => t.tier === 4);
    expect(n.gifted?.tiers.length).toBe(t4 ? 4 : 3);
    if (t4) {
      // T60 올림피아드 4층: 3문제, 1문제 이상 통과, 자동 채점 가능한 정답만
      expect(t4.problems.length).toBe(3);
      expect(t4.pass).toEqual({ minCorrect: 1, of: 3 });
      expect(new Set(t4.problems.map((p) => p.id))).toEqual(new Set(["g4-1", "g4-2", "g4-3"]));
      for (const p of t4.problems) expect(["number", "fraction", "number-set", "choice"]).toContain(p.answer.kind);
    }
  });

  it("올림피아드 4층은 T60 표의 노드(단원마다 하나)에만 있다", () => {
    const doc = readFileSync(join(process.cwd(), "docs/tasks/T60-olympiad-tier.md"), "utf8");
    const listed = [...doc.matchAll(/^\| (?:초|중)\d \| [^|]+ \| (m\.[a-z0-9.-]+) \|$/gm)].map((m) => m[1]).sort();
    const withT4 = nodes.filter((n) => n.subject === "math" && n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id).sort();
    expect(listed.length).toBe(34);
    expect(withT4).toEqual(listed);
  });

  it("MVP 안의 선수 노드는 모두 콘텐츠에 있다", () => {
    expect(buildGraph(nodes).missingPrerequisites.filter((m) => m.missing.startsWith("m.e5."))).toEqual([]);
  });

  it("MVP 13개 노드가 모두 있다", () => {
    expect(nodes.filter((n) => n.grade === "e5").length).toBeGreaterThanOrEqual(13);
  });
});

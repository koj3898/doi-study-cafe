import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildGraph, loadAllNodes, loadExtraNodes } from "@/lib/content/loader";
import { stageOf, stagesOf, type ConceptNode, type StageName } from "@/lib/content/types";

/** T14 §2 노드 작성 기준: 모든 교과 노드가 같은 분량·형식을 지킨다 */
const nodes = loadAllNodes();
/** 단계별 문제 수. 과학은 탐구(reallife)·추리(apply) 다음에 창의 사고(creative) 2문제가 있다 (T113) */
const COUNTS: Record<StageName, number> = { concept: 3, principle: 3, reallife: 3, apply: 5, creative: 2, deepen: 2 };
/** 국어 생각 테마 노드 (T155): 읽고 확인 2 · 쟁점 2 · 근거 나누기 2 (채점) → 내 생각 1 · 반대편 1 · 예시 글과 견주기 1 (긴 글) */
const THEME_COUNTS: Record<StageName, number> = { concept: 2, principle: 2, reallife: 2, apply: 1, creative: 1, deepen: 1 };
const GRADED_KINDS = new Set(["number", "fraction", "number-set", "fraction-set", "choice", "order", "match", "text", "highlight", "rule"]);

describe("국어 생각 테마·영어 월드 테마·고전 서재·생각거리 노드 기준 (T155, T200, T197, T198)", () => {
  const themes = [...nodes, ...loadExtraNodes()].filter((n) => n.kind === "theme");
  const rows: [string, ConceptNode | null][] = themes.length ? themes.map((n) => [n.id, n]) : [["(아직 없음)", null]];
  it.each(rows)("%s", (_id, n) => {
    if (!n) return;
    expect(["korean", "english"]).toContain(n.subject);
    const STAGES = stagesOf(n);
    expect(Object.keys(n.stages).sort(), "단계 목록").toEqual([...STAGES].sort());
    for (const s of STAGES) {
      const st = stageOf(n, s);
      expect(st.problems.length, `${s} 문제 수`).toBe(THEME_COUNTS[s]);
      expect(st.pass.of).toBe(st.problems.length);
      const writing = s === "apply" || s === "creative" || s === "deepen";
      for (const p of st.problems) {
        // 영어 월드 테마(T200)는 예시 글을 듣고 따라 말하기(speak)도 쓸 수 있다
        if (writing) expect(n.subject === "english" && s === "deepen" ? ["essay", "speak"] : ["essay"], `${s} ${p.id} 는 긴 글`).toContain(p.answer.kind);
        else expect(GRADED_KINDS.has(p.answer.kind), `${s} ${p.id} 는 채점 문제`).toBe(true);
      }
    }
    expect(n.stages.deepen.pass.optional).toBe(true);
    // 읽기 자료(지문)가 첫 단계에 있다
    expect(n.stages.concept.intro.some((b) => b.type === "passage"), "지문").toBe(true);
  });
});

describe("노드 작성 기준 (T14 §2, 과학 T113)", () => {
  it.each(nodes.filter((n) => n.kind !== "theme").map((n) => [n.id, n] as const))("%s", (_id, n) => {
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
    if (n.subject === "korean") {
      // 국어 내 생각 쓰기(T155)는 정답이 없는 열린 질문: 스스로 점검·긴 글만
      expect(stageOf(n, "creative").problems.every((p) => p.answer.kind === "self-check" || p.answer.kind === "essay"), "내 생각 쓰기는 스스로 점검").toBe(true);
      expect(cards.length, "흥미 카드").toBeGreaterThanOrEqual(1);
    } else if (n.subject === "english") {
      // 영어 말하고 쓰기(T200)는 따라 말하기·내 문장 쓰기: 스스로 점검·긴 글·따라 말하기만
      expect(stageOf(n, "creative").problems.every((p) => ["self-check", "essay", "speak"].includes(p.answer.kind)), "말하고 쓰기는 스스로 점검").toBe(true);
      expect(cards.length, "흥미 카드").toBeGreaterThanOrEqual(1);
    } else if (n.subject === "science") {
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
      // 국어(T155)는 짧은 답·근거 고르기·순서·짝 맞추기도 쓸 수 있다
      const allowed = n.subject === "korean" || n.subject === "english" ? ["choice", "text", "highlight", "order", "match"] : ["number", "fraction", "number-set", "choice"];
      for (const p of t4.problems) expect(allowed).toContain(p.answer.kind);
    }
  });

  it("올림피아드 4층은 T60 표의 노드(단원마다 하나)에만 있다", () => {
    const doc = readFileSync(join(process.cwd(), "docs/tasks/T60-olympiad-tier.md"), "utf8");
    const listed = [...doc.matchAll(/^\| (?:초|중|고)\d \| [^|]+ \| (m\.[a-z0-9.-]+) \|$/gm)].map((m) => m[1]).sort();
    const withT4 = nodes.filter((n) => n.subject === "math" && n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id).sort();
    // 초5~중3 51단원 + 고등 수학(T303~, h-math-sequence.md) 만든 단원 수
    expect(listed.length).toBe(83);
    expect(withT4).toEqual(listed);
  });

  it("MVP 안의 선수 노드는 모두 콘텐츠에 있다", () => {
    expect(buildGraph(nodes).missingPrerequisites.filter((m) => m.missing.startsWith("m.e5."))).toEqual([]);
  });

  it("MVP 13개 노드가 모두 있다", () => {
    expect(nodes.filter((n) => n.grade === "e5").length).toBeGreaterThanOrEqual(13);
  });
});

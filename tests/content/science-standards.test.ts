import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { validateScene, type SceneConfig } from "@/lib/content/scene";
import type { VisualBlock } from "@/lib/content/types";

/**
 * 과학 콘텐츠 공통 기준 (T113 형식, T114~ 단원).
 * 모든 과학 노드·영재 트랙·단원 평가 문제에 대해 정답 형식이 바르고, 정답이 채점 엔진에서 맞고,
 * 예상 오답은 오답으로 채점되는지 본다. 단원마다 흥미 카드 세 종류가 모두 있는지도 본다.
 */
const nodes = loadAllNodes().filter((n) => n.subject === "science");
const tests = loadUnitTests().filter((t) => t.subject === "science");

function correctOf(p: Problem): Response | null {
  const a = p.answer;
  switch (a.kind) {
    case "number":
      return { kind: "number", value: a.value };
    case "choice":
      return { kind: "choice", selected: a.correct };
    case "number-set":
      return { kind: "number-set", values: a.values };
    case "fraction":
      return { kind: "fraction", value: a.value };
    case "order":
      return { kind: "order", sequence: a.correct };
    case "match":
      return { kind: "match", pairs: a.correct };
    default:
      return null;
  }
}

function wrongResponse(p: Problem, value: unknown): Response {
  switch (p.answer.kind) {
    case "choice":
      return { kind: "choice", selected: Array.isArray(value) ? (value as number[]) : [value as number] };
    case "number":
      return { kind: "number", value: value as number };
    case "order":
      return { kind: "order", sequence: value as number[] };
    case "match":
      return { kind: "match", pairs: value as number[] };
    default:
      throw new Error(`오답 연결을 확인하지 않는 형식: ${p.answer.kind}`);
  }
}

const isPerm = (xs: number[], n: number) => xs.length === n && new Set(xs).size === n && xs.every((x) => Number.isInteger(x) && x >= 0 && x < n);

/** 정답 형식이 바른지: 보기 중복 없음, 순서 문제는 섞어 놓음, 짝 맞추기 번호가 바름 */
function shapeIssues(p: Problem): string[] {
  const a = p.answer;
  const out: string[] = [];
  if (a.kind === "choice") {
    if (new Set(a.options).size !== a.options.length) out.push("보기 중복");
    if (!a.correct.every((i) => i >= 0 && i < a.options.length)) out.push("정답 번호");
    if (new Set(a.correct).size !== a.correct.length) out.push("정답 번호 중복");
    if (a.correct.length === a.options.length) out.push("모든 보기가 정답");
  }
  if (a.kind === "order") {
    if (!isPerm(a.correct, a.items.length)) out.push("순서 정답은 items 번호를 한 번씩");
    if (a.correct.every((v, i) => v === i)) out.push("items 를 정답 순서와 다르게 섞어야 함");
    if (new Set(a.items).size !== a.items.length) out.push("카드 중복");
  }
  if (a.kind === "match") {
    if (a.correct.length !== a.left.length) out.push("짝 수");
    if (!a.correct.every((j) => Number.isInteger(j) && j >= 0 && j < a.right.length)) out.push("짝 번호");
    if (new Set(a.correct).size !== a.correct.length) out.push("한 짝을 두 번 씀");
    if (a.right.length === a.left.length && a.correct.every((v, i) => v === i)) out.push("짝을 정답 순서와 다르게 섞어야 함");
  }
  if (a.kind === "number-set" && new Set(a.values).size !== a.values.length) out.push("답 중복");
  return out;
}

function problemsOf(n: ConceptNode): { where: string; p: Problem }[] {
  return [
    ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s}`, p }))),
    ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier}`, p }))),
  ];
}

const all = [...nodes.flatMap(problemsOf), ...tests.flatMap((t) => t.rounds.flatMap((r) => r.problems.map((p) => ({ where: `${t.id} ${r.round}회`, p }))))];

describe("과학 콘텐츠 공통 기준", () => {
  it("과학 콘텐츠가 있다", () => {
    expect(nodes.length).toBeGreaterThan(0);
    expect(tests.length).toBeGreaterThan(0);
  });

  it.each(all.map(({ where, p }) => [`${where} ${p.id}`, p] as const))("%s: 정답 형식과 채점", (_name, p) => {
    expect(shapeIssues(p)).toEqual([]);
    const r = correctOf(p);
    if (r) expect(grade(p, r).status).toBe("correct");
    for (const w of p.wrongAnswers ?? []) {
      expect(grade(p, wrongResponse(p, w.value)).status, `오답 ${JSON.stringify(w.value)}`).toBe("wrong");
    }
  });

  it("단원 평가의 노드는 모두 과학 노드이고, 단원 안에 흥미 카드 세 종류가 모두 있다", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const unitNodes = t.nodes.map((id) => byId.get(id));
      expect(unitNodes.every(Boolean), `${t.id} 노드`).toBe(true);
      const types = new Set(unitNodes.flatMap((n) => (n?.breakCards ?? []).filter((c) => c.reviewed).map((c) => c.type)));
      for (const type of ["story", "person", "field"]) expect(types.has(type as never), `${t.id} ${type} 카드`).toBe(true);
    }
  });

  it("단원 평가 문제는 개념 학습 문제와 겹치지 않는다 (지문과 보기가 모두 같은 문제 없음)", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(nodes.flatMap(problemsOf).map(({ p }) => key(p)));
    for (const t of tests) for (const r of t.rounds) for (const p of r.problems) expect(learned.has(key(p)), `${t.id} ${p.id}`).toBe(false);
  });

  it("단원 평가 안에서도 같은 문제가 두 번 나오지 않는다", () => {
    for (const t of tests) {
      const seen = t.rounds.flatMap((r) => r.problems.map((p) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`));
      expect(new Set(seen).size, t.id).toBe(seen.length);
    }
  });

  it("단원 평가는 과학 노드마다 하나씩, 모든 과학 노드가 어느 단원 평가에 들어 있다", () => {
    const listed = tests.flatMap((t) => t.nodes);
    expect(new Set(listed).size).toBe(listed.length);
    expect(new Set(listed)).toEqual(new Set(nodes.map((n) => n.id)));
  });

  it("단원마다 올림피아드 4층이 있는 노드가 하나 있다", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const withT4 = t.nodes.filter((id) => byId.get(id)?.gifted?.tiers.some((x) => x.tier === 4));
      expect(withT4.length, t.id).toBe(1);
    }
  });

  /** 노드의 모든 그림 (단계·영재 소개와 문제) */
  const visualsOf = (n: ConceptNode): { where: string; v: VisualBlock }[] => [
    ...stagesOf(n).flatMap((s) => [
      ...stageOf(n, s).intro.flatMap((b) => (b.type === "visual" ? [{ where: `${n.id} ${s} 소개`, v: b }] : [])),
      ...stageOf(n, s).problems.flatMap((p) => (p.visual ? [{ where: `${n.id} ${s} ${p.id}`, v: p.visual }] : [])),
    ]),
    ...(n.gifted?.tiers ?? []).flatMap((t) => [
      ...t.intro.flatMap((b) => (b.type === "visual" ? [{ where: `${n.id} 영재${t.tier} 소개`, v: b }] : [])),
      ...t.problems.flatMap((p) => (p.visual ? [{ where: `${n.id} 영재${t.tier} ${p.id}`, v: p.visual }] : [])),
    ]),
  ];
  const isScene = (v: VisualBlock) => v.tool === "science-scene";

  it("과학 장면 그림은 모두 그림 규칙을 지킨다 (글자 크기, 그림 안 좌표, 색, 장면 번호) (T116)", () => {
    const scenes = [
      ...nodes.flatMap(visualsOf),
      ...tests.flatMap((t) => t.rounds.flatMap((r) => r.problems.flatMap((p) => (p.visual ? [{ where: `${t.id} ${p.id}`, v: p.visual }] : [])))),
    ].filter(({ v }) => isScene(v));
    expect(scenes.length).toBeGreaterThan(0);
    for (const { where, v } of scenes) expect(validateScene(v.config as unknown as SceneConfig), where).toEqual([]);
  });

  it("과학 노드는 그림으로 배운다: 기본 개념·원리·탐구 소개에 장면 그림, 노드마다 장면 그림 5개 이상 (T116)", () => {
    for (const n of nodes) {
      for (const s of ["concept", "principle", "reallife"] as const)
        expect(stageOf(n, s).intro.some((b) => b.type === "visual" && isScene(b)), `${n.id} ${s} 소개 그림`).toBe(true);
      expect(visualsOf(n).filter(({ v }) => isScene(v)).length, `${n.id} 그림 수`).toBeGreaterThanOrEqual(5);
    }
  });

  it("단원마다 넘겨 보는 과정 그림(장면 2장 이상)이 있다 (T116)", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const framed = t.nodes.flatMap((id) => visualsOf(byId.get(id)!)).filter(({ v }) => isScene(v) && ((v.config as { frames?: string[] }).frames?.length ?? 0) >= 2);
      expect(framed.length, t.id).toBeGreaterThan(0);
    }
  });
});

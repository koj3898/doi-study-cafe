import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, normalizeEnglish, normalizeText, type Response } from "@/lib/engine/grade";

/**
 * 영어 콘텐츠 공통 기준 (T200 형식, T202~ 단원). 국어 공통 기준(korean-standards)과 같은 틀에 영어 기능 검사를 더했다.
 * 모든 영어 노드·영재 트랙·단원 평가 문제에 대해 정답 형식이 바르고, 정답이 채점 엔진에서 맞고,
 * 예상 오답은 오답으로 채점되며 선언한 오개념으로 연결되는지 본다. 단원 평가·월드 테마·올림피아드 배치도 본다.
 */
const nodes = loadAllNodes().filter((n) => n.subject === "english");
const concepts = nodes.filter((n) => n.kind !== "theme");
const themes = nodes.filter((n) => n.kind === "theme");
const tests = loadUnitTests().filter((t) => t.subject === "english");

function correctOf(p: Problem): Response | null {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return { kind: "choice", selected: a.correct };
    case "text":
      return { kind: "text", value: a.accept[0] };
    case "highlight":
      return { kind: "highlight", selected: a.correct };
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
    case "text":
      return { kind: "text", value: value as string };
    case "highlight":
      return { kind: "highlight", selected: Array.isArray(value) ? (value as number[]) : [value as number] };
    case "order":
      return { kind: "order", sequence: value as number[] };
    case "match":
      return { kind: "match", pairs: value as number[] };
    default:
      throw new Error(`오답 연결을 확인하지 않는 형식: ${p.answer.kind}`);
  }
}

const isPerm = (xs: number[], n: number) => xs.length === n && new Set(xs).size === n && xs.every((x) => Number.isInteger(x) && x >= 0 && x < n);

/** 정답 형식이 바른지 */
function shapeIssues(p: Problem): string[] {
  const a = p.answer;
  const out: string[] = [];
  if (p.type !== a.kind && !(a.kind === "self-check" && (p.type === "explain" || p.type === "create"))) out.push(`type(${p.type})과 정답 형식(${a.kind})이 다름`);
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
  if (a.kind === "text") {
    const norm = a.lang === "en" ? normalizeEnglish : normalizeText;
    if (a.accept.length === 0 || a.accept.some((x) => norm(x) === "")) out.push("받아 주는 답 없음");
    // 영어로 답하는 짧은 답은 영어 규칙(대소문자·문장 부호 너그럽게)으로 채점한다
    if (a.accept.some((x) => /[A-Za-z]/.test(x)) && a.lang !== "en") out.push("영어 답은 lang en");
  }
  if (a.kind === "order" && a.sentence && a.items.length > 8) out.push("문장 만들기 카드는 8장까지");
  if (p.audio !== undefined && (!p.audio.trim() || /[가-힣]/.test(p.audio))) out.push("듣기 문장은 영어로");
  if (a.kind === "speak" && (!a.text.trim() || /[가-힣]/.test(a.text))) out.push("따라 말하기 문장은 영어로");
  if (a.kind === "highlight") {
    if (a.sentences.length < 2 || a.sentences.length > 8) out.push("문장 2~8개");
    if (new Set(a.sentences).size !== a.sentences.length) out.push("문장 중복");
    if (a.correct.length === 0 || a.correct.length === a.sentences.length) out.push("정답 문장 수");
    if (!a.correct.every((i) => i >= 0 && i < a.sentences.length)) out.push("정답 번호");
  }
  return out;
}

function problemsOf(n: ConceptNode): { where: string; p: Problem }[] {
  return [
    ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s}`, p }))),
    ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier}`, p }))),
  ];
}

const all = [
  ...nodes.flatMap(problemsOf),
  ...tests.flatMap((t) => t.rounds.flatMap((r) => r.problems.map((p) => ({ where: `${t.id} ${r.round}회`, p })))),
];

describe("영어 콘텐츠 공통 기준", () => {
  it("영어 콘텐츠가 있다", () => {
    expect(concepts.length).toBeGreaterThan(0);
    expect(themes.length).toBeGreaterThan(0);
    expect(tests.length).toBeGreaterThan(0);
  });

  it.each(all.map(({ where, p }) => [`${where} ${p.id}`, p] as const))("%s: 정답 형식과 채점", (_name, p) => {
    expect(shapeIssues(p)).toEqual([]);
    const r = correctOf(p);
    if (r) expect(grade(p, r).status).toBe("correct");
    // 예상 오답은 오답으로 채점되고, 채점 엔진이 그 오답을 선언한 오개념으로 연결한다
    // (짧은 답은 띄어쓰기·끝 문장 부호를 뺀 꼴, 한 문장·한 보기 오답은 번호 하나로 적어야 연결된다)
    for (const w of p.wrongAnswers ?? []) {
      const g = grade(p, wrongResponse(p, w.value));
      expect(g.status, `오답 ${JSON.stringify(w.value)}`).toBe("wrong");
      expect(g.misconception, `오답 ${JSON.stringify(w.value)} 오개념 연결`).toBe(w.misconception);
    }
  });

  it("단원 평가의 노드는 모두 영어 개념 노드이고, 개념 노드는 모두 단원 평가 하나에 들어 있다 (월드 테마는 평가에 넣지 않음)", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const listed = tests.flatMap((t) => t.nodes);
    for (const id of listed) expect(byId.get(id)?.kind ?? "concept", id).toBe("concept");
    expect(new Set(listed).size).toBe(listed.length);
    expect(new Set(listed)).toEqual(new Set(concepts.map((n) => n.id)));
  });

  it("단원마다 월드 테마가 하나 있고, 그 단원의 개념 노드를 선수로 둔다", () => {
    for (const t of tests) {
      const unitThemes = themes.filter((th) => th.prerequisites.some((p) => t.nodes.includes(p)));
      expect(unitThemes.length, t.id).toBe(1);
      expect(unitThemes[0].prerequisites, t.id).toContain(t.nodes[t.nodes.length - 1]);
    }
    for (const th of themes) expect(th.gifted, `${th.id} 월드 테마에는 영재 트랙 없음`).toBeUndefined();
  });

  it("단원 평가 문제는 개념 학습 문제와 겹치지 않고, 평가 안에서도 같은 문제가 두 번 나오지 않는다", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(nodes.flatMap(problemsOf).map(({ p }) => key(p)));
    for (const t of tests) {
      const seen = t.rounds.flatMap((r) => r.problems.map(key));
      for (const k of seen) expect(learned.has(k), `${t.id} 학습 문제와 겹침`).toBe(false);
      expect(new Set(seen).size, t.id).toBe(seen.length);
    }
  });

  it("단원마다 올림피아드 4층이 있는 개념 노드가 하나 있다", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const withT4 = t.nodes.filter((id) => byId.get(id)?.gifted?.tiers.some((x) => x.tier === 4));
      expect(withT4.length, t.id).toBe(1);
    }
  });

  it("단원 안에 흥미 카드가 두 종류 이상 있다", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const types = new Set(t.nodes.flatMap((id) => (byId.get(id)?.breakCards ?? []).filter((c) => c.reviewed).map((c) => c.type)));
      expect(types.size, t.id).toBeGreaterThanOrEqual(2);
    }
  });
  it("단원마다 듣기 문제와 따라 말하기가 있다 (영어 소리 익히기, T200)", () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const t of tests) {
      const unitProblems = t.nodes.flatMap((id) => {
        const n = byId.get(id);
        return n ? problemsOf(n).map(({ p }) => p) : [];
      });
      expect(unitProblems.filter((p) => p.audio).length, `${t.id} 듣기 문제`).toBeGreaterThanOrEqual(5);
      expect(unitProblems.filter((p) => p.answer.kind === "speak").length, `${t.id} 따라 말하기`).toBeGreaterThanOrEqual(2);
      expect(t.rounds.every((r) => r.problems.some((p) => p.audio)), `${t.id} 평가 회마다 듣기 문제`).toBe(true);
    }
  });
  it("고르기 정답 자리가 한쪽으로 몰리지 않는다 (같은 자리 50% 이하, Codex 지적)", () => {
    const groups = [
      ...nodes.map((n) => ({ id: n.id, ps: problemsOf(n).map(({ p }) => p) })),
      ...tests.map((t) => ({ id: t.id, ps: t.rounds.flatMap((r) => r.problems) })),
    ];
    for (const { id, ps } of groups) {
      const firsts = ps.flatMap((p) => (p.answer.kind === "choice" && p.answer.correct.length === 1 ? [p.answer.correct[0]] : []));
      if (firsts.length < 4) continue;
      const most = Math.max(...[0, 1, 2, 3].map((k) => firsts.filter((x) => x === k).length));
      expect(most / firsts.length, `${id} 정답 자리`).toBeLessThanOrEqual(0.5);
    }
  });
});

describe("영어 콘텐츠 표 쓰지 않기", () => {
  // 화면 마크다운(react-markdown, remark-gfm 없음)은 표를 그리지 못해 | 기호가 그대로 보인다. 표 대신 목록을 쓴다.
  const table = /\|\s*:?-{3,}:?\s*\|/;
  it.each([...nodes.map((n) => [n.id, n] as const), ...tests.map((t) => [t.id, t] as const)])("%s 에 마크다운 표가 없다", (_id, item) => {
    expect(table.test(JSON.stringify(item))).toBe(false);
  });
});

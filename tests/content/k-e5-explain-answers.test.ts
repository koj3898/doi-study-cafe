import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * T160 초5 국어 4단원 「대상을 설명하는 글」 정답 검증.
 * 정답을 손으로 믿지 않고, 설명 방법 신호 말 표, 뒷받침 문장 신호 말, 글 구조 → 정리 틀 표로 다시 판정해 JSON 정답과 견준다.
 */
const UNIT = ["k.e5.explain.paragraph", "k.e5.explain.methods", "k.e5.explain.summary", "k.e5.explain.theme"];
const all = loadAllNodes();
const nodes = UNIT.map((id) => all.find((n) => n.id === id)).filter((n): n is ConceptNode => Boolean(n));
const test = loadUnitTests().find((t) => t.id === "k.e5.ut.explain");
const feedback = JSON.parse(readFileSync(join(process.cwd(), "content/meta/feedback.json"), "utf8")) as { misconceptions: Record<string, unknown> };

type Item = { where: string; p: Problem };
const nodeItems = (n: ConceptNode): Item[] => [
  ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s} ${p.id}`, p }))),
  ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier} ${p.id}`, p }))),
];
const learnItems = nodes.flatMap(nodeItems);
const testItems: Item[] = (test?.rounds ?? []).flatMap((r) => r.problems.map((p) => ({ where: `${test?.id} ${r.round}회 ${p.id}`, p })));
const items = [...learnItems, ...testItems];

// ---------- 설명 방법 ----------
type Method = "비교" | "대조" | "열거" | "예시";
/** 신호 말로 정하는 설명 방법 (앞에서부터 먼저 맞는 것). 신호 말이 없으면 null */
const METHOD_RULES: [RegExp, Method][] = [
  [/예를 들어|그 예이다|그 예로/, "예시"],
  [/달리|반면에|그러나|하지만|다르다/, "대조"],
  [/첫째|이 밖에도|등이 있다|에는 [^.]+, [^.]+이? 있다/, "열거"],
  [/둘 다|모두|마찬가지로|같다/, "비교"],
];
const methodOf = (s: string): Method | null => METHOD_RULES.find(([k]) => k.test(s))?.[1] ?? null;
/** 따옴표 안 문장 */
const quoted = (prompt: string) => /'([^']+)'/.exec(prompt)?.[1] ?? "";
const METHODS: Method[] = ["비교", "대조", "열거", "예시"];
/** 뒷받침 문장 신호 말 */
const SUPPORT = /^(예를 들어|또|게다가|먼저|첫째|둘째|셋째|그리고)/;
/** 글 구조 → 정리 틀 */
const FRAME_RULES: [RegExp, RegExp][] = [
  [/같은 점|다른 점|견준/, /같은 점과 다른 점|같은 점·다른 점/],
  [/차례|순서/, /차례 틀/],
  [/여러 가지|늘어놓|여러 개|기관이 여러/, /항목별/],
];
const frameOf = (s: string) => FRAME_RULES.find(([k]) => k.test(s))?.[1] ?? null;

const optionsOf = (p: Problem) => (p.answer.kind === "choice" ? p.answer.options : []);
const choiceCorrect = (p: Problem) => (p.answer.kind === "choice" ? p.answer.correct : []);
const sentencesOf = (p: Problem) => (p.answer.kind === "highlight" ? p.answer.sentences : []);
const highlightCorrect = (p: Problem) => (p.answer.kind === "highlight" ? [...p.answer.correct].sort((a, b) => a - b) : []);
const indexWhere = (xs: string[], f: (s: string, i: number) => boolean) => xs.flatMap((s, i) => (f(s, i) ? [i] : []));

function correctOf(p: Problem): Response | null {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return { kind: "choice", selected: a.correct };
    case "order":
      return { kind: "order", sequence: a.correct };
    case "match":
      return { kind: "match", pairs: a.correct };
    case "text":
      return { kind: "text", value: a.accept[0] };
    case "highlight":
      return { kind: "highlight", selected: a.correct };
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
    default:
      throw new Error(`오답 연결을 확인하지 않는 형식: ${p.answer.kind}`);
  }
}

describe("T160 초5 국어 4단원 대상을 설명하는 글", () => {
  it("노드 4개와 단원 평가가 있다", () => {
    expect(nodes.map((n) => n.id)).toEqual(UNIT);
    expect(test?.nodes).toEqual(UNIT.slice(0, 3));
    expect(nodes.every((n) => n.subject === "korean" && n.grade === "e5")).toBe(true);
    expect(nodes[3].kind).toBe("theme");
  });

  it.each(items.map(({ where, p }) => [where, p] as const))("%s: 정답이 맞고 예상 오답은 오답", (_w, p) => {
    const r = correctOf(p);
    if (r) expect(grade(p, r).status).toBe("correct");
    for (const w of p.wrongAnswers ?? []) {
      const g = grade(p, wrongResponse(p, w.value));
      expect(g.status, `오답 ${JSON.stringify(w.value)}`).toBe("wrong");
      expect(g.misconception, `오답 ${JSON.stringify(w.value)} 오개념 연결`).toBe(w.misconception);
    }
    const a = p.answer;
    if (a.kind === "choice") expect(new Set(a.options).size).toBe(a.options.length);
    if (a.kind === "highlight") {
      expect(a.sentences.length).toBeGreaterThanOrEqual(2);
      expect(a.sentences.length).toBeLessThanOrEqual(8);
    }
    if (a.kind === "order") expect(a.correct.every((v, i) => v === i), "순서 카드는 섞어 둔다").toBe(false);
    if (a.kind === "match") expect(new Set(a.correct).size).toBe(a.correct.length);
    if (a.kind === "essay") {
      expect(a.minChars).toBeGreaterThan(0);
      expect(a.rubric.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("오개념마다 아이용 문장이 있다", () => {
    for (const n of nodes) for (const m of n.misconceptions ?? []) expect(feedback.misconceptions[m.id], m.id).toBeTruthy();
  });

  it("설명 방법 고르기: 신호 말로 정한 방법이 정답", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "choice" && JSON.stringify(optionsOf(p)) === JSON.stringify(METHODS) && methodOf(quoted(p.prompt)));
    expect(cases.length).toBeGreaterThanOrEqual(25);
    for (const { where, p } of cases) expect([METHODS.indexOf(methodOf(quoted(p.prompt))!)], where).toEqual(choiceCorrect(p));
    const texts = items.filter(({ p }) => p.answer.kind === "text" && /설명 방법을 두 글자로/.test(p.prompt) && methodOf(quoted(p.prompt)));
    for (const { where, p } of texts) if (p.answer.kind === "text") expect(p.answer.accept, where).toContain(methodOf(quoted(p.prompt)));
  });

  it("설명 방법 짝 맞추기와 문장 고르기: 신호 말이 있는 문장은 그 방법과 같다", () => {
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      if (a.kind === "match" && a.right.every((r) => (METHODS as string[]).includes(r))) {
        a.left.forEach((l, i) => {
          const m = methodOf(l);
          if (m) expect(a.right[a.correct[i]], `${where} ${l}`).toBe(m);
        });
        checked += 1;
      }
      const target = /^(비교|대조|열거|예시)를 쓴 문장/.exec(p.prompt)?.[1] as Method | undefined;
      if (a.kind === "highlight" && target) {
        a.sentences.forEach((s, i) => {
          const m = methodOf(s);
          if (m === target) expect(a.correct, `${where} ${s}`).toContain(i);
          else if (m) expect(a.correct, `${where} ${s}`).not.toContain(i);
        });
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(15);
  });

  it("중심 문장 고르기: 정답은 뒷받침 신호 말로 시작하지 않고, '끝에'라고 하면 마지막 문장", () => {
    const cases = items.filter(({ p }) => /중심 문장(을 골라|은\?)/.test(p.prompt) && (p.answer.kind === "highlight" || p.answer.kind === "choice"));
    expect(cases.length).toBeGreaterThanOrEqual(12);
    for (const { where, p } of cases) {
      const ss = p.answer.kind === "highlight" ? sentencesOf(p) : optionsOf(p);
      const correct = p.answer.kind === "highlight" ? highlightCorrect(p) : choiceCorrect(p);
      expect(correct.length, where).toBe(1);
      expect(ss[correct[0]], where).not.toMatch(SUPPORT);
      if (/끝에/.test(p.prompt)) expect(correct[0], where).toBe(ss.length - 1);
      // 신호 말로 시작하는 문장이 둘 이상이면 나머지 하나가 중심 문장이다
      const plain = indexWhere(ss, (s) => !SUPPORT.test(s));
      if (plain.length === 1) expect(correct, where).toEqual(plain);
    }
  });

  it("글 구조에 맞는 정리 틀: 견주기는 같은 점·다른 점 표, 차례는 차례 틀, 늘어놓기는 항목별", () => {
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      if (a.kind === "choice" && /틀은\?$/.test(p.prompt) && frameOf(p.prompt)) {
        expect(indexWhere(a.options, (o) => frameOf(p.prompt)!.test(o)), where).toEqual(a.correct);
        checked += 1;
      }
      if (a.kind === "match" && a.right.some((r) => /틀|표|항목별/.test(r))) {
        const STRUCT: Record<string, RegExp> = { "열거 구조": /항목별/, "비교·대조 구조": /같은 점/, "순서 구조": /차례 틀/ };
        a.left.forEach((l, i) => expect(a.right[a.correct[i]], `${where} ${l}`).toMatch(STRUCT[l]));
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(7);
  });

  it("요약에서 빼도 되는 문장: '예를 들어'로 시작하는 예는 모두 빼고, 중심 문장은 남긴다", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "highlight" && /요약할 때 빼도 되는/.test(p.prompt));
    expect(cases.length).toBeGreaterThanOrEqual(4);
    for (const { where, p } of cases) {
      const ss = sentencesOf(p);
      const c = highlightCorrect(p);
      ss.forEach((s, i) => { if (/^예를 들어/.test(s)) expect(c, `${where} ${s}`).toContain(i); });
      expect(c, where).not.toContain(0);
    }
  });

  it("단원 평가는 개념 학습 문제와 겹치지 않고, 평가 안에서도 같은 문제가 없다", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(learnItems.map(({ p }) => key(p)));
    for (const { where, p } of testItems) expect(learned.has(key(p)), where).toBe(false);
    const keys = testItems.map(({ p }) => key(p));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("올림피아드 4층은 단원에서 설명 방법 노드 하나에만 있다", () => {
    expect(nodes.filter((n) => n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id)).toEqual(["k.e5.explain.methods"]);
  });

  it("생각 테마는 읽기 단계마다 지문을 두고, 쓰기 단계는 긴 글이며 영재 트랙이 없다", () => {
    const t = nodes[3];
    for (const s of ["concept", "principle", "reallife"] as const) expect(stageOf(t, s).intro.some((b) => b.type === "passage"), s).toBe(true);
    for (const s of ["apply", "creative", "deepen"] as const) expect(stageOf(t, s).problems.every((p) => p.answer.kind === "essay")).toBe(true);
    expect(t.gifted).toBeUndefined();
  });
});

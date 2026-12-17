import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * T162 초5 국어 6단원 「빗대어 표현하고 작품 감상하기」 정답 검증.
 * 정답을 손으로 믿지 않고, 직유 신호 말(처럼·같이·듯이)과 은유 꼴(A는 B이다), 배경 낱말 표, 사건 꼴로 다시 판정해 JSON 정답과 견준다.
 */
const UNIT = ["k.e5.story.simile", "k.e5.story.elements", "k.e5.story.share", "k.e5.story.theme"];
const all = loadAllNodes();
const nodes = UNIT.map((id) => all.find((n) => n.id === id)).filter((n): n is ConceptNode => Boolean(n));
const test = loadUnitTests().find((t) => t.id === "k.e5.ut.story");
const feedback = JSON.parse(readFileSync(join(process.cwd(), "content/meta/feedback.json"), "utf8")) as { misconceptions: Record<string, unknown> };

type Item = { where: string; p: Problem };
const nodeItems = (n: ConceptNode): Item[] => [
  ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s} ${p.id}`, p }))),
  ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier} ${p.id}`, p }))),
];
const learnItems = nodes.flatMap(nodeItems);
const testItems: Item[] = (test?.rounds ?? []).flatMap((r) => r.problems.map((p) => ({ where: `${test?.id} ${r.round}회 ${p.id}`, p })));
const items = [...learnItems, ...testItems];

// ---------- 빗대어 표현 ----------
const SIMILE = /처럼|같이|같은 |같다|듯이|듯 /;
/** 은유 꼴: 'A는 B이다/였다' 이면서 직유 신호 말이 없음 */
const isMetaphor = (s: string) => !SIMILE.test(s) && /[은는] .+(이다|였다|이었다)\.?$/.test(s);
const figureOf = (s: string): "직유" | "은유" | null => (SIMILE.test(s) ? "직유" : isMetaphor(s) ? "은유" : null);
const quoted = (prompt: string) => /'([^']+)'/.exec(prompt)?.[1] ?? "";
// ---------- 이야기의 요소 ----------
const BACKGROUND = /가을밤|겨울밤|밤,|봄날|가을날|여름날|소풍날|아침,|새벽|전날|옛날|방과 후|마을|숲|바닷가|오두막|부엌|도서관|연못|항구|과수원|산골|풀밭|화단|어귀|모래밭/;
const EVENT_END = /(음|함|침|짐|움|일)$/;
const elementOf = (s: string): "배경" | "사건" | "인물" => (BACKGROUND.test(s) ? "배경" : EVENT_END.test(s) ? "사건" : "인물");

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

describe("T162 초5 국어 6단원 빗대어 표현하고 작품 감상하기", () => {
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

  it("표현 방법 고르기: 직유 신호 말이 있으면 직유, 'A는 B이다' 꼴이면 은유", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "choice" && /표현 방법은\?$/.test(p.prompt));
    expect(cases.length).toBeGreaterThanOrEqual(10);
    for (const { where, p } of cases) {
      const f = figureOf(quoted(p.prompt));
      expect(f, where).not.toBeNull();
      expect([optionsOf(p).indexOf(f!)], where).toEqual(choiceCorrect(p));
    }
  });

  it("직유·은유·빗대어 표현 문장 고르기", () => {
    const want: [RegExp, (s: string) => boolean][] = [
      [/^직유 표현을 쓴/, (s) => figureOf(s) === "직유"],
      [/^은유 표현을 쓴/, (s) => figureOf(s) === "은유"],
      [/^빗대어 표현이 쓰인/, (s) => figureOf(s) !== null],
    ];
    let checked = 0;
    for (const { where, p } of items) {
      const rule = want.find(([k]) => k.test(p.prompt));
      if (!rule || p.answer.kind !== "highlight") continue;
      expect(indexWhere(sentencesOf(p), rule[1]), where).toEqual(highlightCorrect(p));
      checked += 1;
    }
    for (const { where, p } of items) {
      if (p.answer.kind !== "choice") continue;
      if (/빗대어 표현이 아닌 것은/.test(p.prompt)) { expect(indexWhere(optionsOf(p), (o) => figureOf(o) === null), where).toEqual(choiceCorrect(p)); checked += 1; }
      if (/직유로 바꾼 것은/.test(p.prompt)) { expect(indexWhere(optionsOf(p), (o) => figureOf(o) === "직유"), where).toEqual(choiceCorrect(p)); checked += 1; }
      if (/은유로 바꾼 것은/.test(p.prompt)) { expect(indexWhere(optionsOf(p), (o) => figureOf(o) === "은유"), where).toEqual(choiceCorrect(p)); checked += 1; }
      if (/^은유 표현은\?/.test(p.prompt)) { expect(indexWhere(optionsOf(p), (o) => figureOf(o) === "은유"), where).toEqual(choiceCorrect(p)); checked += 1; }
    }
    expect(checked).toBeGreaterThanOrEqual(20);
  });

  it("이야기의 요소: 배경은 때·곳 낱말, 사건은 '~한 일/~함' 꼴, 나머지는 인물", () => {
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      const asked = /에서 (배경|인물|사건)(은|이 아닌 것은)\?$/.exec(p.prompt);
      if (a.kind === "choice" && asked && asked[2] === "은") {
        expect(indexWhere(a.options, (o) => elementOf(o) === asked[1]), where).toEqual(a.correct);
        checked += 1;
      }
      if (a.kind === "match" && a.right.every((r) => ["배경", "인물", "사건"].includes(r))) {
        a.left.forEach((l, i) => expect(a.right[a.correct[i]], `${where} ${l}`).toBe(elementOf(l)));
        checked += 1;
      }
      if (a.kind === "highlight" && /배경을 나타낸 말이 들어 있는 문장/.test(p.prompt)) {
        expect(indexWhere(a.sentences, (s) => BACKGROUND.test(s)), where).toEqual(highlightCorrect(p));
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(15);
  });

  it("단원 평가는 개념 학습 문제와 겹치지 않고, 평가 안에서도 같은 문제가 없다", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(learnItems.map(({ p }) => key(p)));
    for (const { where, p } of testItems) expect(learned.has(key(p)), where).toBe(false);
    const keys = testItems.map(({ p }) => key(p));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("올림피아드 4층은 단원에서 인물·사건·배경 노드 하나에만 있다", () => {
    expect(nodes.filter((n) => n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id)).toEqual(["k.e5.story.elements"]);
  });

  it("생각 테마는 읽기 단계마다 지문을 두고, 쓰기 단계는 긴 글이며 영재 트랙이 없다", () => {
    const t = nodes[3];
    for (const s of ["concept", "principle", "reallife"] as const) expect(stageOf(t, s).intro.some((b) => b.type === "passage"), s).toBe(true);
    for (const s of ["apply", "creative", "deepen"] as const) expect(stageOf(t, s).problems.every((p) => p.answer.kind === "essay")).toBe(true);
    expect(t.gifted).toBeUndefined();
  });
});

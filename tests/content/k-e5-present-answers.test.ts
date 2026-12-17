import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * T159 초5 국어 3단원 「매체로 발표하기」 정답 검증.
 * 정답을 손으로 믿지 않고, 매체 자료 표(내용 → 사진·그래프·영상), 믿기 어려운 자료 표, 발표 차례 표, 글 길이로 다시 판정해 JSON 정답과 견준다.
 */
const UNIT = ["k.e5.present.search", "k.e5.present.organize", "k.e5.present.deliver", "k.e5.present.theme"];
const all = loadAllNodes();
const nodes = UNIT.map((id) => all.find((n) => n.id === id)).filter((n): n is ConceptNode => Boolean(n));
const test = loadUnitTests().find((t) => t.id === "k.e5.ut.present");
const feedback = JSON.parse(readFileSync(join(process.cwd(), "content/meta/feedback.json"), "utf8")) as { misconceptions: Record<string, unknown> };

type Item = { where: string; p: Problem };
const nodeItems = (n: ConceptNode): Item[] => [
  ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s} ${p.id}`, p }))),
  ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier} ${p.id}`, p }))),
];
const learnItems = nodes.flatMap(nodeItems);
const testItems: Item[] = (test?.rounds ?? []).flatMap((r) => r.problems.map((p) => ({ where: `${test?.id} ${r.round}회 ${p.id}`, p })));
const items = [...learnItems, ...testItems];

// ---------- 매체 자료 ----------
/** 내용 → 알맞은 매체 자료 낱말. 앞에서부터 먼저 맞는 것을 쓴다 */
const MEDIA_RULES: [RegExp, RegExp][] = [
  [/소리|우는|연주|움직|뛰어오르|날갯짓|날개를 펴|날개를 펼치|옮기는 모습|돌아가|멈추는 과정|몸짓/, /영상/],
  [/생김새|옛 모습|옛날 .*모습|거리 모습/, /사진/],
  [/변화|변했|늘어난|줄어든|해마다|달마다|바뀐/, /꺾은선/],
  [/견주|좋아하는 .*수|별 친구 수|별 학생 수|평균 견주기/, /막대그래프|표/],
];
const mediaOf = (text: string): RegExp | null => MEDIA_RULES.find(([k]) => k.test(text))?.[1] ?? null;
const MEDIA_NAMES = new Set(["사진", "영상", "꺾은선 그래프", "막대그래프", "표"]);
// ---------- 믿기 어려운 자료 ----------
const UNRELIABLE = /누가 썼는지 모르|누가 만들었는지 모르|출처 없|소문|짐작해서|광고|조회 수|댓글|근거 없|날짜도 글쓴이도 없|글쓴이와 날짜가 없|어디서 봤|인터넷$/;
const FIX_LINE = /출처 없|누가 썼는지 모르|관계없는|그대로 읽|가득 채운|받지 않고|아이돌/;
// ---------- 발표 차례 ----------
const STEP: [RegExp, number][] = [
  [/화면 1/, 101], [/화면 2/, 102], [/화면 3/, 103], [/화면 4/, 104],
  [/끝인사/, 60], [/질문/, 50], [/정리/, 40], [/실천|제안/, 30], [/주는 문제|문제인지|문제 설명/, 25], [/보여 주기|핵심 내용|설명하기/, 20], [/인사하고|주제 소개|제목/, 10],
  [/주제와 목적/, 1], [/자료 찾기/, 2], [/믿을 만한지/, 3], [/화면 만들기/, 4], [/연습/, 5],
];
const stepOf = (s: string) => STEP.find(([k]) => k.test(s))?.[1] ?? null;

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

describe("T159 초5 국어 3단원 매체로 발표하기", () => {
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

  it("매체 자료 짝 맞추기: 내용에 맞는 매체(생김새 사진, 변화 꺾은선 그래프, 견주기 막대그래프·표, 소리·움직임 영상)", () => {
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      if (a.kind !== "match" || !a.right.every((r) => MEDIA_NAMES.has(r))) continue;
      a.left.forEach((l, i) => {
        const want = mediaOf(l);
        expect(want, `${where} ${l} 매체 표`).not.toBeNull();
        expect(a.right[a.correct[i]], `${where} ${l}`).toMatch(want!);
      });
      checked += 1;
    }
    expect(checked).toBeGreaterThanOrEqual(6);
  });

  it("매체 자료 고르기: 알맞은 매체 낱말이 든 보기만 정답", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "choice" && /자료는\?$/.test(p.prompt) && mediaOf(p.prompt) && optionsOf(p).some((o) => mediaOf(p.prompt)!.test(o)));
    expect(cases.length).toBeGreaterThanOrEqual(12);
    for (const { where, p } of cases) {
      const want = mediaOf(p.prompt)!;
      expect(indexWhere(optionsOf(p), (o) => want.test(o)), where).toEqual(choiceCorrect(p));
    }
  });

  it("믿을 만한 자료: 출처 없는 글·소문·광고는 정답이 아니다", () => {
    const ch = items.filter(({ p }) => p.answer.kind === "choice" && /믿을 만한 것은/.test(p.prompt));
    const hl = items.filter(({ p }) => p.answer.kind === "highlight" && /(알맞은|믿을 만한) 자료를 모두/.test(p.prompt));
    expect(ch.length + hl.length).toBeGreaterThanOrEqual(10);
    for (const { where, p } of ch) expect(indexWhere(optionsOf(p), (o) => !UNRELIABLE.test(o)), where).toEqual(choiceCorrect(p));
    for (const { where, p } of hl) expect(indexWhere(sentencesOf(p), (s) => !UNRELIABLE.test(s)), where).toEqual(highlightCorrect(p));
  });

  it("발표 계획에서 고칠 줄: 출처 없는 글, 관계없는 자료, 화면 글 그대로 읽기, 질문 안 받기", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "highlight" && /고쳐야 할/.test(p.prompt));
    expect(cases.length).toBeGreaterThanOrEqual(4);
    for (const { where, p } of cases) expect(indexWhere(sentencesOf(p), (s) => FIX_LINE.test(s)), where).toEqual(highlightCorrect(p));
  });

  it("발표 화면 글: 화면에 넣을 것은 가운뎃점으로 나눈 짧은 핵심어, 줄여야 할 것은 긴 문장", () => {
    const ch = items.filter(({ p }) => p.answer.kind === "choice" && /화면에 넣기 가장 알맞은/.test(p.prompt));
    const hl = items.filter(({ p }) => p.answer.kind === "highlight" && /너무 길어|긴 글이라/.test(p.prompt));
    expect(ch.length + hl.length).toBeGreaterThanOrEqual(8);
    // 핵심어 보기는 가운뎃점(·)으로 낱말을 나눈 짧은 꼴이고, 나머지 보기는 긴 글을 설명한다
    for (const { where, p } of ch) expect(indexWhere(optionsOf(p), (o) => o.includes(" · ") && o.length <= 30), where).toEqual(choiceCorrect(p));
    for (const { where, p } of hl) expect(indexWhere(sentencesOf(p), (s) => s.length > 40 || /길게 쓴|긴 글/.test(s)), where).toEqual(highlightCorrect(p));
  });

  it("발표 차례: 처음(인사·주제) → 가운데(자료·문제·실천) → 끝(정리·질문·끝인사), 준비는 주제 → 자료 → 확인 → 화면 → 연습", () => {
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      if (a.kind !== "order") continue;
      const steps = a.correct.map((i) => stepOf(a.items[i]));
      if (steps.some((s) => s === null)) continue;
      for (let i = 1; i < steps.length; i++) expect(steps[i]!, `${where} ${a.items[a.correct[i]]}`).toBeGreaterThan(steps[i - 1]!);
      checked += 1;
    }
    expect(checked).toBeGreaterThanOrEqual(12);
  });

  it("단원 평가는 개념 학습 문제와 겹치지 않고, 평가 안에서도 같은 문제가 없다", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(learnItems.map(({ p }) => key(p)));
    for (const { where, p } of testItems) expect(learned.has(key(p)), where).toBe(false);
    const keys = testItems.map(({ p }) => key(p));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("올림피아드 4층은 단원에서 발표 자료 짜기 노드 하나에만 있다", () => {
    expect(nodes.filter((n) => n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id)).toEqual(["k.e5.present.organize"]);
  });

  it("생각 테마는 읽기 단계마다 지문을 두고, 쓰기 단계는 긴 글이며 영재 트랙이 없다", () => {
    const t = nodes[3];
    for (const s of ["concept", "principle", "reallife"] as const) expect(stageOf(t, s).intro.some((b) => b.type === "passage"), s).toBe(true);
    for (const s of ["apply", "creative", "deepen"] as const) expect(stageOf(t, s).problems.every((p) => p.answer.kind === "essay")).toBe(true);
    expect(t.gifted).toBeUndefined();
  });
});

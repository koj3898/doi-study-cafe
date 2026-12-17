import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * T158 초5 국어 2단원 「체험한 일을 쓰는 글」 정답 검증.
 * 정답을 손으로 믿지 않고, 시간 표현(문장 끝)·시간 낱말·맞춤법·느낌 낱말 표로 다시 판정해 JSON 정답과 견준다.
 */
const UNIT = ["k.e5.exp.tense", "k.e5.exp.record", "k.e5.exp.revise", "k.e5.exp.theme"];
const all = loadAllNodes();
const nodes = UNIT.map((id) => all.find((n) => n.id === id)).filter((n): n is ConceptNode => Boolean(n));
const test = loadUnitTests().find((t) => t.id === "k.e5.ut.exp");
const feedback = JSON.parse(readFileSync(join(process.cwd(), "content/meta/feedback.json"), "utf8")) as { misconceptions: Record<string, unknown> };

type Item = { where: string; p: Problem };
const nodeItems = (n: ConceptNode): Item[] => [
  ...stagesOf(n).flatMap((s) => stageOf(n, s).problems.map((p) => ({ where: `${n.id} ${s} ${p.id}`, p }))),
  ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems.map((p) => ({ where: `${n.id} 영재${t.tier} ${p.id}`, p }))),
];
const learnItems = nodes.flatMap(nodeItems);
const testItems: Item[] = (test?.rounds ?? []).flatMap((r) => r.problems.map((p) => ({ where: `${test?.id} ${r.round}회 ${p.id}`, p })));
const items = [...learnItems, ...testItems];

// ---------- 시간 표현 ----------
type Tense = "past" | "present" | "future";
/** 한글 음절의 받침 번호 (없으면 0) */
const jong = (ch: string) => {
  const c = ch.charCodeAt(0) - 0xac00;
  return c >= 0 && c < 11172 ? c % 28 : -1;
};
const JONG_N = 4; // ㄴ
const JONG_SS = 20; // ㅆ
/** 문장 끝(서술어)이 나타내는 때 */
export function tenseOf(sentence: string): Tense | null {
  const s = sentence.trim().replace(/[.!?"'”]+$/u, "");
  if (/것이다$|겠다$|겠습니다$/.test(s)) return "future";
  if (/(있|없)다$/.test(s) && !/었다$|았다$/.test(s)) return "present";
  if (!s.endsWith("다")) return null;
  const before = s.at(-2) ?? "";
  if (jong(before) === JONG_SS) return "past";
  if (jong(before) === JONG_N) return "present";
  return null;
}
/** 시간 낱말 표: 때와 차례(작을수록 이른 때). 하루 안의 때(아침·점심때 등)는 때를 정하지 않는다 */
const TIME: [string, Tense | null, number][] = [
  ["삼 년 전", "past", -300], ["지난해", "past", -200], ["작년 가을", "past", -190], ["작년 겨울", "past", -185], ["작년", "past", -180],
  ["지난봄", "past", -150], ["지난여름", "past", -140], ["올봄", "past", -120], ["지난 석 달", "past", -110], ["지난달", "past", -100],
  ["지난 토요일", "past", -75], ["지난 일요일", "past", -75], ["지난 주말", "past", -72], ["지난주", "past", -70], ["그저께", "past", -60],
  ["어젯밤", "past", -45], ["어제", "past", -50], ["오늘 아침", null, -30], ["아침", null, -30], ["오전", null, -25], ["점심때", null, -20],
  ["오후", null, -15], ["저녁", null, -8], ["아까", "past", -10], ["방금", "past", -5], ["지금", "present", 0], ["요즘", "present", 0],
  ["오늘", "present", 0], ["조금 뒤", "future", 5], ["곧", "future", 5], ["다음 날", "future", 8], ["내일", "future", 10], ["모레", "future", 20],
  ["다음 주", "future", 30], ["다음 달", "future", 40], ["다음 방학", "future", 45], ["다음 소풍", "future", 45], ["다음 겨울", "future", 48],
  ["내년", "future", 50], ["다음 해", "future", 50],
];
/** 문장에서 가장 먼저(같은 자리면 가장 긴) 나오는 시간 낱말 */
function timeOf(sentence: string): { word: string; tense: Tense | null; rank: number } | null {
  let best: { at: number; word: string; tense: Tense | null; rank: number } | null = null;
  for (const [word, tense, rank] of TIME) {
    const at = sentence.indexOf(word);
    if (at < 0) continue;
    if (!best || at < best.at || (at === best.at && word.length > best.word.length)) best = { at, word, tense, rank };
  }
  return best;
}

/** 이어지는 문장들의 때: 시간 낱말이 없거나 하루 안의 때만 있으면 앞 문장의 때를 잇는다 */
function contextTimes(sentences: string[]): (Tense | null)[] {
  let cur: Tense | null = null;
  return sentences.map((s) => {
    const t = timeOf(s);
    if (t?.tense) cur = t.tense;
    return cur;
  });
}

// ---------- 맞춤법 ----------
const MISSPELL = [/됬/, /됫/, /몇\s?일/, /금새/, /어떡게/, /어떻해/, /어떻게해/, /웬지/, /젔다/, /지 안았다/];
const misspelled = (s: string) => MISSPELL.some((r) => r.test(s));
// ---------- 느낌 ----------
const FEEL = /뿌듯|설레|설렜|속상|기뻤|미안|간지러|간질|놀랐|시원했|얼얼|웃음이|떡 벌어|탁 트였|땀이|움찔|귀여워|신이 났|저릿|소름|허탈|화끈|오그라|쿵/;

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

describe("T158 초5 국어 2단원 체험한 일을 쓰는 글", () => {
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

  it("괄호에 들어갈 서술어 고르기: 시간 낱말과 때가 같은 보기만 정답", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "choice" && /\(\s+\)/.test(p.prompt) && timeOf(p.prompt)?.tense && optionsOf(p).every((o) => o.split(" ").length <= 2 && tenseOf(o)));
    expect(cases.length).toBeGreaterThanOrEqual(10);
    for (const { where, p } of cases) {
      const want = timeOf(p.prompt)!.tense;
      expect(indexWhere(optionsOf(p), (o) => tenseOf(o) === want), where).toEqual(choiceCorrect(p));
    }
  });

  it("서술어 바꿔 쓰기: 받는 답은 모두 시간 낱말의 때와 같고, 예상 오답은 다르다", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "text" && /\([가-힣]+다\)/.test(p.prompt) && timeOf(p.prompt.replace(/\(.*$/u, ""))?.tense);
    expect(cases.length).toBeGreaterThanOrEqual(8);
    for (const { where, p } of cases) {
      const want = timeOf(p.prompt)!.tense;
      if (p.answer.kind !== "text") continue;
      for (const a of p.answer.accept) expect(tenseOf(a), `${where} ${a}`).toBe(want);
      for (const w of p.wrongAnswers ?? []) expect(tenseOf(String(w.value)), `${where} 오답 ${w.value}`).not.toBe(want);
    }
  });

  it("차례 맞추기: 시간 낱말의 차례대로", () => {
    let checked = 0;
    for (const { where, p } of items) {
      if (p.answer.kind !== "order") continue;
      const ordered = p.answer.correct.map((i) => (p.answer.kind === "order" ? p.answer.items[i] : ""));
      const times = ordered.map(timeOf);
      if (times.every(Boolean)) {
        const ranks = times.map((t) => t!.rank);
        for (let i = 1; i < ranks.length; i++) expect(ranks[i], `${where} ${ordered[i]}`).toBeGreaterThan(ranks[i - 1]);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });

  it("시간 표현이 어색한 문장 고르기: 앞뒤 때와 문장 끝이 어긋난 문장만 정답", () => {
    const hl = items.filter(({ p }) => p.answer.kind === "highlight" && /어색한|고쳐야 하는/.test(p.prompt));
    const ch = items.filter(({ p }) => p.answer.kind === "choice" && /어색한 문장|고쳐 써야 하는 문장/.test(p.prompt));
    expect(hl.length + ch.length).toBeGreaterThanOrEqual(7);
    for (const { where, p } of hl) {
      const ss = sentencesOf(p);
      const ctx = contextTimes(ss);
      expect(indexWhere(ss, (s, i) => ctx[i] !== null && tenseOf(s) !== null && tenseOf(s) !== ctx[i]), where).toEqual(highlightCorrect(p));
    }
    for (const { where, p } of ch) {
      const os = optionsOf(p);
      expect(indexWhere(os, (o) => { const t = timeOf(o)?.tense; return Boolean(t) && tenseOf(o) !== t; }), where).toEqual(choiceCorrect(p));
    }
  });

  it("때를 묻는 문장 고르기: 지금보다 먼저(과거) / 앞으로(미래) 일어날 일", () => {
    const cases = items.filter(({ p }) => p.answer.kind === "highlight" && /먼저 일어난|앞으로 일어날/.test(p.prompt));
    expect(cases.length).toBeGreaterThanOrEqual(3);
    for (const { where, p } of cases) {
      const want: Tense = /먼저 일어난/.test(p.prompt) ? "past" : "future";
      expect(indexWhere(sentencesOf(p), (s) => tenseOf(s) === want), where).toEqual(highlightCorrect(p));
    }
  });

  it("짝 맞추기: 시간 낱말이나 때 이름과 문장 끝의 때가 같다", () => {
    const LABEL: Record<string, Tense> = { "이미 일어난 일": "past", "지금 일어나는 일": "present", "앞으로 일어날 일": "future", "-었-": "past", "-는-": "present", "-겠-": "future" };
    let checked = 0;
    for (const { where, p } of items) {
      const a = p.answer;
      if (a.kind !== "match") continue;
      const pairs = a.left.map((l, i) => [l, a.right[a.correct[i]]] as const);
      if (pairs.every(([, r]) => LABEL[r])) {
        for (const [l, r] of pairs) expect(LABEL[l] ?? tenseOf(l), `${where} ${l}`).toBe(LABEL[r]);
        checked += 1;
      } else if (pairs.every(([l]) => timeOf(l)?.tense && !LABEL[l])) {
        for (const [l, r] of pairs) expect(tenseOf(r), `${where} ${l}`).toBe(timeOf(l)!.tense);
        checked += 1;
      } else if (pairs.every(([l]) => LABEL[l])) {
        for (const [l, r] of pairs) expect(LABEL[r === "지금 일어나는 일" || r === "이미 일어난 일" || r === "앞으로 일어날 일" ? r : ""], where).toBe(LABEL[l]);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(7);
  });

  it("맞춤법: 바른 문장·바른 낱말만 정답, 틀린 낱말이 든 문장 고르기는 표와 같다", () => {
    const choose = items.filter(({ p }) => p.answer.kind === "choice" && /맞춤법이 바른/.test(p.prompt));
    const find = items.filter(({ p }) => p.answer.kind === "highlight" && /맞춤법이 틀린/.test(p.prompt));
    const fix = items.filter(({ p }) => p.answer.kind === "text" && /바르게 고쳐/.test(p.prompt));
    expect(choose.length + find.length + fix.length).toBeGreaterThanOrEqual(12);
    for (const { where, p } of choose) expect(indexWhere(optionsOf(p), (o) => !misspelled(o)), where).toEqual(choiceCorrect(p));
    for (const { where, p } of find) expect(indexWhere(sentencesOf(p), misspelled), where).toEqual(highlightCorrect(p));
    for (const { where, p } of fix) {
      if (p.answer.kind !== "text") continue;
      const wrongWord = /\(([^)]+)\)|'([^']+)'를/.exec(p.prompt);
      const given = wrongWord?.[1] ?? wrongWord?.[2] ?? "";
      expect(misspelled(`x${given}`) || /^(웬지|금새|안았다|몇 일)$/.test(given), `${where} 고칠 낱말 ${given}`).toBe(true);
      for (const a of p.answer.accept) expect(misspelled(a), `${where} ${a}`).toBe(false);
    }
  });

  it("느낌을 나타낸 문장 고르기: 느낌 낱말이 있는 문장만 정답", () => {
    const hl = items.filter(({ p }) => p.answer.kind === "highlight" && /느낌을 나타낸/.test(p.prompt));
    const ch = items.filter(({ p }) => p.answer.kind === "choice" && /느낌을 나타낸 문장/.test(p.prompt));
    expect(hl.length + ch.length).toBeGreaterThanOrEqual(9);
    for (const { where, p } of hl) expect(indexWhere(sentencesOf(p), (s) => FEEL.test(s)), where).toEqual(highlightCorrect(p));
    for (const { where, p } of ch) expect(indexWhere(optionsOf(p), (s) => FEEL.test(s)), where).toEqual(choiceCorrect(p));
  });

  it("단원 평가는 개념 학습 문제와 겹치지 않고, 평가 안에서도 같은 문제가 없다", () => {
    const key = (p: Problem) => `${p.prompt}\u0000${JSON.stringify(p.answer)}`;
    const learned = new Set(learnItems.map(({ p }) => key(p)));
    for (const { where, p } of testItems) expect(learned.has(key(p)), where).toBe(false);
    const keys = testItems.map(({ p }) => key(p));
    expect(new Set(keys).size).toBe(keys.length);
    const prompts = testItems.map(({ p }) => p.prompt + JSON.stringify(p.answer));
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it("올림피아드 4층은 단원에서 시간 표현 노드 하나에만 있다", () => {
    expect(nodes.filter((n) => n.gifted?.tiers.some((t) => t.tier === 4)).map((n) => n.id)).toEqual(["k.e5.exp.tense"]);
  });

  it("생각 테마는 지문을 두고, 쓰기 단계는 긴 글이며 영재 트랙이 없다", () => {
    const t = nodes[3];
    expect(t.stages.concept.intro.some((b) => b.type === "passage")).toBe(true);
    for (const s of ["apply", "creative", "deepen"] as const) expect(stageOf(t, s).problems.every((p) => p.answer.kind === "essay")).toBe(true);
    expect(t.gifted).toBeUndefined();
  });
});

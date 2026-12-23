import type { ConceptNode, UnitTestProblem } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import type { Response } from "@/lib/engine/grade";
import { answerText, scoreRound } from "@/lib/learn/unit-test";

/**
 * 오늘의 영어 5분 (T242): 익힌 영어 노드의 단어 상자 단어를 하루 5개씩 간격을 늘려 복습하고(듣고 뜻 고르기 + 받아쓰기),
 * 익힌 노드의 따라 말하기 문장 3개를 듣고 따라 말한다. 채점은 채점 엔진, 저장은 서버 액션이 unit_test_results 에 한다.
 */

export const DAILY_TEST_ID = "en.daily.words";
/** 하루 단어 수 */
export const DAILY_WORDS = 5;
/** 안 본 단어가 남아 있으면 날마다 적어도 이만큼은 새 단어로 채운다 (T276) */
export const DAILY_NEW = 2;
/** 하루 따라 말하기 문장 수 */
export const DAILY_SPEAK = 3;
/** 상자 1~5 의 다시 볼 간격(일) */
export const BOX_DAYS = [1, 2, 4, 7, 14] as const;
export const TIME_ZONE = "Asia/Seoul";

export type DailyWord = {
  /** 문제 id 에 쓰는 열쇠: 소문자 영문자·숫자만 남기고 나머지는 '-' */
  key: string;
  word: string;
  meaning: string;
  /** 들려줄 말 ("Hello / Hi" → "Hello, Hi") */
  audio: string;
  /** 받아쓰기를 낼 수 있는 단어인지 */
  spell: boolean;
};

export const wordKey = (word: string) =>
  word
    .toLowerCase()
    .replace(/[‘’`´']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** 영문자·띄어쓰기·아포스트로피로만 된 세 낱말 이하만 받아쓰기로 낸다 */
export const canSpell = (word: string) => /^[A-Za-z][A-Za-z'’ ]*$/.test(word.trim()) && word.trim().split(/\s+/).length <= 3;

/** 날짜 (한국 시각, YYYY-MM-DD) */
export function dayKey(d: Date, timeZone = TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
/** 날짜의 일 번호 (1970-01-01 = 0). 날짜 차례로 돌릴 때 쓴다 */
export const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY_MS);
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** 익힌 영어 노드 (콘텐츠 순서) */
export function learnedEnglish(nodes: ConceptNode[], progress: NodeProgress[]): ConceptNode[] {
  const done = new Set(progress.filter((p) => p.status === "mastered" || p.status === "review").map((p) => p.nodeId));
  return nodes.filter((n) => n.subject === "english" && done.has(n.id));
}

/** 노드들의 단어 상자 단어 (중복은 처음 것만) */
export function wordPool(nodes: ConceptNode[]): DailyWord[] {
  const seen = new Map<string, DailyWord>();
  for (const n of nodes) {
    for (const stage of Object.values(n.stages)) {
      for (const b of stage?.intro ?? []) {
        if (b.type !== "passage") continue;
        for (const g of b.glossary ?? []) {
          const key = wordKey(g.word);
          if (!key || seen.has(key)) continue;
          seen.set(key, { key, word: g.word.trim(), meaning: g.meaning.trim(), audio: g.word.replace(/\s*\/\s*/g, ", ").trim(), spell: canSpell(g.word) });
        }
      }
    }
  }
  return [...seen.values()];
}

/** 저장된 결과 한 줄 (unit_test_results 의 일부) */
export type DailyRow = { items: unknown; created_at: string };
export type WordState = { box: number; last: string };

/** 기록으로 단어마다 상자와 마지막으로 본 날을 계산한다. 그날 그 단어 문제를 모두 맞히면 한 칸 올라가고, 하나라도 틀리면 상자 1. 하루에 한 번만 센다 */
export function wordStates(rows: DailyRow[], timeZone = TIME_ZONE): Map<string, WordState> {
  const states = new Map<string, WordState>();
  for (const row of [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const day = dayKey(new Date(row.created_at), timeZone);
    const items = Array.isArray(row.items) ? (row.items as { word?: unknown; correct?: unknown }[]) : [];
    const byWord = new Map<string, boolean>();
    for (const i of items) {
      if (typeof i.word !== "string") continue;
      byWord.set(i.word, (byWord.get(i.word) ?? true) && i.correct === true);
    }
    for (const [key, passed] of byWord) {
      const prev = states.get(key);
      // 같은 날 같은 단어는 처음 기록만 센다(다시 보낸 제출·다른 탭에서 낸 제출이 상자를 여러 칸 올리지 않게)
      if (prev?.last === day) continue;
      states.set(key, { box: passed ? Math.min(BOX_DAYS.length, (prev?.box ?? 0) + 1) : 1, last: day });
    }
  }
  return states;
}

/** 다시 볼 날 */
export const dueDay = (s: WordState) => addDays(s.last, BOX_DAYS[Math.max(1, Math.min(BOX_DAYS.length, s.box)) - 1] ?? 1);

/**
 * 오늘의 단어: 다시 볼 날이 된 단어(낮은 상자·오래된 것부터, 같으면 날짜로 섞은 차례) + 아직 안 본 단어(콘텐츠 순서).
 * 안 본 단어가 남아 있으면 newMin 자리는 늘 새 단어에 남겨 둔다 (T276: 복습할 단어가 5자리를 다 채워 같은 단어만 되풀이되지 않게).
 * 자리를 못 얻은 복습 단어는 다음 날로 넘어간다.
 */
export function pickToday(pool: DailyWord[], states: Map<string, WordState>, today: string, limit = DAILY_WORDS, newMin = DAILY_NEW): DailyWord[] {
  const due = shuffle(
    pool.filter((w) => {
      const s = states.get(w.key);
      return s !== undefined && daysBetween(dueDay(s), today) >= 0;
    }),
    `${today}:due`,
  ).sort((a, b) => {
    const sa = states.get(a.key) as WordState;
    const sb = states.get(b.key) as WordState;
    return sa.box - sb.box || sa.last.localeCompare(sb.last);
  });
  const fresh = pool.filter((w) => !states.has(w.key));
  const reviews = due.slice(0, limit - Math.min(fresh.length, newMin, limit));
  return [...reviews, ...fresh.slice(0, limit - reviews.length)];
}

/** 오늘 이미 했는지 */
export const doneOn = (rows: DailyRow[], day: string, timeZone = TIME_ZONE) => rows.some((r) => dayKey(new Date(r.created_at), timeZone) === day);

/** 같은 씨앗이면 같은 차례가 나오는 섞기 */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(list: readonly T[], seed: string): T[] {
  const rand = seeded(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

const MEANING_PROMPT = "영어 단어를 듣고 알맞은 뜻을 골라 봐.";
const SPELL_PROMPT = "듣고 영어로 써 봐.";

/**
 * 한 단어의 문제 (뜻 고르기 + 받아쓰기). 다른 보기는 distractors(영어 콘텐츠 전체 단어)에서 뜻이 다른 것으로,
 * 날짜·단어로 정한 차례로 고른다. 그래서 서버가 제출을 받을 때 같은 문제를 다시 만들 수 있다.
 */
export function wordProblems(w: DailyWord, distractors: DailyWord[], day: string): UnitTestProblem[] {
  const out: UnitTestProblem[] = [];
  const others = [...new Set(distractors.filter((d) => d.key !== w.key && d.meaning !== w.meaning).map((d) => d.meaning))].sort();
  if (others.length >= 2) {
    const picked = shuffle(others, `${day}:${w.key}:pick`).slice(0, 2);
    const options = shuffle([w.meaning, ...picked], `${day}:${w.key}:order`);
    out.push({ id: `m-${w.key}`, type: "choice", level: "basic", prompt: MEANING_PROMPT, audio: w.audio, answer: { kind: "choice", options, correct: [options.indexOf(w.meaning)] } });
  }
  if (w.spell) out.push({ id: `s-${w.key}`, type: "text", level: "basic", prompt: SPELL_PROMPT, audio: w.audio, answer: { kind: "text", accept: [w.word.replace(/’/g, "'")], lang: "en" } });
  return out;
}

export const dailyProblems = (words: DailyWord[], distractors: DailyWord[], day: string) => words.flatMap((w) => wordProblems(w, distractors, day));

/** 문제 id → 단어 열쇠 */
export const keyOfProblem = (id: string) => (/^[ms]-/.test(id) ? id.slice(2) : null);

export type DailyItem = { id: string; word: string; kind: "meaning" | "spell"; correct: boolean; answered: boolean };
export type DailyResult = { correct: number; total: number; items: DailyItem[] };

export function scoreDaily(problems: UnitTestProblem[], responses: Record<string, Response | undefined>): DailyResult {
  const r = scoreRound(problems, responses);
  const items = r.items.map((i): DailyItem => ({ id: i.id, word: keyOfProblem(i.id) ?? "", kind: i.id.startsWith("m-") ? "meaning" : "spell", correct: i.correct, answered: i.answered }));
  return { correct: r.correct, total: r.total, items };
}

/**
 * 제출을 받을 때 서버가 문제를 다시 만든다. 익힌 단어가 아니거나, 단어가 limit 개를 넘거나, 알 수 없는 id 면 null.
 * 받은 id 에 있는 문제만 채점한다(그날 낸 문제 그대로).
 */
export function rebuildSubmitted(ids: string[], learned: DailyWord[], distractors: DailyWord[], day: string, limit = DAILY_WORDS): UnitTestProblem[] | null {
  const byKey = new Map(learned.map((w) => [w.key, w]));
  const keys = [...new Set(ids.map(keyOfProblem))];
  if (keys.length === 0 || keys.length > limit || keys.some((k) => k === null || !byKey.has(k))) return null;
  const all = (keys as string[]).flatMap((k) => wordProblems(byKey.get(k) as DailyWord, distractors, day));
  const wanted = new Set(ids);
  const problems = all.filter((p) => wanted.has(p.id));
  return problems.length === wanted.size ? problems : null;
}

export type SpeakItem = { id: string; text: string };

/**
 * 익힌 노드의 따라 말하기 문장 중 n 개. 문장을 한 번 섞어 둔 차례에서 날마다 n 개씩 다음 묶음으로 넘어간다
 * (T276: 날마다 따로 섞으면 어제 문장이 또 나오기 쉬웠다. 문장이 2n 개 이상이면 이어진 이틀은 겹치지 않는다).
 */
export function speakPicks(nodes: ConceptNode[], day: string, n = DAILY_SPEAK): SpeakItem[] {
  const texts = new Set<string>();
  for (const node of nodes)
    for (const stage of Object.values(node.stages)) for (const p of stage?.problems ?? []) if (p.answer.kind === "speak") texts.add(p.answer.text.trim());
  const order = shuffle([...texts].sort(), "speak");
  const count = Math.min(n, order.length);
  const start = order.length === 0 ? 0 : (((dayNumber(day) * count) % order.length) + order.length) % order.length;
  return Array.from({ length: count }, (_, i) => ({ id: `sp-${i + 1}`, text: order[(start + i) % order.length] as string }));
}

/** 제출 날짜는 오늘이나 어제(한국 시각)만 받는다 */
export const acceptableDay = (day: unknown, now: Date) => typeof day === "string" && (day === dayKey(now) || day === addDays(dayKey(now), -1));

/** 화면으로 보낼 오늘의 묶음 */
export type DailySet = { day: string; words: DailyWord[]; problems: UnitTestProblem[]; speak: SpeakItem[] };

export function buildDailySet(learnedNodes: ConceptNode[], allEnglish: ConceptNode[], rows: DailyRow[], now: Date): DailySet {
  const day = dayKey(now);
  const words = pickToday(wordPool(learnedNodes), wordStates(rows), day);
  return { day, words, problems: dailyProblems(words, wordPool(allEnglish), day), speak: speakPicks(learnedNodes, day) };
}

/** 결과 화면에서만 보내는 정답: 정답 글·단어·뜻·들려줄 말 */
export type DailyReview = { id: string; correctAnswer: string; word: string; meaning: string; audio: string };

export const reviewOf = (p: UnitTestProblem, w: DailyWord | undefined): DailyReview => ({ id: p.id, correctAnswer: answerText(p), word: w?.word ?? "", meaning: w?.meaning ?? "", audio: p.audio ?? w?.audio ?? "" });

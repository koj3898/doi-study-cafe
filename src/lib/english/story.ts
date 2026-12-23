import type { ConceptNode, Grade, UnitTestProblem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { answerText, publicRound } from "@/lib/learn/unit-test";
import { dayKey, dayNumber, doneOn, TIME_ZONE, type DailyRow } from "./daily";

/**
 * 매일 3분 영어 이야기 (T249).
 * 1~3분짜리 짧은 영어 이야기를 처음엔 글자 없이, 두 번째는 글자를 보며 듣고, 끝에 한 문제를 푼다.
 * 이야기는 content/meta/english-stories.json 에 있다. 그날의 이야기는 아직 안 들은 이야기를 날짜 차례로 먼저 고르고(같은 날은 같은 이야기),
 * 다 들었으면 가장 오래전에 들은 이야기를 고른다 (T276).
 * 채점은 채점 엔진(grade)이 하고, 저장은 서버 액션이 unit_test_results 에 한다(DB 변경 없음).
 */

export const STORY_LEVELS = ["e5", "e6", "m1", "m2", "m3"] as const;
export type StoryLevel = (typeof STORY_LEVELS)[number];

export const STORY_LEVEL_LABEL: Record<StoryLevel, string> = { e5: "초5", e6: "초6", m1: "중1", m2: "중2", m3: "중3" };

/** 학년마다 이야기 길이(영어 낱말 수). 1분에 100~150낱말쯤 읽힌다 */
export const STORY_WORDS: Record<StoryLevel, [number, number]> = { e5: [50, 110], e6: [70, 130], m1: [90, 160], m2: [110, 190], m3: [130, 230] };

export type Story = {
  id: string;
  level: StoryLevel;
  title: string;
  titleKo: string;
  /** 이야기 (줄마다 한 문단) */
  text: string;
  glossary: { word: string; meaning: string }[];
  /** 끝에 푸는 한 문제 (고르기) */
  question: UnitTestProblem;
};

export type StoryBook = { id: string; title: string; stories: Story[] };

/** unit_test_results 에 남기는 id */
export const STORY_TEST_ID = "en.story.daily";

export const isStoryLevel = (v: unknown): v is StoryLevel => typeof v === "string" && (STORY_LEVELS as readonly string[]).includes(v);

/** 이야기의 영어 낱말 수 */
export const storyWords = (text: string) => (text.match(/[A-Za-z']+/g) ?? []).length;

/** 콘텐츠 검사: 문제가 없으면 빈 목록 */
export function storyIssues(book: StoryBook): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const s of book.stories ?? []) {
    if (ids.has(s.id)) issues.push(`${s.id}: id 가 겹쳐요`);
    ids.add(s.id);
    if (!isStoryLevel(s.level)) {
      issues.push(`${s.id}: 학년(${String(s.level)})이 없어요`);
      continue;
    }
    if (!s.id.startsWith(`en.story.${s.level}.`)) issues.push(`${s.id}: id 가 en.story.${s.level}. 로 시작하지 않아요`);
    const [lo, hi] = STORY_WORDS[s.level];
    const n = storyWords(s.text);
    if (n < lo || n > hi) issues.push(`${s.id}: 낱말 ${n}개 (${lo}~${hi})`);
    if (!s.title || !s.titleKo) issues.push(`${s.id}: 제목이 비었어요`);
    for (const g of s.glossary ?? []) if (!s.text.toLowerCase().includes(g.word.toLowerCase())) issues.push(`${s.id}: 단어 상자 ${g.word} 가 이야기에 없어요`);
    const q = s.question;
    const a = q?.answer;
    if (!q || q.type !== "choice" || a?.kind !== "choice") issues.push(`${s.id}: 문제는 고르기여야 해요`);
    else if (a.correct.length !== 1 || !a.options[a.correct[0]!] || a.options.length < 3) issues.push(`${s.id}: 정답 하나와 보기 3개 이상이 필요해요`);
    if (q && q.id !== `${s.id}.q`) issues.push(`${s.id}: 문제 id 는 ${s.id}.q`);
    if (q && !q.solution) issues.push(`${s.id}: 풀이가 없어요`);
  }
  for (const l of STORY_LEVELS) if (!(book.stories ?? []).some((s) => s.level === l)) issues.push(`${l}: 이야기가 없어요`);
  return issues;
}

const GRADE_ORDER: Grade[] = ["e4", "e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"];

/** 아이의 이야기 학년: 익힌 영어 노드 가운데 가장 높은 학년 (없으면 초5). 고등은 중3 이야기 */
export function storyLevelFor(learned: ConceptNode[]): StoryLevel {
  let best = 1; // e5
  for (const n of learned) best = Math.max(best, GRADE_ORDER.indexOf(n.grade));
  const g = GRADE_ORDER[Math.min(best, GRADE_ORDER.indexOf("m3"))];
  return isStoryLevel(g) ? g : "e5";
}

/** 기록에서 이야기마다 마지막으로 들은 날 (기록의 이야기 날짜, 없으면 저장 시각의 한국 날짜) */
export function heardDays(rows: DailyRow[], timeZone = TIME_ZONE): Map<string, string> {
  const out = new Map<string, string>();
  for (const r of rows) {
    const items = Array.isArray(r.items) ? (r.items as { story?: unknown; day?: unknown }[]) : [];
    for (const i of items) {
      if (typeof i?.story !== "string") continue;
      const day = typeof i.day === "string" ? i.day : dayKey(new Date(r.created_at), timeZone);
      const prev = out.get(i.story);
      if (!prev || prev < day) out.set(i.story, day);
    }
  }
  return out;
}

/**
 * 그날의 이야기 (T276): 그날 이미 들은 이 학년 이야기가 있으면 그것(같은 날은 같은 이야기).
 * 없으면 학년 이야기를 날짜 차례로 돌린 순서에서 아직 안 들은 이야기를 먼저, 다 들었으면 가장 오래전에 들은 이야기를 고른다.
 * 기록을 주지 않으면(점검용 화면) 날짜 차례대로 돈다.
 */
export function storyFor(book: StoryBook, level: StoryLevel, day: string, rows: DailyRow[] = []): Story | null {
  const list = book.stories.filter((s) => s.level === level);
  if (list.length === 0) return null;
  const start = ((dayNumber(day) % list.length) + list.length) % list.length;
  const rotated = [...list.slice(start), ...list.slice(0, start)];
  const heard = heardDays(rows);
  const today = rotated.find((s) => heard.get(s.id) === day);
  if (today) return today;
  // 안 들은 이야기("")가 앞, 들은 이야기는 오래전 날짜부터. 같으면 날짜 차례 그대로(정렬은 안정적이다)
  return [...rotated].sort((a, b) => (heard.get(a.id) ?? "").localeCompare(heard.get(b.id) ?? ""))[0]!;
}

/** 브라우저로 보낼 형태: 정답과 풀이를 뺀다 */
export function publicStory(s: Story): Story {
  const [question] = publicRound([s.question]);
  return { ...s, question: question! };
}

export type StoryResult = { correct: boolean; correctAnswer: string; solution: string };

/** 채점 엔진으로 한 문제를 채점한다 */
export function scoreStory(s: Story, response: Response | undefined): StoryResult {
  const correct = response !== undefined && grade(s.question, response).status === "correct";
  return { correct, correctAnswer: answerText(s.question), solution: s.question.solution ?? "" };
}

/** 기록에 남긴 이야기 날짜 (자정을 넘겨 낸 어제 이야기는 어제로 센다). 없으면 null */
const rowDay = (r: DailyRow): string | null => {
  const first = Array.isArray(r.items) ? (r.items[0] as { day?: unknown } | undefined) : undefined;
  return typeof first?.day === "string" ? first.day : null;
};

/** 그날 이미 이야기를 들었는지: 기록의 이야기 날짜로 보고, 날짜가 없는 기록은 저장 시각(한국 시각)으로 본다 */
export const storyDoneOn = (rows: DailyRow[], day: string, timeZone = TIME_ZONE) =>
  rows.some((r) => rowDay(r) === day) || doneOn(rows.filter((r) => rowDay(r) === null), day, timeZone);

/** 홈 카드 요약: 오늘 했으면 null */
export function storyCardInfo(book: StoryBook, level: StoryLevel, rows: DailyRow[], now: Date): { title: string; level: StoryLevel } | null {
  const day = dayKey(now);
  if (storyDoneOn(rows, day)) return null;
  const s = storyFor(book, level, day, rows);
  return s ? { title: s.title, level } : null;
}

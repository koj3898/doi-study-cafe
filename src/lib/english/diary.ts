import { isStoryLevel, STORY_LEVELS, type StoryLevel } from "./story";

export type DiaryPrompt = { id: string; level: StoryLevel; question: string; questionKo: string; frame: string; words: string[]; minWords: number };
export type DiaryBook = { id: string; title: string; prompts: DiaryPrompt[] };

export const diaryWords = (text: string) => text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? [];
export const diaryReady = (text: string, prompt: DiaryPrompt) => [...text.trim()].length <= 200 && diaryWords(text).length >= prompt.minWords;

export function appendDiaryWord(text: string, word: string): string {
  const next = `${text}${text && !text.endsWith(" ") ? " " : ""}${word}`;
  return [...next].length <= 200 ? next : text;
}

export function diaryPromptFor(book: DiaryBook, level: StoryLevel, key: string): DiaryPrompt {
  const prompts = book.prompts.filter((p) => p.level === level);
  if (prompts.length === 0) throw new Error(`${level}: 일기 질문이 없어요`);
  const hash = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return prompts[hash % prompts.length]!;
}

export function diaryIssues(book: DiaryBook): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const prompt of book.prompts ?? []) {
    if (ids.has(prompt.id)) issues.push(`${prompt.id}: id가 겹쳐요`);
    ids.add(prompt.id);
    if (!isStoryLevel(prompt.level)) issues.push(`${prompt.id}: 학년이 올바르지 않아요`);
    else if (!prompt.id.startsWith(`en.diary.${prompt.level}.`)) issues.push(`${prompt.id}: id 범위가 달라요`);
    if (!prompt.question || !prompt.questionKo || !prompt.frame) issues.push(`${prompt.id}: 질문이나 문장 틀이 비었어요`);
    if (prompt.words.length < 4 || new Set(prompt.words).size !== prompt.words.length) issues.push(`${prompt.id}: 낱말 도움은 겹치지 않게 4개 이상 필요해요`);
    if (!Number.isInteger(prompt.minWords) || prompt.minWords < 4 || prompt.minWords > 12) issues.push(`${prompt.id}: 권장 낱말 수가 올바르지 않아요`);
  }
  for (const level of STORY_LEVELS) if (book.prompts.filter((p) => p.level === level).length < 2) issues.push(`${level}: 질문이 2개 이상 필요해요`);
  return issues;
}

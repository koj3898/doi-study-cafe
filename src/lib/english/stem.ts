import { isStoryLevel, STORY_LEVELS, type StoryLevel } from "./story";

export type StemSubject = "math" | "science";
export type StemLesson = {
  id: string;
  level: StoryLevel;
  subject: StemSubject;
  sourceNodeId: string;
  title: string;
  titleKo: string;
  terms: { word: string; meaning: string }[];
  text: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};
export type StemBook = { id: string; title: string; lessons: StemLesson[] };

export const stemLessonsFor = (book: StemBook, level: StoryLevel) => book.lessons.filter((lesson) => lesson.level === level).map(spreadStemLesson);

export function stemLessonFor(book: StemBook, level: StoryLevel, subject: StemSubject): StemLesson {
  const lesson = book.lessons.find((item) => item.level === level && item.subject === subject);
  if (!lesson) throw new Error(`${level} ${subject}: 미니 수업이 없어요`);
  return spreadStemLesson(lesson);
}

/** 원본 정답을 보존하면서 학년·과목마다 정답 자리를 고르게 돌린다. */
export function spreadStemLesson(lesson: StemLesson): StemLesson {
  const shift = [...lesson.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % lesson.options.length;
  const options = lesson.options.map((_, index) => lesson.options[(index - shift + lesson.options.length) % lesson.options.length]!);
  return { ...lesson, options, correct: (lesson.correct + shift) % lesson.options.length };
}

export function stemIssues(book: StemBook): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const lesson of book.lessons ?? []) {
    if (ids.has(lesson.id)) issues.push(`${lesson.id}: id가 겹쳐요`);
    ids.add(lesson.id);
    if (!isStoryLevel(lesson.level)) issues.push(`${lesson.id}: 학년이 올바르지 않아요`);
    else if (!lesson.id.startsWith(`en.stem.${lesson.level}.${lesson.subject}.`)) issues.push(`${lesson.id}: id 범위가 달라요`);
    if (lesson.subject !== "math" && lesson.subject !== "science") issues.push(`${lesson.id}: 과목이 올바르지 않아요`);
    if (!lesson.sourceNodeId.startsWith(lesson.subject === "math" ? "m." : "s.")) issues.push(`${lesson.id}: 원본 노드 과목이 달라요`);
    if (!lesson.title || !lesson.titleKo || !lesson.text || !lesson.question || !lesson.explanation) issues.push(`${lesson.id}: 글이 비었어요`);
    if (lesson.terms.length !== 3 || lesson.terms.some((term) => !term.word || !term.meaning)) issues.push(`${lesson.id}: 용어와 뜻 3개가 필요해요`);
    if (lesson.options.length !== 3 || !lesson.options[lesson.correct]) issues.push(`${lesson.id}: 보기 3개와 정답 하나가 필요해요`);
    for (const value of [lesson.title, lesson.text, lesson.question, lesson.explanation, ...lesson.options, ...lesson.terms.map((term) => term.word)]) if (/[가-힣]/.test(value)) issues.push(`${lesson.id}: 영어 영역에 한글이 있어요`);
  }
  for (const level of STORY_LEVELS) for (const subject of ["math", "science"] as const) if (!book.lessons.some((lesson) => lesson.level === level && lesson.subject === subject)) issues.push(`${level} ${subject}: 수업이 없어요`);
  return issues;
}

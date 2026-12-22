import { STORY_LEVELS, type StoryLevel } from "./story";

/** T246 상황 대화: 실제 사람·AI 연결 없이 준비된 일상 대화를 듣고 답한다. */
export type DialogueTurn = { partner: string; prompt: string; options: string[]; correct: number; reply: string };
export type Dialogue = { id: string; level: StoryLevel; title: string; place: string; emoji: string; turns: DialogueTurn[]; speak: string };
export type DialogueBook = { id: string; title: string; dialogues: Dialogue[] };

export function dialogueIssues(book: DialogueBook): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const d of book.dialogues ?? []) {
    if (ids.has(d.id)) issues.push(`${d.id}: id가 겹쳐요`);
    ids.add(d.id);
    if (!STORY_LEVELS.includes(d.level)) issues.push(`${d.id}: 학년이 없어요`);
    if (!d.id.startsWith(`en.dialogue.${d.level}.`)) issues.push(`${d.id}: id와 학년이 달라요`);
    if (!d.title || !d.place || !d.speak) issues.push(`${d.id}: 제목·장소·따라 말하기가 비었어요`);
    if (d.turns.length !== 3) issues.push(`${d.id}: 대화는 3차례여야 해요`);
    for (const [i, t] of d.turns.entries()) {
      if (!t.partner || !t.prompt || !t.reply) issues.push(`${d.id}:${i}: 대화 글이 비었어요`);
      if (t.options.length !== 3 || !t.options[t.correct]) issues.push(`${d.id}:${i}: 보기 3개와 정답이 필요해요`);
      if (new Set(t.options).size !== t.options.length) issues.push(`${d.id}:${i}: 보기가 겹쳐요`);
    }
  }
  for (const level of STORY_LEVELS) if (!book.dialogues.some((d) => d.level === level)) issues.push(`${level}: 상황 대화가 없어요`);
  return issues;
}

/** 정답 자리가 늘 같지 않도록 콘텐츠 id로 보기를 돌린다. */
export function spreadDialogue(dialogue: Dialogue): Dialogue {
  return {
    ...dialogue,
    turns: dialogue.turns.map((turn, i) => {
      const offset = [...`${dialogue.id}:${i}`].reduce((n, c) => n + c.charCodeAt(0), 0) % turn.options.length;
      const options = [...turn.options.slice(offset), ...turn.options.slice(0, offset)];
      return { ...turn, options, correct: (turn.correct - offset + turn.options.length) % turn.options.length };
    }),
  };
}

export const dialoguesFor = (book: DialogueBook, level: StoryLevel) => book.dialogues.filter((d) => d.level === level).map(spreadDialogue);

export const dialogueFor = (book: DialogueBook, level: StoryLevel, id: string | undefined) => {
  const choices = dialoguesFor(book, level);
  return choices.find((d) => d.id === id) ?? choices[0] ?? spreadDialogue(book.dialogues[0]!);
};

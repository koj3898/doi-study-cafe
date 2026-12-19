import type { Grade } from "@/lib/content/types";

/** T251 가상 펜팔. 실제 사람·AI와 연결하지 않고 준비된 편지를 차례로 주고받는다. */
export const PENPAL_TEST_ID = "en.penpal";

export type PenpalLetter = {
  title: string;
  from: string;
  text: string;
  prompt: string;
  starters: string[];
  reply: string;
};

export type Penpal = { id: string; name: string; place: string; emoji: string; level: "e5" | "e6" | "m1" | "m2" | "m3"; letters: PenpalLetter[] };
export type PenpalBook = { id: string; pals: Penpal[] };

const gradeOrder: Grade[] = ["e4", "e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"];

export function penpalLevel(grades: Grade[]): Penpal["level"] {
  const best = grades.reduce((n, g) => Math.max(n, gradeOrder.indexOf(g)), 1);
  return (gradeOrder[Math.min(best, gradeOrder.indexOf("m3"))] as Penpal["level"]) || "e5";
}

export const penpalFor = (pals: Penpal[], id: string | undefined, level: Penpal["level"]) => pals.find((p) => p.id === id) ?? pals.find((p) => p.level === level) ?? pals[0]!;

export function penpalIssues(book: PenpalBook): string[] {
  const issues: string[] = [];
  if (book.pals.length !== 5) issues.push("학년별 친구 5명이 필요해요");
  for (const pal of book.pals) {
    if (pal.letters.length !== 3) issues.push(`${pal.id}: 편지 3편이 필요해요`);
    for (const [i, letter] of pal.letters.entries()) {
      if (!letter.title || !letter.from || !letter.text || !letter.prompt || !letter.reply || letter.starters.length < 2) issues.push(`${pal.id}:${i}: 편지 내용이 비었어요`);
    }
  }
  return issues;
}

export type PenpalSaved = { pal: string; letter: number; text: string; day: string };

export function savedLetters(rows: { items: unknown }[]): PenpalSaved[] {
  const out = new Map<string, PenpalSaved>();
  for (const row of rows) {
    if (!Array.isArray(row.items)) continue;
    for (const raw of row.items) {
      const item = raw as Partial<PenpalSaved>;
      if (typeof item.pal !== "string" || !Number.isInteger(item.letter) || typeof item.text !== "string" || typeof item.day !== "string") continue;
      const saved = item as PenpalSaved;
      out.set(`${saved.pal}:${saved.letter}`, saved);
    }
  }
  return [...out.values()].sort((a, b) => a.letter - b.letter);
}

export const nextLetter = (pal: Penpal, saved: PenpalSaved[]) => Math.min(saved.filter((s) => s.pal === pal.id).length, pal.letters.length);

export function validLetter(pal: Penpal, letter: number, text: string, saved: PenpalSaved[]): boolean {
  if (!Number.isInteger(letter) || letter < 0 || letter >= pal.letters.length) return false;
  if (saved.some((s) => s.pal === pal.id && s.letter === letter)) return false;
  if (letter > 0 && !saved.some((s) => s.pal === pal.id && s.letter === letter - 1)) return false;
  const size = [...text.trim()].length;
  return size >= 20 && size <= 800;
}

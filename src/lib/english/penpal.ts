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

const letters = (name: string, place: string): PenpalLetter[] => [
  {
    title: "Hello from my town!",
    from: `Hi! I'm ${name}. I live in ${place}. I like drawing, music, and finding small surprises on my way home. What do you enjoy?`,
    text: "Write a short hello. Tell me two things you like. Use only a nickname—never share your full name, school, address, photo, or contact information.",
    prompt: "Say hello and write two things you like.",
    starters: ["Hi! You can call me ...", "I like ...", "I also enjoy ..."],
    reply: "That sounds fun! I wrote your favorite things in my friendship notebook. We already have something interesting to talk about.",
  },
  {
    title: "A small adventure",
    from: `Yesterday I found a tiny painted stone near a tree. It looked like a smiling moon. I left it there so another person could find it. What small thing made you smile recently?`,
    text: "Tell a small story in two or more sentences. Do not write a real person's full name or a place that identifies you.",
    prompt: "Tell me about a small thing that made you smile.",
    starters: ["Recently, I ...", "It made me smile because ...", "After that, ..."],
    reply: "I could picture that moment while reading your letter. Small happy moments can become wonderful stories.",
  },
  {
    title: "Let's plan a day",
    from: "Imagine that we can visit a museum, a park, or a market in a storybook town. We have one afternoon. Where should we go, and what should we do there?",
    text: "Choose one place and explain your plan. This is an imaginary trip, so do not share a real meeting place or contact information.",
    prompt: "Choose a place and explain your imaginary afternoon plan.",
    starters: ["Let's go to ...", "First, we can ...", "Then, we will ..."],
    reply: "Great plan! I packed a storybook map and a pencil. Your reasons helped me understand why that place would be fun.",
  },
];

export const PENPALS: Penpal[] = [
  { id: "milo", name: "Milo", place: "Wellington, New Zealand", emoji: "🐦", level: "e5", letters: letters("Milo", "Wellington, New Zealand") },
  { id: "lucy", name: "Lucy", place: "Edinburgh, Scotland", emoji: "🦊", level: "e6", letters: letters("Lucy", "Edinburgh, Scotland") },
  { id: "sam", name: "Sam", place: "Toronto, Canada", emoji: "🦫", level: "m1", letters: letters("Sam", "Toronto, Canada") },
  { id: "maya", name: "Maya", place: "Nairobi, Kenya", emoji: "🦒", level: "m2", letters: letters("Maya", "Nairobi, Kenya") },
  { id: "leo", name: "Leo", place: "Valparaíso, Chile", emoji: "🐧", level: "m3", letters: letters("Leo", "Valparaíso, Chile") },
];

const gradeOrder: Grade[] = ["e4", "e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"];

export function penpalLevel(grades: Grade[]): Penpal["level"] {
  const best = grades.reduce((n, g) => Math.max(n, gradeOrder.indexOf(g)), 1);
  return (gradeOrder[Math.min(best, gradeOrder.indexOf("m3"))] as Penpal["level"]) || "e5";
}

export const penpalFor = (id: string | undefined, level: Penpal["level"]) => PENPALS.find((p) => p.id === id) ?? PENPALS.find((p) => p.level === level) ?? PENPALS[0]!;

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

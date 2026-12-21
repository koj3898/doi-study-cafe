import { readFileSync } from "node:fs";
import { join } from "node:path";
import { penpalIssues, type Penpal, type PenpalBook, type PenpalLetter } from "./penpal";

const DEFAULT_ROOT = join(process.cwd(), "content");

/** 가상 펜팔 학습 콘텐츠 (content/meta/english-penpals.json, T251) */
export function loadPenpalBook(root: string = DEFAULT_ROOT): PenpalBook {
  const raw = JSON.parse(readFileSync(join(root, "meta", "english-penpals.json"), "utf8")) as { id: string; pals: Omit<Penpal, "letters">[]; letters: PenpalLetter[] };
  const fill = (value: string, pal: Omit<Penpal, "letters">) => value.replaceAll("{name}", pal.name).replaceAll("{place}", pal.place);
  const data: PenpalBook = {
    id: raw.id,
    pals: raw.pals.map((pal) => ({
      ...pal,
      letters: raw.letters.map((letter) => ({ ...letter, from: fill(letter.from, pal), text: fill(letter.text, pal), prompt: fill(letter.prompt, pal), reply: fill(letter.reply, pal), starters: letter.starters.map((s) => fill(s, pal)) })),
    })),
  };
  const issues = penpalIssues(data);
  if (issues.length > 0) throw new Error(`english-penpals.json: ${issues.join(", ")}`);
  return data;
}

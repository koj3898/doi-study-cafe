import { readFileSync } from "node:fs";
import { join } from "node:path";
import { dialogueIssues, type DialogueBook } from "./dialogue";

const DEFAULT_ROOT = join(process.cwd(), "content");

export function loadDialogueBook(root: string = DEFAULT_ROOT): DialogueBook {
  const data = JSON.parse(readFileSync(join(root, "meta", "english-dialogues.json"), "utf8")) as DialogueBook;
  const issues = dialogueIssues(data);
  if (issues.length > 0) throw new Error(`english-dialogues.json: ${issues.join(", ")}`);
  return data;
}

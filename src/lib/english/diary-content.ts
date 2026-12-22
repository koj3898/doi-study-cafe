import { readFileSync } from "node:fs";
import { join } from "node:path";
import { diaryIssues, type DiaryBook } from "./diary";

export function loadDiaryBook(root: string = join(process.cwd(), "content")): DiaryBook {
  const book = JSON.parse(readFileSync(join(root, "meta", "english-diary-prompts.json"), "utf8")) as DiaryBook;
  const issues = diaryIssues(book);
  if (issues.length > 0) throw new Error(`english-diary-prompts.json: ${issues.join(", ")}`);
  return book;
}

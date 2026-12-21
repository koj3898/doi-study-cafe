import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stemIssues, type StemBook } from "./stem";

export function loadStemBook(root: string = join(process.cwd(), "content")): StemBook {
  const book = JSON.parse(readFileSync(join(root, "meta", "english-stem-lessons.json"), "utf8")) as StemBook;
  const issues = stemIssues(book);
  if (issues.length > 0) throw new Error(`english-stem-lessons.json: ${issues.join(", ")}`);
  return book;
}

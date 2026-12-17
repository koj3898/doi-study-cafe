import { readFileSync } from "node:fs";
import { join } from "node:path";
import { phonicsIssues, type PhonicsCheck } from "./phonics";

const DEFAULT_ROOT = join(process.cwd(), "content");

/** 소리·철자 진단 콘텐츠 (content/meta/english-phonics-check.json, T243) */
export function loadPhonicsCheck(root: string = DEFAULT_ROOT): PhonicsCheck {
  const data = JSON.parse(readFileSync(join(root, "meta", "english-phonics-check.json"), "utf8")) as PhonicsCheck;
  const issues = phonicsIssues(data);
  if (issues.length > 0) throw new Error(`english-phonics-check.json: ${issues.join(", ")}`);
  return data;
}

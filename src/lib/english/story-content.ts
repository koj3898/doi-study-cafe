import { readFileSync } from "node:fs";
import { join } from "node:path";
import { storyIssues, type StoryBook } from "./story";

const DEFAULT_ROOT = join(process.cwd(), "content");

/** 매일 3분 영어 이야기 콘텐츠 (content/meta/english-stories.json, T249) */
export function loadStoryBook(root: string = DEFAULT_ROOT): StoryBook {
  const data = JSON.parse(readFileSync(join(root, "meta", "english-stories.json"), "utf8")) as StoryBook;
  const issues = storyIssues(data);
  if (issues.length > 0) throw new Error(`english-stories.json: ${issues.join(", ")}`);
  return data;
}

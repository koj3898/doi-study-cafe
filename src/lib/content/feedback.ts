import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { FeedbackText } from "@/lib/assess/feedback";

const DEFAULT_ROOT = join(process.cwd(), "content");

const REQUIRED: Record<Exclude<keyof FeedbackText, "levelUp" | "levelDownSuggest" | "misconceptions">, string[]> = {
  levels: ["unknown", "L1", "L2", "L3", "L4", "L5"],
  goals: ["unknown", "L1-master", "L1-review", "L1-mastery", "L2-first", "L2-more", "L2", "L3", "L4-tier", "L4-challenge", "L5"],
  praise: ["no-hint-many", "deepen", "retry", "no-hint-some", "finish"],
  next: ["misconception", "misconception-generic", "less-hint", "gifted", "review"],
  adjust: ["test-out-offer", "test-out-pass", "test-out-retry", "prereq", "misconception", "fast-track"],
};

/** 빠진 문장이 있으면 그 이름들 */
export function feedbackIssues(data: unknown): string[] {
  const d = data as Partial<Record<string, Record<string, unknown>>> & { levelUp?: unknown; levelDownSuggest?: unknown };
  const issues: string[] = [];
  for (const k of ["levelUp", "levelDownSuggest"] as const) if (typeof d[k] !== "string") issues.push(k);
  for (const [group, keys] of Object.entries(REQUIRED)) for (const k of keys) if (!d[group]?.[k]) issues.push(`${group}.${k}`);
  for (const [k, v] of Object.entries(d.levels ?? {})) {
    const l = v as { step?: unknown; meaning?: unknown };
    if (typeof l.meaning !== "string" || l.meaning === "") issues.push(`levels.${k}.meaning`);
    if (typeof l.step !== "string" || (k !== "unknown" && l.step === "")) issues.push(`levels.${k}.step`);
  }
  if (typeof d.misconceptions !== "object" || d.misconceptions === null) issues.push("misconceptions");
  return issues;
}

/** 오늘의 한마디·학습 레벨 문장 (content/meta/feedback.json) */
export function loadFeedbackText(root: string = DEFAULT_ROOT): FeedbackText {
  const data: unknown = JSON.parse(readFileSync(join(root, "meta", "feedback.json"), "utf8"));
  const issues = feedbackIssues(data);
  if (issues.length > 0) throw new Error(`feedback.json 에 빠진 문장: ${issues.join(", ")}`);
  return data as FeedbackText;
}

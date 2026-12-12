import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { THINKING_TAGS, type UnitChallenge } from "./types";

const DEFAULT_ROOT = join(process.cwd(), "content");

/** 단원 도전 파일 형식 확인 (T12 §6). 문제가 없으면 빈 배열 */
export function challengeIssues(data: unknown): string[] {
  const c = data as Partial<UnitChallenge>;
  const issues: string[] = [];
  if (typeof c.id !== "string" || !/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(c.id)) issues.push("id 형식");
  for (const k of ["grade", "unit", "title", "intro"] as const) if (typeof c[k] !== "string" || !c[k]) issues.push(`${k} 없음`);
  if (!Array.isArray(c.nodes) || c.nodes.length === 0) issues.push("nodes 없음");
  if (!c.badge || !c.badge.id?.startsWith("ch-") || !c.badge.emoji || !c.badge.title || !c.badge.how) issues.push("badge 형식 (id 는 ch- 로 시작)");
  if (!Array.isArray(c.problems) || c.problems.length < 1 || c.problems.length > 3) issues.push("problems 는 1~3개");
  const ids = new Set<string>();
  for (const [i, p] of (c.problems ?? []).entries()) {
    if (!p.id || ids.has(p.id)) issues.push(`problems[${i}] id 중복/없음`);
    ids.add(p.id);
    if (!p.prompt || !p.answer) issues.push(`problems[${i}] prompt/answer 없음`);
    if (!p.tags?.length || p.tags.some((t) => !THINKING_TAGS.includes(t))) issues.push(`problems[${i}] tags`);
    if ((p.hints?.length ?? 0) < 3) issues.push(`problems[${i}] 힌트 3개 이상`);
    if (!p.solution) issues.push(`problems[${i}] 풀이 없음`);
  }
  return issues;
}

function files(root: string): string[] {
  const math = join(root, "math");
  if (!existsSync(math)) return [];
  return readdirSync(math).flatMap((grade) => {
    const dir = join(math, grade, "challenges");
    return existsSync(dir) && statSync(dir).isDirectory()
      ? readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f))
      : [];
  });
}

/** 모든 단원 도전. 형식이 틀리거나 파일 이름과 id가 다르면 오류 */
export function loadChallenges(root: string = DEFAULT_ROOT): UnitChallenge[] {
  return files(root).map((file) => {
    const data: unknown = JSON.parse(readFileSync(file, "utf8"));
    const issues = challengeIssues(data);
    if (issues.length > 0) throw new Error(`단원 도전 형식 오류 (${file}): ${issues.join("; ")}`);
    const c = data as UnitChallenge;
    if (c.id !== basename(file, ".json")) throw new Error(`파일 이름과 단원 도전 id(${c.id})가 다릅니다.`);
    return c;
  });
}

export function loadChallenge(id: string, root: string = DEFAULT_ROOT): UnitChallenge | undefined {
  return loadChallenges(root).find((c) => c.id === id);
}

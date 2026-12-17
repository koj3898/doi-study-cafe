import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { gradeDirs, type GradeDir } from "./content-dirs";
import { UNIT_TEST_LEVELS, UNIT_TEST_MIX, type UnitTest } from "./types";

const DEFAULT_ROOT = join(process.cwd(), "content");
const NEEDS_SOLUTION = new Set(["composite", "gifted", "olympiad"]);

/** 단원 평가 파일 형식 확인 (T64). 문제가 없으면 빈 배열 */
export function unitTestIssues(data: unknown): string[] {
  const t = data as Partial<UnitTest>;
  const issues: string[] = [];
  if (typeof t.id !== "string" || !/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(t.id)) issues.push("id 형식");
  for (const k of ["grade", "unit", "title"] as const) if (typeof t[k] !== "string" || !t[k]) issues.push(`${k} 없음`);
  if (!Array.isArray(t.nodes) || t.nodes.length === 0) issues.push("nodes 없음");
  if (!Array.isArray(t.rounds) || t.rounds.length !== 3) issues.push("rounds 는 3회");
  const ids = new Set<string>();
  for (const [ri, r] of (t.rounds ?? []).entries()) {
    if (r.round !== ri + 1) issues.push(`rounds[${ri}] round 번호는 ${ri + 1}`);
    if (!Array.isArray(r.problems) || r.problems.length !== 25) issues.push(`${ri + 1}회 문제는 25개`);
    for (const level of UNIT_TEST_LEVELS) {
      const n = (r.problems ?? []).filter((p) => p.level === level).length;
      if (n !== UNIT_TEST_MIX[level]) issues.push(`${ri + 1}회 ${level} ${UNIT_TEST_MIX[level]}개 (지금 ${n}개)`);
    }
    for (const p of r.problems ?? []) {
      if (!p.id || ids.has(p.id)) issues.push(`${ri + 1}회 문제 id 중복/없음 (${p.id})`);
      ids.add(p.id);
      if (!UNIT_TEST_LEVELS.includes(p.level)) issues.push(`${p.id} level`);
      if (!p.prompt || !p.answer) issues.push(`${p.id} prompt/answer 없음`);
      if (p.type === "explain" || p.type === "create" || p.type === "essay" || p.type === "speak" || p.answer?.kind === "self-check" || p.answer?.kind === "essay" || p.answer?.kind === "speak") issues.push(`${p.id} 평가는 채점되는 문제만 (explain·create·essay·speak 금지)`);
      if (NEEDS_SOLUTION.has(p.level) && !p.solution) issues.push(`${p.id} 복합·영재·올림피아드는 풀이 필수`);
    }
  }
  return issues;
}

function files(root: string): { file: string; at: GradeDir }[] {
  return gradeDirs(root).flatMap((at) => {
    const d = join(at.dir, "unit-tests");
    return existsSync(d) && statSync(d).isDirectory()
      ? readdirSync(d).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: join(d, f), at }))
      : [];
  });
}

/** 모든 단원 평가. 형식이 틀리거나, 파일 이름과 id 가 다르거나, grade 가 학년 폴더와 다르면 오류 */
export function loadUnitTests(root: string = DEFAULT_ROOT): UnitTest[] {
  return files(root).map(({ file, at }) => {
    const data: unknown = JSON.parse(readFileSync(file, "utf8"));
    const issues = unitTestIssues(data);
    if (issues.length > 0) throw new Error(`단원 평가 형식 오류 (${file}): ${issues.join("; ")}`);
    const t = data as UnitTest;
    if (t.id !== basename(file, ".json")) throw new Error(`파일 이름과 단원 평가 id(${t.id})가 다릅니다.`);
    if (t.grade !== at.grade) throw new Error(`단원 평가 ${t.id} 의 학년(${t.grade})이 폴더(${at.school}/${at.grade})와 다릅니다.`);
    return { ...t, subject: at.subject };
  });
}

export function loadUnitTest(id: string, root: string = DEFAULT_ROOT): UnitTest | undefined {
  return loadUnitTests(root).find((t) => t.id === id);
}

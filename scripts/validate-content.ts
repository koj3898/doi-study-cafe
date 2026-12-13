import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { challengeIssues } from "../src/lib/content/challenges";
import { unitTestIssues } from "../src/lib/content/unit-tests";
import { validateConceptNode } from "../src/lib/content/validate";

const root = join(process.cwd(), "content");
const skipDirs = new Set([join(root, "schema"), join(root, "meta")]);

function walk(dir: string): string[] {
  if (skipDirs.has(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith(".json") && name !== "graph.json" ? [full] : [];
  });
}

const files = walk(root);
let failed = 0;

for (const file of files) {
  const rel = relative(process.cwd(), file);
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    failed++;
    console.error(`✗ ${rel}: JSON 파싱 실패 - ${(e as Error).message}`);
    continue;
  }
  // 단원 도전 파일(content/math/<학년>/challenges/)은 단원 도전 형식으로 검사한다 (T12 §6)
  // 단원 평가 파일(content/math/<학년>/unit-tests/)은 단원 평가 형식으로 검사한다 (T64)
  const parts = file.split(/[\\/]/);
  const special = parts.includes("challenges") ? challengeIssues : parts.includes("unit-tests") ? unitTestIssues : null;
  const result = special
    ? (() => {
        const issues = special(data);
        return { valid: issues.length === 0, issues: issues.map((message) => ({ path: "/", message })) };
      })()
    : validateConceptNode(data);
  if (result.valid) {
    console.log(`✓ ${rel}`);
  } else {
    failed++;
    console.error(`✗ ${rel}`);
    for (const issue of result.issues) console.error(`    ${issue.path}: ${issue.message}`);
  }
}

console.log(`\n${files.length}개 파일 중 ${files.length - failed}개 통과`);
if (failed > 0) process.exit(1);

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { challengeIssues } from "../src/lib/content/challenges";
import { gradeDirs } from "../src/lib/content/content-dirs";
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

// T111: content/<과목>/<학교급>/<학년>/ 구조. 목록에 없는 폴더나 학교급에 맞지 않는 학년 폴더는 여기서 실패한다
let dirs: ReturnType<typeof gradeDirs>;
try {
  dirs = gradeDirs(root);
} catch (e) {
  console.error(`✗ 폴더 구조: ${(e as Error).message}`);
  process.exit(1);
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
  // 학년 폴더 밖에 놓인 파일은 화면에서 읽히지 않으므로 실패로 본다 (T111)
  const at = dirs.find((d) => file.startsWith(d.dir + sep));
  if (!at) {
    failed++;
    console.error(`✗ ${rel}: content/<과목>/<학교급>/<학년>/ 안에 있어야 해요`);
    continue;
  }
  // 단원 도전 파일(<학년>/challenges/)은 단원 도전 형식으로 검사한다 (T12 §6)
  // 단원 평가 파일(<학년>/unit-tests/)은 단원 평가 형식으로 검사한다 (T64)
  const parts = file.split(/[\\/]/);
  const special = parts.includes("challenges") ? challengeIssues : parts.includes("unit-tests") ? unitTestIssues : null;
  const checked = special
    ? (() => {
        const issues = special(data);
        return { valid: issues.length === 0, issues: issues.map((message) => ({ path: "/", message })) };
      })()
    : validateConceptNode(data);
  const meta = data as { subject?: string; grade?: string };
  const misplaced = checked.valid && ((!special && meta.subject !== at.subject) || meta.grade !== at.grade);
  const result: { valid: boolean; issues?: { path: string; message: string }[] } = misplaced
    ? { valid: false, issues: [{ path: "/grade", message: `과목·학년(${meta.subject ?? "-"}/${meta.grade})이 폴더(${at.subject}/${at.school}/${at.grade})와 달라요` }] }
    : checked;
  if (result.valid) {
    console.log(`✓ ${rel}`);
  } else {
    failed++;
    console.error(`✗ ${rel}`);
    for (const issue of result.issues ?? []) console.error(`    ${issue.path}: ${issue.message}`);
  }
}

console.log(`\n${files.length}개 파일 중 ${files.length - failed}개 통과`);
if (failed > 0) process.exit(1);

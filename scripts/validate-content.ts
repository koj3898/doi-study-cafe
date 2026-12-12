import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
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
  const result = validateConceptNode(data);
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

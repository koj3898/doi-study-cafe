import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * 짝 맞추기(match)의 오른쪽 보기는 서로 달라야 한다.
 * 같은 글자의 보기가 둘이면 아이는 화면에서 구별할 수 없는데, 채점은 번호로 하므로 맞는 답이 틀림으로 처리된다 (Codex 리뷰, PR 143).
 */
function jsonFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? jsonFiles(p) : name.endsWith(".json") ? [p] : [];
  });
}

function matches(o: unknown, out: { id: string; right: string[] }[]) {
  if (Array.isArray(o)) for (const v of o) matches(v, out);
  else if (o && typeof o === "object") {
    const rec = o as Record<string, unknown>;
    const a = rec.answer as { kind?: string; right?: string[] } | undefined;
    if (a?.kind === "match" && Array.isArray(a.right)) out.push({ id: String(rec.id), right: a.right });
    for (const v of Object.values(rec)) matches(v, out);
  }
}

describe("짝 맞추기 보기", () => {
  it("오른쪽 보기에 같은 글자가 두 번 나오지 않는다", () => {
    const bad: string[] = [];
    for (const f of jsonFiles(join(process.cwd(), "content"))) {
      const found: { id: string; right: string[] }[] = [];
      matches(JSON.parse(readFileSync(f, "utf8")), found);
      for (const m of found) if (new Set(m.right).size !== m.right.length) bad.push(`${f} ${m.id}`);
    }
    expect(bad).toEqual([]);
  });
});

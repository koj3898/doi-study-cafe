import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** src/app 아래 page.tsx 전부 */
function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return pages(full);
    return name === "page.tsx" ? [full] : [];
  });
}

describe("T275 로그인 정보를 읽는 화면", () => {
  it("getCurrentProfile 을 쓰는 화면은 먼저 connection() 으로 요청 시점에 그린다 (미리 그리기 중 Date.now() 오류 방지)", () => {
    const root = join(process.cwd(), "src/app");
    const missing = pages(root)
      .filter((file) => {
        const src = readFileSync(file, "utf8");
        return src.includes("getCurrentProfile(") && !src.includes("await connection()");
      })
      .map((file) => file.slice(root.length + 1));
    expect(missing).toEqual([]);
  });
});

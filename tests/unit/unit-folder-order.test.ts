import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { gradeDirs } from "@/lib/content/content-dirs";
import { loadAllNodes } from "@/lib/content/loader";
import { curriculumOrder } from "@/lib/engine/mastery";

/**
 * T256: 단원 폴더 이름(w01-, w02- …)이 단원 순서를 정한다.
 * 번호가 없으면 가나다·알파벳 순으로 읽혀서 홈 추천·나의 진도 순서가 교과서 단원 순서와 달라진다.
 */
const dirs = gradeDirs(join(process.cwd(), "content"));
const SKIP = new Set(["challenges", "unit-tests", "library", "issues"]); // library: 고전 서재(T197), issues: 이달의 생각거리(T198), 단원 폴더 아님

/** 노드 id → 단원 번호 (학년 폴더 안의 w<번호>- 폴더) */
function unitNumbers(): Map<string, { grade: string; unit: number }> {
  const out = new Map<string, { grade: string; unit: number }>();
  for (const d of dirs) {
    for (const folder of readdirSync(d.dir)) {
      const full = join(d.dir, folder);
      if (!statSync(full).isDirectory() || SKIP.has(folder)) continue;
      const unit = Number(/^w(\d{2})-/.exec(folder)?.[1] ?? NaN);
      for (const file of readdirSync(full).filter((f) => f.endsWith(".json") && f !== "graph.json")) {
        const id = (JSON.parse(readFileSync(join(full, file), "utf8")) as { id: string }).id;
        out.set(id, { grade: `${d.subject}/${d.grade}`, unit });
      }
    }
  }
  return out;
}

describe("단원 폴더 순서 (T256)", () => {
  it("모든 학년의 단원 폴더 이름이 w<두 자리 번호>- 로 시작한다", () => {
    const bad = dirs.flatMap((d) =>
      readdirSync(d.dir).filter((f) => statSync(join(d.dir, f)).isDirectory() && !SKIP.has(f) && !/^w\d{2}-/.test(f)).map((f) => `${d.dir}/${f}`),
    );
    expect(bad).toEqual([]);
  });

  it("초5 수학은 학습 순서가 1단원 → 12단원 차례를 지킨다 (혼합 계산이 약수와 배수보다 먼저)", () => {
    const units = unitNumbers();
    const order = curriculumOrder(loadAllNodes()).filter((id) => units.get(id)?.grade === "math/e5");
    const seq = order.map((id) => units.get(id)!.unit);
    expect(seq).toEqual([...seq].sort((a, b) => a - b));
    expect(order[0]).toBe("m.e5.mixed.add-sub");
  });
});

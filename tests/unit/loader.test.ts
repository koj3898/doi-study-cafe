import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildGraph, listNodes, loadAllNodes, loadNode } from "@/lib/content/loader";

const sample = JSON.parse(readFileSync(join(process.cwd(), "content/math/e5/fractions/m.e5.frac.simplify.json"), "utf8"));

function tempContent(files: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), "content-"));
  mkdirSync(join(root, "schema"));
  writeFileSync(join(root, "schema", "ignored.json"), "{}");
  for (const [name, data] of Object.entries(files)) writeFileSync(join(root, name), JSON.stringify(data));
  return root;
}

describe("content loader", () => {
  it("실제 content 폴더에서 예시 노드를 읽는다", () => {
    const node = loadNode("m.e5.frac.simplify");
    expect(node.title).toBe("약분");
    expect(listNodes({ subject: "math", grade: "e5" }).map((n) => n.id)).toContain("m.e5.frac.simplify");
    expect(listNodes({ grade: "h3" })).toEqual([]);
  });

  it("없는 노드는 예외", () => {
    expect(() => loadNode("m.e5.none")).toThrow(/찾을 수 없습니다/);
  });

  it("형식이 틀린 파일은 파일명과 함께 예외", () => {
    const root = tempContent({ "m.e5.bad.json": { id: "m.e5.bad" } });
    expect(() => loadNode("m.e5.bad", root)).toThrow(/콘텐츠 형식 오류/);
  });

  it("파일 이름과 id가 다르면 예외", () => {
    const root = tempContent({ "m.e5.other.json": sample });
    expect(() => loadAllNodes(root)).toThrow(/다릅니다/);
  });

  it("buildGraph: 없는 선수 노드는 경고 목록으로, 오류로 멈추지 않는다", () => {
    const child = { ...sample, id: "m.e5.frac.common-denominator", prerequisites: ["m.e5.frac.simplify"] };
    const graph = buildGraph([sample, child]);
    expect(graph.dependents.get("m.e5.frac.simplify")).toEqual(["m.e5.frac.common-denominator"]);
    expect(graph.missingPrerequisites).toEqual([
      { node: "m.e5.frac.simplify", missing: "m.e5.divisor.gcd" },
      { node: "m.e5.frac.simplify", missing: "m.e5.frac.equivalent" },
    ]);
  });
});

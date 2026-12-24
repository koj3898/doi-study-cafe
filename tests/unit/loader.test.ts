import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { buildGraph, listNodes, loadAllNodes, loadNode } from "@/lib/content/loader";

const sample = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json"), "utf8"));

/** 임시 content 폴더. 파일 이름에 경로가 없으면 math/elementary/e5/ 에 둔다 (T111 구조) */
function tempContent(files: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), "content-"));
  mkdirSync(join(root, "schema"));
  writeFileSync(join(root, "schema", "ignored.json"), "{}");
  for (const [name, data] of Object.entries(files)) {
    const path = join(root, name.includes("/") ? name : `math/elementary/e5/${name}`);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(data));
  }
  return root;
}

describe("content loader", () => {
  it("실제 content 폴더에서 예시 노드를 읽는다", () => {
    const node = loadNode("m.e5.frac.simplify");
    expect(node.title).toBe("약분");
    expect(listNodes({ subject: "math", grade: "e5" }).map((n) => n.id)).toContain("m.e5.frac.simplify");
    expect(listNodes({ grade: "e4" })).toEqual([]);
    expect(listNodes({ subject: "english", grade: "h3" }).map((n) => n.id)).toContain("en.h3.details.read");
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

  it("T111: 노드의 학년·과목이 폴더와 다르면 예외", () => {
    const root = tempContent({ "math/middle/m1/m.e5.frac.simplify.json": sample });
    expect(() => loadAllNodes(root)).toThrow(/폴더\(math\/middle\/m1\)와 다릅니다/);
  });

  it("T111: 목록에 없는 과목·학교급 폴더, 학교급에 맞지 않는 학년 폴더는 예외", () => {
    expect(() => loadAllNodes(tempContent({ "art/elementary/e5/x.json": sample }))).toThrow(/알 수 없는 과목 폴더/);
    expect(() => loadAllNodes(tempContent({ "math/e5/x.json": sample }))).toThrow(/알 수 없는 학교급 폴더/);
    expect(() => loadAllNodes(tempContent({ "math/elementary/m1/x.json": sample }))).toThrow(/맞지 않는 학년 폴더/);
  });

  it("T111: 학교급 순서(초등 → 중등 → 고등)로 읽는다. 폴더 이름 알파벳 순서가 아니다", () => {
    const m1 = { ...sample, id: "m.m1.a", grade: "m1", prerequisites: [] };
    const h1 = { ...sample, id: "m.h1.a", grade: "h1", prerequisites: [] };
    const root = tempContent({ "math/high/h1/m.h1.a.json": h1, "math/middle/m1/m.m1.a.json": m1, "m.e5.frac.simplify.json": sample });
    expect(loadAllNodes(root).map((n) => n.id)).toEqual(["m.e5.frac.simplify", "m.m1.a", "m.h1.a"]);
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

  it("T274: 운영 서버에서는 한 번 읽은 노드를 기억해 다시 읽지 않고, 개발·테스트에서는 매번 읽는다", () => {
    const root = tempContent({ "m.e5.frac.simplify.json": sample });
    const file = join(root, "math/elementary/e5/m.e5.frac.simplify.json");
    // 테스트(NODE_ENV=test)에서는 파일을 지우면 바로 반영된다
    expect(loadAllNodes(root)).toHaveLength(1);
    rmSync(file);
    expect(loadAllNodes(root)).toHaveLength(0);
    writeFileSync(file, JSON.stringify(sample));
    vi.stubEnv("NODE_ENV", "production");
    try {
      const first = loadAllNodes(root);
      expect(first.map((n) => n.id)).toEqual(["m.e5.frac.simplify"]);
      rmSync(file);
      // 기억한 목록을 쓰므로 파일이 없어도 그대로, 돌려받은 배열을 바꿔도 다음 결과는 그대로
      first.pop();
      expect(loadAllNodes(root).map((n) => n.id)).toEqual(["m.e5.frac.simplify"]);
      expect(loadNode("m.e5.frac.simplify", root).title).toBe("약분");
      expect(() => loadNode("m.e5.none", root)).toThrow(/찾을 수 없습니다/);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

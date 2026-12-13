import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import type { ConceptNode, Grade, Subject } from "./types";
import { validateConceptNode } from "./validate";

const DEFAULT_ROOT = join(process.cwd(), "content");

function walkJson(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === "schema" || name === "meta" || name === "challenges" || name === "unit-tests" ? [] : walkJson(full);
    return name.endsWith(".json") && name !== "graph.json" ? [full] : [];
  });
}

function readNode(file: string): ConceptNode {
  const data: unknown = JSON.parse(readFileSync(file, "utf8"));
  const result = validateConceptNode(data);
  if (!result.valid) {
    const detail = result.issues.map((i) => `${i.path}: ${i.message}`).join("; ");
    throw new Error(`콘텐츠 형식 오류 (${file}): ${detail}`);
  }
  return data as ConceptNode;
}

/** 콘텐츠 폴더 전체를 읽는다. 파일 이름(확장자 제외)과 노드 id가 다르면 오류. */
export function loadAllNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return walkJson(root).map((file) => {
    const node = readNode(file);
    const expected = basename(file, ".json");
    if (node.id !== expected) throw new Error(`파일 이름(${expected})과 노드 id(${node.id})가 다릅니다.`);
    return node;
  });
}

export function loadNode(id: string, root: string = DEFAULT_ROOT): ConceptNode {
  const file = walkJson(root).find((f) => basename(f, ".json") === id);
  if (!file) throw new Error(`노드를 찾을 수 없습니다: ${id}`);
  return readNode(file);
}

export function listNodes(filter: { subject?: Subject; grade?: Grade } = {}, root: string = DEFAULT_ROOT): ConceptNode[] {
  return loadAllNodes(root).filter(
    (n) => (!filter.subject || n.subject === filter.subject) && (!filter.grade || n.grade === filter.grade),
  );
}

export type ConceptGraph = {
  nodes: Map<string, ConceptNode>;
  /** 선수 노드 id → 이 노드를 선수로 삼는 노드 id 목록 */
  dependents: Map<string, string[]>;
  /** 콘텐츠에 아직 없는 선수 노드 (오류가 아니라 경고) */
  missingPrerequisites: { node: string; missing: string }[];
};

export function buildGraph(nodes: ConceptNode[]): ConceptGraph {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const dependents = new Map<string, string[]>();
  const missingPrerequisites: ConceptGraph["missingPrerequisites"] = [];
  for (const node of nodes) {
    for (const pre of node.prerequisites) {
      if (!byId.has(pre)) missingPrerequisites.push({ node: node.id, missing: pre });
      dependents.set(pre, [...(dependents.get(pre) ?? []), node.id]);
    }
  }
  return { nodes: byId, dependents, missingPrerequisites };
}

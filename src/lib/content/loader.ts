import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { gradeDirs, type GradeDir } from "./content-dirs";
import type { ConceptNode, Grade, Subject } from "./types";
import { validateConceptNode } from "./validate";

const DEFAULT_ROOT = join(process.cwd(), "content");

/** 학년 폴더 안의 노드 파일 (단원 평가·단원 도전 폴더는 빼고), 이름 순 */
function walkJson(dir: string): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return name === "challenges" || name === "unit-tests" ? [] : walkJson(full);
      return name.endsWith(".json") && name !== "graph.json" ? [full] : [];
    });
}

/** 노드 파일과 그 파일이 든 과목·학년 폴더 (T111: 과목 → 학교급 → 학년 순서) */
function nodeFiles(root: string): { file: string; at: GradeDir }[] {
  return gradeDirs(root).flatMap((at) => walkJson(at.dir).map((file) => ({ file, at })));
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

/**
 * 콘텐츠 폴더 전체를 읽는다. 파일 이름(확장자 제외)과 노드 id가 다르거나,
 * 노드의 subject·grade 가 들어 있는 폴더와 다르면 오류 (T111).
 */
export function loadAllNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return nodeFiles(root).map(({ file, at }) => {
    const node = readNode(file);
    const expected = basename(file, ".json");
    if (node.id !== expected) throw new Error(`파일 이름(${expected})과 노드 id(${node.id})가 다릅니다.`);
    if (node.subject !== at.subject || node.grade !== at.grade)
      throw new Error(`노드 ${node.id} 의 과목·학년(${node.subject}/${node.grade})이 폴더(${at.subject}/${at.school}/${at.grade})와 다릅니다.`);
    return node;
  });
}

export function loadNode(id: string, root: string = DEFAULT_ROOT): ConceptNode {
  const found = nodeFiles(root).find(({ file }) => basename(file, ".json") === id);
  if (!found) throw new Error(`노드를 찾을 수 없습니다: ${id}`);
  return readNode(found.file);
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

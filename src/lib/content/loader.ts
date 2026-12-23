import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { gradeDirs, type GradeDir } from "./content-dirs";
import type { ConceptNode, Grade, Subject } from "./types";
import { validateConceptNode } from "./validate";

const DEFAULT_ROOT = join(process.cwd(), "content");

/**
 * 읽은 노드 기억 (T274). 운영 서버에서는 콘텐츠 파일이 배포 사이에 바뀌지 않으므로,
 * 폴더 전체(JSON 900여 개)를 요청마다 다시 읽고 검증하지 않고 서버가 켜져 있는 동안 한 번만 읽는다.
 * 개발·테스트에서는 파일을 고치면 바로 보이도록 매번 읽는다.
 */
const cache = new Map<string, ConceptNode[]>();
const cacheOn = () => process.env.NODE_ENV === "production";

function remembered(kind: string, root: string, read: () => ConceptNode[]): ConceptNode[] {
  if (!cacheOn()) return read();
  const key = `${kind}:${root}`;
  let nodes = cache.get(key);
  if (!nodes) {
    nodes = read();
    cache.set(key, nodes);
  }
  // 부르는 쪽이 배열을 바꿔도 기억한 목록은 그대로 남게 얕은 복사본을 준다
  return [...nodes];
}

/** 고전 서재 폴더 이름 (T197). 단원 지도·추천에는 들어가지 않고 /library 에서 고른다 */
export const LIBRARY_DIR = "library";

/** 이달의 생각거리 폴더 이름 (T198). 단원 밖이며 /issues 에서 고른다 */
export const ISSUES_DIR = "issues";

/** 단원 학습 노드가 아닌 학년 안 폴더: 단원 도전(T12), 단원 평가(T64), 고전 서재(T197), 이달의 생각거리(T198) */
const NOT_UNIT_DIRS = new Set(["challenges", "unit-tests", LIBRARY_DIR, ISSUES_DIR]);

/** 학년 폴더 안의 노드 파일 (단원 평가·단원 도전·고전 서재 폴더는 빼고), 이름 순 */
function walkJson(dir: string): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return NOT_UNIT_DIRS.has(name) ? [] : walkJson(full);
      return name.endsWith(".json") && name !== "graph.json" ? [full] : [];
    });
}

/** 노드 파일과 그 파일이 든 과목·학년 폴더 (T111: 과목 → 학교급 → 학년 순서) */
function nodeFiles(root: string): { file: string; at: GradeDir }[] {
  return gradeDirs(root).flatMap((at) => walkJson(at.dir).map((file) => ({ file, at })));
}

/** 학년 안 특별 폴더의 노드 파일: 고전 서재(T197) <학년>/library/, 이달의 생각거리(T198) <학년>/issues/. 이름 순 */
function extraFiles(root: string, folder: string): { file: string; at: GradeDir }[] {
  return gradeDirs(root).flatMap((at) => {
    const dir = join(at.dir, folder);
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
      .sort()
      .filter((name) => name.endsWith(".json"))
      .map((name) => ({ file: join(dir, name), at }));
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

/**
 * 콘텐츠 폴더 전체를 읽는다. 파일 이름(확장자 제외)과 노드 id가 다르거나,
 * 노드의 subject·grade 가 들어 있는 폴더와 다르면 오류 (T111).
 */
export function loadAllNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return remembered("unit", root, () => checkedNodes(nodeFiles(root)));
}

/**
 * 고전 서재 작품 (T197). 생각 테마(kind "theme") 노드와 같은 형식이지만,
 * 단원 지도·추천·숙달 승급·단원 평가에는 넣지 않으려고 loadAllNodes 와 따로 읽는다.
 */
export function loadLibraryNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return remembered(LIBRARY_DIR, root, () => checkedNodes(extraFiles(root, LIBRARY_DIR)));
}

/** 이달의 생각거리 (T198). 생각 테마 형식, id 끝이 발행 달(예: k.e5.issue.2027-01). 단원 지도·추천에는 넣지 않는다 */
export function loadIssueNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return remembered(ISSUES_DIR, root, () => checkedNodes(extraFiles(root, ISSUES_DIR)));
}

/** 학습 화면에서 열 수 있는 모든 노드: 단원 노드 + 고전 서재(T197) + 이달의 생각거리(T198). 학습 주소·포인트·글 모아 보기에 쓴다 */
export function loadLearnableNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return [...loadAllNodes(root), ...loadLibraryNodes(root), ...loadIssueNodes(root)];
}

/** 단원 밖에서 고르는 노드: 고전 서재 + 이달의 생각거리. 포인트 계산에 단원 노드와 함께 넘긴다 */
export function loadExtraNodes(root: string = DEFAULT_ROOT): ConceptNode[] {
  return [...loadLibraryNodes(root), ...loadIssueNodes(root)];
}

function checkedNodes(files: { file: string; at: GradeDir }[]): ConceptNode[] {
  return files.map(({ file, at }) => {
    const node = readNode(file);
    const expected = basename(file, ".json");
    if (node.id !== expected) throw new Error(`파일 이름(${expected})과 노드 id(${node.id})가 다릅니다.`);
    if (node.subject !== at.subject || node.grade !== at.grade)
      throw new Error(`노드 ${node.id} 의 과목·학년(${node.subject}/${node.grade})이 폴더(${at.subject}/${at.school}/${at.grade})와 다릅니다.`);
    return node;
  });
}

export function loadNode(id: string, root: string = DEFAULT_ROOT): ConceptNode {
  if (cacheOn()) {
    const node = loadLearnableNodes(root).find((n) => n.id === id);
    if (!node) throw new Error(`노드를 찾을 수 없습니다: ${id}`);
    return node;
  }
  const found = [...nodeFiles(root), ...extraFiles(root, LIBRARY_DIR), ...extraFiles(root, ISSUES_DIR)].find(({ file }) => basename(file, ".json") === id);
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

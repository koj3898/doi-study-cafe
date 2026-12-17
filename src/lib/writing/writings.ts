import type { ConceptNode, StageName } from "@/lib/content/types";
import { stageLabel } from "@/lib/content/stage-labels";

/** 긴 글 기록 한 줄 (attempts 행에서 고른 열) */
export type WritingRow = { node_id: string; stage: string; problem_id: string; response: unknown; created_at: string };

/** 보호자 "글 모아 보기" 한 편 (T155) */
export type Writing = {
  nodeId: string;
  nodeTitle: string;
  stageLabel: string;
  prompt: string;
  text: string;
  chars: number;
  /** 체크한 점검 항목 문장 */
  checked: string[];
  rubricTotal: number;
  createdAt: string;
};

/** 글을 모아 볼 기간 (일) */
export const WRITING_DAYS = 90;

function isEssay(r: unknown): r is { kind: "essay"; text: string; checked: boolean[] } {
  if (!r || typeof r !== "object") return false;
  const o = r as Record<string, unknown>;
  return o.kind === "essay" && typeof o.text === "string" && Array.isArray(o.checked);
}

/**
 * attempts 기록에서 아이가 쓴 긴 글만 골라 최신순으로 정리한다 (T155).
 * 노드·문제가 콘텐츠에서 사라졌으면 id 를 그대로 보여 준다.
 */
export function buildWritings(rows: WritingRow[], nodes: ConceptNode[]): Writing[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const out: Writing[] = [];
  for (const row of rows) {
    if (!isEssay(row.response)) continue;
    const text = row.response.text.trim();
    if (text === "") continue;
    const node = byId.get(row.node_id);
    const stage = row.stage as StageName;
    const problem = node?.stages[stage]?.problems.find((p) => p.id === row.problem_id);
    const rubric = problem?.answer.kind === "essay" ? problem.answer.rubric : [];
    out.push({
      nodeId: row.node_id,
      nodeTitle: node?.title ?? row.node_id,
      stageLabel: node && node.stages[stage] ? stageLabel(stage, node.subject, node.kind).label : row.stage,
      prompt: problem?.prompt ?? row.problem_id,
      text,
      chars: [...text].length,
      checked: rubric.filter((_, i) => row.response && (row.response as { checked: boolean[] }).checked[i] === true),
      rubricTotal: rubric.length,
      createdAt: row.created_at,
    });
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

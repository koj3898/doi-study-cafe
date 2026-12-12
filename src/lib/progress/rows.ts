import type { StageName } from "@/lib/content/types";
import type { NodeProgress, NodeStatus } from "@/lib/engine/mastery";
import type { AttemptRecord } from "./store";

/** node_progress 테이블 행 (snake_case) */
export type NodeProgressRow = {
  child_id: string;
  node_id: string;
  mastery: number;
  status: NodeStatus;
  current_stage: StageName;
  consecutive_passes: number;
  last_studied_at: string | null;
  next_review_at: string | null;
  review_step: number;
  deepen_done: boolean;
};

export type AttemptRow = {
  child_id: string;
  node_id: string;
  stage: StageName;
  problem_id: string;
  response: unknown;
  result: AttemptRecord["result"];
  hint_level: number;
  duration_ms: number;
  created_at: string;
};

const iso = (v: string | null) => (v === null ? null : new Date(v).toISOString());

export function progressFromRow(r: NodeProgressRow): NodeProgress {
  return {
    nodeId: r.node_id,
    mastery: r.mastery,
    status: r.status,
    currentStage: r.current_stage,
    consecutivePasses: r.consecutive_passes,
    lastStudiedAt: iso(r.last_studied_at),
    nextReviewAt: iso(r.next_review_at),
    reviewStep: r.review_step,
    deepenDone: r.deepen_done,
  };
}

export function progressToRow(childId: string, p: NodeProgress): NodeProgressRow {
  return {
    child_id: childId,
    node_id: p.nodeId,
    mastery: Math.round(p.mastery),
    status: p.status,
    current_stage: p.currentStage,
    consecutive_passes: p.consecutivePasses,
    last_studied_at: p.lastStudiedAt,
    next_review_at: p.nextReviewAt,
    review_step: p.reviewStep,
    deepen_done: p.deepenDone,
  };
}

export function attemptToRow(childId: string, a: AttemptRecord): AttemptRow {
  return {
    child_id: childId,
    node_id: a.nodeId,
    stage: a.stage,
    problem_id: a.problemId,
    response: a.response ?? null,
    result: a.result,
    hint_level: Math.min(5, Math.max(0, Math.round(a.hintLevel))),
    duration_ms: Math.max(0, Math.round(a.durationMs)),
    created_at: a.createdAt,
  };
}

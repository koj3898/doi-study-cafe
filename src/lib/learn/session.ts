import { STAGE_ORDER, stageOf, type BreakCard, type ConceptNode, type Problem, type StageName } from "@/lib/content/types";
import type { GradeResult } from "@/lib/engine/grade";

/** 한 문제에서 이 횟수 안에 맞히면 단계 통과 개수로 센다. */
export const ATTEMPTS_COUNTED = 2;
/** 이 횟수만큼 틀리면 힌트 버튼을 강조한다. */
export const HINT_EMPHASIS_AFTER = 2;

export type Phase = "intro" | "problem" | "stage-done" | "break" | "deepen-offer" | "node-done";

export type ProblemState = { attempts: number; hintLevel: number; solved: boolean; countedCorrect: boolean; last?: GradeResult };

export type SessionState = {
  /** 이 노드의 단계 순서 (과목마다 다르다, T113). stageIdx 는 이 순서의 번호 */
  order: readonly StageName[];
  stageIdx: number;
  phase: Phase;
  queue: string[]; // 이번 라운드에 풀 문제 id 순서
  qIdx: number;
  round: 1 | 2; // 2 = 틀린 문제 다시 풀기
  problems: Record<string, ProblemState>;
  passed: StageName[];
  pendingBreaks: BreakCard[];
  lastStagePassed: boolean;
  confidence?: number;
};

export type Action =
  | { type: "start-problems" }
  | { type: "graded"; result: GradeResult }
  | { type: "hint" }
  | { type: "next" }
  | { type: "accept-deepen" }
  | { type: "skip-deepen" }
  | { type: "confidence"; value: number }
  | { type: "goto-stage"; stage: StageName };

const freshProblem = (): ProblemState => ({ attempts: 0, hintLevel: 0, solved: false, countedCorrect: false });

export function stageName(state: SessionState): StageName {
  return state.order.at(state.stageIdx) ?? "deepen";
}

export function currentProblem(node: ConceptNode, state: SessionState): Problem | undefined {
  const id = state.queue.at(state.qIdx);
  return stageOf(node, stageName(state)).problems.find((p) => p.id === id);
}

/** start 를 주면 그 단계부터 시작한다 (이어 하기·단계 고르기). 심화는 바로 문제 안내로. order 는 노드의 단계 순서 */
export function initSession(start: StageName = "concept", order: readonly StageName[] = STAGE_ORDER): SessionState {
  const stageIdx = Math.max(0, order.indexOf(start));
  return {
    order,
    stageIdx,
    phase: "intro",
    queue: [],
    qIdx: 0,
    round: 1,
    problems: {},
    passed: [],
    pendingBreaks: [],
    lastStagePassed: false,
  };
}

function enterStage(node: ConceptNode, state: SessionState, stageIdx: number): SessionState {
  const name = state.order.at(stageIdx);
  if (!name) return { ...state, phase: "node-done" };
  if (name === "deepen") return { ...state, stageIdx, phase: "deepen-offer" };
  return { ...state, stageIdx, phase: "intro", queue: [], qIdx: 0, round: 1 };
}

function breaksAfter(node: ConceptNode, stage: StageName): BreakCard[] {
  return (node.breakCards ?? []).filter((c) => c.after === stage && c.reviewed);
}

function finishRound(node: ConceptNode, state: SessionState): SessionState {
  const name = stageName(state);
  const stage = stageOf(node, name);
  const stageProblems = stage.problems.map((p) => p.id);
  const correct = stageProblems.filter((id) => state.problems[id]?.countedCorrect).length;
  const passed = correct >= stage.pass.minCorrect;

  if (name === "deepen") return { ...state, phase: "node-done", passed: [...state.passed, "deepen"] };

  if (!passed && state.round === 1) {
    // 틀린 문제만 순서를 바꿔 한 번 더
    const wrongIds = stageProblems.filter((id) => !state.problems[id]?.countedCorrect).reverse();
    const problems = { ...state.problems };
    for (const id of wrongIds) problems[id] = freshProblem();
    return { ...state, queue: wrongIds, qIdx: 0, round: 2, problems, phase: "problem" };
  }
  return {
    ...state,
    phase: "stage-done",
    lastStagePassed: passed,
    passed: passed ? [...state.passed, name] : state.passed,
    pendingBreaks: breaksAfter(node, name),
  };
}

export function reduce(node: ConceptNode, state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "start-problems": {
      const ids = stageOf(node, stageName(state)).problems.map((p) => p.id);
      const problems = { ...state.problems };
      for (const id of ids) problems[id] = freshProblem();
      return { ...state, phase: "problem", queue: ids, qIdx: 0, round: 1, problems };
    }
    case "graded": {
      const id = state.queue.at(state.qIdx);
      if (!id) return state;
      const prev = state.problems[id] ?? freshProblem();
      if (prev.solved) return state;
      const { result } = action;
      if (result.status === "invalid") return { ...state, problems: { ...state.problems, [id]: { ...prev, last: result } } };
      const attempts = prev.attempts + 1;
      const isRight = result.status === "correct" || result.status === "self";
      const next: ProblemState = {
        ...prev,
        attempts,
        last: result,
        solved: isRight,
        countedCorrect: isRight && attempts <= ATTEMPTS_COUNTED,
      };
      return { ...state, problems: { ...state.problems, [id]: next } };
    }
    case "hint": {
      const id = state.queue.at(state.qIdx);
      if (!id) return state;
      const prev = state.problems[id] ?? freshProblem();
      return { ...state, problems: { ...state.problems, [id]: { ...prev, hintLevel: prev.hintLevel + 1 } } };
    }
    case "next": {
      if (state.phase === "problem") {
        if (state.qIdx + 1 < state.queue.length) return { ...state, qIdx: state.qIdx + 1 };
        return finishRound(node, state);
      }
      if (state.phase === "stage-done") {
        if (state.pendingBreaks.length > 0) return { ...state, phase: "break" };
        return enterStage(node, state, state.stageIdx + 1);
      }
      if (state.phase === "break") {
        const rest = state.pendingBreaks.slice(1);
        if (rest.length > 0) return { ...state, pendingBreaks: rest };
        return enterStage(node, { ...state, pendingBreaks: [] }, state.stageIdx + 1);
      }
      return state;
    }
    case "accept-deepen":
      return reduce(node, { ...state, phase: "intro" }, { type: "start-problems" });
    case "skip-deepen":
      return { ...state, phase: "node-done" };
    case "confidence":
      return { ...state, confidence: Math.max(1, Math.min(5, action.value)) };
    case "goto-stage": {
      const idx = state.order.indexOf(action.stage);
      if (idx < 0) return state;
      // 고른 단계는 안내부터 다시. 심화도 아이가 직접 골랐으므로 제안 화면 없이 안내로 간다.
      return { ...state, stageIdx: idx, phase: "intro", queue: [], qIdx: 0, round: 1, pendingBreaks: [] };
    }
  }
}

export type StageOutcome = { stage: StageName; passed: boolean };

/**
 * "next" 로 상태가 바뀌면서 한 단계가 끝났으면 그 결과를 돌려준다 (진도 저장용).
 * 심화는 화면에서는 항상 끝까지 가지만, 통과 여부는 pass 기준으로 따로 판단한다.
 */
export function stageOutcome(node: ConceptNode, before: SessionState, after: SessionState): StageOutcome | null {
  if (before.phase !== "problem") return null;
  const name = stageName(before);
  if (after.phase === "stage-done") return { stage: name, passed: after.lastStagePassed };
  if (name === "deepen" && after.phase === "node-done") {
    const stage = node.stages.deepen;
    const correct = stage.problems.filter((p) => after.problems[p.id]?.countedCorrect).length;
    return { stage: "deepen", passed: correct >= stage.pass.minCorrect };
  }
  return null;
}

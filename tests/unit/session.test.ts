import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { GradeResult } from "@/lib/engine/grade";
import { currentProblem, initSession, reduce, type Action, type SessionState } from "@/lib/learn/session";

const node = loadNode("m.e5.frac.simplify");
const ok: GradeResult = { status: "correct", feedbackKey: "correct" };
const no: GradeResult = { status: "wrong", feedbackKey: "wrong" };
const run = (state: SessionState, ...actions: Action[]) => actions.reduce((s, a) => reduce(node, s, a), state);

function solveStage(state: SessionState, results: GradeResult[]): SessionState {
  let s = run(state, { type: "start-problems" });
  for (const r of results) s = run(s, { type: "graded", result: r }, { type: "next" });
  return s;
}

describe("학습 세션 흐름", () => {
  it("개념 단계 3문제 중 2개 이상 맞히면 통과", () => {
    const s = solveStage(initSession(), [ok, no, ok]);
    expect(s.phase).toBe("stage-done");
    expect(s.lastStagePassed).toBe(true);
    expect(s.passed).toEqual(["concept"]);
  });

  it("통과 못 하면 틀린 문제만 순서를 바꿔 한 번 더, 그래도 못 하면 다음 단계로", () => {
    let s = solveStage(initSession(), [no, no, ok]);
    expect(s.phase).toBe("problem");
    expect(s.round).toBe(2);
    expect(s.queue).toEqual(["c2", "c1"]);
    s = run(s, { type: "graded", result: no }, { type: "next" }, { type: "graded", result: no }, { type: "next" });
    expect(s.phase).toBe("stage-done");
    expect(s.lastStagePassed).toBe(false);
    expect(s.passed).toEqual([]);
  });

  it("두 번째 시도까지 맞히면 통과 개수로 센다, 세 번째부터는 안 센다", () => {
    let s = run(initSession(), { type: "start-problems" }, { type: "graded", result: no }, { type: "graded", result: ok });
    expect(s.problems.c1.countedCorrect).toBe(true);
    s = run(s, { type: "next" }, { type: "graded", result: no }, { type: "graded", result: no }, { type: "graded", result: ok });
    expect(s.problems.c2.countedCorrect).toBe(false);
    expect(s.problems.c2.solved).toBe(true);
  });

  it("invalid 는 시도 횟수에 넣지 않는다", () => {
    const s = run(initSession(), { type: "start-problems" }, { type: "graded", result: { status: "invalid", feedbackKey: "invalid" } });
    expect(s.problems.c1.attempts).toBe(0);
  });

  it("원리 단계 뒤 검수 완료 쉬어가기 카드만 보여 준다 (역사 카드는 미검수라 숨김)", () => {
    let s = solveStage(initSession(), [ok, ok, ok]);
    s = run(s, { type: "next" }); // → 원리 intro
    s = solveStage(s, [ok, ok, { status: "self", feedbackKey: "self-check" }]);
    expect(s.pendingBreaks).toEqual([]);
    s = run(s, { type: "next" });
    expect(s.phase).toBe("intro");
    s = solveStage(s, [ok, ok, ok]); // 실생활
    s = run(s, { type: "next" });
    s = solveStage(s, [ok, ok, ok, ok, ok]); // 응용
    expect(s.pendingBreaks.map((b) => b.type)).toEqual(["puzzle"]);
    s = run(s, { type: "next" });
    expect(s.phase).toBe("break");
    s = run(s, { type: "next" });
    expect(s.phase).toBe("deepen-offer");
    expect(run(s, { type: "skip-deepen" }).phase).toBe("node-done");
    const d = run(s, { type: "accept-deepen" });
    expect(currentProblem(node, d)?.id).toBe("d1");
    const done = run(d, { type: "graded", result: ok }, { type: "next" }, { type: "graded", result: ok }, { type: "next" });
    expect(done.phase).toBe("node-done");
    expect(run(done, { type: "confidence", value: 9 }).confidence).toBe(5);
  });

  it("힌트 단계가 올라간다", () => {
    const s = run(initSession(), { type: "start-problems" }, { type: "hint" }, { type: "hint" });
    expect(s.problems.c1.hintLevel).toBe(2);
  });
});

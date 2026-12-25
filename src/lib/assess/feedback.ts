import type { ConceptNode, StageName } from "@/lib/content/types";
import { ASSESS_CONFIG as C, type LevelOrUnknown } from "./config";
import type { Goal } from "./level";

/** content/meta/feedback.json 모양. 아이에게 보이는 문장은 모두 여기서 온다 (코드에 하드코딩하지 않음) */
export type FeedbackText = {
  /** step: "1단계"~"5단계" (알아보는 중은 빈 칸), meaning: 단계 뜻 한 줄 (T411) */
  levels: Record<LevelOrUnknown, { emoji: string; name: string; step: string; meaning: string }>;
  levelUp: string;
  /** 레벨이 내려갔을 때 아이에게는 추천만 (레벨 얘기는 하지 않음) */
  levelDownSuggest: string;
  goals: Record<Goal["key"], string>;
  praise: Record<PraiseKey, string>;
  next: Record<NextKey, string>;
  misconceptions: Record<string, { mistake: string; tip: string }>;
  /** 학습 화면 자동 조정 문구 (T13 §3-1) */
  adjust: Record<AdjustTextKey, string>;
};

export type AdjustTextKey = "test-out-offer" | "test-out-pass" | "test-out-retry" | "prereq" | "misconception" | "fast-track";

export type PraiseKey = "no-hint-many" | "deepen" | "retry" | "no-hint-some" | "finish";
export type NextKey = "misconception" | "misconception-generic" | "less-hint" | "gifted" | "review";

/** {이름} 자리를 채운다. 없는 값은 그대로 둔다 */
export function fill(template: string, vars: Record<string, string | number | undefined>): string {
  return template.replace(/\{(\w+)\}/g, (all, k: string) => (vars[k] === undefined ? all : String(vars[k])));
}

export function goalText(t: FeedbackText, goal: Goal): string {
  return fill(t.goals[goal.key], { n: goal.n });
}

export function levelUpText(t: FeedbackText, level: LevelOrUnknown): string {
  return fill(t.levelUp, t.levels[level]);
}

/** 이번 세션에서 채점한 문제 하나 (화면이 기억해 둔 것) */
export type SessionAttempt = { stage: StageName; problemId: string; result: "correct" | "wrong" | "self"; hintLevel: number; misconception?: string };

export type NodeFeedback = { praise: { key: PraiseKey; text: string }; next: { key: NextKey; text: string } };

/** 개념을 마칠 때 "오늘의 한마디": 잘한 점 1 + 다음 목표 1 (T13 §4-1) */
export function pickNodeFeedback(t: FeedbackText, node: ConceptNode, attempts: SessionAttempt[], passed: StageName[]): NodeFeedback {
  const byProblem = new Map<string, SessionAttempt[]>();
  for (const a of attempts) {
    const key = `${a.stage}|${a.problemId}`;
    byProblem.set(key, [...(byProblem.get(key) ?? []), a]);
  }
  const groups = [...byProblem.values()];
  const solved = (g: SessionAttempt[]) => g.some((a) => a.result !== "wrong");
  const noHint = groups.filter((g) => g[0]?.result !== "wrong" && g[0]?.hintLevel === 0).length;
  const retried = groups.filter((g) => g[0]?.result === "wrong" && solved(g)).length;

  const praise: PraiseKey =
    noHint >= C.praiseNoHintMany ? "no-hint-many" : passed.includes("deepen") ? "deepen" : retried > 0 ? "retry" : noHint > 0 ? "no-hint-some" : "finish";
  const praiseN = praise === "retry" ? retried : noHint;

  const mis = new Map<string, number>();
  for (const a of attempts) if (a.misconception) mis.set(a.misconception, (mis.get(a.misconception) ?? 0) + 1);
  const [topMis, topCount] = [...mis.entries()].sort((a, b) => b[1] - a[1])[0] ?? [undefined, 0];
  const rights = attempts.filter((a) => a.result !== "wrong");
  const avgHint = rights.length === 0 ? 0 : rights.reduce((s, a) => s + a.hintLevel, 0) / rights.length;

  let next: NodeFeedback["next"];
  if (topMis && topCount >= C.misconceptionRepeat) {
    const m = t.misconceptions[topMis];
    next = m
      ? { key: "misconception", text: fill(t.next.misconception, { mistake: m.mistake, tip: m.tip, n: topCount }) }
      : { key: "misconception-generic", text: fill(t.next["misconception-generic"], { n: topCount }) };
  } else if (avgHint >= C.lessHintAvg) {
    next = { key: "less-hint", text: t.next["less-hint"] };
  } else if (node.gifted && passed.includes("apply")) {
    next = { key: "gifted", text: t.next.gifted };
  } else {
    next = { key: "review", text: t.next.review };
  }
  return { praise: { key: praise, text: fill(t.praise[praise], { n: praiseN }) }, next };
}

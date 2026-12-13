import type { ConceptNode } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import { curriculumOrder, recommendToday, unlockReady, type NodeProgress } from "@/lib/engine/mastery";
import { levelFromXp } from "@/lib/rewards/level";
import { DAILY_GOAL } from "@/lib/rewards/config";
import { pickResume } from "@/lib/learn/tools";
import { buildCards, buildChoices, withResume, type HomeData } from "./cards";

/** 화면 점검·테스트용 진도 상태 3가지 (실제 아이 데이터 아님) */
export const FIXTURE_STATES = ["new", "learning", "review"] as const;
export type FixtureState = (typeof FIXTURE_STATES)[number];

export function fixtureHomeData(state: FixtureState, nodes: ConceptNode[], now: Date): HomeData {
  const order = curriculumOrder(nodes);
  const ago = (d: number) => new Date(now.getTime() - d * DAY_MS).toISOString();
  let progress: NodeProgress[] = unlockReady([], nodes);
  let streak = 0;

  if (state === "learning") {
    progress = progress.map((p) => (p.status === "learning" ? { ...p, mastery: 40, currentStage: "reallife", lastStudiedAt: ago(1) } : p));
    streak = 3;
  }
  if (state === "review") {
    progress = progress.map((p) =>
      p.status === "learning"
        ? { ...p, status: "mastered", mastery: 88, currentStage: "apply", consecutivePasses: 2, lastStudiedAt: ago(2), nextReviewAt: ago(1) }
        : p,
    );
    progress = unlockReady(progress, nodes);
    streak = 5;
  }

  const xp = { new: 0, learning: 250, review: 820 }[state];
  return {
    nickname: "도이",
    reward: { level: levelFromXp(xp), available: Math.max(0, xp - 300) },
    streak,
    today: (() => {
      const [minutes, problems] = { new: [0, 0], learning: [35, 12], review: [62, 21] }[state];
      const day = now.toISOString().slice(0, 10);
      const reached = minutes >= DAILY_GOAL.minutes && problems >= DAILY_GOAL.problems;
      return { day, minutes, problems, goalMinutes: DAILY_GOAL.minutes, goalProblems: DAILY_GOAL.problems, reached };
    })(),
    cards: withResume(buildCards(recommendToday(progress, order, now), nodes), pickResume(progress), nodes),
    choices: buildChoices(progress, nodes, order),
  };
}

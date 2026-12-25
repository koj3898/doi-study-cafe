import { ASSESS_CONFIG as C, levelRank, type LearningLevel, type LevelOrUnknown } from "./config";
import type { Metrics } from "./metrics";

export type LevelJudgement = {
  level: LevelOrUnknown;
  /** 보호자 화면에 보이는 판정 이유 한 줄 */
  reason: string;
};

const half = (n: number) => Math.max(1, Math.ceil(n * C.upperRatio));
const pct = (v: number) => `${Math.round(v * 100)}%`;

/** 학습 레벨 판정 (T13 §2). 위에서부터 조건을 본다 */
export function judgeLevel(m: Metrics): LevelJudgement {
  if (m.problems < C.minProblems && m.mastered < C.upperMinMastered) return { level: "unknown", reason: `최근 30일 ${m.problems}문제: ${C.minProblems}문제 이상 풀면 판정합니다.` };
  if (m.avgMastery !== null && m.avgMastery < C.l1MasteryBelow) {
    return { level: "L1", reason: `배운 개념 평균 숙달도 ${Math.round(m.avgMastery)}점 (${C.l1MasteryBelow}점 미만)` };
  }
  if (m.reviewCount >= C.l1ReviewMinCount && m.reviewRetention !== null && m.reviewRetention < C.l1RetentionBelow) {
    return { level: "L1", reason: `복습 유지율 ${pct(m.reviewRetention)} (${pct(C.l1RetentionBelow)} 미만)` };
  }
  if (m.learned >= C.l1LearnedMin && m.mastered / m.learned < C.l1MasteredRatioBelow) {
    return { level: "L1", reason: `배운 개념 ${m.learned}개 중 익힘 ${m.mastered}개` };
  }
  if (m.mastered < C.upperMinMastered) {
    return { level: "L2", reason: m.mastered > 0 ? `익힌 개념 ${m.mastered}개 (${C.upperMinMastered}개부터 3단계 이상을 판정)` : "교과 단계를 배우는 중" };
  }
  if (m.tier3 >= C.l5Tier3Nodes && m.challengesSolved >= C.l5Challenges) {
    return { level: "L5", reason: `🏔️ 영재 층 통과 ${m.tier3}개, 단원 도전 ${m.challengesSolved}문제 해결` };
  }
  if (m.mastered > 0 && m.tier2 >= half(m.mastered)) {
    return { level: "L4", reason: `익힌 개념 ${m.mastered}개 중 🚀 도전 층 통과 ${m.tier2}개` };
  }
  if (m.mastered > 0 && m.deepOrTier1 >= half(m.mastered)) {
    return { level: "L3", reason: `익힌 개념 ${m.mastered}개 중 심화·🧩 통과 ${m.deepOrTier1}개` };
  }
  return { level: "L2", reason: m.mastered > 0 ? `익힌 개념 ${m.mastered}개, 교과 단계 중심` : "교과 단계를 배우는 중" };
}

/** 보호자가 지정한 레벨이 있으면 그것을 쓴다 */
export function effectiveLevel(judged: LevelJudgement, override: LearningLevel | undefined): LevelJudgement & { overridden: boolean } {
  return override ? { level: override, reason: `보호자 지정 (판정: ${judged.level === "unknown" ? "알아보는 중" : judged.level})`, overridden: true } : { ...judged, overridden: false };
}

export type GoalKey =
  | "unknown"
  | "L1-master"
  | "L1-review"
  | "L1-mastery"
  | "L2-first"
  | "L2-more"
  | "L2"
  | "L3"
  | "L4-tier"
  | "L4-challenge"
  | "L5";

export type Goal = { key: GoalKey; n?: number };

/** 다음 레벨까지 남은 한 가지 목표 (아이 화면) */
export function nextGoal(level: LevelOrUnknown, m: Metrics): Goal {
  switch (level) {
    case "unknown":
      return { key: "unknown", n: Math.max(1, C.minProblems - m.problems) };
    case "L1": {
      const needMastered = Math.ceil(m.learned * C.l1MasteredRatioBelow) - m.mastered;
      if (m.learned >= C.l1LearnedMin && needMastered > 0) return { key: "L1-master", n: needMastered };
      if (m.reviewCount >= C.l1ReviewMinCount && (m.reviewRetention ?? 1) < C.l1RetentionBelow) return { key: "L1-review" };
      return { key: "L1-mastery" };
    }
    case "L2":
      if (m.mastered === 0) return { key: "L2-first" };
      if (m.mastered < C.upperMinMastered) return { key: "L2-more", n: C.upperMinMastered - m.mastered };
      return { key: "L2", n: Math.max(1, half(m.mastered) - m.deepOrTier1) };
    case "L3":
      return { key: "L3", n: Math.max(1, half(m.mastered) - m.tier2) };
    case "L4":
      return m.tier3 < C.l5Tier3Nodes ? { key: "L4-tier", n: C.l5Tier3Nodes - m.tier3 } : { key: "L4-challenge" };
    case "L5":
      return { key: "L5" };
  }
}

export type LevelChange = "up" | "down" | "same" | "first";

/** 지난 기록과 비교. 알아보는 중에서 처음 판정된 것은 "first" (축하하지 않음) */
export function levelChange(prev: LevelOrUnknown | undefined, now: LevelOrUnknown): LevelChange {
  if (prev === undefined || prev === "unknown") return now === "unknown" ? "same" : "first";
  if (now === "unknown") return "same";
  const d = levelRank(now) - levelRank(prev);
  return d > 0 ? "up" : d < 0 ? "down" : "same";
}

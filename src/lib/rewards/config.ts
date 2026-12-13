/** 포인트·레벨 규칙 v0.1 (docs/tasks/T09-rewards.md). 아이 반응을 보고 이 파일만 고친다. */
export const POINTS = {
  correctFirstTry: 10, // 힌트 없이 첫 시도 정답
  correctWithEffort: 6, // 힌트를 보거나 다시 도전해서 정답
  wrongPenalty: 20, // 교과 단계 문제를 틀림 (문제·날짜당 처음 한 번만, 잔액 0 아래로는 안 깎음, T63)
  unitTestDone: 50, // 단원 평가 한 회를 처음 끝냄 (T64, 회차마다 한 번, 하루 상한 예외)
  goalReached: 100, // 오늘 목표(시간·문제 수) 달성 (T63, 하루 상한 예외)
  stagePassed: 20,
  nodeCompleted: 30,
  deepenStarted: 20,
  reviewCompleted: 25,
  mastered: 50,
  firstStudyOfDay: 10,
  streak: { 3: 30, 7: 70, 14: 150, 30: 300 } as Record<number, number>,
  giftedTried: 10, // 영재 트랙 층 처음 도전 (T11)
  giftedPassed: { 1: 20, 2: 30, 3: 50, 4: 80 } as Record<number, number>,
  challengeSolved: 80, // 단원 도전 문제 하나 해결 (T12 §6, 문제당 한 번, 하루 상한 예외)
  dailyCap: 400,
} as const;

/** 레벨 n → n+1 에 필요한 XP = levelStep × n */
export const LEVEL_STEP = 100;

/** 5레벨마다 바뀌는 이름 */
export const LEVEL_NAMES = ["씨앗", "새싹", "잎새", "꽃봉오리", "꽃", "열매", "나무", "숲"] as const;

/** 오늘 목표 (T63). 시간은 문제마다 실제 푼 시간을 더하되 한 문제에 maxMinutesPerProblem 분까지만 센다 */
export const DAILY_GOAL = { minutes: 60, problems: 20, maxMinutesPerProblem: 5 } as const;

/** 이 시각 이후에 제출한 오답부터 차감한다. 배포 전 기록은 소급 차감하지 않는다. */
export const PENALTY_EFFECTIVE_AT = "2026-12-14T00:00:00+09:00";

/** 보호자가 정하는 보상 가격 단위 (T63) */
export const REWARD_COST_STEP = 1000;

export const TIME_ZONE = "Asia/Seoul";

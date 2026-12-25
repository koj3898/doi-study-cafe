/** 수준 평가 규칙 v0.1 (docs/tasks/T13-adaptive-feedback.md §2). 값을 바꿀 때는 이 파일만 고친다. */
export const ASSESS_CONFIG = {
  /** 근거 지표를 보는 기간(일) */
  windowDays: 30,
  /** 이보다 적게 풀었으면 수준을 단정하지 않는다 ("알아보는 중") */
  minProblems: 10,
  /** L1: 배운 노드 평균 숙달도가 이보다 낮으면 */
  l1MasteryBelow: 60,
  /** L1: 복습 문제를 이만큼 이상 풀었는데 유지율이 아래 값보다 낮으면 */
  l1ReviewMinCount: 5,
  l1RetentionBelow: 0.6,
  /** L1: 배운 노드가 이만큼 이상인데 익힘 비율이 아래 값보다 낮으면 */
  l1LearnedMin: 3,
  l1MasteredRatioBelow: 0.5,
  /** L3·L4: 익힌 노드 중 이 비율 이상 */
  upperRatio: 0.5,
  /** L3 이상: 그 범위에서 익힌 노드가 이만큼 이상일 때만 (개념 한두 개로 높은 단계가 붙지 않게, T411).
   *  익힌 노드가 이만큼 있으면 최근 30일 문제가 적어도 알아보는 중으로 돌아가지 않는다 */
  upperMinMastered: 3,
  /** L5: 🏔️ 3층 통과 노드 수와 단원 도전 해결 수 */
  l5Tier3Nodes: 3,
  l5Challenges: 1,
  /** 오개념이 이 횟수 이상 나오면 "반복" */
  misconceptionRepeat: 2,
  /** 오늘의 한마디: 힌트 없이 맞힌 문제가 이만큼이면 크게 칭찬 */
  praiseNoHintMany: 5,
  /** 오늘의 한마디: 맞힌 문제의 평균 힌트 단계가 이 이상이면 "힌트 없이 먼저" */
  lessHintAvg: 2,

  // ---- 자동 조정 (T13 §3) ----
  /** 확인 문제 수 (개념·원리에서 하나씩) */
  testOutProblems: 2,
  /** 하루 새 개념 수 상한·하한 */
  newPerDayMin: 1,
  newPerDayMax: 3,
  /** 최근 7일 이만큼 공부했고 첫 시도 정답률이 아래 값 이상이면 새 개념을 늘린다 */
  newPerDayStudyDays: 4,
  newPerDayRate3: 0.85,
  newPerDayRate2: 0.7,
  /** 복습 간격 배율: 유지율에 따라 (복습 문제가 l1ReviewMinCount 이상일 때만) */
  reviewStretch: [
    { minRetention: 0.9, multiplier: 1.5 },
    { minRetention: 0.75, multiplier: 1.2 },
    { minRetention: 0.6, multiplier: 1 },
    { minRetention: 0, multiplier: 0.7 },
  ],
} as const;

export type LearningLevel = "L1" | "L2" | "L3" | "L4" | "L5";
export type LevelOrUnknown = LearningLevel | "unknown";
export const LEARNING_LEVELS: readonly LearningLevel[] = ["L1", "L2", "L3", "L4", "L5"];

/** 레벨 비교용 숫자. 알아보는 중 = 0 */
export const levelRank = (l: LevelOrUnknown) => (l === "unknown" ? 0 : LEARNING_LEVELS.indexOf(l) + 1);

/** 보호자 화면에 쓰는 단계 이름: "3단계", 알아보는 중 (T411: L1~L5 대신) */
export const stepLabel = (l: LevelOrUnknown) => (l === "unknown" ? "알아보는 중" : `${levelRank(l)}단계`);

export function parseLevel(raw: unknown): LearningLevel | undefined {
  return typeof raw === "string" && (LEARNING_LEVELS as readonly string[]).includes(raw) ? (raw as LearningLevel) : undefined;
}

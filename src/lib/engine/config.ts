/** 숙달도 계산 규칙 v0.1 (docs/tasks/T05-mastery.md). 값을 바꿀 때는 이 파일만 고친다. */
export const MASTERY_CONFIG = {
  /** 정답 가중치: 힌트를 몇 단계까지 봤는지에 따라 */
  correctNoHint: 12,
  correctLightHint: 8, // 힌트 1~2단계
  correctHeavyHint: 4, // 힌트 3~5단계
  lightHintMax: 2,
  wrong: -6,
  min: 0,
  max: 100,
  /** mastered 조건: 숙달도 80 이상 + apply(응용·추리) 한 번 통과 (T252, 2026-12-17 보호자 결정으로 2회 → 1회) */
  masteredMin: 80,
  applyPassesToMaster: 1,
  /** 복습 간격(일). mastered 된 날부터 */
  reviewIntervalsDays: [1, 3, 7, 21] as const,
  /** 복습에서 틀리면 되돌아가는 간격(일) */
  reviewResetDays: 1,
  /** mastered 노드는 하루에 이만큼 줄어든다 */
  decayPerDay: 1,
  decayFloor: 60,
  /** 이 값보다 낮아지면 review 상태 */
  reviewBelow: 70,
} as const;

export const DAY_MS = 24 * 60 * 60 * 1000;

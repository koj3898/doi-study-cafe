import type { EventKind } from "./points";

/** 포인트 내역에 보이는 이름 */
export const KIND_LABEL: Record<EventKind, string> = {
  correct: "스스로 맞힌 문제",
  effort: "다시 도전해서 맞힌 문제",
  stage: "단계 통과",
  stage_perfect: "힌트 없이 단계 통과",
  node: "개념 끝까지 완주",
  review: "복습 완료",
  deepen: "심화 도전",
  mastered: "개념 익힘",
  daily: "오늘 첫 공부",
  streak3: "3일 연속 공부",
  streak7: "7일 연속 공부",
  streak14: "14일 연속 공부",
  streak30: "30일 연속 공부",
  gifted_try: "영재 트랙 첫 도전",
  gifted1: "🧩 생각 넓히기 통과",
  gifted2: "🚀 도전 문제 통과",
  gifted3: "🏔️ 영재 문제 통과",
  gifted4: "🌟 올림피아드 통과",
  challenge: "🏆 단원 도전 해결",
  wrong: "다시 생각해 볼 문제",
  goal: "🎯 오늘 목표 달성",
  unittest: "📝 단원 평가 완료",
};

/** +10, −20 처럼 부호를 붙인다 */
export const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

/** 같은 종류끼리 묶어 "스스로 맞힌 문제 ×5 +50" 처럼 보여 준다 */
export function groupGained(gained: { kind: EventKind; points: number }[]) {
  const map = new Map<EventKind, { count: number; points: number }>();
  for (const g of gained) {
    const cur = map.get(g.kind) ?? { count: 0, points: 0 };
    map.set(g.kind, { count: cur.count + 1, points: cur.points + g.points });
  }
  return [...map.entries()].map(([kind, v]) => ({ kind, label: KIND_LABEL[kind], ...v }));
}

/** 완료 화면을 보여 줄지: 점수 변화(깎인 것 포함)나 새 배지가 있으면 보여 준다 (T63) */
export const hasSummary = (s: { gained: unknown[]; newBadges: unknown[] }) => s.gained.length > 0 || s.newBadges.length > 0;

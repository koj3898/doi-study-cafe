import type { BreakCardType, StageName, Subject } from "./types";

export type StageLabel = { label: string; icon: string };

/** 수학 단계 이름. creative 는 수학 노드에 없지만 표를 채워 둔다 */
const MATH: Record<StageName, StageLabel> = {
  concept: { label: "개념", icon: "💡" },
  principle: { label: "원리", icon: "🔍" },
  reallife: { label: "실생활", icon: "🏠" },
  apply: { label: "응용", icon: "🧩" },
  creative: { label: "창의 사고", icon: "🎨" },
  deepen: { label: "심화", icon: "🚀" },
};

/** 과학 단계 이름 (T113). 같은 키를 쓰고 이름만 다르다 */
const SCIENCE: Record<StageName, StageLabel> = {
  concept: { label: "기본 개념", icon: "🌱" },
  principle: { label: "원리", icon: "⚙️" },
  reallife: { label: "탐구", icon: "🔬" },
  apply: { label: "추리", icon: "🕵️" },
  creative: { label: "창의 사고", icon: "💡" },
  deepen: { label: "더 생각해 보기", icon: "🧭" },
};

/** 과목에 맞는 단계 이름표. 과목을 모르면 수학 이름 */
export function stageLabels(subject?: Subject): Record<StageName, StageLabel> {
  return subject === "science" ? SCIENCE : MATH;
}

export const stageLabel = (stage: StageName, subject?: Subject): StageLabel => stageLabels(subject)[stage];

/** 과학 쉬어가기 카드 종류 이름 (T113). 수학 카드는 지금처럼 "쉬어가기"만 보인다 */
export const SCIENCE_BREAK_LABEL: Record<BreakCardType, string> = {
  story: "📖 재미난 과학 이야기",
  person: "👦 과학자의 어린 시절",
  field: "🏠 실생활 속 과학",
  history: "📜 과학의 역사",
  puzzle: "🧩 생각 퍼즐",
};

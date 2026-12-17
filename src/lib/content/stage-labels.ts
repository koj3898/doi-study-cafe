import type { BreakCardType, NodeKind, StageName, Subject } from "./types";

export type StageLabel = { label: string; icon: string };

/** 수학 단계 이름. creative 는 수학 노드에 없지만 표를 채워 둔다 */
const MATH: Record<StageName, StageLabel> = {
  concept: { label: "개념", icon: "💡" },
  principle: { label: "원리", icon: "🔍" },
  reallife: { label: "실생활", icon: "🏠" },
  apply: { label: "응용", icon: "🧩" },
  creative: { label: "창의 사고", icon: "🎨" },
  // 🚀 은 영재 2층 "도전 문제" 아이콘이라 심화에는 쓰지 않는다 (T253)
  deepen: { label: "심화", icon: "🧭" },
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

/** 국어 개념 노드 단계 이름 (T155) */
const KOREAN: Record<StageName, StageLabel> = {
  concept: { label: "기본 개념", icon: "🌱" },
  principle: { label: "원리", icon: "⚙️" },
  reallife: { label: "실제 글 읽기", icon: "📖" },
  apply: { label: "응용", icon: "🧩" },
  creative: { label: "내 생각 쓰기", icon: "✍️" },
  deepen: { label: "더 생각해 보기", icon: "🧭" },
};

/** 국어 생각 테마(논술형) 노드 단계 이름 (T155) */
const KOREAN_THEME: Record<StageName, StageLabel> = {
  concept: { label: "읽고 확인", icon: "📰" },
  principle: { label: "쟁점 찾기", icon: "🔎" },
  reallife: { label: "근거 나누기", icon: "⚖️" },
  apply: { label: "내 생각 쓰기", icon: "✍️" },
  creative: { label: "반대편 생각", icon: "🔄" },
  deepen: { label: "예시 글 견주기", icon: "🪞" },
};

/** 영어 개념 노드 단계 이름 (T200) */
const ENGLISH: Record<StageName, StageLabel> = {
  concept: { label: "단어와 소리", icon: "🌱" },
  principle: { label: "문장 규칙", icon: "⚙️" },
  reallife: { label: "듣고 읽기", icon: "📖" },
  apply: { label: "응용", icon: "🧩" },
  creative: { label: "말하고 쓰기", icon: "✍️" },
  deepen: { label: "더 해 보기", icon: "🧭" },
};

/** 영어 월드 테마 노드 단계 이름 (T200) */
const ENGLISH_THEME: Record<StageName, StageLabel> = {
  concept: { label: "읽고 확인", icon: "📰" },
  principle: { label: "핵심 표현", icon: "🔎" },
  reallife: { label: "의견 표현", icon: "💬" },
  apply: { label: "내 생각 쓰기", icon: "✍️" },
  creative: { label: "반대편 생각", icon: "🔄" },
  deepen: { label: "예시 글 듣기", icon: "🪞" },
};

/** 과목(과 노드 종류)에 맞는 단계 이름표. 과목을 모르면 수학 이름 */
export function stageLabels(subject?: Subject, kind?: NodeKind): Record<StageName, StageLabel> {
  if (subject === "science") return SCIENCE;
  if (subject === "korean") return kind === "theme" ? KOREAN_THEME : KOREAN;
  if (subject === "english") return kind === "theme" ? ENGLISH_THEME : ENGLISH;
  return MATH;
}

export const stageLabel = (stage: StageName, subject?: Subject, kind?: NodeKind): StageLabel => stageLabels(subject, kind)[stage];

/**
 * 응용 뒤 심화(deepen)를 권하는 화면의 제목과 아이콘 (T253).
 * 예전 제목 "🚀 도전 문제에 도전해 볼래?"는 영재 2층 "🚀 도전 문제"와 이름·아이콘이 같아,
 * 아이가 심화를 풀고 2층을 푼 줄 알았다. 과목의 단계 이름(국어 "더 생각해 보기")으로 부른다.
 */
export function deepenOffer(subject?: Subject, kind?: NodeKind): { icon: string; title: string } {
  const { icon, label } = stageLabel("deepen", subject, kind);
  return { icon, title: `${label} 문제도 풀어 볼래?` };
}

/** 과학 쉬어가기 카드 종류 이름 (T113). 수학 카드는 지금처럼 "쉬어가기"만 보인다 */
export const SCIENCE_BREAK_LABEL: Record<BreakCardType, string> = {
  story: "📖 재미난 과학 이야기",
  person: "👦 과학자의 어린 시절",
  field: "🏠 실생활 속 과학",
  history: "📜 과학의 역사",
  puzzle: "🧩 생각 퍼즐",
};

/** 국어 쉬어가기 카드 종류 이름 (T155) */
export const KOREAN_BREAK_LABEL: Record<BreakCardType, string> = {
  person: "✒️ 작가 이야기",
  history: "📜 낱말의 역사",
  field: "🏠 생활 속 국어",
  puzzle: "🧩 낱말 퍼즐",
  story: "💭 오늘의 생각 질문",
};

/** 영어 쉬어가기 카드 종류 이름 (T200) */
export const ENGLISH_BREAK_LABEL: Record<BreakCardType, string> = {
  person: "🧑 영어권 인물",
  history: "📜 단어의 역사",
  field: "🌏 세계의 생활",
  puzzle: "🧩 단어 퍼즐",
  story: "💬 오늘의 영어 속담",
};

/** 과목별 쉬어가기 카드 종류 이름. 수학은 없음(지금처럼 "쉬어가기"만) */
export function breakLabelOf(subject: Subject | undefined, type: BreakCardType): string | null {
  if (subject === "science") return SCIENCE_BREAK_LABEL[type];
  if (subject === "korean") return KOREAN_BREAK_LABEL[type];
  if (subject === "english") return ENGLISH_BREAK_LABEL[type];
  return null;
}

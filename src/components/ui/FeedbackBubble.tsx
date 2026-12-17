import type { FeedbackKey } from "@/lib/engine/grade";

/** 채점 결과별 아이에게 보여 줄 말. 빨간 X·부정적 문구 금지 (AGENTS.md 5절). */
export const FEEDBACK_TEXT: Record<FeedbackKey, { icon: string; text: string; tone: "good" | "retry" | "info" }> = {
  correct: { icon: "🎉", text: "맞았어! 잘 생각했어.", tone: "good" },
  "not-simplest": { icon: "✨", text: "크기는 맞아! 더 간단하게 만들 수 있을까?", tone: "retry" },
  "wrong-denominator": { icon: "👀", text: "크기는 같아! 문제에서 말한 분모로 바꿔 볼까?", tone: "retry" },
  rejected: { icon: "🤔", text: "처음 분수와 똑같네. 다른 모양으로 바꿔 볼까?", tone: "retry" },
  invalid: { icon: "✏️", text: "답을 다 채웠는지 확인해 볼까?", tone: "info" },
  "not-mixed": { icon: "🔢", text: "대분수로 바르게 써 볼까? 분수 부분은 분모보다 작아야 해.", tone: "info" },
  wrong: { icon: "🌱", text: "아깝다! 다시 해 볼까?", tone: "retry" },
  "self-check": { icon: "📝", text: "기준표를 보고 스스로 확인해 보자.", tone: "info" },
  "too-short": { icon: "✍️", text: "좋은 시작이야! 조금만 더 써 볼까?", tone: "info" },
};

const toneClass = {
  good: "border-success bg-success-soft text-success",
  retry: "border-retry bg-retry-soft text-ink",
  info: "border-line bg-white text-ink",
};

export function FeedbackBubble({ feedbackKey }: { feedbackKey: FeedbackKey }) {
  const { icon, text, tone } = FEEDBACK_TEXT[feedbackKey];
  return (
    <div role="status" aria-live="polite" className={`flex items-center gap-3 rounded-2xl border-2 px-5 py-4 text-xl font-semibold ${toneClass[tone]}`}>
      <span aria-hidden="true" className="text-3xl">{icon}</span>
      {text}
    </div>
  );
}

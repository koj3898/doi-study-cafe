import { STAGE_ORDER, type StageName } from "@/lib/content/types";

export const STAGE_LABEL: Record<StageName, { label: string; icon: string }> = {
  concept: { label: "개념", icon: "💡" },
  principle: { label: "원리", icon: "🔍" },
  reallife: { label: "실생활", icon: "🏠" },
  apply: { label: "응용", icon: "🧩" },
  deepen: { label: "심화", icon: "🚀" },
};

type Props = { current: StageName; passed: StageName[] };

/** 5단계 진행 표시. 통과 단계는 체크, 현재 단계는 강조. */
export function StageStepper({ current, passed }: Props) {
  return (
    <ol className="flex w-full items-center gap-2" aria-label="학습 단계">
      {STAGE_ORDER.map((stage, i) => {
        const isCurrent = stage === current;
        const isPassed = passed.includes(stage);
        const { label, icon } = STAGE_LABEL[stage];
        return (
          <li key={stage} className="flex flex-1 items-center gap-2" aria-current={isCurrent ? "step" : undefined}>
            <span
              className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 px-3 text-lg font-semibold ${
                isCurrent ? "border-brand bg-brand text-white" : isPassed ? "border-success bg-success-soft text-success" : "border-line bg-white text-ink-soft"
              }`}
            >
              <span aria-hidden="true">{isPassed && !isCurrent ? "✓" : icon}</span>
              {label}
            </span>
            {i < STAGE_ORDER.length - 1 && <span aria-hidden="true" className="h-0.5 w-3 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

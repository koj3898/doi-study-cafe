import { STAGE_ORDER, type StageName } from "@/lib/content/types";

export const STAGE_LABEL: Record<StageName, { label: string; icon: string }> = {
  concept: { label: "개념", icon: "💡" },
  principle: { label: "원리", icon: "🔍" },
  reallife: { label: "실생활", icon: "🏠" },
  apply: { label: "응용", icon: "🧩" },
  deepen: { label: "심화", icon: "🚀" },
};

type Props = {
  current: StageName;
  passed: StageName[];
  /** 누를 수 있는 단계. 주면 그 단계는 버튼, 나머지는 자물쇠 */
  reachable?: StageName[];
  onSelect?: (stage: StageName) => void;
};

/** 5단계 진행 표시. 통과 단계는 체크, 현재 단계는 강조. reachable 을 주면 지나온 단계를 눌러 다시 시작할 수 있다. */
export function StageStepper({ current, passed, reachable, onSelect }: Props) {
  return (
    <ol className="flex w-full items-center gap-2" aria-label="학습 단계">
      {STAGE_ORDER.map((stage, i) => {
        const isCurrent = stage === current;
        const isPassed = passed.includes(stage);
        const selectable = reachable !== undefined && onSelect !== undefined;
        const open = !selectable || reachable.includes(stage);
        const { label, icon } = STAGE_LABEL[stage];
        const cls = `flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 px-3 text-lg font-semibold ${
          isCurrent
            ? "border-brand bg-brand text-white"
            : isPassed
              ? "border-success bg-success-soft text-success"
              : open
                ? "border-line bg-white text-ink-soft"
                : "border-line bg-line text-ink-soft opacity-70"
        }`;
        const mark = isPassed && !isCurrent ? "✓" : open ? icon : "🔒";
        return (
          <li key={stage} className="flex flex-1 items-center gap-2" aria-current={isCurrent ? "step" : undefined}>
            {selectable && open ? (
              <button type="button" className={cls} onClick={() => onSelect(stage)} aria-label={`${label} 단계부터 하기`}>
                <span aria-hidden="true">{mark}</span>
                {label}
              </button>
            ) : (
              <span className={cls} aria-label={selectable && !open ? `${label} 단계 (아직 잠김)` : undefined}>
                <span aria-hidden="true">{mark}</span>
                {label}
              </span>
            )}
            {i < STAGE_ORDER.length - 1 && <span aria-hidden="true" className="h-0.5 w-3 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

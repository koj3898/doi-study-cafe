"use client";

import { useEffect, useRef } from "react";
import { STAGE_ORDER, type NodeKind, type StageName, type Subject } from "@/lib/content/types";
import { stageLabels } from "@/lib/content/stage-labels";

/** 수학 단계 이름표 (과목별 이름은 stageLabel(stage, subject)) */
export const STAGE_LABEL = stageLabels("math");

type Props = {
  current: StageName;
  passed: StageName[];
  /** 누를 수 있는 단계. 주면 그 단계는 버튼, 나머지는 자물쇠 */
  reachable?: StageName[];
  onSelect?: (stage: StageName) => void;
  /** 노드의 단계 순서와 과목 (T113: 과학은 6단계, 이름이 다르다). 없으면 수학 5단계 */
  order?: readonly StageName[];
  subject?: Subject;
  /** 노드 종류 (T155 국어 생각 테마는 단계 이름이 다르다) */
  kind?: NodeKind;
};

/** 단계 진행 표시. 통과 단계는 체크, 현재 단계는 강조. reachable 을 주면 지나온 단계를 눌러 다시 시작할 수 있다. */
export function StageStepper({ current, passed, reachable, onSelect, order = STAGE_ORDER, subject, kind }: Props) {
  const labels = stageLabels(subject, kind);
  const listRef = useRef<HTMLOListElement>(null);
  // 좁은 화면에서 옆으로 밀리는 경우 지금 단계가 보이게 한다
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (list && el && list.scrollWidth > list.clientWidth) {
      list.scrollLeft = el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2;
    }
  }, [current]);
  return (
    <ol ref={listRef} className="flex w-full items-center gap-1 overflow-x-auto sm:gap-2" aria-label="학습 단계" data-testid="stage-stepper">
      {order.map((stage, i) => {
        const isCurrent = stage === current;
        const isPassed = passed.includes(stage);
        const selectable = reachable !== undefined && onSelect !== undefined;
        const open = !selectable || reachable.includes(stage);
        const { label, icon } = labels[stage];
        const cls = `flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 px-3 text-lg font-semibold sm:flex-1 sm:shrink ${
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
          <li key={stage} className="flex shrink-0 items-center gap-1 sm:flex-1 sm:shrink sm:gap-2" aria-current={isCurrent ? "step" : undefined}>
            {selectable && open ? (
              <button type="button" className={cls} onClick={() => onSelect(stage)} aria-label={`${label} 단계부터 하기`}>
                <span aria-hidden="true">{mark}</span>
                <span className={isCurrent ? undefined : "sr-only sm:not-sr-only"}>{label}</span>
              </button>
            ) : (
              <span className={cls} aria-label={selectable && !open ? `${label} 단계 (아직 잠김)` : undefined}>
                <span aria-hidden="true">{mark}</span>
                <span className={isCurrent ? undefined : "sr-only sm:not-sr-only"}>{label}</span>
              </span>
            )}
            {i < order.length - 1 && <span aria-hidden="true" className="hidden h-0.5 w-3 shrink-0 bg-line sm:block" />}
          </li>
        );
      })}
    </ol>
  );
}

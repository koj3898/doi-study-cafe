"use client";

import { useId, useMemo, useState } from "react";
import type { Fraction } from "@/lib/content/types";

export type FractionBarConfig = {
  bars: Fraction[];
  /** 조각을 눌러 색칠/해제 */
  interactive?: boolean;
  /** "묶기"로 n조각씩 묶어 보기 (약분·통분) */
  groupable?: boolean;
};

export type FractionBarState = { shaded: number; denominator: number; group: number };

const W = 640;
const H = 56;
const GAP = 20;
const PAD = 8;

function divisors(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
}

type Props = { config: FractionBarConfig; onChange?: (state: FractionBarState) => void };

/** 분수 막대: 같은 길이의 막대를 위아래로 놓고 비교한다. */
export function FractionBar({ config, onChange }: Props) {
  const { bars, interactive = false, groupable = false } = config;
  const patternId = useId();
  const [shaded, setShaded] = useState<boolean[][]>(() =>
    bars.map(([n, d]) => Array.from({ length: d }, (_, i) => i < n)),
  );
  // 묶기는 첫 번째 막대에 적용한다.
  const firstDen = bars[0]?.[1] ?? 1;
  const groupOptions = useMemo(() => divisors(firstDen), [firstDen]);
  const [groupIdx, setGroupIdx] = useState(0);
  const group = groupOptions.at(groupIdx) ?? 1;

  const report = (next: boolean[][], g: number) => {
    const count = next[0]?.filter(Boolean).length ?? 0;
    onChange?.({ shaded: count, denominator: firstDen, group: g });
  };

  const toggle = (b: number, i: number) => {
    if (!interactive) return;
    const next = shaded.map((row, bi) => (bi === b ? row.map((v, ii) => (ii === i ? !v : v)) : row));
    setShaded(next);
    report(next, group);
  };

  const height = PAD * 2 + bars.length * H + (bars.length - 1) * GAP;
  const first = shaded[0] ?? [];
  const firstCount = first.filter(Boolean).length;
  const groupedText =
    group > 1 && firstCount % group === 0 ? `${firstDen / group}묶음 중 ${firstCount / group}묶음 = ${firstCount / group}/${firstDen / group}` : null;

  return (
    <div className="flex flex-col gap-4">
      <svg viewBox={`0 0 ${W + PAD * 2} ${height}`} className="w-full max-w-[680px]" role="img" aria-label={`분수 막대 ${bars.map(([, d], b) => `${shaded[b]?.filter(Boolean).length ?? 0}/${d}`).join(", ")}`}>
        <defs>
          <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="var(--color-number)" />
            <line x1="0" y1="0" x2="0" y2="10" stroke="white" strokeWidth="3" strokeOpacity="0.35" />
          </pattern>
        </defs>
        {bars.map(([, d], b) => {
          const y = PAD + b * (H + GAP);
          const seg = W / d;
          return (
            <g key={b}>
              {Array.from({ length: d }, (_, i) => {
                const on = shaded[b]?.[i] ?? false;
                return (
                  <rect
                    key={i}
                    data-testid={`bar-${b}-seg-${i}`}
                    x={PAD + i * seg}
                    y={y}
                    width={seg}
                    height={H}
                    fill={on ? `url(#${patternId})` : "white"}
                    stroke="var(--color-ink-soft)"
                    strokeWidth={1}
                    onClick={() => toggle(b, i)}
                    style={{ cursor: interactive ? "pointer" : "default" }}
                    role={interactive ? "button" : undefined}
                    aria-label={interactive ? `${b + 1}번째 막대 ${i + 1}번째 조각 ${on ? "색칠됨" : "빈 칸"}` : undefined}
                  />
                );
              })}
              {b === 0 && group > 1 &&
                Array.from({ length: d / group + 1 }, (_, k) => (
                  <line key={k} x1={PAD + k * group * seg} x2={PAD + k * group * seg} y1={y - 4} y2={y + H + 4} stroke="var(--color-ink)" strokeWidth={5} />
                ))}
              <rect x={PAD} y={y} width={W} height={H} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} rx={4} pointerEvents="none" />
            </g>
          );
        })}
      </svg>
      {groupable && groupOptions.length > 1 && (
        <label className="flex items-center gap-4 text-lg">
          <span className="font-semibold">묶기</span>
          <input
            type="range"
            min={0}
            max={groupOptions.length - 1}
            step={1}
            value={groupIdx}
            aria-label="몇 조각씩 묶을지"
            aria-valuetext={`${group}조각씩`}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setGroupIdx(idx);
              report(shaded, groupOptions.at(idx) ?? 1);
            }}
            className="h-12 w-64 accent-[var(--color-brand)]"
          />
          <span data-testid="group-label">{group === 1 ? "묶지 않음" : `${group}조각씩`}</span>
        </label>
      )}
      <p className="text-lg text-ink-soft" data-testid="bar-status">
        첫 번째 막대: {firstCount}/{firstDen}
        {groupedText && <strong className="ml-3 text-ink">→ {groupedText}</strong>}
        {group > 1 && !groupedText && <span className="ml-3">({group}조각씩 묶으면 딱 나누어떨어지지 않아)</span>}
      </p>
    </div>
  );
}

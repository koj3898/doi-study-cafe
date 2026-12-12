"use client";

import { useId, useState } from "react";

export type AreaModelConfig = {
  rows: number;
  cols: number;
  /** 왼쪽 위부터 색칠할 직사각형 (가로 분할 shadedCols칸 × 세로 분할 shadedRows칸) */
  shadedRows?: number;
  shadedCols?: number;
  /** 두 번째 분할을 겹쳐 보이기 (예: 통분, 분수의 곱셈) */
  overlay?: { rows: number; cols: number };
  interactive?: boolean;
};

const S = 420;
const PAD = 10;

type Props = { config: AreaModelConfig; onChange?: (state: { shaded: number; total: number }) => void };

/** 넓이 모형: 정사각형을 가로·세로로 나누어 색칠한다. */
export function AreaModel({ config, onChange }: Props) {
  const { rows, cols, shadedRows = 0, shadedCols = 0, overlay, interactive = false } = config;
  const patternId = useId();
  const [cells, setCells] = useState<boolean[]>(() =>
    Array.from({ length: rows * cols }, (_, i) => Math.floor(i / cols) < shadedRows && i % cols < shadedCols),
  );
  const cw = S / cols;
  const rh = S / rows;
  const count = cells.filter(Boolean).length;

  const toggle = (i: number) => {
    if (!interactive) return;
    const next = cells.map((v, j) => (j === i ? !v : v));
    setCells(next);
    onChange?.({ shaded: next.filter(Boolean).length, total: rows * cols });
  };

  return (
    <div className="flex flex-col gap-3">
      <svg viewBox={`0 0 ${S + PAD * 2} ${S + PAD * 2}`} className="w-full max-w-[440px]" role="img" aria-label={`넓이 모형 ${rows * cols}칸 중 ${count}칸 색칠`}>
        <defs>
          <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="var(--color-geometry)" />
            <circle cx="6" cy="6" r="2" fill="white" fillOpacity="0.35" />
          </pattern>
        </defs>
        {cells.map((on, i) => (
          <rect
            key={i}
            data-testid={`cell-${i}`}
            x={PAD + (i % cols) * cw}
            y={PAD + Math.floor(i / cols) * rh}
            width={cw}
            height={rh}
            fill={on ? `url(#${patternId})` : "white"}
            stroke="var(--color-ink-soft)"
            strokeWidth={1}
            onClick={() => toggle(i)}
            style={{ cursor: interactive ? "pointer" : "default" }}
          />
        ))}
        {overlay &&
          [
            ...Array.from({ length: overlay.cols - 1 }, (_, k) => (
              <line key={`oc${k}`} x1={PAD + ((k + 1) * S) / overlay.cols} x2={PAD + ((k + 1) * S) / overlay.cols} y1={PAD} y2={PAD + S} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="10 6" />
            )),
            ...Array.from({ length: overlay.rows - 1 }, (_, k) => (
              <line key={`or${k}`} y1={PAD + ((k + 1) * S) / overlay.rows} y2={PAD + ((k + 1) * S) / overlay.rows} x1={PAD} x2={PAD + S} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="10 6" />
            )),
          ]}
        <rect x={PAD} y={PAD} width={S} height={S} fill="none" stroke="var(--color-ink)" strokeWidth={3} pointerEvents="none" />
      </svg>
      <p className="text-lg text-ink-soft" data-testid="area-status">
        {rows * cols}칸 중 <strong className="text-ink">{count}칸</strong> 색칠
      </p>
    </div>
  );
}

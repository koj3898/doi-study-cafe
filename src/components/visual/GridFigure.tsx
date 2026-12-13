"use client";

import { useId, useState } from "react";
import { FigureCaption, minTouchWidth } from "./FigureCaption";

export type GridFigureConfig = {
  rows: number;
  cols: number;
  /** 색칠된 칸 [행, 열] (0부터) */
  cells?: [number, number][];
  /** 대칭축: 세로축은 왼쪽에서 at 번째 격자선, 가로축은 위에서 at 번째 격자선 */
  axes?: { dir: "vertical" | "horizontal"; at: number }[];
  /** 대칭의 중심 [x, y] (격자선 좌표, 칸 가운데는 0.5 단위) */
  center?: [number, number];
  /** 칸 안에 쓸 글자 [행, 열, 글자] (전개도의 면 이름·주사위 눈) */
  labels?: [number, number, string][];
  /** 칸을 눌러 색칠할 수 있게 한다 (대칭 도형 완성하기) */
  interactive?: boolean;
  /** 그림 위 안내 문구 (콘텐츠에서 준다). 없고 interactive 면 기본 문구 "칸을 눌러 색칠해 봐." */
  caption?: string;
};

const S = 420;
const PAD = 14;

type Props = { config: GridFigureConfig; onChange?: (state: { shaded: number; total: number }) => void };

/** 모눈 도형: 모눈 위에 칸을 색칠하고 대칭축·대칭의 중심을 표시한다. */
export function GridFigure({ config, onChange }: Props) {
  const { rows, cols, cells: initial = [], axes = [], center, labels = [], interactive = false, caption } = config;
  const patternId = useId();
  const shapeKey = JSON.stringify([rows, cols, initial]);
  const fresh = () => {
    const on = Array.from({ length: rows * cols }, () => false);
    for (const [r, c] of initial) if (r >= 0 && r < rows && c >= 0 && c < cols) on[r * cols + c] = true;
    return on;
  };
  const [cells, setCells] = useState<boolean[]>(fresh);
  // 같은 자리에서 다른 문제 그림으로 바뀌면 색칠 상태를 새 그림 기준으로 다시 맞춘다
  const [seenKey, setSeenKey] = useState(shapeKey);
  if (seenKey !== shapeKey) {
    setSeenKey(shapeKey);
    setCells(fresh());
  }
  const unit = S / Math.max(rows, cols);
  const width = unit * cols;
  const height = unit * rows;
  const count = cells.filter(Boolean).length;

  const toggle = (i: number) => {
    if (!interactive) return;
    const next = cells.map((v, j) => (j === i ? !v : v));
    setCells(next);
    onChange?.({ shaded: next.filter(Boolean).length, total: rows * cols });
  };

  const label = [
    `모눈 ${rows}×${cols}칸 중 ${count}칸 색칠`,
    ...axes.map((a) => (a.dir === "vertical" ? "세로 대칭축" : "가로 대칭축")),
    ...(center ? ["대칭의 중심"] : []),
    ...labels.map(([r, c, t]) => `${r + 1}행 ${c + 1}열 칸에 ${t}`),
  ].join(", ");

  return (
    <div className="flex flex-col gap-3">
      <FigureCaption text={caption} interactive={interactive} />
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width + PAD * 2} ${height + PAD * 2}`} className="w-full max-w-[440px]"
          style={interactive ? { minWidth: minTouchWidth(width + PAD * 2, unit, unit) } : undefined} role="img" aria-label={label}>
          <defs>
            <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="var(--color-geometry)" />
              <circle cx="6" cy="6" r="2" fill="white" fillOpacity="0.35" />
            </pattern>
          </defs>
          {cells.map((on, i) => (
            <rect
              key={i}
              data-testid={`grid-cell-${i}`}
              x={PAD + (i % cols) * unit}
              y={PAD + Math.floor(i / cols) * unit}
              width={unit}
              height={unit}
              fill={on ? `url(#${patternId})` : "white"}
              stroke="var(--color-ink-soft)"
              strokeWidth={1}
              onClick={() => toggle(i)}
              style={{ cursor: interactive ? "pointer" : "default", touchAction: "manipulation" }}
            />
          ))}
          {labels.map(([r, c, t], k) => (
            <text key={`lb${k}`} data-testid="grid-label" x={PAD + (c + 0.5) * unit} y={PAD + (r + 0.5) * unit} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(unit * 0.5, 48)} fontWeight={700} fill="var(--color-ink)" stroke="white" strokeWidth={4} paintOrder="stroke" pointerEvents="none">
              {t}
            </text>
          ))}
          {axes.map((a, k) =>
            a.dir === "vertical" ? (
              <line key={`ax${k}`} data-testid="grid-axis" x1={PAD + a.at * unit} x2={PAD + a.at * unit} y1={PAD - 10} y2={PAD + height + 10} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="12 6" pointerEvents="none" />
            ) : (
              <line key={`ax${k}`} data-testid="grid-axis" y1={PAD + a.at * unit} y2={PAD + a.at * unit} x1={PAD - 10} x2={PAD + width + 10} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="12 6" pointerEvents="none" />
            ),
          )}
          {center && (
            <circle data-testid="grid-center" cx={PAD + center[0] * unit} cy={PAD + center[1] * unit} r={8} fill="var(--color-change)" stroke="white" strokeWidth={3} pointerEvents="none" />
          )}
          <rect x={PAD} y={PAD} width={width} height={height} fill="none" stroke="var(--color-ink)" strokeWidth={2} pointerEvents="none" />
        </svg>
      </div>
      {(interactive || count > 0) && (
        <p className="text-lg text-ink-soft" data-testid="grid-status">
          색칠한 칸 <strong className="text-ink">{count}칸</strong>
        </p>
      )}
    </div>
  );
}

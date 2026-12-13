"use client";

import { useId, useState } from "react";
import { FigureCaption, minTouchWidth } from "./FigureCaption";

export type AreaModelConfig = {
  rows: number;
  cols: number;
  /** 단위 넓이를 가르칠 때 각 칸을 정사각형으로 표시한다. */
  squareCells?: boolean;
  /** 왼쪽 위부터 색칠할 직사각형 (가로 분할 shadedCols칸 × 세로 분할 shadedRows칸) */
  shadedRows?: number;
  shadedCols?: number;
  /** 두 번째 분할을 겹쳐 보이기 (예: 통분, 분수의 곱셈) */
  overlay?: { rows: number; cols: number };
  interactive?: boolean;
  /** 그림 위 안내 문구 (콘텐츠에서 준다). 없고 interactive 면 기본 문구 "칸을 눌러 색칠해 봐." */
  caption?: string;
};

const S = 420;
const PAD = 10;

type Props = { config: AreaModelConfig; onChange?: (state: { shaded: number; total: number }) => void };

/** 넓이 모형: 전체를 나누어 색칠한다. 단위 넓이 모드에서는 각 칸이 정사각형이다. */
export function AreaModel({ config, onChange }: Props) {
  const { rows, cols, squareCells = false, shadedRows = 0, shadedCols = 0, overlay, interactive = false, caption } = config;
  const patternId = useId();
  const fresh = () => Array.from({ length: rows * cols }, (_, i) => Math.floor(i / cols) < shadedRows && i % cols < shadedCols);
  const [cells, setCells] = useState<boolean[]>(fresh);
  // 같은 자리에서 다른 문제 그림으로 바뀌면 색칠 상태를 새 그림 기준으로 다시 맞춘다
  const shapeKey = JSON.stringify([rows, cols, shadedRows, shadedCols]);
  const [seenKey, setSeenKey] = useState(shapeKey);
  if (seenKey !== shapeKey) {
    setSeenKey(shapeKey);
    setCells(fresh());
  }
  const unit = S / Math.max(rows, cols);
  const width = squareCells ? unit * cols : S;
  const height = squareCells ? unit * rows : S;
  const cw = width / cols;
  const rh = height / rows;
  const count = cells.filter(Boolean).length;

  const toggle = (i: number) => {
    if (!interactive) return;
    const next = cells.map((v, j) => (j === i ? !v : v));
    setCells(next);
    onChange?.({ shaded: next.filter(Boolean).length, total: rows * cols });
  };

  return (
    <div className="flex flex-col gap-3">
      <FigureCaption text={caption} interactive={interactive} />
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width + PAD * 2} ${height + PAD * 2}`} className="w-full max-w-[440px]"
          style={interactive ? { minWidth: minTouchWidth(width + PAD * 2, cw, rh) } : undefined} role="img" aria-label={`넓이 모형 ${rows * cols}칸 중 ${count}칸 색칠`}>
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
              style={{ cursor: interactive ? "pointer" : "default", touchAction: "manipulation" }}
            />
          ))}
          {overlay &&
            [
              ...Array.from({ length: overlay.cols - 1 }, (_, k) => (
                <line key={`oc${k}`} x1={PAD + ((k + 1) * width) / overlay.cols} x2={PAD + ((k + 1) * width) / overlay.cols} y1={PAD} y2={PAD + height} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="10 6" />
              )),
              ...Array.from({ length: overlay.rows - 1 }, (_, k) => (
                <line key={`or${k}`} y1={PAD + ((k + 1) * height) / overlay.rows} y2={PAD + ((k + 1) * height) / overlay.rows} x1={PAD} x2={PAD + width} stroke="var(--color-change)" strokeWidth={4} strokeDasharray="10 6" />
              )),
            ]}
          <rect x={PAD} y={PAD} width={width} height={height} fill="none" stroke="var(--color-ink)" strokeWidth={3} pointerEvents="none" />
        </svg>
      </div>
      {(interactive || count > 0) && (
        <p className="text-lg text-ink-soft" data-testid="area-status">
          {rows * cols}칸 중 <strong className="text-ink">{count}칸</strong> 색칠
        </p>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import type { Fraction } from "@/lib/content/types";

export type NumberLineConfig = {
  min?: number;
  max?: number;
  /** 1을 몇 칸으로 나눌지 */
  divisions: number;
  marks?: Fraction[];
  /** 점 위에 값 대신 쓸 이름 (예: ["A", "B"]). marks 와 같은 순서 (T41) */
  markLabels?: string[];
  draggable?: boolean;
};

/** 수직선 위 글자: 분모가 1 이면 정수로, 음수는 − 로 쓴다 */
export function formatMark([n, d]: Fraction): string {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  return d === 1 ? `${sign}${a}` : `${sign}${a}/${d}`;
}

const W = 640;
const PAD = 40;
const Y = 60;

type Props = { config: NumberLineConfig; onChange?: (value: Fraction) => void };

/** 수직선: 눈금과 분수 점을 보여 주고, 점을 끌어 가장 가까운 눈금에 놓는다. */
export function NumberLine({ config, onChange }: Props) {
  const { min = 0, max = 1, divisions, marks = [], markLabels, draggable = false } = config;
  const totalTicks = (max - min) * divisions;
  const xOf = (value: number) => PAD + ((value - min) / (max - min)) * W;
  const svgRef = useRef<SVGSVGElement>(null);
  const [tick, setTick] = useState<number | null>(draggable ? 0 : null);
  const [dragging, setDragging] = useState(false);

  const tickFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * (W + PAD * 2);
    return Math.max(0, Math.min(totalTicks, Math.round(((x - PAD) / W) * totalTicks)));
  };

  const place = (t: number) => {
    setTick(t);
    onChange?.([min * divisions + t, divisions]);
  };

  const pointValue = tick === null ? null : min + tick / divisions;

  return (
    <div className="flex flex-col gap-3">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W + PAD * 2} 110`}
        className="w-full max-w-[720px] touch-none select-none"
        role="img"
        aria-label={`수직선 ${min}부터 ${max}까지, 1을 ${divisions}칸으로 나눔`}
        onPointerDown={(e) => {
          if (!draggable) return;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          setDragging(true);
          place(tickFromClientX(e.clientX));
        }}
        onPointerMove={(e) => dragging && place(tickFromClientX(e.clientX))}
        onPointerUp={() => setDragging(false)}
      >
        <line x1={PAD} x2={PAD + W} y1={Y} y2={Y} stroke="var(--color-ink)" strokeWidth={3} />
        {Array.from({ length: totalTicks + 1 }, (_, t) => {
          const v = min + t / divisions;
          const isWhole = t % divisions === 0;
          return (
            <g key={t}>
              <line x1={xOf(v)} x2={xOf(v)} y1={Y - (isWhole ? 16 : 9)} y2={Y + (isWhole ? 16 : 9)} stroke="var(--color-ink)" strokeWidth={isWhole ? 3 : 1.5} />
              {isWhole && (
                <text x={xOf(v)} y={Y + 40} textAnchor="middle" fontSize={20} fill="var(--color-ink)">
                  {v < 0 ? `−${-v}` : v}
                </text>
              )}
            </g>
          );
        })}
        {marks.map(([n, d], i) => (
          <g key={`${n}/${d}`}>
            <circle cx={xOf(n / d)} cy={Y} r={9} fill="var(--color-geometry)" stroke="white" strokeWidth={2} />
            <text x={xOf(n / d)} y={Y - 22} textAnchor="middle" fontSize={18} fill="var(--color-geometry)" fontWeight={700}>
              {markLabels?.[i] ?? formatMark([n, d])}
            </text>
          </g>
        ))}
        {draggable && pointValue !== null && (
          <g data-testid="nl-point">
            <circle cx={xOf(pointValue)} cy={Y} r={18} fill="var(--color-brand)" fillOpacity={0.25} />
            <path d={`M${xOf(pointValue) - 10} ${Y - 6} l10 -16 l10 16 z`} fill="var(--color-brand)" transform={`translate(0 ${-8})`} />
            <circle cx={xOf(pointValue)} cy={Y} r={10} fill="var(--color-brand)" stroke="white" strokeWidth={3} />
          </g>
        )}
      </svg>
      {draggable && tick !== null && (
        <p className="text-lg" data-testid="nl-status">
          내가 놓은 점: <strong>{min * divisions + tick}/{divisions}</strong>
        </p>
      )}
    </div>
  );
}

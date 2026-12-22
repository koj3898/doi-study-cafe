"use client";

import { useId, useState } from "react";
import { fiveNumber, parseValues, type FiveNumber } from "@/lib/stats/boxplot";

export type BoxPlotConfig = {
  /** 그림 제목, 예: "두 반의 줄넘기 기록(회)" */
  caption?: string;
  /** 눈금의 처음·끝·간격 */
  min: number;
  max: number;
  step: number;
  /** 한 줄에 상자그림 하나. 자료는 그대로 적으면 도구가 다섯 수를 구해 그린다 */
  sets: { label: string; values: number[] }[];
  /** 다섯 수(최솟값·제1사분위수·중앙값·제3사분위수·최댓값)를 그림 아래에 적어 보일지 */
  showValues?: boolean;
  /** 공학 도구처럼 아이가 자료를 적어 상자그림을 그려 볼 수 있게 할지 */
  editable?: boolean;
};

const W = 600;
const PAD = 40;
const ROW = 70;

/**
 * 상자그림 (T268, [9수04-08]): 자료를 받아 다섯 수를 구하고 상자와 수염을 그린다.
 * editable 이면 아이가 자료를 적어 바로 상자그림을 그려 볼 수 있다(저장하지 않음). 글자는 18px 이상.
 */
export function BoxPlot({ config }: { config: BoxPlotConfig }) {
  const { caption, min, max, step, showValues, editable } = config;
  const inputId = useId();
  const [text, setText] = useState("");
  const [mine, setMine] = useState<number[] | null>(null);
  const sets = [...config.sets, ...(mine && mine.length > 0 ? [{ label: "내 자료", values: mine }] : [])];
  const x = (v: number) => PAD + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * (W - 2 * PAD);
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Math.round(v * 1000) / 1000);
  const H = sets.length * ROW + 60;
  const summaries: { label: string; f: FiveNumber }[] = sets.map((s) => ({ label: s.label, f: fiveNumber(s.values) }));

  return (
    <figure className="flex w-full flex-col gap-3" data-testid="box-plot">
      {caption && <figcaption className="text-lg font-semibold">{caption}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={caption ?? "상자그림"}>
        {summaries.map(({ label, f }, i) => {
          const y = 30 + i * ROW;
          return (
            <g key={label + i}>
              <text x={PAD} y={y - 6} fontSize="18" fill="currentColor">
                {label}
              </text>
              <line x1={x(f.min)} x2={x(f.q1)} y1={y + 22} y2={y + 22} stroke="currentColor" strokeWidth="3" />
              <line x1={x(f.q3)} x2={x(f.max)} y1={y + 22} y2={y + 22} stroke="currentColor" strokeWidth="3" />
              <line x1={x(f.min)} x2={x(f.min)} y1={y + 10} y2={y + 34} stroke="currentColor" strokeWidth="3" />
              <line x1={x(f.max)} x2={x(f.max)} y1={y + 10} y2={y + 34} stroke="currentColor" strokeWidth="3" />
              <rect x={x(f.q1)} y={y + 4} width={Math.max(2, x(f.q3) - x(f.q1))} height="36" fill="var(--color-retry-soft, #e8f0ff)" stroke="currentColor" strokeWidth="3" />
              <line x1={x(f.median)} x2={x(f.median)} y1={y + 4} y2={y + 40} stroke="currentColor" strokeWidth="4" />
            </g>
          );
        })}
        <line x1={PAD} x2={W - PAD} y1={H - 30} y2={H - 30} stroke="currentColor" strokeWidth="2" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={H - 36} y2={H - 24} stroke="currentColor" strokeWidth="2" />
            <text x={x(t)} y={H - 4} fontSize="18" textAnchor="middle" fill="currentColor">
              {t}
            </text>
          </g>
        ))}
      </svg>
      {showValues && (
        <ul className="flex flex-col gap-1 text-lg">
          {summaries.map(({ label, f }, i) => (
            <li key={label + i}>
              {label}: 최솟값 {f.min}, 제1사분위수 {f.q1}, 중앙값 {f.median}, 제3사분위수 {f.q3}, 최댓값 {f.max}
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-white p-4">
          <label htmlFor={inputId} className="text-lg font-semibold">
            🛠️ 내 자료로 상자그림 그려 보기 (수를 쉼표로 띄어 적어 봐)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={inputId}
              value={text}
              onChange={(e) => setText(e.target.value)}
              inputMode="decimal"
              placeholder="예: 3, 5, 6, 8, 9, 12"
              className="min-h-12 flex-1 rounded-xl border-2 border-line px-3 text-lg"
            />
            <button type="button" onClick={() => setMine(parseValues(text))} className="min-h-12 min-w-24 rounded-xl bg-brand px-4 text-lg font-bold text-white">
              그리기
            </button>
          </div>
          {mine && mine.length === 0 && <p className="text-lg">수를 하나 이상 적어 볼까?</p>}
          {mine && mine.length > 0 && <MineSummary values={mine} />}
        </div>
      )}
    </figure>
  );
}

function MineSummary({ values }: { values: number[] }) {
  const f = fiveNumber(values);
  return (
    <p className="text-lg" data-testid="box-plot-mine">
      내 자료: 최솟값 {f.min}, 제1사분위수 {f.q1}, 중앙값 {f.median}, 제3사분위수 {f.q3}, 최댓값 {f.max}
    </p>
  );
}

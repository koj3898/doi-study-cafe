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

/** 그림 폭. 태블릿 가로 화면의 문제 칸(약 470px)에서도 글자가 18px 이상 보이게 폭을 좁히고 글자를 키웠다 (Codex 지적) */
const W = 440;
const PAD = 30;
const ROW = 76;
const FONT = 20;

/** 보기 좋은 눈금 간격: 1·2·5 의 10배수 가운데 대략 6칸이 되는 것 */
function niceStep(span: number): number {
  const raw = span / 6;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= raw) ?? 10 * p;
}

/** 아이가 적은 자료가 눈금 밖이면 눈금을 넓힌다 (끝에 눌려 보이지 않게, Codex 지적) */
export function axisFor(min: number, max: number, step: number, values: number[]): { lo: number; hi: number; step: number } {
  const dataMin = Math.min(...values, min);
  const dataMax = Math.max(...values, max);
  if (dataMin >= min && dataMax <= max) return { lo: min, hi: max, step };
  const st = niceStep(dataMax - dataMin || 1);
  return { lo: Math.floor(dataMin / st) * st, hi: Math.ceil(dataMax / st) * st, step: st };
}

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
  const axis = axisFor(min, max, step, sets.flatMap((st) => st.values));
  const x = (v: number) => PAD + ((v - axis.lo) / (axis.hi - axis.lo || 1)) * (W - 2 * PAD);
  const ticks: number[] = [];
  for (let v = axis.lo; v <= axis.hi + 1e-9; v += axis.step) ticks.push(Math.round(v * 1000) / 1000);
  const H = sets.length * ROW + 64;
  const summaries: { label: string; f: FiveNumber }[] = sets.map((s) => ({ label: s.label, f: fiveNumber(s.values) }));

  return (
    <figure className="flex w-full flex-col gap-3" data-testid="box-plot">
      {caption && <figcaption className="text-lg font-semibold">{caption}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={caption ?? "상자그림"}>
        {summaries.map(({ label, f }, i) => {
          const y = 30 + i * ROW;
          return (
            <g key={label + i}>
              <text x={PAD} y={y - 6} fontSize={FONT} fill="currentColor">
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
            <text x={x(t)} y={H - 4} fontSize={FONT} textAnchor="middle" fill="currentColor">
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

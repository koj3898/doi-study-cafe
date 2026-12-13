"use client";

export type PercentGraphItem = {
  label: string;
  percent: number;
  /** false 면 백분율 자리에 "?" 를 보여 준다(그래프에서 비율을 구하는 문제용). */
  show?: boolean;
};

export type PercentGraphConfig = {
  /** band = 띠그래프, circle = 원그래프 */
  kind: "band" | "circle";
  items: PercentGraphItem[];
  /** 10 % 마다 눈금 (띠그래프는 위쪽, 원그래프는 둘레) */
  ticks?: boolean;
};

const COLORS = ["#cfe8ff", "#ffe3b3", "#d4f2d2", "#f3d6f5", "#fff3a8", "#d9dcff", "#ffd8cc"];
const W = 640;
const BAND_H = 84;
const PAD = 16;
const R = 150;
/** 띠그래프는 학습 화면에서 약 0.83배로 줄어들어 보이므로, 줄어도 18px 이상이 되게 22 로 쓴다. */
const BAND_FONT = 22;

const text = (it: PercentGraphItem) => `${it.label} ${it.show === false ? "?" : `${it.percent}%`}`;

/** 띠그래프·원그래프: 항목의 백분율만큼 띠나 원을 나누어 보여 준다. */
export function PercentGraph({ config }: { config: PercentGraphConfig }) {
  const { kind, items, ticks = false } = config;
  const starts = items.map((_, i) => items.slice(0, i).reduce((sum, it) => sum + it.percent, 0));
  const aria = `${kind === "band" ? "띠그래프" : "원그래프"}: ${items.map(text).join(", ")}`;

  if (kind === "band") {
    const top = PAD + (ticks ? 30 : 0);
    return (
      <svg viewBox={`0 0 ${W + PAD * 2} ${top + BAND_H + PAD}`} className="w-full max-w-[680px]" role="img" aria-label={aria} data-testid="percent-graph">
        {ticks &&
          Array.from({ length: 11 }, (_, k) => (
            <g key={k}>
              <line x1={PAD + (W * k) / 10} x2={PAD + (W * k) / 10} y1={top - 10} y2={top} stroke="var(--color-ink-soft)" strokeWidth={2} />
              {k % 5 === 0 && (
                <text x={PAD + (W * k) / 10} y={top - 14} fontSize={BAND_FONT} textAnchor="middle" fill="var(--color-ink-soft)">
                  {k * 10}
                </text>
              )}
            </g>
          ))}
        {items.map((it, i) => {
          const w = (W * it.percent) / 100;
          const x = PAD + (W * starts[i]) / 100;
          return (
            <g key={i} data-testid="percent-graph-part">
              <rect x={x} y={top} width={w} height={BAND_H} fill={COLORS[i % COLORS.length]} stroke="var(--color-ink)" strokeWidth={1.5} />
              <text x={x + w / 2} y={top + BAND_H / 2 - 6} fontSize={BAND_FONT} textAnchor="middle" fill="var(--color-ink)">
                {it.label}
              </text>
              <text x={x + w / 2} y={top + BAND_H / 2 + 22} fontSize={BAND_FONT} fontWeight={700} textAnchor="middle" fill="var(--color-ink)">
                {it.show === false ? "?" : `${it.percent}%`}
              </text>
            </g>
          );
        })}
        <rect x={PAD} y={top} width={W} height={BAND_H} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} rx={4} />
      </svg>
    );
  }

  const cx = PAD + R + 40;
  const cy = PAD + R + 20;
  const pt = (pct: number, r: number) => {
    const a = (pct / 100) * 2 * Math.PI - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  return (
    <svg viewBox={`0 0 ${(cx + R + 40 + PAD).toFixed(0)} ${(cy + R + 20 + PAD).toFixed(0)}`} className="w-full max-w-[440px]" role="img" aria-label={aria} data-testid="percent-graph">
      {items.map((it, i) => {
        const start = starts[i];
        const end = start + it.percent;
        const [x1, y1] = pt(start, R);
        const [x2, y2] = pt(end, R);
        const [lx, ly] = pt(start + it.percent / 2, R * 0.6);
        const d = it.percent >= 100 ? `M ${cx - R} ${cy} a ${R} ${R} 0 1 0 ${2 * R} 0 a ${R} ${R} 0 1 0 ${-2 * R} 0` : `M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${it.percent > 50 ? 1 : 0} 1 ${x2} ${y2} Z`;
        return (
          <g key={i} data-testid="percent-graph-part">
            <path d={d} fill={COLORS[i % COLORS.length]} stroke="var(--color-ink)" strokeWidth={1.5} />
            <text x={lx} y={ly - 4} fontSize={18} textAnchor="middle" fill="var(--color-ink)">
              {it.label}
            </text>
            <text x={lx} y={ly + 18} fontSize={18} fontWeight={700} textAnchor="middle" fill="var(--color-ink)">
              {it.show === false ? "?" : `${it.percent}%`}
            </text>
          </g>
        );
      })}
      {ticks &&
        Array.from({ length: 20 }, (_, k) => {
          const [ax, ay] = pt(k * 5, R);
          const [bx, by] = pt(k * 5, R + (k % 2 === 0 ? 12 : 6));
          return <line key={k} x1={ax} y1={ay} x2={bx} y2={by} stroke="var(--color-ink-soft)" strokeWidth={2} />;
        })}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
    </svg>
  );
}

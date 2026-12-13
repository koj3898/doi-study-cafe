"use client";

export type CoordPoint = { x: number; y: number; label?: string };
export type CoordPolyline = { points: [number, number][]; dashed?: boolean };
/** 정비례 y = ax, 반비례 y = a/x 그래프 */
export type CoordCurve = { kind: "direct" | "inverse"; a: number };

export type CoordPlaneConfig = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /** 눈금(모눈) 간격, 기본 1 */
  xStep?: number;
  yStep?: number;
  /** 축 이름(생활 그래프용), 예: "시간(분)" */
  xLabel?: string;
  yLabel?: string;
  points?: CoordPoint[];
  polylines?: CoordPolyline[];
  curves?: CoordCurve[];
  /** 도형 그림용(T45): false 면 모눈·좌표축을 그리지 않는다. 기본 true */
  grid?: boolean;
  axes?: boolean;
  /** 그림 속 글자(각의 크기, 직선 이름 등) */
  texts?: CoordText[];
};

export type CoordText = { x: number; y: number; text: string };

const BOX = 400;
const PAD = 56;
/** 1024px 태블릿 2단 화면(그림 칸 약 470px)에서도 글자가 18px 이상이 되게 그림 폭을 줄이고 글자를 viewBox 단위 24 로 쓴다. */
const FONT = 24;

/** 음수는 − 로 쓴다. */
export function formatCoord(v: number): string {
  const s = Number.isInteger(v)
    ? String(Math.abs(v))
    : String(Math.abs(Number(v.toFixed(2))));
  return v < 0 ? `−${s}` : s;
}

const ticks = (min: number, max: number, step: number) => {
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step)
    out.push(Number(v.toFixed(6)));
  return out;
};

/** 좌표평면: 모눈, x축·y축, 점(이름), 꺾은선, 정비례·반비례 그래프를 그린다. */
export function CoordPlane({ config }: { config: CoordPlaneConfig }) {
  const {
    xMin,
    xMax,
    yMin,
    yMax,
    xStep = 1,
    yStep = 1,
    xLabel,
    yLabel,
    points = [],
    polylines = [],
    curves = [],
    grid = true,
    axes = true,
    texts = [],
  } = config;
  const nx = (xMax - xMin) / xStep;
  const ny = (yMax - yMin) / yStep;
  // 축 이름이 있는 생활 그래프는 칸을 정사각형으로 두지 않고 가로 BOX, 세로 0.75·BOX 에 맞춘다.
  const life = Boolean(xLabel || yLabel);
  const cellX = life ? BOX / nx : BOX / Math.max(nx, ny);
  const cellY = life ? (BOX * 0.75) / ny : cellX;
  const w = nx * cellX;
  const h = ny * cellY;
  const yt0 = ticks(yMin, yMax, yStep);
  // y 눈금 글자가 길면(예: 3000) 왼쪽 여백을 늘린다
  const padL = !axes
    ? PAD
    : Math.max(
        PAD,
        Math.max(...yt0.map((v) => formatCoord(v).length)) * FONT * 0.62 + 20,
      );
  const X = (v: number) => padL + ((v - xMin) / xStep) * cellX;
  const Y = (v: number) => PAD + h - ((v - yMin) / yStep) * cellY;
  const ax = Math.min(Math.max(0, xMin), xMax);
  const ay = Math.min(Math.max(0, yMin), yMax);
  const xt = ticks(xMin, xMax, xStep);
  const yt = yt0;
  const labelEvery = (n: number) => (n > 12 ? 2 : 1);
  const clip = `cp-${xMin}-${xMax}-${yMin}-${yMax}`.replace(/[.\-]/g, "_");

  const curvePath = (c: CoordCurve) => {
    const segs: string[] = [];
    const N = 240;
    let pen = false;
    for (let i = 0; i <= N; i++) {
      const xv = xMin + ((xMax - xMin) * i) / N;
      if (c.kind === "inverse" && Math.abs(xv) < 1e-6) {
        pen = false;
        continue;
      }
      const yv = c.kind === "direct" ? c.a * xv : c.a / xv;
      if (yv < yMin - (yMax - yMin) || yv > yMax + (yMax - yMin)) {
        pen = false;
        continue;
      }
      segs.push(`${pen ? "L" : "M"}${X(xv).toFixed(1)},${Y(yv).toFixed(1)}`);
      pen = true;
    }
    return segs.join(" ");
  };

  const aria = !axes
    ? [
        "도형 그림",
        ...points.map((p) => `점 ${p.label ?? ""}`.trim()),
        ...texts.map((t) => t.text),
      ].join(", ")
    : [
        `좌표평면 x ${formatCoord(xMin)}~${formatCoord(xMax)}, y ${formatCoord(yMin)}~${formatCoord(yMax)}`,
        ...points.map(
          (p) => `${p.label ?? "점"}(${formatCoord(p.x)}, ${formatCoord(p.y)})`,
        ),
      ].join(", ");

  return (
    <svg
      viewBox={`0 0 ${w + padL + PAD} ${h + PAD * 2}`}
      className="w-full max-w-[560px]"
      role="img"
      aria-label={aria}
      data-testid="coord-plane"
    >
      <defs>
        <clipPath id={clip}>
          <rect x={padL} y={PAD} width={w} height={h} />
        </clipPath>
      </defs>
      {grid &&
        xt.map((v) => (
          <line
            key={`gx${v}`}
            x1={X(v)}
            x2={X(v)}
            y1={PAD}
            y2={PAD + h}
            stroke="var(--color-line, #d7dde5)"
            strokeWidth={1}
          />
        ))}
      {grid &&
        yt.map((v) => (
          <line
            key={`gy${v}`}
            x1={padL}
            x2={padL + w}
            y1={Y(v)}
            y2={Y(v)}
            stroke="var(--color-line, #d7dde5)"
            strokeWidth={1}
          />
        ))}
      {axes && (
        <>
          <line
            x1={padL - 8}
            x2={padL + w + 8}
            y1={Y(ay)}
            y2={Y(ay)}
            stroke="var(--color-ink)"
            strokeWidth={2.5}
          />
          <line
            x1={X(ax)}
            x2={X(ax)}
            y1={PAD + h + 8}
            y2={PAD - 8}
            stroke="var(--color-ink)"
            strokeWidth={2.5}
          />
          <text
            x={padL + w + 12}
            y={Y(ay) + 8}
            fontSize={FONT}
            fill="var(--color-ink)"
          >
            {xLabel ? "" : "x"}
          </text>
          <text
            x={X(ax) + 10}
            y={PAD - 12}
            fontSize={FONT}
            textAnchor="start"
            fill="var(--color-ink)"
          >
            {yLabel ? "" : "y"}
          </text>
          {xLabel && (
            <text
              x={padL + w}
              y={PAD + h + 50}
              fontSize={FONT}
              textAnchor="end"
              fill="var(--color-ink-soft)"
            >
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text
              x={X(ax) + 10}
              y={PAD - 22}
              fontSize={FONT}
              textAnchor="start"
              fill="var(--color-ink-soft)"
            >
              {yLabel}
            </text>
          )}
          {xt.map((v, i) =>
            v === 0 || i % labelEvery(xt.length) !== 0 ? null : (
              <text
                key={`lx${v}`}
                x={X(v)}
                y={Y(ay) + 26}
                fontSize={FONT}
                textAnchor="middle"
                fill="var(--color-ink-soft)"
              >
                {formatCoord(v)}
              </text>
            ),
          )}
          {yt.map((v, i) =>
            v === 0 || i % labelEvery(yt.length) !== 0 ? null : (
              <text
                key={`ly${v}`}
                x={X(ax) - 8}
                y={Y(v) + 8}
                fontSize={FONT}
                textAnchor="end"
                fill="var(--color-ink-soft)"
              >
                {formatCoord(v)}
              </text>
            ),
          )}
          {xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0 && (
            <text
              x={X(0) - 8}
              y={Y(0) + 26}
              fontSize={FONT}
              textAnchor="end"
              fill="var(--color-ink-soft)"
            >
              O
            </text>
          )}
        </>
      )}
      <g clipPath={`url(#${clip})`}>
        {curves.map((c, i) => (
          <path
            key={`c${i}`}
            d={curvePath(c)}
            fill="none"
            stroke="var(--color-brand, #2f6fde)"
            strokeWidth={3}
            data-testid="coord-curve"
          />
        ))}
        {polylines.map((pl, i) => (
          <polyline
            key={`p${i}`}
            points={pl.points.map(([px, py]) => `${X(px)},${Y(py)}`).join(" ")}
            fill="none"
            stroke="var(--color-brand, #2f6fde)"
            strokeWidth={3}
            strokeDasharray={pl.dashed ? "8 6" : undefined}
            data-testid="coord-polyline"
          />
        ))}
      </g>
      {texts.map((t, i) => (
        <text
          key={`t${i}`}
          x={X(t.x)}
          y={Y(t.y) + 8}
          fontSize={FONT}
          textAnchor="middle"
          fill="var(--color-ink)"
          data-testid="coord-text"
        >
          {t.text}
        </text>
      ))}
      {points.map((p, i) => (
        <g key={`pt${i}`} data-testid="coord-point">
          <circle
            cx={X(p.x)}
            cy={Y(p.y)}
            r={7}
            fill="var(--color-brand-dark, #1d4fa8)"
          />
          {p.label && (
            <text
              x={X(p.x) + 10}
              y={Y(p.y) - 10}
              fontSize={FONT}
              fontWeight={700}
              fill="var(--color-ink)"
            >
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

"use client";

import { useId, useState, type ReactNode } from "react";
import { FigureCaption } from "./FigureCaption";
import { ListenButton } from "@/components/ui/ListenButton";
import { SCENE_DEFAULT, sceneColor, sceneMinFont, type SceneConfig, type ScenePattern, type SceneShape } from "@/lib/content/scene";

/** 무늬 정의: 알갱이 크기가 다른 퇴적물, 물결, 거품 등 */
function PatternDefs({ prefix }: { prefix: string }) {
  const ink = "rgba(31,41,51,0.45)";
  return (
    <defs>
      <pattern id={`${prefix}-pebbles`} width="28" height="22" patternUnits="userSpaceOnUse">
        <ellipse cx="7" cy="7" rx="6" ry="4.5" fill="none" stroke={ink} strokeWidth="1.5" />
        <ellipse cx="20" cy="15" rx="5" ry="4" fill="none" stroke={ink} strokeWidth="1.5" />
      </pattern>
      <pattern id={`${prefix}-sand`} width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="3" r="1.2" fill={ink} />
        <circle cx="7" cy="8" r="1.2" fill={ink} />
      </pattern>
      <pattern id={`${prefix}-mud`} width="24" height="8" patternUnits="userSpaceOnUse">
        <line x1="2" y1="4" x2="14" y2="4" stroke={ink} strokeWidth="1.2" />
      </pattern>
      <pattern id={`${prefix}-stripes`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="10" stroke={ink} strokeWidth="2" />
      </pattern>
      <pattern id={`${prefix}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="2.5" fill={ink} />
      </pattern>
      <pattern id={`${prefix}-waves`} width="32" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 6 Q8 1 16 6 T32 6" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
      </pattern>
      <pattern id={`${prefix}-bubbles`} width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="8" r="3" fill="none" stroke={ink} strokeWidth="1.2" />
        <circle cx="17" cy="18" r="2" fill="none" stroke={ink} strokeWidth="1.2" />
      </pattern>
      <marker id={`${prefix}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
      </marker>
    </defs>
  );
}

const fmtPoints = (pts: [number, number][]) => pts.map(([x, y]) => `${x},${y}`).join(" ");

/** 빛의 길 마디 가운데에 놓는 화살촉 */
function arrowHead(a: [number, number], b: [number, number], size: number, color: string, key: string): ReactNode {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return <polygon key={key} points={`${size},0 ${-size * 0.7},${size * 0.6} ${-size * 0.7},${-size * 0.6}`} fill={color} transform={`translate(${mx} ${my}) rotate(${ang})`} />;
}

/** 돌린 글자는 바깥 g 로 돌려, 나타나는 움직임(CSS transform)과 겹치지 않게 한다 */
function Shape(props: { s: SceneShape; prefix: string; minFont: number }) {
  const { s } = props;
  if ((s.kind === "text" || s.kind === "icon") && s.rotate)
    return (
      <g transform={`rotate(${s.rotate} ${s.x} ${s.y})`}>
        <ShapeInner {...props} />
      </g>
    );
  return <ShapeInner {...props} />;
}

function ShapeInner({ s, prefix, minFont }: { s: SceneShape; prefix: string; minFont: number }) {
  const anim = s.animate ? `scene-${s.animate}` : undefined;
  const draw = s.animate === "draw" ? { pathLength: 1000 } : {};
  const fillOf = (fill: Parameters<typeof sceneColor>[0], pattern?: ScenePattern) => ({ base: sceneColor(fill, "none"), pattern: pattern ? `url(#${prefix}-${pattern})` : undefined });
  const common = { opacity: s.opacity, className: anim };
  switch (s.kind) {
    case "rect": {
      const f = fillOf(s.fill, s.pattern);
      return (
        <g {...common}>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={f.base} stroke={sceneColor(s.stroke, "none")} strokeWidth={2} />
          {f.pattern && <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={f.pattern} />}
        </g>
      );
    }
    case "circle": {
      const f = fillOf(s.fill, s.pattern);
      return (
        <g {...common}>
          <circle cx={s.cx} cy={s.cy} r={s.r} fill={f.base} stroke={sceneColor(s.stroke, "none")} strokeWidth={2} />
          {f.pattern && <circle cx={s.cx} cy={s.cy} r={s.r} fill={f.pattern} />}
        </g>
      );
    }
    case "ellipse": {
      const f = fillOf(s.fill, s.pattern);
      return (
        <g {...common}>
          <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={f.base} stroke={sceneColor(s.stroke, "none")} strokeWidth={2} />
          {f.pattern && <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={f.pattern} />}
        </g>
      );
    }
    case "polygon": {
      const f = fillOf(s.fill, s.pattern);
      return (
        <g {...common}>
          <polygon points={fmtPoints(s.points)} fill={f.base} stroke={sceneColor(s.stroke, "none")} strokeWidth={2} strokeLinejoin="round" />
          {f.pattern && <polygon points={fmtPoints(s.points)} fill={f.pattern} />}
        </g>
      );
    }
    case "line":
      return (
        <line
          {...common}
          {...draw}
          x1={s.x1}
          y1={s.y1}
          x2={s.x2}
          y2={s.y2}
          stroke={sceneColor(s.stroke, "#1f2933")}
          strokeWidth={s.width ?? 3}
          strokeLinecap="round"
          strokeDasharray={s.dashed ? "10 8" : undefined}
          markerEnd={s.arrow === "end" || s.arrow === "both" ? `url(#${prefix}-arrow)` : undefined}
          markerStart={s.arrow === "start" || s.arrow === "both" ? `url(#${prefix}-arrow)` : undefined}
        />
      );
    case "ray": {
      const color = sceneColor(s.color, "#f59e0b");
      const w = s.width ?? 4;
      return (
        <g {...common}>
          <polyline {...draw} points={fmtPoints(s.points)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? "10 8" : undefined} />
          {s.points.slice(1).map((p, i) => arrowHead(s.points[i], p, w * 2.4, color, `a${i}`))}
        </g>
      );
    }
    case "path":
      return (
        <path
          {...common}
          {...draw}
          d={s.d}
          fill={sceneColor(s.fill, "none")}
          stroke={sceneColor(s.stroke, s.fill ? "none" : "#1f2933")}
          strokeWidth={s.width ?? 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={s.dashed ? "10 8" : undefined}
        />
      );
    case "text":
      return (
        <text
          {...common}
          x={s.x}
          y={s.y}
          fontSize={Math.max(s.size ?? minFont, minFont)}
          textAnchor={s.anchor ?? "middle"}
          dominantBaseline="middle"
          fill={sceneColor(s.color, "#1f2933")}
          fontWeight={s.bold ? 700 : 500}
          paintOrder="stroke"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth={4}
        >
          {s.text}
        </text>
      );
    case "icon":
      return (
        <text {...common} x={s.x} y={s.y} fontSize={Math.max(s.size ?? minFont * 1.6, minFont)} textAnchor="middle" dominantBaseline="central">
          {s.char}
        </text>
      );
  }
}

/** 과학 장면 그림 (T116). 장면이 여러 장이면 ◀ ▶ 버튼으로 넘겨 본다 */
export function ScienceScene({ config }: { config: SceneConfig }) {
  const prefix = useId().replace(/:/g, "");
  const [frame, setFrame] = useState(0);
  const W = config.width ?? SCENE_DEFAULT.width;
  const H = config.height ?? SCENE_DEFAULT.height;
  const minFont = sceneMinFont(W);
  const frames = config.frames ?? [];
  const n = frames.length;
  const visible = config.shapes.filter((s) => !s.frames || s.frames.includes(frame));
  const label = n ? `${frame + 1}/${n} ${frames[frame]}` : "";
  return (
    <figure className="flex w-full flex-col gap-3" data-testid="science-scene">
      <FigureCaption text={config.caption ?? (n ? "버튼을 눌러 한 장씩 넘겨 봐." : undefined)} interactive={n > 0} />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={config.alt}
        className="mx-auto w-full max-w-[640px] rounded-2xl border-2 border-line"
        style={{ background: sceneColor(config.background, "#ffffff") }}
      >
        <PatternDefs prefix={prefix} />
        {/* 장면이 바뀌면 key 가 바뀌어 나타나는 움직임을 다시 보여 준다 */}
        <g key={frame}>
          {visible.map((s, i) => (
            <Shape key={i} s={s} prefix={prefix} minFont={minFont} />
          ))}
        </g>
      </svg>
      {n > 0 && (
        <div className="flex items-center justify-center gap-3" data-testid="scene-controls">
          <button
            type="button"
            className="min-h-12 min-w-12 rounded-2xl border-2 border-line bg-white px-4 text-2xl disabled:opacity-40"
            onClick={() => setFrame((f) => f - 1)}
            disabled={frame === 0}
            aria-label="앞 장면"
          >
            ◀
          </button>
          <p className="flex-1 text-center text-lg font-semibold text-ink" aria-live="polite" data-testid="scene-frame">
            {label}
          </p>
          <ListenButton text={frames[frame]} />
          <button
            type="button"
            className="min-h-12 min-w-12 rounded-2xl border-2 border-line bg-white px-4 text-2xl"
            onClick={() => setFrame((f) => (f + 1) % n)}
            aria-label={frame === n - 1 ? "처음 장면부터 다시 보기" : "다음 장면"}
          >
            {frame === n - 1 ? "↺" : "▶"}
          </button>
        </div>
      )}
    </figure>
  );
}

/**
 * 과학 장면 그림 (T116): 콘텐츠 JSON 에 도형을 적어 그리는 과학 그림.
 * 지층 단면, 빛의 길, 몸속 기관처럼 말로 설명하기 어려운 것을 그림으로 보여 주고,
 * frames 를 쓰면 아이가 ◀ ▶ 버튼으로 과정(쌓이기 → 굳기 → 드러나기)을 한 장씩 넘겨 본다.
 * 시간이 흐르면 저절로 넘어가는 그림은 만들지 않는다(시간 압박 없음).
 */

/** 그림 색 이름. 같은 물질은 단원이 달라도 같은 색으로 보이게 이름으로 쓴다 (#rrggbb 도 쓸 수 있다) */
export const SCENE_COLORS = {
  none: "none",
  white: "#ffffff",
  ink: "#1f2933",
  "ink-soft": "#52606d",
  line: "#9aa5b1",
  sky: "#dbeafe",
  air: "#f0f9ff",
  water: "#93c5fd",
  "water-deep": "#3b82f6",
  glass: "#bfdbfe",
  mirror: "#cbd5e1",
  ice: "#e0f2fe",
  sand: "#f3d58a",
  mud: "#a1785a",
  pebble: "#9ca3af",
  rock: "#78716c",
  soil: "#8b5e3c",
  fossil: "#e7dcc3",
  leaf: "#4ade80",
  plant: "#16a34a",
  light: "#facc15",
  "light-soft": "#fef9c3",
  ray: "#f59e0b",
  shadow: "#4b5563",
  fire: "#f97316",
  heat: "#ef4444",
  cold: "#60a5fa",
  blood: "#dc2626",
  vein: "#2563eb",
  bone: "#f5f0dc",
  skin: "#fcd5b5",
  metal: "#94a3b8",
  gas: "#e9d5ff",
  purple: "#a78bfa",
  pink: "#f9a8d4",
  brown: "#92400e",
  orange: "#fb923c",
  green: "#22c55e",
  blue: "#3b82f6",
  yellow: "#fde047",
  gray: "#d1d5db",
  black: "#111827",
} as const;

export type SceneColorName = keyof typeof SCENE_COLORS;
export type SceneColor = SceneColorName | `#${string}`;

/** 무늬: 퇴적물 알갱이처럼 색만으로 구별하기 어려운 것을 무늬로도 구별한다 */
export const SCENE_PATTERNS = ["pebbles", "sand", "mud", "stripes", "dots", "waves", "bubbles"] as const;
export type ScenePattern = (typeof SCENE_PATTERNS)[number];

/** draw: 선이 그려지며 나타남(빛의 길), fade: 서서히 나타남, drop: 위에서 내려와 쌓임 */
export type SceneAnimate = "draw" | "fade" | "drop";

type Base = {
  /** 보이는 장면 번호(0부터). 없으면 모든 장면에서 보인다 */
  frames?: number[];
  animate?: SceneAnimate;
  opacity?: number;
};

export type SceneRect = Base & { kind: "rect"; x: number; y: number; w: number; h: number; fill?: SceneColor; stroke?: SceneColor; rx?: number; pattern?: ScenePattern };
export type SceneCircle = Base & { kind: "circle"; cx: number; cy: number; r: number; fill?: SceneColor; stroke?: SceneColor; pattern?: ScenePattern };
export type SceneEllipse = Base & { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number; fill?: SceneColor; stroke?: SceneColor; pattern?: ScenePattern };
export type SceneLine = Base & { kind: "line"; x1: number; y1: number; x2: number; y2: number; stroke?: SceneColor; width?: number; dashed?: boolean; arrow?: "end" | "start" | "both" };
/** 빛의 길: 꺾은선, 마디마다 가운데에 화살촉을 그려 빛이 나아가는 방향을 보인다 */
export type SceneRay = Base & { kind: "ray"; points: [number, number][]; color?: SceneColor; width?: number; dashed?: boolean };
export type ScenePolygon = Base & { kind: "polygon"; points: [number, number][]; fill?: SceneColor; stroke?: SceneColor; pattern?: ScenePattern };
export type ScenePath = Base & { kind: "path"; d: string; fill?: SceneColor; stroke?: SceneColor; width?: number; dashed?: boolean };
export type SceneText = Base & { kind: "text"; x: number; y: number; text: string; size?: number; anchor?: "start" | "middle" | "end"; color?: SceneColor; bold?: boolean; rotate?: number };
/** 그림 글자(이모지) 한 개: 🔦 ☀️ 👁️ 🐟 처럼 물건을 바로 알아보게 한다 */
export type SceneIcon = Base & { kind: "icon"; x: number; y: number; char: string; size?: number; rotate?: number };
/** rotate: 글자·그림 글자를 (x, y) 둘레로 돌리는 각(도). 180 이면 거꾸로 (렌즈로 본 거꾸로 선 나무) */

export type SceneShape = SceneRect | SceneCircle | SceneEllipse | SceneLine | SceneRay | ScenePolygon | ScenePath | SceneText | SceneIcon;

export type SceneConfig = {
  /** 그림 위 안내 문구(듣기 버튼과 함께 보인다) */
  caption?: string;
  /** 화면 읽기 도구용 그림 설명 (필수) */
  alt: string;
  /** viewBox 크기. 기본 480 × 300 */
  width?: number;
  height?: number;
  /** 배경색. 기본 white */
  background?: SceneColor;
  shapes: SceneShape[];
  /** 장면 이름. 있으면 ◀ ▶ 버튼으로 넘겨 본다 (2~8장) */
  frames?: string[];
};

export const SCENE_DEFAULT = { width: 480, height: 300 };
/** 1024px 태블릿 2단 화면에서 그림 칸이 약 470px 이므로 글자가 18px 이상 보이는 viewBox 글자 크기 */
export const sceneMinFont = (width: number) => Math.ceil((18 * width) / 470);

export function sceneColor(c: SceneColor | undefined, fallback: string): string {
  if (!c) return fallback;
  if (c.startsWith("#")) return c;
  return SCENE_COLORS[c as SceneColorName] ?? fallback;
}

const isColor = (c: unknown) => c === undefined || (typeof c === "string" && (c in SCENE_COLORS || /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(c)));
const PATH_D = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/;

/** 장면 그림 설정의 문제를 글로 돌려준다(빈 배열이면 문제 없음). 콘텐츠 테스트가 쓴다 */
export function validateScene(config: SceneConfig): string[] {
  const errs: string[] = [];
  const W = config.width ?? SCENE_DEFAULT.width;
  const H = config.height ?? SCENE_DEFAULT.height;
  const minFont = sceneMinFont(W);
  if (!config.alt?.trim()) errs.push("alt(그림 설명)가 없다");
  if (W < 200 || W > 800 || H < 120 || H > 800) errs.push(`크기 ${W}×${H} 가 범위를 벗어난다`);
  if (!Array.isArray(config.shapes) || config.shapes.length === 0) errs.push("도형이 없다");
  if (!isColor(config.background)) errs.push(`배경색 ${config.background}`);
  const nFrames = config.frames?.length ?? 0;
  if (config.frames && (nFrames < 2 || nFrames > 8)) errs.push("장면은 2~8장");
  const inside = (x: number, y: number, label: string, i: number) => {
    if (!(Number.isFinite(x) && Number.isFinite(y)) || x < 0 || x > W || y < 0 || y > H) errs.push(`도형 ${i} ${label} (${x}, ${y}) 가 그림 밖`);
  };
  const shown = new Set<number>();
  (config.shapes ?? []).forEach((s, i) => {
    for (const k of ["fill", "stroke", "color"] as const) if (!isColor((s as Record<string, unknown>)[k])) errs.push(`도형 ${i} 색 ${(s as Record<string, unknown>)[k]}`);
    const pattern = (s as { pattern?: string }).pattern;
    if (pattern !== undefined && !(SCENE_PATTERNS as readonly string[]).includes(pattern)) errs.push(`도형 ${i} 무늬 ${pattern}`);
    if (s.frames) {
      if (!nFrames) errs.push(`도형 ${i} 에 frames 가 있는데 장면 이름이 없다`);
      for (const f of s.frames) {
        if (!Number.isInteger(f) || f < 0 || f >= nFrames) errs.push(`도형 ${i} 장면 번호 ${f}`);
        else shown.add(f);
      }
    }
    switch (s.kind) {
      case "rect":
        inside(s.x, s.y, "왼쪽 위", i);
        inside(s.x + s.w, s.y + s.h, "오른쪽 아래", i);
        break;
      case "circle":
        inside(s.cx, s.cy, "중심", i);
        break;
      case "ellipse":
        inside(s.cx, s.cy, "중심", i);
        break;
      case "line":
        inside(s.x1, s.y1, "시작", i);
        inside(s.x2, s.y2, "끝", i);
        break;
      case "ray":
      case "polygon":
        if (!Array.isArray(s.points) || s.points.length < 2) errs.push(`도형 ${i} 점이 2개보다 적다`);
        else s.points.forEach(([x, y], j) => inside(x, y, `점 ${j}`, i));
        break;
      case "path":
        if (!PATH_D.test(s.d)) errs.push(`도형 ${i} path d 에 쓸 수 없는 글자`);
        break;
      case "text":
        inside(s.x, s.y, "글자", i);
        if (!s.text?.trim()) errs.push(`도형 ${i} 글자가 비었다`);
        if ((s.size ?? minFont) < minFont) errs.push(`도형 ${i} 글자 크기 ${s.size} < ${minFont}`);
        break;
      case "icon":
        inside(s.x, s.y, "그림 글자", i);
        if (!s.char?.trim() || [...s.char].length > 4) errs.push(`도형 ${i} 그림 글자 "${s.char}"`);
        if ((s.size ?? minFont) < minFont) errs.push(`도형 ${i} 그림 글자 크기 ${s.size} < ${minFont}`);
        break;
      default:
        errs.push(`도형 ${i} 모르는 종류 ${(s as { kind: string }).kind}`);
    }
  });
  // 장면마다 장면을 정해 둔 도형이 있어야 넘겨 볼 까닭이 있다
  for (let f = 1; f < nFrames; f++) if (!shown.has(f)) errs.push(`장면 ${f} 에 장면을 정해 둔 도형이 없다`);
  return errs;
}

"use client";

import { useRef } from "react";

/** 펜 메모 칸 (T11 §5). 화면에서만 쓰고 저장하지 않는다. */
export function ScratchPad() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current;
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height };
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold">✍️ 메모 칸 (저장되지 않아요)</p>
        <button
          type="button"
          onClick={() => {
            const c = canvas.current;
            c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
          }}
          className="min-h-12 rounded-full border-2 border-line bg-white px-5 text-lg"
        >
          🧽 지우기
        </button>
      </div>
      <canvas
        ref={canvas}
        width={1000}
        height={600}
        aria-label="펜으로 풀이를 쓰는 메모 칸"
        className="aspect-[5/3] w-full touch-none rounded-2xl border-2 border-dashed border-line bg-white"
        onPointerDown={(e) => {
          const p = point(e);
          const ctx = canvas.current?.getContext("2d");
          if (!p || !ctx) return;
          drawing.current = true;
          canvas.current?.setPointerCapture(e.pointerId);
          ctx.lineWidth = e.pointerType === "pen" ? 3 + e.pressure * 3 : 4;
          ctx.lineCap = "round";
          ctx.strokeStyle = "#1f2937";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const p = point(e);
          const ctx = canvas.current?.getContext("2d");
          if (!p || !ctx) return;
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          drawing.current = false;
        }}
        onPointerCancel={() => {
          drawing.current = false;
        }}
      />
    </div>
  );
}

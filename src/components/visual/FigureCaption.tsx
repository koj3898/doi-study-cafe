import { ListenButton } from "@/components/ui/ListenButton";

/** 칸 그림 위 안내 문구. 누를 수 있는 그림이면 손가락 아이콘으로 '눌러 보는 그림'임을 알리고, 듣기 버튼을 둔다. */
export function FigureCaption({ text, interactive }: { text?: string; interactive: boolean }) {
  const shown = text ?? (interactive ? "칸을 눌러 색칠해 봐." : undefined);
  if (!shown) return null;
  return (
    <div className="flex items-start gap-3">
      <p className="flex flex-1 items-start gap-2 text-lg text-ink" data-testid="figure-caption">
        <span aria-hidden="true">{interactive ? "👆" : "👀"}</span>
        <span>{shown}</span>
      </p>
      <ListenButton text={shown} />
    </div>
  );
}

/** 눌러 색칠하는 그림의 칸이 화면에서 48px 보다 작아지지 않게 하는 svg 최소 폭(px). 좁은 화면에서는 옆으로 밀어 본다. */
export function minTouchWidth(viewWidth: number, cellW: number, cellH: number): number {
  return Math.ceil((48 * viewWidth) / Math.min(cellW, cellH));
}

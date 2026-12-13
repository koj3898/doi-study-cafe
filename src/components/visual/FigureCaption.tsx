/** 칸 그림 위 안내 문구. 누를 수 있는 그림이면 손가락 아이콘으로 '눌러 보는 그림'임을 알린다. */
export function FigureCaption({ text, interactive }: { text?: string; interactive: boolean }) {
  const shown = text ?? (interactive ? "칸을 눌러 색칠해 봐." : undefined);
  if (!shown) return null;
  return (
    <p className="flex items-start gap-2 text-lg text-ink" data-testid="figure-caption">
      <span aria-hidden="true">{interactive ? "👆" : "👀"}</span>
      <span>{shown}</span>
    </p>
  );
}

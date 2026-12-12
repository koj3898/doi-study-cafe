type Props = { value: number; max?: number; label: string; color?: string };

export function ProgressBar({ value, max = 100, label, color = "var(--color-brand)" }: Props) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-base text-ink-soft">
        <span>{label}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-4 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

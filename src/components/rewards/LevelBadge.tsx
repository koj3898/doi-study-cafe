import Link from "next/link";
import type { LevelInfo } from "@/lib/rewards/level";

/** 홈 상단: 레벨 + 다음 레벨까지 막대 + 쓸 수 있는 포인트 */
export function LevelBadge({ level, available }: { level: LevelInfo; available: number }) {
  const pct = Math.round((level.xpIntoLevel / level.xpForNext) * 100);
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] border border-line bg-white px-5 py-3">
      <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-2xl font-bold" aria-hidden="true">
        {level.level}
      </span>
      <div className="flex min-w-48 flex-col gap-1">
        <span className="text-xl font-bold">
          레벨 {level.level} · {level.name}
        </span>
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-label="다음 레벨까지"
          aria-valuemin={0}
          aria-valuemax={level.xpForNext}
          aria-valuenow={level.xpIntoLevel}
        >
          <div className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-base text-ink-soft">
          다음 레벨까지 {level.xpForNext - level.xpIntoLevel}점
        </span>
      </div>
      <Link href="/rewards" className="ml-auto flex min-h-12 items-center gap-2 rounded-full border-2 border-data px-5 text-xl font-bold">
        <span aria-hidden="true">🪙</span> {available}점 · 보상 가게
      </Link>
    </div>
  );
}

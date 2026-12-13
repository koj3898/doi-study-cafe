"use client";

import { BigButton } from "@/components/ui/BigButton";
import { groupGained, signed } from "@/lib/rewards/labels";
import type { RewardSummary } from "@/lib/rewards/server";

/** 노드 완료 뒤: 이번에 받은 포인트, 레벨 업, 새 배지 */
export function RewardSummaryView({ summary, onDone }: { summary: RewardSummary; onDone: () => void }) {
  const levelUp = summary.levelAfter.level > summary.levelBefore.level;
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      {levelUp ? (
        <>
          <p className="animate-bounce text-7xl" aria-hidden="true">🌟</p>
          <h1 className="text-4xl font-bold">레벨 업! 레벨 {summary.levelAfter.level} · {summary.levelAfter.name}</h1>
        </>
      ) : (
        <h1 className="text-3xl font-bold">오늘도 잘했어!</h1>
      )}
      {summary.gained.length > 0 && (
        <section aria-label="받은 포인트" className="w-full max-w-md rounded-[var(--radius-card)] border border-line bg-white p-5 text-left">
          <p className="mb-3 text-center text-3xl font-bold">
            <span aria-hidden="true">🪙</span> {signed(summary.gainedTotal)}점
          </p>
          <ul className="flex flex-col gap-1 text-lg">
            {groupGained(summary.gained).map((g) => (
              <li key={g.kind} className="flex justify-between">
                <span>
                  {g.label}
                  {g.count > 1 ? ` ×${g.count}` : ""}
                </span>
                <span>{signed(g.points)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {summary.newBadges.length > 0 && (
        <section aria-label="새 배지" className="flex flex-wrap justify-center gap-4">
          {summary.newBadges.map((b) => (
            <div key={b.id} className="flex flex-col items-center gap-1 rounded-2xl bg-retry-soft px-5 py-3">
              <span className="text-5xl" aria-hidden="true">{b.emoji}</span>
              <span className="text-lg font-bold">새 배지: {b.title}</span>
            </div>
          ))}
        </section>
      )}
      <BigButton icon="🏠" onClick={onDone}>
        홈으로
      </BigButton>
    </main>
  );
}

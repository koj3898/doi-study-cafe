import Link from "next/link";
import type { ChallengeState } from "@/lib/learn/challenge-server";

/** 단원 도전 목록: 열림 여부, 내가 푼 수, 팀 합계 */
export function ChallengeList({ items }: { items: ((Pick<ChallengeState, "id" | "title" | "unit" | "badge" | "access" | "solved" | "problems" | "team"> | { id: string; title: string; pending: true; pendingReason?: string }) & { label?: string })[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((c) => "pending" in c ? (
        <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-line bg-white p-5">
          <span aria-hidden="true" className="text-5xl">🛠️</span>
          <div className="flex flex-1 flex-col gap-1">
            {c.label && <p className="text-lg font-semibold text-ink-soft">{c.label}</p>}
            <p className="text-xl font-bold">{c.title}</p>
            <p className="text-lg text-ink-soft">{c.pendingReason ?? "준비 중이에요."}</p>
          </div>
        </li>
      ) : (
        <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-line bg-white p-5">
          <span aria-hidden="true" className="text-5xl">{c.access.open ? c.badge.emoji : "🔒"}</span>
          <div className="flex flex-1 flex-col gap-1">
            {c.label && <p className="text-lg font-semibold text-ink-soft">{c.label}</p>}
            <p className="text-xl font-bold">{c.title}</p>
            {c.problems.length > 0 && <p className="text-lg">
              내가 푼 문제 {c.solved.length} / {c.problems.length}
              {c.team && <span className="ml-3 text-success">🤝 {c.team}</span>}
            </p>}
            {!c.access.open && c.access.reasons.map((r) => <p key={r} className="text-lg text-ink-soft">{r}</p>)}
          </div>
          {c.access.open && (
            <Link href={`/challenge/${c.id}`} className="flex min-h-14 items-center rounded-full bg-brand px-8 text-xl font-bold text-white">
              도전하기
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import type { IssueBundle, IssueState } from "@/lib/issues/monthly";
import { STALE_NOTE } from "@/lib/issues/monthly";

const STATE: Record<IssueState, { icon: string; label: string; cls: string }> = {
  new: { icon: "🗞️", label: "읽어 보기", cls: "border-line bg-white" },
  reading: { icon: "📖", label: "이어 하기", cls: "border-brand bg-retry-soft" },
  done: { icon: "✅", label: "생각을 다 썼어요", cls: "border-success bg-success-soft" },
};
const LEVEL = { elementary: "초등", middle: "중등" } as const;

/** 이달의 생각거리 (T198): 맨 위가 이번 달, 아래는 보관함 */
export function IssueBundles({ bundles }: { bundles: IssueBundle[] }) {
  if (bundles.length === 0) return <p className="text-xl">아직 생각거리가 없어요.</p>;
  return (
    <div className="flex flex-col gap-8">
      {bundles.map((b, i) => (
        <section key={b.month} aria-label={`${b.label} 생각거리`} data-testid={`issue-bundle-${b.month}`} className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold">{i === 0 ? `🌟 ${b.label} 이달의 생각거리` : `🗂️ ${b.label}`}</h2>
          {i === 1 && <p className="text-lg text-ink-soft">지난 생각거리 보관함이야. 다시 읽어 봐도 좋아.</p>}
          {b.stale && <p className="rounded-2xl bg-retry-soft px-4 py-3 text-lg">📅 {STALE_NOTE}</p>}
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {b.issues.map((it) => {
              const s = STATE[it.state];
              return (
                <li key={it.nodeId}>
                  <Link href={it.href} data-testid="issue-card" className={`flex min-h-24 items-center gap-4 rounded-[var(--radius-card)] border-4 p-4 shadow-sm active:scale-[0.99] ${s.cls}`}>
                    <span className="text-5xl" aria-hidden="true">
                      {s.icon}
                    </span>
                    <span className="flex flex-1 flex-col gap-1">
                      <span className="text-lg font-bold text-ink-soft">{LEVEL[it.level]}</span>
                      <span className="text-2xl font-bold">{it.title}</span>
                      <span className="text-lg text-ink-soft">{it.summary}</span>
                      <span className="text-lg font-bold">{s.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

import Link from "next/link";
import type { BookState, Shelf } from "@/lib/library/shelves";

const STATE: Record<BookState, { icon: string; label: string; cls: string }> = {
  new: { icon: "📕", label: "펼쳐 보기", cls: "border-line bg-white" },
  reading: { icon: "📖", label: "이어 읽기", cls: "border-brand bg-retry-soft" },
  done: { icon: "✅", label: "다 읽었어요", cls: "border-success bg-success-soft" },
};

/** 고전 서재 책장 (T197). 책을 누르면 그 작품의 학습 화면으로 간다 */
export function LibraryShelves({ shelves }: { shelves: Shelf[] }) {
  return (
    <div className="flex flex-col gap-8">
      {shelves.map((shelf) => (
        <section key={shelf.grade} aria-label={`${shelf.label} 책장`} data-testid={`shelf-${shelf.grade}`} className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold">
            📚 {shelf.label} 책장
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {shelf.books.map((b) => {
              const s = STATE[b.state];
              return (
                <li key={b.nodeId}>
                  <Link href={b.href} data-testid="library-book" className={`flex min-h-24 items-center gap-4 rounded-[var(--radius-card)] border-4 p-4 shadow-sm active:scale-[0.99] ${s.cls}`}>
                    <span className="text-5xl" aria-hidden="true">
                      {s.icon}
                    </span>
                    <span className="flex flex-1 flex-col gap-1">
                      <span className="text-2xl font-bold">{b.title}</span>
                      <span className="text-lg text-ink-soft">{b.summary}</span>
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

import Link from "next/link";
import { WRITING_DAYS, type Writing } from "@/lib/writing/writings";

const dateText = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(new Date(iso));

/** 보호자 "글 모아 보기" (T155): 아이가 쓴 긴 글을 최신순으로. 점수는 매기지 않는다 */
export function WritingListView({ nickname, writings, backHref = "/parent" }: { nickname: string; writings: Writing[]; backHref?: string }) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex-1 text-3xl font-bold">✍️ {nickname}의 글 모아 보기</h1>
        <Link href={backHref} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-5 text-lg font-semibold">
          ← 보호자 화면
        </Link>
      </div>
      <p className="text-lg text-ink-soft">
        최근 {WRITING_DAYS}일 동안 국어 생각 테마와 내 생각 쓰기에서 쓴 글이에요. 글에는 점수를 매기지 않아요. 아이가 스스로 점검한 항목도 함께 보여 드려요.
      </p>
      {writings.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-xl">아직 쓴 글이 없어요.</p>
      ) : (
        <ul className="flex flex-col gap-5" aria-label="쓴 글 목록">
          {writings.map((w, i) => (
            <li key={`${w.nodeId}-${w.createdAt}-${i}`} className="flex flex-col gap-3 rounded-[var(--radius-card)] border-2 border-line bg-white p-6">
              <div className="flex flex-wrap items-center gap-2 text-base text-ink-soft">
                <span>{dateText(w.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-ink">{w.nodeTitle}</span>
                <span className="rounded-full bg-paper px-3 py-1">{w.stageLabel}</span>
                <span className="ml-auto">{w.chars}자</span>
              </div>
              <p className="text-lg font-semibold">❓ {w.prompt}</p>
              <p className="whitespace-pre-wrap rounded-xl bg-paper p-4 text-xl leading-relaxed">{w.text}</p>
              {w.rubricTotal > 0 && (
                <div className="text-lg">
                  <p className="font-semibold">
                    스스로 점검 {w.checked.length} / {w.rubricTotal}
                  </p>
                  {w.checked.length > 0 && (
                    <ul className="mt-1 flex flex-col gap-1">
                      {w.checked.map((c) => (
                        <li key={c}>✅ {c}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

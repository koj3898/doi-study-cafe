"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useChildStore } from "@/components/learn/useChildStore";
import { ChildNav } from "@/components/nav/ChildNav";
import { BigButton } from "@/components/ui/BigButton";
import { ListenButton } from "@/components/ui/ListenButton";
import type { PracticeView } from "@/lib/learn/tools";
import { RetrySession, type RetryProblem } from "./RetrySession";

type Props = { view: Omit<PracticeView, "retry">; problems: RetryProblem[]; together?: boolean };

export function PracticeScreen({ view, problems, together = false }: Props) {
  const [mode, setMode] = useState<"list" | "retry" | "done">("list");
  const [solved, setSolved] = useState(0);
  const store = useChildStore();
  const router = useRouter();
  const empty = view.reviews.length === 0 && problems.length === 0;

  if (mode === "retry" && store) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">🔁 다시 도전</h1>
          <button type="button" onClick={() => setMode("list")} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
            ✕
          </button>
        </header>
        <RetrySession
          items={problems}
          store={store}
          onDone={(n) => {
            setSolved(n);
            setMode("done");
          }}
        />
      </main>
    );
  }

  if (mode === "done") {
    const msg = solved >= problems.length ? "다시 도전 완료! 다 해냈어!" : `${solved}문제를 해냈어! 나머지는 다음에 또 도전하자.`;
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
        <p className="text-6xl" aria-hidden="true">
          🎉
        </p>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{msg}</h1>
          <ListenButton text={msg} />
        </div>
        <BigButton icon="🏠" onClick={() => router.push("/")}>
          홈으로
        </BigButton>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-3">
        <h1 className="text-3xl font-bold">🔁 다시 풀기</h1>
        <ListenButton text="다시 풀기" />
      </header>

      {empty ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p className="text-2xl">지금은 다시 풀 문제가 없어요. 새 개념을 배워 볼까?</p>
          <BigButton icon="🏠" onClick={() => router.push("/")}>
            홈으로
          </BigButton>
        </section>
      ) : (
        <>
          <section className="flex flex-col gap-3" aria-label="오늘 복습">
            <h2 className="text-2xl font-bold">⏰ 오늘 복습</h2>
            {view.reviews.length === 0 ? (
              <p className="text-xl text-ink-soft">오늘은 복습할 개념이 없어요.</p>
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {view.reviews.map((r) => (
                  <li key={r.nodeId}>
                    <Link href={`/learn/${r.nodeId}`} className="flex min-h-24 flex-col gap-1 rounded-[var(--radius-card)] border-4 border-number bg-white p-5">
                      <span className="text-xl font-bold">{r.title}</span>
                      <span className="text-lg text-ink-soft">{r.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-3" aria-label="다시 도전할 문제">
            <h2 className="text-2xl font-bold">💪 다시 도전할 문제</h2>
            {problems.length === 0 ? (
              <p className="text-xl text-ink-soft">다시 도전할 문제가 없어요. 멋져!</p>
            ) : (
              <ul className="flex flex-wrap gap-3">
                {view.retryByNode.map((r) => (
                  <li key={r.nodeId} className="rounded-full bg-retry-soft px-5 py-2 text-xl">
                    {r.title} · {r.count}문제
                  </li>
                ))}
              </ul>
            )}
          </section>

          {problems.length > 0 && (
            <div className="mt-auto flex justify-center">
              <BigButton icon="💪" disabled={!store} onClick={() => setMode("retry")}>
                다시 도전
              </BigButton>
            </div>
          )}
        </>
      )}
      <ChildNav current="practice" together={together} />
    </main>
  );
}

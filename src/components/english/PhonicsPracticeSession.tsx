"use client";

import Link from "next/link";
import { useState } from "react";
import type { PracticeSubmit } from "@/app/actions/phonics";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Response } from "@/lib/engine/grade";
import type { PhonicsArea } from "@/lib/english/phonics";

type Props = {
  /** 정답을 뺀 영역 콘텐츠 */
  area: PhonicsArea;
  pass: number;
  submit: (responses: Record<string, Response | undefined>) => Promise<PracticeSubmit>;
  backHref?: string;
};

const blank = (r: Response) => (r.kind === "choice" && r.selected.length === 0) || (r.kind === "text" && r.value.trim() === "");

/**
 * 보충 카드 (T243): 설명과 예시 단어 듣기 → 연습 6문제 → 결과.
 * pass 개 이상 맞히면 "보충 끝", 아니면 "다시 해 볼까?"로 처음부터 다시 할 수 있다.
 */
function PracticeInner({ area, pass, submit, backHref = "/english/check" }: Props) {
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Extract<PracticeSubmit, { status: "done" }> | null>(null);
  const [failed, setFailed] = useState(false);

  const again = () => {
    setRound((n) => n + 1);
    setIdx(0);
    setResponses({});
    setDone(null);
  };

  if (done) {
    const r = done.result;
    const head = r.passed ? `${r.total}개 중 ${r.correct}개! 보충 끝이야.` : `${r.total}개 중 ${r.correct}개 맞혔어. 다시 해 볼까? ${pass}개를 맞히면 끝이야.`;
    const missed = done.review.filter((v) => !r.items.find((i) => i.id === v.id)?.correct);
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="practice-result">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">{r.passed ? "🎉" : "💪"}</span> {area.icon} {area.title}
        </h1>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-2xl">{head}</p>
          <ListenButton text={head} lang="ko" />
        </div>
        {missed.length > 0 && (
          <Card className="flex flex-col gap-3">
            <p className="text-xl font-semibold">이렇게 쓰는 거였어</p>
            <ul className="flex flex-col gap-2">
              {missed.map((m) => (
                <li key={m.id} className="flex items-center gap-3 text-xl">
                  <span className="rounded-xl bg-success-soft px-4 py-2 font-bold">{m.correctAnswer}</span>
                  <ListenButton text={area.practice.find((p) => p.id === m.id)?.audio ?? m.correctAnswer} lang="en" />
                </li>
              ))}
            </ul>
          </Card>
        )}
        <div className="mt-auto flex flex-wrap justify-center gap-4">
          {r.passed ? (
            <Link href={backHref} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
              <span aria-hidden="true">✅</span> 다음으로
            </Link>
          ) : (
            <BigButton icon="🔁" onClick={again}>
              다시 해 볼래
            </BigButton>
          )}
        </div>
      </main>
    );
  }

  if (!started) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">🧩</span> 보충 카드 · {area.icon} {area.title}
        </h1>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-xl leading-relaxed">{area.summary}</p>
            <ListenButton text={area.summary} />
          </div>
          <p className="text-lg text-ink-soft">단어를 눌러 소리를 들어 봐.</p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="examples">
            {area.examples.map((e) => (
              <li key={e.word} className="flex items-center gap-3 rounded-xl border-2 border-line bg-white px-4 py-2">
                <span className="flex-1 text-2xl font-bold" lang="en">
                  {e.word}
                </span>
                <span className="text-lg text-ink-soft">{e.meaning}</span>
                <ListenButton text={e.word} lang="en" />
              </li>
            ))}
          </ul>
        </Card>
        <div className="mt-auto flex justify-center">
          <BigButton icon="▶" onClick={() => setStarted(true)}>
            연습 시작
          </BigButton>
        </div>
      </main>
    );
  }

  const p = area.practice[idx];
  if (!p) return null;
  const answered = responses[p.id] !== undefined;
  const last = idx === area.practice.length - 1;
  const finish = async () => {
    setBusy(true);
    const r = await submit(responses).catch((): PracticeSubmit => ({ status: "locked" }));
    setBusy(false);
    if (r.status === "done") setDone(r);
    else setFailed(true);
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6">
      <header className="flex items-center gap-4">
        <p className="flex-1 text-2xl font-bold">
          <span aria-hidden="true">{area.icon}</span> {area.title}
        </p>
        <span className="text-xl" aria-label={`${area.practice.length}문제 중 ${idx + 1}번째`}>
          {idx + 1} / {area.practice.length}
        </span>
        <Link href={backHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ✕
        </Link>
      </header>
      <Card className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <p className="flex-1 text-xl font-medium">{p.prompt}</p>
          <ListenButton text={p.prompt} lang="ko" />
        </div>
        <AnswerInput key={`${round}-${p.id}`} problem={p} disabled={busy} onChange={(r) => setResponses((m) => ({ ...m, [p.id]: blank(r) ? undefined : r }))} />
        {failed && <p className="text-lg">지금은 저장할 수 없어. 잠시 뒤에 다시 해 볼까?</p>}
        <div className="mt-auto flex justify-end">
          {last ? (
            <BigButton icon="📮" disabled={busy || !answered} onClick={() => void finish()}>
              다 풀었어
            </BigButton>
          ) : (
            <BigButton icon="➡️" disabled={!answered} onClick={() => setIdx(idx + 1)}>
              다음 문제
            </BigButton>
          )}
        </div>
      </Card>
    </main>
  );
}

export function PhonicsPracticeSession(props: Props) {
  return (
    <ReadModeProvider subject="english">
      <PracticeInner {...props} />
    </ReadModeProvider>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import type { DailySubmit } from "@/app/actions/daily";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Problem, UnitTestProblem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import type { SpeakItem } from "@/lib/english/daily";

type Props = {
  day: string;
  /** 오늘의 단어 수 (단어·뜻은 정답이라 결과 화면에서 서버가 돌려준다) */
  wordCount: number;
  /** 정답을 뺀 단어 문제 */
  problems: UnitTestProblem[];
  speak: SpeakItem[];
  /** 익힌 영어 노드가 있는지 (없으면 시작 안내만) */
  ready: boolean;
  submit: (day: string, ids: string[], responses: Record<string, Response | undefined>) => Promise<DailySubmit>;
  exitHref: string;
};

type Phase = "intro" | "words" | "result" | "speak" | "end";

const blank = (r: Response) =>
  (r.kind === "choice" && r.selected.length === 0) || (r.kind === "text" && r.value.trim() === "") || (r.kind === "speak" && (r.tries < 1 || r.rating === null));

function ExitLink({ href }: { href: string }) {
  return (
    <Link href={href} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
      ✕
    </Link>
  );
}

/**
 * 오늘의 영어 5분 (T242): 시작 안내 → 단어 문제(듣고 뜻 고르기·받아쓰기) → 결과 → 따라 말하기 → 끝.
 * 단어 문제는 서버가 채점·저장하고, 따라 말하기는 저장하지 않는다(녹음은 기기 메모리에만).
 */
function DailyInner({ day, wordCount, problems, speak, ready, submit, exitHref }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<Extract<DailySubmit, { status: "done" }> | null>(null);
  const [speakIdx, setSpeakIdx] = useState(0);
  const [spoken, setSpoken] = useState<Record<string, boolean>>({});

  const afterWords = () => setPhase(speak.length > 0 ? "speak" : "end");

  if (!ready) {
    const msg = "영어 단원 개념을 하나 익히면 오늘의 영어 5분을 시작할 수 있어.";
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">📚</span> 오늘의 영어 5분
        </h1>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-2xl">{msg}</p>
          <ListenButton text={msg} lang="ko" />
        </div>
        <div className="mt-auto flex justify-center">
          <Link href={exitHref} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">🏠</span> 홈으로
          </Link>
        </div>
      </main>
    );
  }

  if (phase === "intro") {
    const msg =
      problems.length > 0
        ? `배운 단어 ${wordCount}개를 듣고 뜻을 고르고 써 본 다음, 문장 ${speak.length}개를 따라 말해 보자. 5분이면 돼.`
        : `오늘 다시 볼 단어는 없어. 문장 ${speak.length}개만 따라 말해 볼까?`;
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="daily-intro">
        <header className="flex items-center gap-4">
          <h1 className="flex-1 text-3xl font-bold">
            <span aria-hidden="true">📚</span> 오늘의 영어 5분
          </h1>
          <ExitLink href={exitHref} />
        </header>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-2xl leading-relaxed">{msg}</p>
            <ListenButton text={msg} lang="ko" />
          </div>
          <p className="text-lg text-ink-soft">맞힌 단어는 며칠 뒤에, 헷갈린 단어는 내일 다시 나와.</p>
        </Card>
        <div className="mt-auto flex justify-center">
          <BigButton icon="▶" onClick={() => (problems.length > 0 ? setPhase("words") : afterWords())}>
            시작
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "result" && done) {
    const r = done.result;
    const head = r.correct === r.total ? `${r.total}개 모두 맞혔어! 이제 따라 말하기야.` : `${r.total}개 중 ${r.correct}개 맞혔어. 헷갈린 단어는 내일 다시 나와.`;
    const missed = done.review.filter((v) => !r.items.find((i) => i.id === v.id)?.correct);
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="daily-result">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">{r.correct === r.total ? "🎉" : "💪"}</span> 단어 복습
        </h1>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-2xl">{head}</p>
          <ListenButton text={head} lang="ko" />
        </div>
        {missed.length > 0 && (
          <Card className="flex flex-col gap-3">
            <p className="text-xl font-semibold">다시 한번 들어 볼까?</p>
            <ul className="flex flex-col gap-2">
              {missed.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 text-xl">
                  <span className="rounded-xl bg-success-soft px-4 py-2 font-bold" lang="en">
                    {m.word || m.correctAnswer}
                  </span>
                  <span className="text-lg">{m.meaning}</span>
                  <ListenButton text={m.audio || m.word} lang="en" />
                </li>
              ))}
            </ul>
          </Card>
        )}
        <div className="mt-auto flex justify-center">
          <BigButton icon={speak.length > 0 ? "🗣️" : "✅"} onClick={afterWords}>
            {speak.length > 0 ? "따라 말하기" : "다음으로"}
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "speak") {
    const item = speak[speakIdx];
    if (!item) return null;
    const problem: Problem = { id: item.id, type: "speak", prompt: "듣고 따라 말해 봐.", answer: { kind: "speak", text: item.text } };
    const last = speakIdx === speak.length - 1;
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6" data-testid="daily-speak">
        <header className="flex items-center gap-4">
          <p className="flex-1 text-2xl font-bold">
            <span aria-hidden="true">🗣️</span> 따라 말하기
          </p>
          <span className="text-xl" aria-label={`${speak.length}문장 중 ${speakIdx + 1}번째`}>
            {speakIdx + 1} / {speak.length}
          </span>
          <ExitLink href={exitHref} />
        </header>
        <Card className="flex flex-col gap-5">
          <p className="text-2xl font-bold" lang="en">
            {item.text}
          </p>
          <AnswerInput key={item.id} problem={problem} disabled={false} onChange={(r) => setSpoken((m) => ({ ...m, [item.id]: !blank(r) }))} />
          <div className="mt-auto flex justify-end">
            <BigButton icon={last ? "✅" : "➡️"} disabled={!spoken[item.id]} onClick={() => (last ? setPhase("end") : setSpeakIdx(speakIdx + 1))}>
              {last ? "다 했어" : "다음 문장"}
            </BigButton>
          </div>
        </Card>
      </main>
    );
  }

  if (phase === "end") {
    const msg = "오늘의 영어 5분 끝! 내일 또 만나.";
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="daily-end">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">🌟</span> {msg}
        </h1>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-xl">단어는 쓸수록 오래 기억나. 오늘 배운 문장을 가족에게도 말해 볼까?</p>
          <ListenButton text={msg} lang="ko" />
        </div>
        <div className="mt-auto flex justify-center">
          <Link href={exitHref} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">🏠</span> 홈으로
          </Link>
        </div>
      </main>
    );
  }

  // 단어 문제
  const p = problems[idx];
  if (!p) return null;
  const answered = responses[p.id] !== undefined;
  const last = idx === problems.length - 1;
  const finish = async () => {
    setBusy(true);
    setFailed(false);
    const r = await submit(
      day,
      problems.map((x) => x.id),
      responses,
    ).catch((): DailySubmit => ({ status: "locked" }));
    setBusy(false);
    if (r.status === "done") {
      setDone(r);
      setPhase("result");
    } else setFailed(true);
  };
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6" data-testid="daily-words">
      <header className="flex items-center gap-4">
        <p className="flex-1 text-2xl font-bold">
          <span aria-hidden="true">📚</span> 단어 복습
        </p>
        <span className="text-xl" aria-label={`${problems.length}문제 중 ${idx + 1}번째`}>
          {idx + 1} / {problems.length}
        </span>
        <ExitLink href={exitHref} />
      </header>
      <Card className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <p className="flex-1 text-xl font-medium">{p.prompt}</p>
          <ListenButton text={p.prompt} lang="ko" />
        </div>
        <AnswerInput key={p.id} problem={p} disabled={busy} onChange={(r) => setResponses((m) => ({ ...m, [p.id]: blank(r) ? undefined : r }))} />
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

export function DailySession(props: Props) {
  return (
    <ReadModeProvider subject="english">
      <DailyInner {...props} />
    </ReadModeProvider>
  );
}

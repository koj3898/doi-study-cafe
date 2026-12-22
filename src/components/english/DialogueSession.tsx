"use client";

import Link from "next/link";
import { useState } from "react";
import { SpeakAnswer } from "@/components/speech/SpeakAnswer";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Dialogue } from "@/lib/english/dialogue";
import type { Response } from "@/lib/engine/grade";

type Props = { dialogue: Dialogue; choices: Dialogue[]; baseHref?: string; exitHref?: string };

export function DialogueSession({ dialogue, choices, baseHref = "/english/dialogue?id=", exitHref = "/?subject=english" }: Props) {
  const [started, setStarted] = useState(false);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(false);
  const [spoken, setSpoken] = useState<Response | null>(null);
  const current = dialogue.turns[turn];

  if (!started) {
    const intro = "상대의 말을 듣고, 이 상황에 가장 자연스러운 영어 답을 골라 보자. 마지막에는 오늘의 한 문장을 직접 따라 말해 봐.";
    return (
      <ReadModeProvider subject="english">
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="dialogue-intro">
          <header className="flex items-center gap-4"><h1 className="flex-1 text-3xl font-bold">{dialogue.emoji} 상황 영어 대화</h1><Link href={exitHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</Link></header>
          <Card className="flex flex-col gap-4">
            <div className="flex items-start gap-3"><p className="flex-1 text-2xl leading-relaxed">{intro}</p><ListenButton text={intro} /></div>
            <h2 className="text-3xl font-bold">{dialogue.title}</h2>
            <p className="text-xl"><span aria-hidden="true">📍</span> <span lang="en">{dialogue.place}</span></p>
          </Card>
          <nav aria-label="다른 상황 고르기" className="flex flex-wrap gap-3">
            {choices.map((d) => d.id === dialogue.id ? <span key={d.id} aria-current="true" className="flex min-h-12 items-center rounded-full bg-brand px-5 text-lg font-bold text-white">{d.emoji} {d.title}</span> : <Link key={d.id} href={`${baseHref}${d.id}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-5 text-lg">{d.emoji} {d.title}</Link>)}
          </nav>
          <div className="mt-auto flex justify-center"><BigButton icon="▶" onClick={() => setStarted(true)}>대화 시작</BigButton></div>
        </main>
      </ReadModeProvider>
    );
  }

  if (!current) {
    return (
      <ReadModeProvider subject="english">
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="dialogue-speaking">
          <h1 className="text-3xl font-bold">🎉 대화를 끝까지 이어 갔어!</h1>
          <Card className="flex flex-col gap-5"><h2 className="text-2xl font-bold">오늘의 한 문장</h2><p className="text-3xl font-semibold leading-relaxed" lang="en">{dialogue.speak}</p><SpeakAnswer text={dialogue.speak} disabled={false} onChange={setSpoken} /></Card>
          <div className="mt-auto flex flex-wrap justify-center gap-3">
            <Link href={`${baseHref}${choices.find((d) => d.id !== dialogue.id)?.id ?? dialogue.id}`} className="flex min-h-16 items-center rounded-full border-2 border-brand bg-white px-8 text-xl font-bold">다른 상황</Link>
            <Link href={exitHref} aria-disabled={!spoken} className={`flex min-h-16 items-center rounded-full px-8 text-xl font-bold text-white ${spoken ? "bg-brand" : "pointer-events-none bg-line"}`}>영어 홈</Link>
          </div>
        </main>
      </ReadModeProvider>
    );
  }

  const choose = (index: number) => {
    setPicked(index);
    setCorrect(index === current.correct);
  };
  const next = () => {
    setTurn((n) => n + 1);
    setPicked(null);
    setCorrect(false);
  };

  return (
    <ReadModeProvider subject="english">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6" data-testid="dialogue-turn">
        <header className="flex items-center gap-4"><h1 className="flex-1 text-2xl font-bold">{dialogue.emoji} {dialogue.title}</h1><span className="text-xl">{turn + 1} / {dialogue.turns.length}</span><Link href={exitHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</Link></header>
        <Card className="flex flex-col gap-4 border-2 border-brand bg-retry-soft">
          <p className="text-lg text-ink-soft">상대방</p>
          <div className="flex items-start gap-3"><p className="flex-1 text-3xl leading-relaxed" lang="en">{current.partner}</p><ListenButton text={current.partner} lang="en" /></div>
        </Card>
        <div className="flex items-start gap-3"><p className="flex-1 text-xl font-semibold">{current.prompt}</p><ListenButton text={current.prompt} /></div>
        <ul className="flex flex-col gap-3" aria-label="답 고르기">
          {current.options.map((option, i) => (
            <li key={option} className="flex items-stretch gap-2">
              <button type="button" aria-pressed={picked === i} onClick={() => choose(i)} className={`min-h-16 flex-1 rounded-2xl border-2 px-5 text-left text-xl ${picked === i ? "border-brand bg-retry-soft" : "border-line bg-white"}`} lang="en">{option}</button>
              <ListenButton text={option} lang="en" />
            </li>
          ))}
        </ul>
        {picked !== null && !correct && <p className="rounded-xl bg-paper p-4 text-xl">💡 상황과 어울리는 말을 다시 골라 볼까? 영어 문장을 들어 봐도 좋아.</p>}
        {correct && <Card className="flex items-start gap-3 border-2 border-success bg-success-soft"><div className="flex-1"><p className="text-xl font-bold">자연스러운 대답이야!</p><p className="mt-2 text-2xl" lang="en">{current.reply}</p></div><ListenButton text={current.reply} lang="en" /></Card>}
        <div className="mt-auto flex justify-end"><BigButton icon="➡️" disabled={!correct} onClick={next}>{turn + 1 === dialogue.turns.length ? "따라 말하기" : "다음 대화"}</BigButton></div>
      </main>
    </ReadModeProvider>
  );
}

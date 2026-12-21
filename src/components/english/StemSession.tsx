"use client";

import Link from "next/link";
import { useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { StemLesson, StemSubject } from "@/lib/english/stem";
import { STORY_LEVEL_LABEL, STORY_LEVELS, type StoryLevel } from "@/lib/english/story";

type Props = { lesson: StemLesson; lessons: StemLesson[]; level: StoryLevel; levelHrefBase?: string; lessonHrefBase?: string; exitHref?: string };
const SUBJECT: Record<StemSubject, { icon: string; label: string }> = { math: { icon: "🔢", label: "수학" }, science: { icon: "🔬", label: "과학" } };

export function StemSession({ lesson, lessons, level, levelHrefBase = "/english/stem?level=", lessonHrefBase = "/english/stem?level=", exitHref = "/?subject=english" }: Props) {
  const [phase, setPhase] = useState<"learn" | "question" | "done">("learn");
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === lesson.correct;

  return (
    <ReadModeProvider subject="english">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="stem-session">
        <header className="flex items-center gap-4"><h1 className="flex-1 text-3xl font-bold">🧪 수학·과학을 영어로</h1><Link href={exitHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</Link></header>
        <nav aria-label="학년 고르기" className="flex flex-wrap gap-2">{STORY_LEVELS.map((item) => item === level ? <span key={item} aria-current="page" className="flex min-h-12 items-center rounded-full bg-brand px-5 text-lg font-bold text-white">{STORY_LEVEL_LABEL[item]}</span> : <Link key={item} href={`${levelHrefBase}${item}&subject=${lesson.subject}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-5 text-lg">{STORY_LEVEL_LABEL[item]}</Link>)}</nav>
        <nav aria-label="수학 또는 과학 고르기" className="grid grid-cols-2 gap-3">{lessons.map((item) => item.id === lesson.id ? <span key={item.id} aria-current="page" className="flex min-h-14 items-center justify-center rounded-2xl bg-brand px-5 text-xl font-bold text-white">{SUBJECT[item.subject].icon} {SUBJECT[item.subject].label}</span> : <Link key={item.id} href={`${lessonHrefBase}${level}&subject=${item.subject}`} className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-5 text-xl font-bold">{SUBJECT[item.subject].icon} {SUBJECT[item.subject].label}</Link>)}</nav>

        {phase === "learn" && <>
          <Card className="flex flex-col gap-4"><p className="text-lg text-ink-soft">{SUBJECT[lesson.subject].icon} {lesson.titleKo}</p><div className="flex items-start gap-3"><h2 className="flex-1 text-3xl font-bold" lang="en">{lesson.title}</h2><ListenButton text={lesson.title} lang="en" /></div>
            <ul className="grid gap-3 sm:grid-cols-3">{lesson.terms.map((term) => <li key={term.word} className="flex min-h-24 items-center gap-2 rounded-xl bg-paper p-3"><div className="flex-1"><p className="text-xl font-bold" lang="en">{term.word}</p><p className="mt-1 text-lg">{term.meaning}</p></div><ListenButton text={term.word} lang="en" /></li>)}</ul>
          </Card>
          <Card className="flex items-start gap-3"><p className="flex-1 text-2xl leading-relaxed" lang="en">{lesson.text}</p><ListenButton text={lesson.text} lang="en" /></Card>
          <div className="mt-auto flex justify-center"><BigButton icon="🧩" onClick={() => setPhase("question")}>한 문제 확인하기</BigButton></div>
        </>}

        {phase === "question" && <>
          <Card className="flex items-start gap-3"><h2 className="flex-1 text-2xl font-bold leading-relaxed" lang="en">{lesson.question}</h2><ListenButton text={lesson.question} lang="en" /></Card>
          <ul className="flex flex-col gap-3" aria-label="답 고르기">{lesson.options.map((option, index) => <li key={option} className="flex items-stretch gap-2"><button type="button" aria-pressed={picked === index} onClick={() => setPicked(index)} className={`min-h-16 flex-1 rounded-2xl border-2 px-5 text-left text-xl ${picked === index ? "border-brand bg-retry-soft" : "border-line bg-white"}`} lang="en">{option}</button><ListenButton text={option} lang="en" /></li>)}</ul>
          {picked !== null && !correct && <p className="rounded-xl bg-paper p-4 text-xl">💡 영어 설명과 용어를 다시 듣고 골라 볼까?</p>}
          {correct && <Card className="flex items-start gap-3 border-2 border-success bg-success-soft"><div className="flex-1"><p className="text-xl font-bold">개념을 영어로도 잘 찾았어!</p><p className="mt-2 text-xl" lang="en">{lesson.explanation}</p></div><ListenButton text={lesson.explanation} lang="en" /></Card>}
          <div className="mt-auto flex justify-end"><BigButton icon="➡️" disabled={!correct} onClick={() => setPhase("done")}>마무리</BigButton></div>
        </>}

        {phase === "done" && <Card className="flex flex-col items-center gap-5 text-center" data-testid="stem-complete"><div className="text-6xl" aria-hidden="true">🌟</div><h2 className="text-3xl font-bold">{lesson.titleKo}을 영어로 만났어!</h2><p className="text-xl">점수나 기록 없이, 이미 아는 개념을 영어로 한 번 더 익혔어.</p><div className="flex flex-wrap justify-center gap-3">{lessons.filter((item) => item.id !== lesson.id).map((item) => <Link key={item.id} href={`${lessonHrefBase}${level}&subject=${item.subject}`} className="flex min-h-14 items-center rounded-full border-2 border-brand bg-white px-7 text-xl font-bold">{SUBJECT[item.subject].icon} {SUBJECT[item.subject].label}도 보기</Link>)}<Link href={exitHref} className="flex min-h-14 items-center rounded-full bg-brand px-7 text-xl font-bold text-white">영어 홈으로</Link></div></Card>}
      </main>
    </ReadModeProvider>
  );
}

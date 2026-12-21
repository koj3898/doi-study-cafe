"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { appendDiaryWord, diaryReady, diaryWords, type DiaryPrompt } from "@/lib/english/diary";
import { STORY_LEVEL_LABEL, STORY_LEVELS, type StoryLevel } from "@/lib/english/story";
import { hasLocalVoice, speakLocalParts, stopSpeaking } from "@/lib/speech/speak";

type Props = { prompt: DiaryPrompt; level: StoryLevel; levelHrefBase?: string; exitHref?: string };

export function DiarySession({ prompt, level, levelHrefBase = "/english/diary?level=", exitHref = "/?subject=english" }: Props) {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const count = diaryWords(text).length;
  const ready = diaryReady(text, prompt);
  const capital = /^[A-Z]/.test(text.trim());
  const punctuation = /[.!?]$/.test(text.trim());

  return (
    <ReadModeProvider subject="english">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="diary-session">
        <header className="flex items-center gap-4">
          <h1 className="flex-1 text-3xl font-bold">✍️ 한 줄 영어 일기</h1>
          <Link href={exitHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</Link>
        </header>
        <nav aria-label="학년별 쓰기 도움" className="flex flex-wrap gap-2">
          {STORY_LEVELS.map((item) => item === level ? <span key={item} aria-current="page" className="flex min-h-12 items-center rounded-full bg-brand px-5 text-lg font-bold text-white">{STORY_LEVEL_LABEL[item]}</span> : <Link key={item} href={`${levelHrefBase}${item}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-5 text-lg">{STORY_LEVEL_LABEL[item]}</Link>)}
        </nav>
        <aside className="rounded-xl bg-retry-soft p-4 text-lg leading-relaxed">🔒 전체 이름, 학교, 주소, 사진, 연락처는 쓰지 마세요. 쓴 문장은 이 화면에만 있고 서버·AI·외부로 보내거나 저장하지 않아요.</aside>
        <Card className="flex flex-col gap-4">
          <p className="text-lg text-ink-soft">오늘의 질문 · {STORY_LEVEL_LABEL[level]}</p>
          <div className="flex items-start gap-3"><div className="flex-1"><h2 className="text-3xl font-bold leading-relaxed" lang="en">{prompt.question}</h2><p className="mt-2 text-xl">{prompt.questionKo}</p></div><ListenButton text={prompt.question} lang="en" /></div>
          <div className="flex items-start gap-3 rounded-xl bg-paper p-4"><p className="flex-1 text-xl" lang="en">문장 틀: <strong>{prompt.frame}</strong></p><ListenButton text={prompt.frame.replaceAll("___", "something")} lang="en" /></div>
          <ul className="flex flex-wrap gap-2" aria-label="낱말 도움">
            {prompt.words.map((word) => <li key={word} className="flex items-center gap-1"><button type="button" disabled={appendDiaryWord(text, word) === text} onClick={() => setText((value) => appendDiaryWord(value, word))} className="flex min-h-12 items-center gap-2 rounded-full border-2 border-line bg-white px-4 text-lg disabled:opacity-50" lang="en"><span>{word}</span><span aria-hidden="true">＋</span></button><ListenButton text={word} lang="en" /></li>)}
          </ul>
        </Card>
        {!done ? (
          <Card className="flex flex-col gap-4">
            <label htmlFor="english-diary" className="text-2xl font-bold">오늘의 한 줄</label>
            <textarea id="english-diary" value={text} onChange={(event) => setText(event.target.value.slice(0, 200))} rows={4} maxLength={200} lang="en" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="w-full rounded-2xl border-2 border-line p-4 text-2xl leading-relaxed" placeholder={prompt.frame} />
            <div className="flex flex-wrap justify-between gap-2 text-lg text-ink-soft"><span>{prompt.minWords}낱말부터 · 점수를 매기지 않아요.</span><span>{count}낱말 · {[...text].length} / 200자</span></div>
            <div className="flex justify-center"><BigButton icon="🔎" disabled={!ready} onClick={() => setDone(true)}>내 문장 살펴보기</BigButton></div>
          </Card>
        ) : (
          <Card className="flex flex-col gap-5 border-2 border-success bg-success-soft" data-testid="diary-review">
            <h2 className="text-2xl font-bold">내가 쓴 오늘의 영어</h2>
            <div className="flex items-start gap-3"><p className="flex-1 whitespace-pre-wrap text-3xl leading-relaxed" lang="en">{text}</p><LocalDiaryListen text={text} /></div>
            <ul className="space-y-2 text-xl"><li>{capital ? "✓" : "○"} 첫 글자를 큰 글자로 살펴봤어요.</li><li>{punctuation ? "✓" : "○"} 문장 끝 표시를 살펴봤어요.</li></ul>
            <p className="text-lg">점수 대신 기기 내장 영어 음성이 있으면 내 문장을 듣고 천천히 고쳐 봐도 좋아요.</p>
            <div className="flex flex-wrap justify-center gap-3"><button type="button" onClick={() => setDone(false)} className="min-h-14 rounded-full border-2 border-brand bg-white px-7 text-xl font-bold">다시 다듬기</button><button type="button" onClick={() => { setText(""); setDone(false); }} className="min-h-14 rounded-full bg-brand px-7 text-xl font-bold text-white">새로 쓰기</button></div>
          </Card>
        )}
      </main>
    </ReadModeProvider>
  );
}

function LocalDiaryListen({ text }: { text: string }) {
  const [available, setAvailable] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const refresh = () => setAvailable(hasLocalVoice("en"));
    refresh();
    synth.addEventListener?.("voiceschanged", refresh);
    return () => {
      synth.removeEventListener?.("voiceschanged", refresh);
      stopSpeaking();
    };
  }, []);

  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (speakLocalParts([{ lang: "en", text }], { onEnd: () => setSpeaking(false) })) setSpeaking(true);
  };

  return <button type="button" disabled={!available} onClick={toggle} aria-label={available ? (speaking ? "내 문장 읽기 멈추기" : "기기 음성으로 내 문장 듣기") : "기기 내장 영어 음성 없음"} className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line bg-white text-2xl disabled:opacity-50"><span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span></button>;
}

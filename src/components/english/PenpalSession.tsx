"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PenpalSubmit } from "@/app/actions/penpal";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Penpal, PenpalSaved } from "@/lib/english/penpal";

export function PenpalSession({ pal, pals, letterIndex, saved, submit }: { pal: Penpal; pals: Penpal[]; letterIndex: number; saved: PenpalSaved[]; submit: (pal: string, letter: number, text: string) => Promise<PenpalSubmit> }) {
  const [text, setText] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  const letter = pal.letters[letterIndex];
  const done = saved.filter((s) => s.pal === pal.id).length;

  const send = async () => {
    setBusy(true);
    setError(false);
    const result = await submit(pal.id, letterIndex, text).catch(() => ({ status: "locked" as const }));
    setBusy(false);
    if (result.status === "done") setReply(result.reply);
    else setError(true);
  };

  if (!letter) {
    return (
      <ReadModeProvider subject="english">
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center" data-testid="penpal-complete">
          <div className="text-7xl" aria-hidden="true">💌</div>
          <h1 className="text-3xl font-bold">{pal.name}와 편지 세 편을 주고받았어!</h1>
          <p className="text-xl">배운 영어로 생각을 전했어. 다른 이야기 속 친구도 만나 볼까?</p>
          <nav aria-label="다른 가상 펜팔" className="flex flex-wrap justify-center gap-3">
            {pals.filter((p) => p.id !== pal.id).map((p) => (
              <Link key={p.id} href={`/english/penpal?pal=${p.id}`} className="flex min-h-14 items-center gap-2 rounded-full border-2 border-line bg-white px-5 text-xl font-semibold">
                <span aria-hidden="true">{p.emoji}</span> {p.name} · {p.level.toUpperCase()}
              </Link>
            ))}
          </nav>
          <Link href="/?subject=english" className="flex min-h-14 items-center rounded-full bg-brand px-8 text-xl font-bold text-white">영어 홈으로</Link>
        </main>
      </ReadModeProvider>
    );
  }

  return (
    <ReadModeProvider subject="english">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
        <header className="flex items-center gap-4">
          <h1 className="flex-1 text-3xl font-bold">{pal.emoji} 가상 펜팔 {pal.name}</h1>
          <Link href="/?subject=english" aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</Link>
        </header>
        <p className="text-lg text-ink-soft">실제 사람이 아닌, 미리 쓰인 이야기 속 친구예요. 편지는 밖으로 전송되지 않아요. {done} / {pal.letters.length}편 보냄</p>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-lg text-ink-soft">From {pal.name} · {pal.place}</p>
              <h2 className="mt-1 text-2xl font-bold" lang="en">{letter.title}</h2>
            </div>
            <ListenButton text={`${letter.from} ${letter.text}`} lang="en" />
          </div>
          <p className="whitespace-pre-wrap text-2xl leading-relaxed" lang="en">{letter.from}</p>
          <p className="rounded-xl bg-paper p-4 text-xl leading-relaxed" lang="en">{letter.text}</p>
        </Card>
        {reply ? (
          <Card className="flex flex-col gap-3 border-2 border-success bg-success-soft" data-testid="penpal-reply">
            <h2 className="text-2xl font-bold">💌 {pal.name}의 답장</h2>
            <div className="flex items-start gap-3"><p className="flex-1 text-2xl leading-relaxed" lang="en">{reply}</p><ListenButton text={reply} lang="en" /></div>
            <button type="button" onClick={() => router.refresh()} className="mt-2 flex min-h-14 items-center justify-center rounded-full bg-brand px-7 text-xl font-bold text-white">다음 편지 보기</button>
          </Card>
        ) : (
          <Card className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">✍️ My letter</h2>
            <div className="flex items-start gap-3"><p className="flex-1 text-xl font-semibold" lang="en">{letter.prompt}</p><ListenButton text={letter.prompt} lang="en" /></div>
            <ul className="flex flex-wrap gap-2" aria-label="문장 시작 도움">
              {letter.starters.map((s) => <li key={s}><button type="button" onClick={() => setText((v) => `${v}${v ? "\n" : ""}${s}`)} className="min-h-12 rounded-full border-2 border-line bg-white px-4 text-lg" lang="en">{s}</button></li>)}
            </ul>
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={800} rows={7} lang="en" aria-label="영어 편지" className="w-full rounded-2xl border-2 border-line p-4 text-xl leading-relaxed" placeholder="Write 2 or more sentences." />
            <div className="flex flex-wrap justify-between gap-2 text-lg text-ink-soft">
              <span>20~800자 · 점수를 매기지 않아요.</span><span>{[...text].length} / 800</span>
            </div>
            <aside className="rounded-xl bg-retry-soft p-4 text-lg">🔒 전체 이름, 학교, 주소, 사진, 연락처는 쓰지 마세요. 별명과 상상 속 장소를 써도 좋아요.</aside>
            {error && <p className="text-lg">20자 이상 썼는지 확인하고 다시 보내 볼까?</p>}
            <div className="flex justify-center"><BigButton icon="💌" disabled={busy || [...text.trim()].length < 20} onClick={send}>편지 보내기</BigButton></div>
          </Card>
        )}
      </main>
    </ReadModeProvider>
  );
}

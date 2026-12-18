"use client";

import Link from "next/link";
import { useState } from "react";
import type { StorySubmit } from "@/app/actions/story";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { EnglishAudio } from "@/components/speech/ProblemAudio";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Response } from "@/lib/engine/grade";
import { STORY_LEVEL_LABEL, STORY_LEVELS, type Story, type StoryLevel, type StoryResult } from "@/lib/english/story";

type Props = {
  day: string;
  /** 정답을 뺀 오늘의 이야기 */
  story: Story;
  level: StoryLevel;
  /** 다른 학년 이야기로 가는 주소 앞부분 (뒤에 학년을 붙인다. 예: /english/story?level=) */
  levelHrefBase: string;
  submit: (day: string, storyId: string, response: Response | undefined) => Promise<StorySubmit>;
  exitHref: string;
};

type Phase = "intro" | "listen" | "read" | "question" | "result";

function ExitLink({ href }: { href: string }) {
  return (
    <Link href={href} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
      ✕
    </Link>
  );
}

function Title({ story, icon = "🎧" }: { story: Story; icon?: string }) {
  return (
    <h1 className="flex-1 text-3xl font-bold">
      <span aria-hidden="true">{icon}</span> <span lang="en">{story.title}</span>
      <span className="ml-3 text-xl font-normal text-ink-soft">{story.titleKo}</span>
    </h1>
  );
}

/** 이야기 글과 단어 상자 */
function StoryText({ story }: { story: Story }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3" lang="en" data-testid="story-text">
        {story.text.split("\n").map((line, i) => (
          <p key={i} className="text-2xl leading-relaxed">
            {line}
          </p>
        ))}
      </div>
      {story.glossary.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="단어 상자">
          {story.glossary.map((g) => (
            <li key={g.word} className="flex items-center gap-2 rounded-xl bg-paper px-4 py-2 text-lg">
              <span className="font-bold" lang="en">
                {g.word}
              </span>
              <span>{g.meaning}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * 매일 3분 영어 이야기 (T249): 시작 → ① 글자 없이 듣기 → ② 글자 보며 듣기 → 한 문제 → 결과.
 * 문제는 서버가 채점 엔진으로 채점하고 그날 처음 낸 답만 저장한다. 남은 시간 표시나 빨간 X 는 없다.
 */
function StoryInner({ day, story, level, levelHrefBase, submit, exitHref }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [response, setResponse] = useState<Response | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<StoryResult | null>(null);

  if (phase === "intro") {
    const msg = "짧은 영어 이야기를 두 번 들어 보자. 처음에는 글자 없이 소리만, 두 번째는 글자를 보면서. 다 들으면 한 문제만 풀면 돼.";
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="story-intro">
        <header className="flex items-center gap-4">
          <h1 className="flex-1 text-3xl font-bold">
            <span aria-hidden="true">🎧</span> 매일 3분 영어 이야기
          </h1>
          <ExitLink href={exitHref} />
        </header>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-2xl leading-relaxed">{msg}</p>
            <ListenButton text={msg} lang="ko" />
          </div>
          <p className="text-xl">
            오늘의 이야기: <span className="font-bold" lang="en">{story.title}</span> ({story.titleKo})
          </p>
        </Card>
        <nav className="flex flex-wrap items-center gap-2" aria-label="이야기 학년">
          <span className="text-lg text-ink-soft">다른 학년 이야기:</span>
          {STORY_LEVELS.map((l) =>
            l === level ? (
              <span key={l} aria-current="true" className="flex min-h-12 min-w-16 items-center justify-center rounded-full bg-brand px-4 text-lg font-bold text-white">
                {STORY_LEVEL_LABEL[l]}
              </span>
            ) : (
              <Link key={l} href={`${levelHrefBase}${l}`} className="flex min-h-12 min-w-16 items-center justify-center rounded-full border-2 border-line bg-white px-4 text-lg">
                {STORY_LEVEL_LABEL[l]}
              </Link>
            ),
          )}
        </nav>
        <div className="mt-auto flex justify-center">
          <BigButton icon="▶" onClick={() => setPhase("listen")}>
            시작
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "listen") {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="story-listen">
        <header className="flex items-center gap-4">
          <Title story={story} />
          <ExitLink href={exitHref} />
        </header>
        <p className="text-xl">① 글자 없이 소리만 들어 봐. 다 몰라도 괜찮아. 어떤 이야기인지 짐작해 보자.</p>
        <EnglishAudio text={story.text} hidden label="🎧 첫 번째 듣기" />
        <div className="mt-auto flex justify-center">
          <BigButton icon="👀" onClick={() => setPhase("read")}>
            글자 보며 듣기
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "read") {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="story-read">
        <header className="flex items-center gap-4">
          <Title story={story} />
          <ExitLink href={exitHref} />
        </header>
        <p className="text-xl">② 이번에는 글자를 보면서 들어 봐. 모르는 단어는 아래 단어 상자에 있어.</p>
        <EnglishAudio text={story.text} hidden label="🎧 두 번째 듣기" />
        <Card>
          <StoryText story={story} />
        </Card>
        <div className="mt-auto flex justify-center">
          <BigButton icon="✏️" onClick={() => setPhase("question")}>
            문제 풀기
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "question") {
    const send = async () => {
      setBusy(true);
      setFailed(false);
      try {
        const res = await submit(day, story.id, response);
        if (res.status === "done") {
          setResult(res.result);
          setPhase("result");
        } else setFailed(true);
      } catch {
        setFailed(true);
      } finally {
        setBusy(false);
      }
    };
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="story-question">
        <header className="flex items-center gap-4">
          <Title story={story} icon="✏️" />
          <ExitLink href={exitHref} />
        </header>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-2xl font-semibold" lang="en">
              {story.question.prompt}
            </p>
            <ListenButton text={story.question.prompt} lang="en" />
          </div>
          <AnswerInput problem={story.question} disabled={busy} onChange={setResponse} />
          {failed && <p className="text-lg">지금은 답을 보내지 못했어. 잠시 뒤에 다시 눌러 볼까?</p>}
        </Card>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              // 다시 돌아오면 보기를 새로 고르게 한다 (보기 칸이 처음 모습으로 돌아오므로 고른 답도 비운다)
              setResponse(undefined);
              setPhase("read");
            }}
            className="min-h-16 rounded-full border-2 border-line bg-white px-8 text-xl">
            <span aria-hidden="true">📖</span> 이야기 다시 보기
          </button>
          <BigButton icon="✅" disabled={busy || response === undefined || (response.kind === "choice" && response.selected.length === 0)} onClick={send}>
            다 풀었어
          </BigButton>
        </div>
      </main>
    );
  }

  const r = result!;
  const head = r.correct ? "맞았어! 오늘의 이야기를 끝까지 들었어." : "아깝다! 정답을 같이 볼까? 이야기를 한 번 더 들어 봐도 좋아.";
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="story-result">
      <h1 className="text-3xl font-bold">
        <span aria-hidden="true">{r.correct ? "🎉" : "💪"}</span> 오늘의 이야기 끝
      </h1>
      <div className="flex items-start gap-3">
        <p className="flex-1 text-2xl">{head}</p>
        <ListenButton text={head} lang="ko" />
      </div>
      <Card className="flex flex-col gap-3">
        <p className="text-xl">
          정답: <span className="rounded-xl bg-success-soft px-3 py-1 font-bold" lang="en">{r.correctAnswer}</span>
        </p>
        {r.solution && (
          <p className="text-xl leading-relaxed">{r.solution}</p>
        )}
      </Card>
      <Card>
        <StoryText story={story} />
      </Card>
      <div className="mt-auto flex justify-center">
        <Link href={exitHref} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
          <span aria-hidden="true">🏠</span> 홈으로
        </Link>
      </div>
    </main>
  );
}

export function StorySession(props: Props) {
  return (
    <ReadModeProvider subject="english">
      <StoryInner {...props} />
    </ReadModeProvider>
  );
}

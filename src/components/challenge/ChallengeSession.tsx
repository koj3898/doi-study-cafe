"use client";

import { hasSummary } from "@/lib/rewards/labels";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChallengeSubmit } from "@/app/actions/challenge";
import { ScratchPad } from "@/components/gifted/ScratchPad";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { RewardSummaryView } from "@/components/rewards/RewardSummaryView";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import type { Problem, Subject } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import { TAG_LABEL } from "@/lib/learn/gifted";
import type { RewardSummary } from "@/lib/rewards/server";

type Props = {
  /** 듣기 목소리용 과목 (T200: 영어면 영어 목소리로 섞어 읽기) */
  subject?: Subject;
  title: string;
  backHref?: string;
  intro: string;
  problems: Problem[];
  solved: string[];
  team: string | null;
  submit: (problemId: string, response: Response, hintLevel: number, durationMs: number) => Promise<ChallengeSubmit>;
};

/**
 * 단원 도전 (T12 §6). 채점·저장은 서버가 한다. 힌트는 3단계까지, 풀이는 맞힌 뒤에만.
 * 하루에 다 못 풀어도 되고, 푼 문제는 다시 들어와도 풀이와 함께 남아 있다.
 */
function ChallengeSessionInner({ title, intro, problems, solved: solvedInit, team, submit, backHref = "/challenge" }: Props) {
  const [idx, setIdx] = useState(() => Math.max(0, problems.findIndex((p) => !solvedInit.includes(p.id))));
  const [solved, setSolved] = useState<string[]>(solvedInit);
  const [solutions, setSolutions] = useState<Record<string, string>>(() =>
    Object.fromEntries(problems.filter((p) => p.solution).map((p) => [p.id, p.solution as string])),
  );
  const [response, setResponse] = useState<Response | null>(null);
  const [last, setLast] = useState<ChallengeSubmit | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [wrongKey, setWrongKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<RewardSummary | null>(null);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, [idx]);

  const problem = problems[idx];
  if (summary) return <RewardSummaryView summary={summary} onDone={() => setSummary(null)} />;
  if (!problem) return null;
  const isSolved = solved.includes(problem.id);
  const hints = (problem.hints ?? []).slice(0, 3);

  const go = (i: number) => {
    setIdx(i);
    setResponse(null);
    setLast(null);
    setHintLevel(0);
  };

  const check = async () => {
    if (!response || busy) return;
    setBusy(true);
    // 채점 중에는 문제를 바꿀 수 없다 (다른 문제에 결과가 붙지 않게)
    const r = await submit(problem.id, response, hintLevel, startedAt.current ? Date.now() - startedAt.current : 0).catch((): ChallengeSubmit => ({ status: "invalid", feedbackKey: "invalid" }));
    // 서버에 시도가 저장된 경우만 다음 풀이 시간을 새로 잰다. invalid 는 앞서 공부한 시간을 유지한다.
    if (r.status === "correct" || r.status === "wrong") startedAt.current = Date.now();
    setBusy(false);
    setLast(r);
    if (r.status === "correct") {
      setSolved((s) => [...new Set([...s, problem.id])]);
      if (r.solution) setSolutions((m) => ({ ...m, [problem.id]: r.solution as string }));
      if (r.summary && hasSummary(r.summary)) setSummary(r.summary);
    } else if (r.status === "wrong") {
      setResponse(null);
      setWrongKey((k) => k + 1);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center gap-4">
        <p className="flex-1 text-2xl font-bold">
          <span aria-hidden="true">🏆</span> {title}
        </p>
        <span className="text-lg">
          내가 푼 문제 {solved.length} / {problems.length}
        </span>
        <Link href={backHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ✕
        </Link>
      </header>
      <div className="flex flex-wrap items-center gap-3">
        <MathText md={intro} className="flex-1 text-lg text-ink-soft" />
        {team && <p className="rounded-full bg-success-soft px-4 py-2 text-lg font-semibold text-success">🤝 {team}</p>}
      </div>
      <nav aria-label="문제 고르기" className="flex gap-3">
        {problems.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-current={i === idx ? "step" : undefined}
            onClick={() => go(i)}
            disabled={busy}
            className={`min-h-12 min-w-24 rounded-full border-2 px-4 text-lg font-semibold ${i === idx ? "border-brand bg-white" : "border-line bg-paper"}`}
          >
            {solved.includes(p.id) ? "✅" : "🏔️"} 문제 {i + 1}
          </button>
        ))}
      </nav>
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
        <Card className="flex flex-col gap-4">
          <ScratchPad />
        </Card>
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2 text-base text-ink-soft">
            {problem.tags?.map((t) => (
              <span key={t} className="rounded-full bg-paper px-3 py-1">
                {TAG_LABEL[t]}
              </span>
            ))}
          </div>
          <div className="flex items-start gap-3">
            <MathText md={problem.prompt} className="flex-1 text-xl font-medium" />
            <ListenButton text={problem.prompt} />
          </div>
          {!isSolved && (
            <AnswerInput key={`${problem.id}-${wrongKey}`} problem={problem} disabled={busy} onChange={setResponse} />
          )}
          {last?.feedbackKey && <FeedbackBubble feedbackKey={last.feedbackKey} />}
          {last?.status === "locked" && <p className="text-lg">지금은 저장할 수 없어. 나의 진도에서 열림 조건을 확인해 볼까?</p>}
          {!isSolved && hints.length > 0 && (
            <div className="flex flex-col gap-2">
              {hints.slice(0, hintLevel).map((h, i) => (
                <div key={i} className="flex items-start gap-2 rounded-xl bg-retry-soft px-4 py-2 text-lg">
                  <span aria-hidden="true">💡</span>
                  <MathText md={h} className="flex-1" />
                </div>
              ))}
              {hintLevel < hints.length && (
                <button type="button" onClick={() => setHintLevel((h) => h + 1)} className="min-h-12 w-fit rounded-full border-2 border-line bg-white px-5 text-lg font-semibold">
                  💡 힌트 보기 ({hintLevel + 1}/{hints.length})
                </button>
              )}
              {hintLevel >= hints.length && <p className="text-lg text-ink-soft">풀이는 맞힌 뒤에 볼 수 있어. 오늘 어렵다면 내일 다시 생각해 봐도 좋아!</p>}
            </div>
          )}
          {isSolved && solutions[problem.id] && (
            <div className="flex flex-col gap-2 rounded-2xl border-2 border-success bg-success-soft p-4">
              <p className="text-lg font-bold">📖 풀이</p>
              <div className="flex items-start gap-3">
                <MathText md={solutions[problem.id] ?? ""} className="flex-1 text-lg" />
                <ListenButton text={solutions[problem.id] ?? ""} />
              </div>
            </div>
          )}
          <div className="mt-auto flex justify-end">
            {isSolved ? (
              idx + 1 < problems.length ? (
                <BigButton icon="➡️" onClick={() => go(idx + 1)}>
                  다음 문제
                </BigButton>
              ) : (
                <Link href="/challenge" className="inline-flex min-h-16 items-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
                  <span aria-hidden="true">🏆</span> 단원 도전 목록
                </Link>
              )
            ) : (
              <BigButton icon="✔️" disabled={!response || busy} onClick={() => void check()}>
                확인
              </BigButton>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}

/** 과목에 맞는 듣기 목소리(영어는 섞어 읽기, T200)로 감싼다 */
export function ChallengeSession(props: Props) {
  return (
    <ReadModeProvider subject={props.subject}>
      <ChallengeSessionInner {...props} />
    </ReadModeProvider>
  );
}

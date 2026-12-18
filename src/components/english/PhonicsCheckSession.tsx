"use client";

import Link from "next/link";
import { useState } from "react";
import type { CheckSubmit } from "@/app/actions/phonics";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import type { Response } from "@/lib/engine/grade";
import { checkProblems, type CheckResult, type PhonicsCheck } from "@/lib/english/phonics";

type Props = {
  /** 정답을 뺀 진단 콘텐츠 */
  check: PhonicsCheck;
  submit: (responses: Record<string, Response | undefined>) => Promise<CheckSubmit>;
  /** 보충 카드 주소 앞부분 (점검용 화면은 /dev/english-check) */
  practiceHref?: (area: string) => string;
  exitHref?: string;
};

/** 고르기를 다 지운 답은 비워 둔 것으로 본다 */
const blank = (r: Response) => (r.kind === "choice" && r.selected.length === 0) || (r.kind === "text" && r.value.trim() === "");

/**
 * 소리·철자 진단 (T243): 18문제를 한 문제씩 듣고 고른다. 푸는 동안 맞았는지 알려 주지 않는다.
 * 끝나면 서버가 채점하고, 영역마다 "잘 알고 있어요" 또는 보충 카드를 보여 준다.
 */
function PhonicsCheckInner({ check, submit, practiceHref = (a) => `/english/check/${a}`, exitHref = "/" }: Props) {
  const problems = checkProblems(check);
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [failed, setFailed] = useState(false);

  if (result) return <CheckResultView check={check} result={result} practiceHref={practiceHref} exitHref={exitHref} />;

  if (!started) {
    const intro = "영어 소리와 글자를 얼마나 알고 있는지 살펴볼 거야. 단어를 듣고 알맞은 것을 고르면 돼. 10분쯤 걸리고, 몰라도 괜찮아. 아는 부분은 건너뛰고 필요한 부분만 연습하게 해 줄게.";
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">🔤</span> {check.title}
        </h1>
        <Card className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-xl leading-relaxed">{intro}</p>
            <ListenButton text={intro} lang="ko" />
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {check.areas.map((a) => (
              <li key={a.id} className="flex items-center gap-2 rounded-xl bg-paper px-4 py-3 text-lg">
                <span aria-hidden="true" className="text-2xl">{a.icon}</span> {a.title}
              </li>
            ))}
          </ul>
        </Card>
        <div className="mt-auto flex justify-center">
          <BigButton icon="▶" onClick={() => setStarted(true)}>
            시작
          </BigButton>
        </div>
      </main>
    );
  }

  const p = problems[idx];
  if (!p) return null;
  const area = check.areas.find((a) => a.check.some((q) => q.id === p.id));
  const answered = responses[p.id] !== undefined;
  const last = idx === problems.length - 1;

  const finish = async () => {
    setBusy(true);
    const r = await submit(responses).catch((): CheckSubmit => ({ status: "locked" }));
    setBusy(false);
    if (r.status === "done") setResult(r.result);
    else setFailed(true);
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6">
      <header className="flex items-center gap-4">
        <p className="flex-1 text-2xl font-bold">
          <span aria-hidden="true">🔤</span> {check.title}
        </p>
        <span className="text-xl" aria-label={`${problems.length}문제 중 ${idx + 1}번째`}>
          {idx + 1} / {problems.length}
        </span>
        <Link href={exitHref} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ✕
        </Link>
      </header>
      <div className="h-3 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
        <div className="h-full rounded-full bg-brand" style={{ width: `${(idx / problems.length) * 100}%` }} />
      </div>
      <Card className="flex flex-col gap-5">
        {area && (
          <p className="text-lg text-ink-soft">
            <span aria-hidden="true">{area.icon}</span> {area.title}
          </p>
        )}
        <div className="flex items-start gap-3">
          <p className="flex-1 text-xl font-medium">{p.prompt}</p>
          <ListenButton text={p.prompt} lang="ko" />
        </div>
        {/* 문제가 바뀌면 입력칸을 새로 그린다 */}
        <AnswerInput key={p.id} problem={p} readAloud={false} disabled={busy} onChange={(r) => setResponses((m) => ({ ...m, [p.id]: blank(r) ? undefined : r }))} />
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

function CheckResultView({ check, result, practiceHref, exitHref }: { check: PhonicsCheck; result: CheckResult; practiceHref: (a: string) => string; exitHref: string }) {
  const weak = result.areas.filter((a) => !a.strong);
  const head = weak.length === 0 ? "모두 잘 알고 있어! 바로 영어 단원으로 가 보자." : `잘 아는 부분은 건너뛸게. 보충 카드 ${weak.length}장만 연습해 볼까?`;
  const first = weak[0];
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6" data-testid="phonics-result">
      <h1 className="text-3xl font-bold">
        <span aria-hidden="true">🎉</span> 확인 끝!
      </h1>
      <div className="flex items-start gap-3">
        <p className="flex-1 text-2xl">{head}</p>
        <ListenButton text={head} lang="ko" />
      </div>
      <ul className="flex flex-col gap-3">
        {result.areas.map((r) => {
          const a = check.areas.find((x) => x.id === r.id);
          return (
            <li key={r.id} className={`flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] border-2 p-4 ${r.strong ? "border-success bg-success-soft" : "border-brand bg-retry-soft"}`} data-testid={`area-${r.id}`}>
              <span aria-hidden="true" className="text-3xl">{a?.icon}</span>
              <span className="flex-1 text-xl font-bold">{a?.title}</span>
              <span className="text-lg">
                {r.total}개 중 {r.correct}개
              </span>
              {r.strong ? (
                <span className="text-lg font-semibold text-success">✓ 잘 알고 있어요</span>
              ) : (
                <Link href={practiceHref(r.id)} className="flex min-h-12 items-center rounded-full border-2 border-brand bg-white px-5 text-lg font-semibold">
                  🧩 보충 카드 연습하기
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex justify-center">
        {first ? (
          <Link href={practiceHref(first.id)} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">🧩</span> 보충 카드 시작
          </Link>
        ) : (
          <Link href={exitHref} className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">🏠</span> 홈으로
          </Link>
        )}
      </div>
    </main>
  );
}

export function PhonicsCheckSession(props: Props) {
  return (
    <ReadModeProvider subject="english">
      <PhonicsCheckInner {...props} />
    </ReadModeProvider>
  );
}

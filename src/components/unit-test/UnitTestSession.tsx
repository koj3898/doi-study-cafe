"use client";

import Link from "next/link";
import { useState } from "react";
import type { UnitTestSubmit } from "@/app/actions/unit-test";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import type { Subject, UnitTestProblem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import { LEVEL_LABEL } from "@/lib/learn/unit-test";
import { UnitTestResultView } from "./UnitTestResultView";

type Props = {
  /** 듣기 목소리용 과목 (T200: 영어면 영어 목소리로 섞어 읽기) */
  subject?: Subject;
  title: string;
  round: number;
  problems: UnitTestProblem[];
  submit: (responses: Record<string, Response | undefined>) => Promise<UnitTestSubmit>;
};

/**
 * 단원 평가 한 회 (T64). 25문항을 자유롭게 오가며 답하고, 마지막에 한 번에 제출한다.
 * 푸는 동안에는 맞았는지 알려 주지 않는다(평가). 채점은 서버가 하고, 결과 화면에서 정답과 풀이를 보여 준다.
 */
/** 입력칸을 다 지운 답은 비워 둔 것으로 본다 */
function isBlank(r: Response): boolean {
  switch (r.kind) {
    case "number":
    case "fraction":
      return r.value === null;
    case "choice":
      return r.selected.length === 0;
    case "number-set":
    case "fraction-set":
      return r.values.length === 0;
    case "order":
      return r.sequence.length === 0;
    case "match":
      return r.pairs.every((v) => v < 0);
    default:
      return false;
  }
}

function UnitTestSessionInner({ title, round, problems, submit }: Props) {
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState<Extract<UnitTestSubmit, { status: "done" }> | null>(null);
  const [locked, setLocked] = useState(false);

  if (done) return <UnitTestResultView title={title} round={round} problems={problems} submitted={done} responses={responses} />;
  if (!problems[idx]) return null;
  const answered = problems.filter((p) => responses[p.id] !== undefined).length;
  const last = idx === problems.length - 1;

  const finish = async () => {
    setBusy(true);
    const r = await submit(responses).catch((): UnitTestSubmit => ({ status: "locked" }));
    setBusy(false);
    if (r.status === "done") setDone(r);
    else setLocked(true);
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 p-6">
      <header className="flex flex-wrap items-center gap-4">
        <p className="flex-1 text-2xl font-bold">
          <span aria-hidden="true">📝</span> {title} · {round}회
        </p>
        <span className="text-xl" aria-label={`답한 문제 ${answered}개, 전체 ${problems.length}개`}>
          답한 문제 {answered} / {problems.length}
        </span>
        <Link href="/unit-test" aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ✕
        </Link>
      </header>
      <nav aria-label="문제 번호" className="flex flex-wrap gap-2">
        {problems.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-current={i === idx ? "step" : undefined}
            aria-label={`${i + 1}번${responses[p.id] !== undefined ? " (답함)" : ""}`}
            onClick={() => setIdx(i)}
            disabled={busy}
            className={`size-12 rounded-full border-2 text-lg font-semibold ${i === idx ? "border-brand bg-white" : responses[p.id] !== undefined ? "border-success bg-success-soft" : "border-line bg-paper"}`}
          >
            {i + 1}
          </button>
        ))}
      </nav>
      <Card className="flex flex-col gap-5">
        {/* 25문항을 모두 그려 두고 지금 문제만 보인다: 다른 문제로 갔다 와도 적은 답이 입력칸에 그대로 남는다 */}
        {problems.map((p, i) => (
          <div key={p.id} className={`${i === idx ? "flex" : "hidden"} flex-col gap-5`}>
            <div className="flex items-center gap-3 text-lg text-ink-soft">
              <span className="rounded-full bg-paper px-3 py-1">
                <span aria-hidden="true">{LEVEL_LABEL[p.level].icon}</span> {LEVEL_LABEL[p.level].label}
              </span>
              <span>{i + 1}번</span>
            </div>
            <div className="flex items-start gap-3">
              <MathText md={p.prompt} className="flex-1 text-xl font-medium" />
              <ListenButton text={p.prompt} />
            </div>
            {p.visual && <VisualRenderer block={p.visual} />}
            <AnswerInput problem={p} disabled={busy} onChange={(r) => setResponses((m) => ({ ...m, [p.id]: isBlank(r) ? undefined : r }))} />
            {responses[p.id] !== undefined && <p className="text-lg text-success">답을 적었어. 다시 입력하면 바뀌어.</p>}
          </div>
        ))}
        {locked && <p className="text-lg">지금은 저장할 수 없어. 단원 개념을 모두 익혔는지 나의 진도에서 확인해 볼까?</p>}
        {confirming ? (
          <div className="flex flex-col items-end gap-3">
            <p className="text-xl">
              {answered < problems.length ? `아직 ${problems.length - answered}문제가 비어 있어. ` : ""}이대로 제출할까?
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button type="button" onClick={() => setConfirming(false)} className="min-h-12 whitespace-nowrap break-keep rounded-full border-2 border-line bg-white px-6 text-xl">
                더 풀래
              </button>
              <BigButton icon="📮" disabled={busy} onClick={() => void finish()}>
                제출
              </BigButton>
            </div>
          </div>
        ) : (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
            <button type="button" disabled={idx === 0 || busy} onClick={() => setIdx(idx - 1)} className="min-h-12 whitespace-nowrap rounded-full border-2 border-line bg-white px-6 text-xl disabled:opacity-40">
              ⬅️ 이전
            </button>
            {last ? (
              <BigButton icon="📮" className="ml-auto" disabled={busy} onClick={() => setConfirming(true)}>
                다 풀었어
              </BigButton>
            ) : (
              <BigButton icon="➡️" className="ml-auto" disabled={busy} onClick={() => setIdx(idx + 1)}>
                다음 문제
              </BigButton>
            )}
          </div>
        )}
      </Card>
    </main>
  );
}

/** 과목에 맞는 듣기 목소리(영어는 섞어 읽기, T200)로 감싼다 */
export function UnitTestSession(props: Props) {
  return (
    <ReadModeProvider subject={props.subject}>
      <UnitTestSessionInner {...props} />
    </ReadModeProvider>
  );
}

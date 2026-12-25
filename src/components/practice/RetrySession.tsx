"use client";

import { useEffect, useRef, useState } from "react";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import { subjectOfId } from "@/lib/content/catalog";
import type { AttemptStage, Problem } from "@/lib/content/types";
import { grade, type GradeResult, type Response } from "@/lib/engine/grade";
import { HINT_EMPHASIS_AFTER } from "@/lib/learn/session";
import type { ProgressStore } from "@/lib/progress/store";

export type RetryProblem = { nodeId: string; nodeTitle: string; stage: AttemptStage; problem: Problem };

type Props = { items: RetryProblem[]; store: ProgressStore; onDone: (solved: number) => void };

/** 다시 도전할 문제만 모아 푸는 짧은 세션 (T10 §3). 채점·힌트·기록은 학습 화면과 같다. */
export function RetrySession({ items, store, onDone }: Props) {
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<Response | null>(null);
  const [last, setLast] = useState<GradeResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const startedAt = useRef(0);
  // 문제가 화면에 나온 때부터 잰다: 답을 적기 전에 생각한 시간도 공부 시간 (T63)
  useEffect(() => {
    startedAt.current = Date.now();
  }, [idx]);

  const item = items[idx];
  if (!item) return null;
  const { problem } = item;
  const solved = last?.status === "correct" || last?.status === "self";

  const check = () => {
    if (!response) return;
    const result = grade(problem, response);
    setLast(result);
    if (result.status === "invalid") return;
    setAttempts((a) => a + 1);
    void store.recordAttempt({
      nodeId: item.nodeId,
      stage: item.stage,
      problemId: problem.id,
      response,
      result: result.status,
      hintLevel,
      durationMs: startedAt.current ? Date.now() - startedAt.current : 0,
      createdAt: new Date().toISOString(),
    });
    // 다음 기록은 이번 확인 뒤부터 잰다: 다시 도전한 시간이 겹쳐 세지지 않게 (T63)
    startedAt.current = Date.now();
    if (result.status === "correct" || result.status === "self") setSolvedCount((n) => n + 1);
  };

  const next = () => {
    if (idx + 1 >= items.length) return onDone(solvedCount);
    setIdx(idx + 1);
    setResponse(null);
    setLast(null);
    setAttempts(0);
    setHintLevel(0);
  };

  return (
    <ReadModeProvider subject={subjectOfId(item.nodeId)}>
    <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
      <Card className="flex flex-col gap-4">
        <p className="text-lg font-semibold text-retry">🔁 다시 도전 · {item.nodeTitle}</p>
        {problem.visual ? <VisualRenderer key={`${idx}-${problem.id}`} block={problem.visual} /> : <p className="text-xl text-ink-soft">천천히 다시 생각해 보자.</p>}
      </Card>
      <Card className="flex flex-col gap-5">
        <p className="text-base text-ink-soft">
          {idx + 1} / {items.length}
        </p>
        <div className="flex items-start gap-3">
          <MathText md={problem.prompt} className="flex-1 text-xl font-medium" />
          <ListenButton text={problem.prompt} />
        </div>
        <AnswerInput
          key={`${item.nodeId}-${problem.id}-${idx}`}
          problem={problem}
          disabled={solved}
          onChange={(r) => {
            if (!startedAt.current) startedAt.current = Date.now();
            setResponse(r);
          }}
        />
        {last && <FeedbackBubble feedbackKey={last.feedbackKey} />}
        {!solved && problem.hints && problem.hints.length > 0 && (
          <div className="flex flex-col gap-2">
            {problem.hints.slice(0, hintLevel).map((h, i) => (
              <p key={i} className="rounded-xl bg-retry-soft px-4 py-2 text-lg">
                💡 {h}
              </p>
            ))}
            {hintLevel < problem.hints.length && (
              <button
                type="button"
                onClick={() => setHintLevel((h) => h + 1)}
                className={`min-h-12 w-fit rounded-full border-2 px-5 text-lg font-semibold ${
                  attempts >= HINT_EMPHASIS_AFTER ? "animate-pulse border-brand bg-brand text-white" : "border-line bg-white"
                }`}
              >
                💡 힌트 보기
              </button>
            )}
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-end gap-3">
          {!solved && attempts >= 2 && (
            <button type="button" onClick={next} className="min-h-12 whitespace-nowrap break-keep rounded-full px-5 text-lg text-ink-soft underline">
              다음에 다시 할래
            </button>
          )}
          {solved ? (
            <BigButton icon="▶" onClick={next}>
              {idx + 1 >= items.length ? "마치기" : "다음"}
            </BigButton>
          ) : (
            <BigButton icon="✔" disabled={!response} onClick={check}>
              확인
            </BigButton>
          )}
        </div>
      </Card>
    </div>
    </ReadModeProvider>
  );
}

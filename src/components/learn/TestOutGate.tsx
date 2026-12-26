"use client";

import { useRef, useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import { testOutPassages, testOutProblems } from "@/lib/assess/adjust";
import type { FeedbackText } from "@/lib/assess/feedback";
import type { ConceptNode, VisualBlock } from "@/lib/content/types";
import { grade, type GradeResult, type Response } from "@/lib/engine/grade";
import type { ProgressStore } from "@/lib/progress/store";
import { AnswerInput } from "./AnswerInput";
import { Passage } from "./IntroBlocks";

type Props = {
  node: ConceptNode;
  store: ProgressStore;
  text: FeedbackText;
  /** skipped = 확인 문제를 모두 맞혀 실생활부터 시작 */
  onDone: (skipped: boolean) => void;
};

/** 문제를 연 뒤 지난 시간(ms). 채점할 때(이벤트 처리 중)만 부른다 */
function elapsedMs(startedAt: number): number {
  return startedAt ? Date.now() - startedAt : 0;
}

/**
 * 확인 문제로 건너뛰기 (T13 §3-1). 개념·원리에서 하나씩, 힌트 없이 한 번에 맞히면
 * 두 단계를 통과로 저장하고 실생활부터 시작한다. 원하면 언제든 처음부터 할 수 있다.
 */
function TestOutGateInner({ node, store, text, onDone }: Props) {
  const items = testOutProblems(node);
  // 지문을 봐야 푸는 문제가 있어 그 단계 지문도 함께 보인다 (T451)
  const passages = items.map((it) => testOutPassages(node, it.stage, it.problem.prompt));
  const [phase, setPhase] = useState<"offer" | "problem" | "result">("offer");
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<Response | null>(null);
  const [last, setLast] = useState<GradeResult | null>(null);
  const [rights, setRights] = useState(0);
  const startedAt = useRef(0);
  const item = items[idx];

  const fromStart = (
    <button type="button" onClick={() => onDone(false)} className="min-h-12 whitespace-nowrap rounded-full px-6 text-lg text-ink-soft underline">
      처음부터 할래
    </button>
  );

  if (phase === "offer") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-6xl" aria-hidden="true">🔎</p>
        <h1 className="text-3xl font-bold">{node.title}</h1>
        <div className="flex items-start gap-3">
          <p className="text-xl">{text.adjust["test-out-offer"]}</p>
          <ListenButton text={text.adjust["test-out-offer"]} />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {fromStart}
          <BigButton
            icon="✏️"
            onClick={() => {
              setPhase("problem");
              startedAt.current = Date.now();
            }}
          >
            확인 문제 풀기
          </BigButton>
        </div>
      </main>
    );
  }

  if (phase === "result") {
    const passed = rights === items.length;
    const msg = passed ? text.adjust["test-out-pass"] : text.adjust["test-out-retry"];
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-6xl" aria-hidden="true">{passed ? "🎉" : "🌱"}</p>
        <div className="flex items-start gap-3">
          <h1 className="text-3xl font-bold">{msg}</h1>
          <ListenButton text={msg} />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {passed && fromStart}
          <BigButton icon="➡️" onClick={() => onDone(passed)}>
            {passed ? "실생활 단계 시작" : "개념부터 시작"}
          </BigButton>
        </div>
      </main>
    );
  }

  if (!item) return null;
  const introVisuals = (node.stages[item.stage] ?? node.stages.concept).intro.filter((b): b is VisualBlock => b.type === "visual");
  const check = () => {
    if (!response || (last && last.status !== "invalid")) return;
    const result = grade(item.problem, response);
    if (result.status === "invalid") {
      setLast(result);
      return;
    }
    setLast(result);
    if (result.status === "correct" || result.status === "self") setRights((r) => r + 1);
    void store.recordAttempt({
      nodeId: node.id,
      stage: item.stage,
      problemId: item.problem.id,
      response,
      result: result.status,
      hintLevel: 0,
      durationMs: elapsedMs(startedAt.current),
      createdAt: new Date().toISOString(),
    });
  };
  const next = async () => {
    if (idx + 1 < items.length) {
      setIdx(idx + 1);
      setResponse(null);
      setLast(null);
      startedAt.current = Date.now();
      return;
    }
    if (rights === items.length) {
      // 개념·원리를 통과로 저장 → 진도의 현재 단계가 실생활이 된다
      // 과목의 단계 순서로 저장한다 (T254, 학습 화면과 같게)
      const meta = { subject: node.subject, ...(node.kind ? { kind: node.kind } : {}) };
      await store.completeStage({ nodeId: node.id, stage: "concept", passed: true, ...meta });
      await store.completeStage({ nodeId: node.id, stage: "principle", passed: true, ...meta });
    }
    setPhase("result");
  };
  const graded = last !== null && last.status !== "invalid";

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center gap-3">
        <p className="text-xl font-semibold">🔎 확인 문제 {idx + 1} / {items.length}</p>
        <span className="ml-auto">{fromStart}</span>
      </header>
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
        <Card className="flex flex-col gap-5">
          {item.problem.visual ? <VisualRenderer key={`${idx}-${item.problem.id}`} block={item.problem.visual} /> : introVisuals.map((b, i) => <VisualRenderer key={`${idx}-${i}`} block={b} />)}
          {(passages[idx] ?? []).map((b, i) => <Passage key={`${idx}-p${i}`} block={b} />)}
        </Card>
        <Card className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <MathText md={item.problem.prompt} className="flex-1 text-xl font-medium" />
            <ListenButton text={item.problem.prompt} />
          </div>
          <AnswerInput key={item.problem.id} problem={item.problem} disabled={graded} onChange={setResponse} />
          {/* 확인 문제는 한 번만 푼다: 틀려도 다시 풀게 하지 않고 다음으로 */}
          {last && (last.status === "wrong" ? <p className="rounded-2xl border-2 border-line bg-white px-5 py-4 text-xl font-semibold">👍 좋아, 다음으로 가 보자!</p> : <FeedbackBubble feedbackKey={last.feedbackKey} />)}
          <div className="mt-auto flex justify-end">
            {graded ? (
              <BigButton icon="➡️" onClick={() => void next()}>
                다음
              </BigButton>
            ) : (
              <BigButton icon="✔️" disabled={!response} onClick={check}>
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
export function TestOutGate(props: Props) {
  return (
    <ReadModeProvider subject={props.node.subject}>
      <TestOutGateInner {...props} />
    </ReadModeProvider>
  );
}

"use client";

import { hasSummary } from "@/lib/rewards/labels";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducer, useRef, useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { StudyTimer } from "./StudyTimer";
import { MathText } from "@/components/ui/MathText";
import { StageStepper } from "@/components/ui/StageStepper";
import { breakLabelOf, deepenOffer, stageLabels } from "@/lib/content/stage-labels";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import { applyAllFirstTry, misconceptionJustRepeated, type AdjustKind } from "@/lib/assess/adjust";
import { fill, pickNodeFeedback, type FeedbackText, type SessionAttempt } from "@/lib/assess/feedback";
import { stagesOf, type ConceptNode, type PassageBlock, type StageName, type VisualBlock } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { giftedAfterNode, reachableStages } from "@/lib/learn/tools";
import { TIER_LABEL } from "@/lib/learn/gifted";
import { grade, type Response } from "@/lib/engine/grade";
import { HINT_EMPHASIS_AFTER, currentProblem, initSession, reduce, stageName, stageOutcome } from "@/lib/learn/session";
import { localProgressStore, type ProgressStore } from "@/lib/progress/store";
import type { RewardSummary } from "@/lib/rewards/server";
import { RewardSummaryView } from "@/components/rewards/RewardSummaryView";
import { AnswerInput } from "./AnswerInput";
import { IntroBlocks } from "./IntroBlocks";

type Props = {
  node: ConceptNode;
  store?: ProgressStore;
  /** 저장 뒤 포인트·레벨 요약을 받아 온다 (로그인했을 때만) */
  afterSave?: () => Promise<RewardSummary | null>;
  /** 이 단계부터 시작 (이어 하기·단계 고르기) */
  startStage?: StageName;
  /** 저장된 진도 (지나온 단계 계산용). 없으면 이번 세션 기준 */
  progress?: NodeProgress;
  /** 오늘의 한마디 문장 (content/meta/feedback.json). 없으면 카드를 보이지 않는다 */
  feedbackText?: FeedbackText;
  /** 자동 조정 켜짐 (보호자 설정, T13 §3) */
  autoAdjust?: boolean;
  /** 막혔을 때 먼저 볼 선수 개념 */
  prereq?: { nodeId: string; title: string };
  /** 자동 조정이 일어났을 때 (기록용) */
  onAdjust?: (kind: AdjustKind, detail?: string) => void;
};

function LearnSessionInner({ node, store = localProgressStore, afterSave, startStage, progress, feedbackText, autoAdjust = false, prereq, onAdjust }: Props) {
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof initSession>, a: Parameters<typeof reduce>[2]) => reduce(node, s, a),
    startStage,
    (start?: StageName) => initSession(start, stagesOf(node)),
  );
  const [response, setResponse] = useState<Response | null>(null);
  const startedAt = useRef(0);
  const [inputKey, setInputKey] = useState(0);
  const [summary, setSummary] = useState<RewardSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  /** 이번 세션에서 채점한 문제 (오늘의 한마디용) */
  const [sessionAttempts, setSessionAttempts] = useState<SessionAttempt[]>([]);
  /** 같은 오개념이 반복될 때 보여 줄 안내 카드 (오개념 id) */
  const [misCard, setMisCard] = useState<string | null>(null);
  const adjustOn = autoAdjust && !!feedbackText;

  const stage = stageName(state);
  const stageData = node.stages[stage] ?? node.stages.concept;
  const labels = stageLabels(node.subject, node.kind);
  const problem = currentProblem(node, state);
  const pState = problem ? state.problems[problem.id] : undefined;

  const resetInput = () => {
    setResponse(null);
    setInputKey((k) => k + 1);
    startedAt.current = Date.now();
  };

  const check = () => {
    if (!problem || !response) return;
    const result = grade(problem, response);
    dispatch({ type: "graded", result });
    if (result.status !== "invalid") {
      const entry: SessionAttempt = { stage, problemId: problem.id, result: result.status as SessionAttempt["result"], hintLevel: pState?.hintLevel ?? 0, ...(result.misconception ? { misconception: result.misconception } : {}) };
      const list = [...sessionAttempts, entry];
      setSessionAttempts(list);
      // 같은 오개념이 두 번째로 나오면 안내 카드 (T13 §3-1)
      if (adjustOn && misconceptionJustRepeated(list, result.misconception) && feedbackText?.misconceptions[result.misconception as string]) {
        setMisCard(result.misconception as string);
        onAdjust?.("misconception", result.misconception);
      }
      void store.recordAttempt({
        nodeId: node.id,
        stage,
        problemId: problem.id,
        response,
        result: result.status,
        hintLevel: pState?.hintLevel ?? 0,
        durationMs: startedAt.current ? Date.now() - startedAt.current : 0,
        createdAt: new Date().toISOString(),
      });
    }
    if (result.status === "wrong") resetInput();
  };

  const next = () => {
    const outcome = stageOutcome(node, state, reduce(node, state, { type: "next" }));
    if (outcome) void store.completeStage({ nodeId: node.id, ...outcome, subject: node.subject, ...(node.kind ? { kind: node.kind } : {}) });
    setMisCard(null);
    if (outcome && adjustOn) {
      // 두 라운드 모두 통과 못 함 → 선수 개념 복습 추천
      if (!outcome.passed && outcome.stage !== "deepen" && prereq) onAdjust?.("prereq-review", prereq.nodeId);
      // 응용을 힌트 없이 첫 시도에 모두 맞힘 → 심화·생각 넓히기 바로 제안
      if (outcome.stage === "apply" && outcome.passed && applyAllFirstTry(node, sessionAttempts)) onAdjust?.("fast-track");
    }
    dispatch({ type: "next" });
    resetInput();
  };

  const header = (
    <header className="flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <StageStepper
          current={stage}
          passed={state.passed}
          reachable={reachableStages(progress, state, state.order)}
          order={state.order}
          subject={node.subject}
          kind={node.kind}
          onSelect={(s) => {
            dispatch({ type: "goto-stage", stage: s });
            resetInput();
          }}
        />
      </div>
      <StudyTimer />
      <Link href="/" aria-label="나가기" className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
        ✕
      </Link>
    </header>
  );

  // ---- 포인트·레벨 요약 ----
  if (summary) return <RewardSummaryView summary={summary} onDone={() => router.push("/")} />;

  // ---- 노드 완료 ----
  if (state.phase === "node-done") {
    // 이어 하기로 응용 뒤부터 시작해도 다음 층을 권한다 (T254)
    const giftedTier = giftedAfterNode(node, progress, { passed: state.passed, triedApply: sessionAttempts.some((a) => a.stage === "apply") });
    const feedback = feedbackText ? pickNodeFeedback(feedbackText, node, sessionAttempts, state.passed) : null;
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
        <p className="text-6xl" aria-hidden="true">🏆</p>
        <h1 className="text-3xl font-bold">&lsquo;{node.title}&rsquo; 학습을 마쳤어!</h1>
        {feedback && (
          <section aria-label="오늘의 한마디" className="flex w-full flex-col gap-3 rounded-[var(--radius-card)] border-2 border-success bg-success-soft p-5 text-left">
            <p className="text-lg font-semibold">💬 오늘의 한마디</p>
            <div className="flex items-start gap-3">
              <p className="flex-1 text-xl">👏 {feedback.praise.text}</p>
              <ListenButton text={feedback.praise.text} />
            </div>
            <div className="flex items-start gap-3">
              <p className="flex-1 text-xl">🎯 {feedback.next.text}</p>
              <ListenButton text={feedback.next.text} />
            </div>
          </section>
        )}
        <p className="text-xl">얼마나 자신 있어?</p>
        <div className="flex gap-2" role="radiogroup" aria-label="자신감">
          {[1, 2, 3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={state.confidence === v}
              aria-label={`별 ${v}개`}
              onClick={() => dispatch({ type: "confidence", value: v })}
              className={`size-16 text-4xl ${state.confidence && v <= state.confidence ? "" : "opacity-30 grayscale"}`}
            >
              ⭐
            </button>
          ))}
        </div>
        <BigButton
          disabled={!state.confidence || saving}
          onClick={async () => {
            setSaving(true);
            await store.saveNodeResult({ nodeId: node.id, passedStages: state.passed, confidence: state.confidence ?? null, finishedAt: new Date().toISOString() });
            const result = afterSave ? await afterSave().catch(() => null) : null;
            if (result && hasSummary(result)) setSummary(result);
            else router.push("/");
          }}
        >
          저장하고 나가기
        </BigButton>
        {giftedTier && (
          <button
            type="button"
            disabled={!state.confidence || saving}
            onClick={async () => {
              setSaving(true);
              await store.saveNodeResult({ nodeId: node.id, passedStages: state.passed, confidence: state.confidence ?? null, finishedAt: new Date().toISOString() });
              if (afterSave) await afterSave().catch(() => null);
              router.push(`/learn/${node.id}/gifted?tier=${giftedTier}`);
            }}
            className="min-h-12 rounded-full px-5 text-xl font-semibold text-brand underline disabled:opacity-40"
          >
            {TIER_LABEL[giftedTier].icon} 저장하고 {TIER_LABEL[giftedTier].label} 도전
          </button>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      {header}

      {state.phase === "intro" && (
        <Card className="flex flex-1 flex-col gap-8">
          <h1 className="text-2xl font-bold">
            {labels[stage].icon} {node.title} · {labels[stage].label}
          </h1>
          <IntroBlocks blocks={stageData.intro} />
          <div className="mt-auto flex justify-end">
            <BigButton icon="✏️" onClick={() => { dispatch({ type: "start-problems" }); resetInput(); }}>
              문제 풀기
            </BigButton>
          </div>
        </Card>
      )}

      {state.phase === "problem" && problem && pState && (
        <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
          <Card className="flex flex-col gap-5">
            {state.round === 2 && <p className="font-semibold text-retry">틀렸던 문제를 한 번 더 풀어 보자!</p>}
            {/* 지문(T155)은 문제를 푸는 동안 왼쪽 칸에 그대로 남는다 */}
            {stageData.intro.some((b) => b.type === "passage") && <IntroBlocks blocks={stageData.intro.filter((b): b is PassageBlock => b.type === "passage")} />}
            {problem.visual ? (
              <VisualRenderer key={`${state.round}-${problem.id}`} block={problem.visual} />
            ) : stageData.intro.some((b) => b.type === "passage") ? null : stageData.intro.some((b) => b.type === "visual") ? (
              <IntroBlocks blocks={stageData.intro.filter((b): b is VisualBlock => b.type === "visual")} />
            ) : (
              <IntroBlocks blocks={stageData.intro} />
            )}
          </Card>
          <Card className="flex flex-col gap-5">
            <p className="text-base text-ink-soft">
              {state.qIdx + 1} / {state.queue.length}
            </p>
            <div className="flex items-start gap-3">
              <MathText md={problem.prompt} className="flex-1 text-xl font-medium" />
              <ListenButton text={problem.prompt} />
            </div>
            <AnswerInput key={`${problem.id}-${inputKey}`} problem={problem} disabled={pState.solved} onChange={setResponse} />
            {pState.last && <FeedbackBubble feedbackKey={pState.last.feedbackKey} />}
            {misCard && feedbackText?.misconceptions[misCard] && (
              <div role="note" aria-label="오개념 안내" className="flex items-start gap-3 rounded-2xl border-2 border-data bg-white px-5 py-4">
                <p className="flex-1 text-xl">{fill(feedbackText.adjust.misconception, feedbackText.misconceptions[misCard])}</p>
                <ListenButton text={fill(feedbackText.adjust.misconception, feedbackText.misconceptions[misCard])} />
              </div>
            )}
            {!pState.solved && problem.hints && problem.hints.length > 0 && (
              <div className="flex flex-col gap-2">
                {problem.hints.slice(0, pState.hintLevel).map((h, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-xl bg-retry-soft px-4 py-2 text-lg">
                    <span aria-hidden="true">💡</span>
                    <MathText md={h} className="flex-1" />
                  </div>
                ))}
                {pState.hintLevel < problem.hints.length && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "hint" })}
                    className={`min-h-12 w-fit rounded-full border-2 px-5 text-lg font-semibold ${
                      pState.attempts >= HINT_EMPHASIS_AFTER ? "animate-pulse border-brand bg-brand text-white" : "border-line bg-white"
                    }`}
                  >
                    💡 힌트 보기 ({pState.hintLevel + 1}/{problem.hints.length})
                  </button>
                )}
              </div>
            )}
            <div className="sticky bottom-0 -mx-6 -mb-6 mt-auto flex flex-wrap items-center justify-end gap-3 rounded-b-[var(--radius-card)] border-t border-line bg-white/95 px-6 py-4 backdrop-blur">
              {!pState.solved && pState.attempts >= HINT_EMPHASIS_AFTER && (
                <button type="button" onClick={next} className="min-h-12 whitespace-nowrap break-keep rounded-full px-5 text-lg text-ink-soft underline">
                  다음 문제로 넘어가기
                </button>
              )}
              {pState.solved ? (
                <BigButton icon="➡️" onClick={next}>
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
      )}

      {state.phase === "stage-done" && (
        <Card className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p className="text-6xl" aria-hidden="true">{state.lastStagePassed ? "🎉" : "🌱"}</p>
          <h2 className="text-3xl font-bold">
            {labels[stage].label} 단계 {state.lastStagePassed ? "통과!" : "끝!"}
          </h2>
          {!state.lastStagePassed && <p className="text-xl">조금 어려웠지? 다음에 이 단계부터 다시 해 보자.</p>}
          {!state.lastStagePassed && adjustOn && prereq && feedbackText && (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-success-soft px-6 py-4">
              <div className="flex items-center gap-3">
                <p className="text-xl">{fill(feedbackText.adjust.prereq, { title: prereq.title })}</p>
                <ListenButton text={fill(feedbackText.adjust.prereq, { title: prereq.title })} />
              </div>
              <Link href={`/learn/${prereq.nodeId}`} className="flex min-h-12 items-center rounded-full border-2 border-success bg-white px-5 text-lg font-semibold">
                📖 {prereq.title} 다시 보기
              </Link>
            </div>
          )}
          <BigButton icon="➡️" onClick={next}>
            계속하기
          </BigButton>
        </Card>
      )}

      {state.phase === "break" && state.pendingBreaks[0] && (
        <Card className="flex flex-1 flex-col gap-6">
          <p className="text-lg font-semibold text-change">☕ 쉬어가기</p>
          {breakLabelOf(node.subject, state.pendingBreaks[0].type) && <p className="-mt-4 text-lg font-semibold">{breakLabelOf(node.subject, state.pendingBreaks[0].type)}</p>}
          <h2 className="text-2xl font-bold">{state.pendingBreaks[0].title}</h2>
          <div className="flex items-start gap-3">
            <MathText md={state.pendingBreaks[0].md} className="flex-1 text-xl" />
            <ListenButton text={state.pendingBreaks[0].md} />
          </div>
          <div className="mt-auto flex justify-end">
            <BigButton icon="➡️" onClick={next}>
              계속하기
            </BigButton>
          </div>
        </Card>
      )}

      {state.phase === "deepen-offer" && (
        <Card className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          {/* 영재 2층 "🚀 도전 문제"와 헷갈리지 않게 과목의 심화 단계 이름으로 부른다 (T253) */}
          <p className="text-6xl" aria-hidden="true">{deepenOffer(node.subject, node.kind).icon}</p>
          <h2 className="text-3xl font-bold">
            {adjustOn && feedbackText && applyAllFirstTry(node, sessionAttempts) ? feedbackText.adjust["fast-track"] : deepenOffer(node.subject, node.kind).title}
          </h2>
          <p className="text-xl">어려울 수 있지만, 건너뛰어도 괜찮아.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={() => dispatch({ type: "skip-deepen" })} className="min-h-12 whitespace-nowrap break-keep rounded-full px-6 text-lg text-ink-soft underline">
              다음에 할래
            </button>
            <BigButton icon={deepenOffer(node.subject, node.kind).icon} onClick={() => { dispatch({ type: "accept-deepen" }); resetInput(); }}>
              도전!
            </BigButton>
          </div>
        </Card>
      )}
    </main>
  );
}

/** 과목에 맞는 듣기 목소리(영어는 섞어 읽기, T200)로 감싼다 */
export function LearnSession(props: Props) {
  return (
    <ReadModeProvider subject={props.node.subject}>
      <LearnSessionInner {...props} />
    </ReadModeProvider>
  );
}

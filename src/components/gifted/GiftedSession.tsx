"use client";

import { hasSummary } from "@/lib/rewards/labels";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { IntroBlocks } from "@/components/learn/IntroBlocks";
import { RewardSummaryView } from "@/components/rewards/RewardSummaryView";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import { giftedStage, type ConceptNode, type GiftedTier, type GiftedTierData, type PassageBlock } from "@/lib/content/types";
import { grade, type GradeResult, type Response } from "@/lib/engine/grade";
import { HINT_EMPHASIS_AFTER } from "@/lib/learn/session";
import { TAG_LABEL, TIER_LABEL, canShowSolution, tierPassed, type NextTier } from "@/lib/learn/gifted";
import type { ProgressStore } from "@/lib/progress/store";
import type { RewardSummary } from "@/lib/rewards/server";
import { ScratchPad } from "./ScratchPad";

type Props = {
  node: ConceptNode;
  tier: GiftedTier;
  data: GiftedTierData;
  store: ProgressStore;
  afterSave?: () => Promise<RewardSummary | null>;
  /** 이 층을 통과하면 다음 층이 열리는지 (T253). 없으면 다음 층 문제가 없다 */
  next?: NextTier | null;
};

type Phase = "intro" | "problem" | "done";

/** 영재 심화 트랙 한 층 (T11 §5). 채점은 채점 엔진, 기록은 attempts(stage=giftedN). 숙달도와 무관. */
function GiftedSessionInner({ node, tier, data, store, afterSave, next: nextTier }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<Response | null>(null);
  const [last, setLast] = useState<GradeResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [wrongKey, setWrongKey] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [summary, setSummary] = useState<RewardSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const startedAt = useRef(0);
  // 층 통과 저장이 끝나야 다음 층 입장 확인에서 열린다 (T253)
  const tierSaved = useRef<Promise<void>>(Promise.resolve());
  // 문제가 화면에 나온 때부터 잰다: 답을 적기 전에 생각한 시간도 공부 시간 (T63)
  useEffect(() => {
    // 소개 화면에 머문 시간은 세지 않는다: 문제 화면일 때만 시작
    startedAt.current = phase === "problem" ? Date.now() : 0;
  }, [idx, phase]);
  const { icon, label } = TIER_LABEL[tier];

  const problem = data.problems[idx];
  const solved = last?.status === "correct" || last?.status === "self";

  const check = () => {
    if (!problem || !response) return;
    const result = grade(problem, response);
    setLast(result);
    if (result.status === "invalid") return;
    setAttempts((a) => a + 1);
    void store.recordAttempt({
      nodeId: node.id,
      stage: giftedStage(tier),
      problemId: problem.id,
      response,
      result: result.status,
      hintLevel,
      durationMs: startedAt.current ? Date.now() - startedAt.current : 0,
      createdAt: new Date().toISOString(),
    });
    // 다음 기록은 이번 확인 뒤부터 잰다: 다시 도전한 시간이 겹쳐 세지지 않게 (T63)
    startedAt.current = Date.now();
    if (result.status === "correct" || result.status === "self") setSolvedIds((s) => [...s, problem.id]);
    if (result.status === "wrong") {
      setResponse(null);
      setWrongKey((k) => k + 1);
    }
  };

  const next = async () => {
    if (idx + 1 < data.problems.length) {
      setIdx(idx + 1);
      setResponse(null);
      setLast(null);
      setAttempts(0);
      setHintLevel(0);
      setShowSolution(false);
      return;
    }
    tierSaved.current = Promise.resolve(store.completeGiftedTier({ nodeId: node.id, tier, passed: tierPassed(data, solvedIds) }));
    setPhase("done");
    await tierSaved.current;
  };

  if (summary) return <RewardSummaryView summary={summary} onDone={() => router.push("/progress")} />;

  const header = (
    <header className="flex items-center gap-4">
      <p className="flex-1 text-2xl font-bold">
        <span aria-hidden="true">{icon}</span> {node.title} · {label}
      </p>
      <Link href="/progress" aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
        ✕
      </Link>
    </header>
  );

  if (phase === "intro") {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6">
        {header}
        <Card className="flex flex-1 flex-col gap-6">
          <IntroBlocks blocks={data.intro} />
          <p className="text-lg text-ink-soft">
            문제 {data.problems.length}개 중 {data.pass.minCorrect}개를 해결하면 통과야. 시간은 얼마나 걸려도 괜찮아.
          </p>
          <div className="mt-auto flex justify-end">
            <BigButton icon={icon} onClick={() => setPhase("problem")}>
              도전 시작
            </BigButton>
          </div>
        </Card>
      </main>
    );
  }

  if (phase === "done") {
    const passed = tierPassed(data, solvedIds);
    const nextLabel = nextTier ? TIER_LABEL[nextTier.tier] : null;
    const nextOpen = passed && nextTier?.access.open === true;
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-6xl" aria-hidden="true">{passed ? "🏅" : "🌱"}</p>
        <h1 className="text-3xl font-bold">
          {label} {passed ? "통과!" : "도전 끝!"}
        </h1>
        <p className="text-xl">
          {passed
            ? nextTier && nextLabel
              ? nextTier.access.open
                ? `다음 층 ${nextLabel.icon} ${nextLabel.label}가 열렸어.`
                : `다음 층 ${nextLabel.icon} ${nextLabel.label}는 ${nextTier.access.reason}`
              : "끝까지 생각한 힘이 정말 멋져!"
            : "어려운 문제를 끝까지 생각해 본 것만으로도 큰 힘이 돼. 다음에 다시 도전해 보자."}
        </p>
        {node.gifted?.preview && passed && (
          <p className="rounded-2xl bg-white p-4 text-lg">
            🔭 <MathText md={node.gifted.preview.md} className="inline" />
          </p>
        )}
        <BigButton
          icon="💾"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await tierSaved.current;
            const result = afterSave ? await afterSave().catch(() => null) : null;
            if (result && hasSummary(result)) setSummary(result);
            else router.push("/progress");
          }}
        >
          저장하고 나가기
        </BigButton>
        {nextOpen && nextTier && nextLabel && (
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await tierSaved.current;
              if (afterSave) await afterSave().catch(() => null);
              router.push(`/learn/${node.id}/gifted?tier=${nextTier.tier}`);
            }}
            className="min-h-12 rounded-full px-5 text-xl font-semibold text-brand underline disabled:opacity-40"
          >
            {nextLabel.icon} 저장하고 {nextLabel.label} 바로 하기
          </button>
        )}
      </main>
    );
  }

  if (!problem) return null;
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      {header}
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
        <Card className="flex flex-col gap-4">
          {/* 국어 영재 문제(T155)는 긴 지문을 보며 푼다 */}
          {data.intro.some((b) => b.type === "passage") && <IntroBlocks blocks={data.intro.filter((b): b is PassageBlock => b.type === "passage")} />}
          {problem.visual && <VisualRenderer key={problem.id} block={problem.visual} />}
          <ScratchPad />
        </Card>
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2 text-base text-ink-soft">
            <span>
              {idx + 1} / {data.problems.length}
            </span>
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
          <AnswerInput
            key={`${problem.id}-${wrongKey}`}
            problem={problem}
            disabled={solved}
            onChange={(r) => {
              if (!startedAt.current) startedAt.current = Date.now();
              setResponse(r);
            }}
          />
          {last && <FeedbackBubble feedbackKey={last.feedbackKey} />}
          {last?.status === "wrong" && hintLevel < (problem.hints?.length ?? 0) && (
            <p className="text-lg">좋은 시도야! 힌트를 하나 볼까?</p>
          )}
          {!solved && problem.hints && problem.hints.length > 0 && (
            <div className="flex flex-col gap-2">
              {problem.hints.slice(0, hintLevel).map((h, i) => (
                <div key={i} className="flex items-start gap-2 rounded-xl bg-retry-soft px-4 py-2 text-lg">
                  <span aria-hidden="true">💡</span>
                  <MathText md={h} className="flex-1" />
                </div>
              ))}
              {hintLevel < problem.hints.length && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => h + 1)}
                  className={`min-h-12 w-fit rounded-full border-2 px-5 text-lg font-semibold ${
                    attempts >= HINT_EMPHASIS_AFTER ? "animate-pulse border-brand bg-brand text-white" : "border-line bg-white"
                  }`}
                >
                  💡 힌트 보기 ({hintLevel + 1}/{problem.hints.length})
                </button>
              )}
            </div>
          )}
          {canShowSolution(problem, { solved, hintLevel }) &&
            (showSolution ? (
              <div className="flex flex-col gap-2 rounded-2xl border-2 border-success bg-success-soft p-4">
                <p className="text-lg font-bold">📖 풀이</p>
                <div className="flex items-start gap-3">
                  <MathText md={problem.solution ?? ""} className="flex-1 text-lg" />
                  <ListenButton text={problem.solution ?? ""} />
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setShowSolution(true)} className="min-h-12 w-fit rounded-full border-2 border-success bg-white px-5 text-lg font-semibold">
                📖 풀이 보기
              </button>
            ))}
          <div className="mt-auto flex flex-wrap items-center justify-end gap-3">
            {!solved && (attempts >= 2 || showSolution) && (
              <button type="button" onClick={() => void next()} className="min-h-12 whitespace-nowrap break-keep rounded-full px-5 text-lg text-ink-soft underline">
                다음 문제로 넘어가기
              </button>
            )}
            {solved ? (
              <BigButton icon="➡️" onClick={() => void next()}>
                {idx + 1 >= data.problems.length ? "마치기" : "다음"}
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
export function GiftedSession(props: Props) {
  return (
    <ReadModeProvider subject={props.node.subject}>
      <GiftedSessionInner {...props} />
    </ReadModeProvider>
  );
}

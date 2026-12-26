"use client";

import { useEffect, useRef, useState } from "react";
import { submitChallengeAnswer } from "@/app/actions/challenge";
import { submitAssessmentRetry } from "@/app/actions/practice-retry";
import { IntroBlocks } from "@/components/learn/IntroBlocks";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import type { RetryProblem } from "@/lib/learn/practice-retry";
import { grade, type GradeResult, type Response, type FeedbackKey } from "@/lib/engine/grade";
import { HINT_EMPHASIS_AFTER } from "@/lib/learn/session";
import type { ProgressStore } from "@/lib/progress/store";

export type { RetryProblem } from "@/lib/learn/practice-retry";

type Props = { items: RetryProblem[]; store: ProgressStore; onDone: (solved: number) => void; onSolved: (key: string) => void };

/** 다시 도전할 문제만 모아 푸는 짧은 세션 (T10 §3). 채점·힌트·기록은 학습 화면과 같다. */
export function RetrySession({ items, store, onDone, onSolved }: Props) {
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<Response | null>(null);
  const [last, setLast] = useState<Pick<GradeResult, "status" | "feedbackKey"> | null>(null);
  const [solution,setSolution]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [saveError,setSaveError]=useState(false);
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

  const check = async () => {
    if(!response||busy||solved)return;
    setBusy(true);setSaveError(false);
    try {
      const durationMs=startedAt.current?Date.now()-startedAt.current:0;
      let result:{status:GradeResult["status"]|"locked";feedbackKey?:FeedbackKey;solution?:string};
      if(item.source==="challenge")result=await submitChallengeAnswer(item.nodeId,problem.id,response,hintLevel,durationMs);
      else if(item.source==="unit-test")result=await submitAssessmentRetry(item.nodeId,item.round!,problem.id,response);
      else {
        const graded=grade(problem,response);
        result=graded;
        if(graded.status!=="invalid"&&item.stage)await store.recordAttempt({nodeId:item.nodeId,stage:item.stage,problemId:problem.id,response,result:graded.status,hintLevel,durationMs,createdAt:new Date().toISOString()});
      }
      if(result.status==="locked"){setSaveError(true);return;}
      setLast({status:result.status,feedbackKey:result.feedbackKey??"invalid"});
      if(result.status==="invalid")return;
      setAttempts(a=>a+1);startedAt.current=Date.now();
      if(result.status==="correct"||result.status==="self"){
        setSolvedCount(n=>n+1);onSolved(item.key);setSolution(result.solution??problem.solution??null);
      }
    }catch{setSaveError(true);}finally{setBusy(false);}
  };

  const next = () => {
    if (idx + 1 >= items.length) return onDone(solvedCount);
    setIdx(idx + 1);
    setResponse(null);
    setLast(null);
    setAttempts(0);
    setHintLevel(0);
    setSolution(null);
    setSaveError(false);
  };

  return (
    <ReadModeProvider subject={item.subject}>
    <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
      <Card className="flex flex-col gap-4">
        <p className="text-lg font-semibold text-retry">🔁 {item.unitLabel}</p><p className="text-lg">{item.nodeTitle}</p>
        {item.intro && item.intro.length>0 && <IntroBlocks blocks={item.intro}/>}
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
          disabled={solved||busy}
          onChange={(r) => {
            if (!startedAt.current) startedAt.current = Date.now();
            setResponse(r);
          }}
        />
        {last && <FeedbackBubble feedbackKey={last.feedbackKey} />}
        {saveError && <p className="text-lg text-ink-soft">지금은 기록을 저장할 수 없어요. 잠시 뒤 다시 해 볼까?</p>}
        {solved&&solution&&<MathText md={solution} className="text-lg"/>}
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
            <button type="button" disabled={busy} onClick={next} className="min-h-12 whitespace-nowrap break-keep rounded-full px-5 text-lg text-ink-soft underline">
              다음에 다시 할래
            </button>
          )}
          {solved ? (
            <BigButton icon="▶" onClick={next}>
              {idx + 1 >= items.length ? "마치기" : "다음"}
            </BigButton>
          ) : (
            <BigButton icon="✔" disabled={!response||busy} onClick={()=>void check()}>
              확인
            </BigButton>
          )}
        </div>
      </Card>
    </div>
    </ReadModeProvider>
  );
}

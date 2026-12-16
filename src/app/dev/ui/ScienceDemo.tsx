"use client";

import { useState } from "react";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { MathText } from "@/components/ui/MathText";
import type { Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";

const STATUS: Record<string, string> = { correct: "맞았어", wrong: "다시 해 볼까?", invalid: "다 골라 줘", self: "스스로 점검" };
const SHORT: Record<string, string> = { "too-short": "조금만 더 써 볼까?" };

/** 입력 견본: 순서·짝 맞추기(T113, science-ui-sample.json), 짧은 답·근거 고르기·긴 글(T155, korean-ui-sample.json) */
export function ScienceDemo({ problems, prefix = "science" }: { problems: Problem[]; prefix?: string }) {
  return (
    <div className="flex flex-col gap-8">
      {problems.map((p) => (
        <One key={p.id} problem={p} prefix={prefix} />
      ))}
    </div>
  );
}

function One({ problem, prefix }: { problem: Problem; prefix: string }) {
  const [response, setResponse] = useState<Response | null>(null);
  return (
    <div data-testid={`${prefix}-${problem.answer.kind}`} className="flex flex-col gap-3">
      <MathText md={problem.prompt} className="text-xl" />
      <AnswerInput problem={problem} disabled={false} onChange={setResponse} />
      <p className="text-ink-soft">채점: {response ? (SHORT[grade(problem, response).feedbackKey] ?? STATUS[grade(problem, response).status]) : "(비어 있음)"}</p>
    </div>
  );
}

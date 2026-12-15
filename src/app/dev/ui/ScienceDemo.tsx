"use client";

import { useState } from "react";
import { AnswerInput } from "@/components/learn/AnswerInput";
import { MathText } from "@/components/ui/MathText";
import type { Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";

const STATUS: Record<string, string> = { correct: "맞았어", wrong: "다시 해 볼까?", invalid: "다 골라 줘", self: "스스로 점검" };

/** 순서·짝 맞추기 입력 견본 (T113). 문제는 content/meta/science-ui-sample.json 에서 받는다 */
export function ScienceDemo({ problems }: { problems: Problem[] }) {
  return (
    <div className="flex flex-col gap-8">
      {problems.map((p) => (
        <One key={p.id} problem={p} />
      ))}
    </div>
  );
}

function One({ problem }: { problem: Problem }) {
  const [response, setResponse] = useState<Response | null>(null);
  return (
    <div data-testid={`science-${problem.answer.kind}`} className="flex flex-col gap-3">
      <MathText md={problem.prompt} className="text-xl" />
      <AnswerInput problem={problem} disabled={false} onChange={setResponse} />
      <p className="text-ink-soft">채점: {response ? STATUS[grade(problem, response).status] : "(비어 있음)"}</p>
    </div>
  );
}

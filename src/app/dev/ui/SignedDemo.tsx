"use client";

import { useState } from "react";
import { AnswerInput } from "@/components/learn/AnswerInput";
import type { Problem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import { MathText } from "@/components/ui/MathText";

/** 부호 있는 답 입력 견본 (T41): 콘텐츠의 signed 수 문제 하나와 분수 문제 하나 */
export function SignedDemo({ numberProblem, fractionProblem }: { numberProblem: Problem; fractionProblem: Problem }) {
  const [num, setNum] = useState<Response | null>(null);
  const [frac, setFrac] = useState<Response | null>(null);
  const show = (r: Response | null) => {
    if (!r) return "(비어 있음)";
    if (r.kind === "number") return r.value === null ? "(비어 있음)" : String(r.value);
    if (r.kind === "fraction") return r.value ? `${r.value[0]}/${r.value[1]}` : "(비어 있음)";
    return "";
  };
  return (
    <div className="flex flex-col gap-6">
      <div data-testid="signed-number" className="flex flex-col gap-2">
        <MathText md={numberProblem.prompt} className="text-xl" />
        <AnswerInput problem={numberProblem} disabled={false} onChange={setNum} />
        <p className="text-ink-soft">입력값: {show(num)}</p>
      </div>
      <div data-testid="signed-fraction" className="flex flex-col gap-2">
        <MathText md={fractionProblem.prompt} className="text-xl" />
        <AnswerInput problem={fractionProblem} disabled={false} onChange={setFrac} />
        <p className="text-ink-soft">입력값: {show(frac)}</p>
      </div>
    </div>
  );
}

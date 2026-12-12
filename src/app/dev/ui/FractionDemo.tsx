"use client";

import { useState } from "react";
import { FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { FractionInput } from "@/components/ui/FractionInput";
import type { Fraction } from "@/lib/content/types";

export function FractionDemo() {
  const [value, setValue] = useState<Fraction | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <FractionInput onChange={setValue} />
      <p className="text-ink-soft">입력값: {value ? `${value[0]}/${value[1]}` : "(비어 있음)"}</p>
      {value && <FeedbackBubble feedbackKey={value[0] * 4 === value[1] * 3 ? "correct" : "wrong"} />}
    </div>
  );
}

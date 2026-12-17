"use client";

import { PhonicsCheckSession } from "@/components/english/PhonicsCheckSession";
import { PhonicsPracticeSession } from "@/components/english/PhonicsPracticeSession";
import { publicCheck, scoreCheck, scorePractice, type PhonicsAreaId, type PhonicsCheck } from "@/lib/english/phonics";
import { answerText } from "@/lib/learn/unit-test";

/** 화면 점검용: 서버 대신 이 자리에서 채점한다 (기록 없음) */
export function DevPhonicsCheck({ check, area }: { check: PhonicsCheck; area?: PhonicsAreaId }) {
  const pub = publicCheck(check);
  if (area) {
    const a = pub.areas.find((x) => x.id === area);
    if (!a) return null;
    return (
      <PhonicsPracticeSession
        area={a}
        pass={check.practicePass}
        backHref="/dev/english-check"
        submit={async (responses) => {
          const result = scorePractice(check, area, responses);
          if (!result) return { status: "locked" };
          const full = check.areas.find((x) => x.id === area)?.practice ?? [];
          return { status: "done", result, review: full.map((p) => ({ id: p.id, correctAnswer: answerText(p) })) };
        }}
      />
    );
  }
  return (
    <PhonicsCheckSession
      check={pub}
      practiceHref={(a) => `/dev/english-check?area=${a}`}
      exitHref="/dev/english-check"
      submit={async (responses) => {
        const { correct, total, areas } = scoreCheck(check, responses);
        return { status: "done", result: { correct, total, areas } };
      }}
    />
  );
}

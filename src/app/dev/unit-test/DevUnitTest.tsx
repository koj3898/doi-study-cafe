"use client";

import { UnitTestSession } from "@/components/unit-test/UnitTestSession";
import type { UnitTestProblem } from "@/lib/content/types";
import { answerText, publicRound, scoreRound } from "@/lib/learn/unit-test";

/** 화면 점검용: 서버 대신 이 자리에서 채점한다 (기록·포인트 없음) */
export function DevUnitTest({ title, round, problems }: { title: string; round: number; problems: UnitTestProblem[] }) {
  return (
    <UnitTestSession
      title={title}
      round={round}
      problems={publicRound(problems)}
      submit={async (responses) => ({
        status: "done",
        result: scoreRound(problems, responses),
        review: problems.map((p) => ({ id: p.id, correctAnswer: answerText(p), solution: p.solution })),
        bonus: 50,
      })}
    />
  );
}

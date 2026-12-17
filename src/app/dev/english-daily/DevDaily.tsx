"use client";

import { DailySession } from "@/components/english/DailySession";
import { keyOfProblem, reviewOf, scoreDaily, type DailySet } from "@/lib/english/daily";
import { publicRound } from "@/lib/learn/unit-test";

/** 화면 점검용: 서버 대신 이 자리에서 채점한다 (기록 없음) */
export function DevDaily({ set }: { set: DailySet }) {
  const byKey = new Map(set.words.map((w) => [w.key, w]));
  return (
    <DailySession
      day={set.day}
      wordCount={set.words.length}
      problems={publicRound(set.problems)}
      speak={set.speak}
      ready
      exitHref="/dev/english-daily"
      submit={async (_day, ids, responses) => {
        const problems = set.problems.filter((p) => ids.includes(p.id));
        const result = scoreDaily(problems, responses);
        return { status: "done", result, review: problems.map((p) => reviewOf(p, byKey.get(keyOfProblem(p.id) ?? ""))) };
      }}
    />
  );
}

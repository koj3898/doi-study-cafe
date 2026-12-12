"use client";

import { ChallengeSession } from "@/components/challenge/ChallengeSession";
import type { UnitChallenge } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";

/** 화면 점검용: 서버 대신 이 자리에서 채점한다 (기록·포인트 없음) */
export function DevChallenge({ ch, solved }: { ch: UnitChallenge; solved: string[] }) {
  return (
    <ChallengeSession
      title={ch.title}
      intro={ch.intro}
      problems={ch.problems.map((p) => (solved.includes(p.id) ? p : { ...p, solution: undefined }))}
      solved={solved}
      team="우리 팀이 함께 푼 단원 도전: 2 / 3"
      submit={async (pid, response) => {
        const p = ch.problems.find((x) => x.id === pid)!;
        const r = grade(p, response);
        if (r.status === "invalid") return { status: "invalid", feedbackKey: "invalid" };
        return r.status === "correct" ? { status: "correct", feedbackKey: "correct", solution: p.solution } : { status: "wrong", feedbackKey: r.feedbackKey };
      }}
    />
  );
}

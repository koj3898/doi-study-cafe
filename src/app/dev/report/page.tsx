import { WeeklyReportView } from "@/components/assess/WeeklyReportView";
import type { AssessAttempt } from "@/lib/assess/metrics";
import { buildWeeklyReport } from "@/lib/assess/report";
import { assessChild } from "@/lib/assess/summary";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes } from "@/lib/content/loader";
import { newProgress } from "@/lib/engine/mastery";

/** 보호자 주간 리포트 점검용 (예시 데이터, 실제 아이 기록 아님) */
const NOW = new Date("2027-03-10T09:00:00+09:00");
const at = (daysAgo: number) => new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString();

export default function DevReportPage() {
  const nodes = loadAllNodes();
  const node = nodes.find((n) => n.id === "m.e5.frac.simplify") ?? nodes[0];
  if (!node) return null;
  const a = (stage: string, problem_id: string, daysAgo: number, result = "correct", response?: unknown): AssessAttempt => ({
    node_id: node.id, stage, problem_id, result, hint_level: 0, created_at: at(daysAgo), response,
  });
  const attempts: AssessAttempt[] = [
    ...["c1", "c2", "c3", "p1", "p3"].map((p) => a(p[0] === "c" ? "concept" : "principle", p, 6)),
    a("principle", "p2", 6, "wrong", { kind: "fraction", value: [4, 8] }),
    a("principle", "p2", 1, "wrong", { kind: "fraction", value: [4, 8] }),
    ...["a1", "a2", "a3", "a4", "a5"].map((p) => a("apply", p, 1)),
    ...["r1", "r2", "r3"].map((p) => a("reallife", p, 0)),
  ];
  const progress = [{ ...newProgress(node.id, true), status: "mastered" as const, mastery: 88, lastStudiedAt: at(0), nextReviewAt: at(-1), deepenDone: true, giftedTier: 1 }];
  const assessments = assessChild({ attempts, progress, nodes, now: NOW });
  const history = [
    { day: "2027-02-19", domain: "all" as const, level: "L1" as const },
    { day: "2027-02-26", domain: "all" as const, level: "L2" as const },
    { day: "2027-03-05", domain: "all" as const, level: "L2" as const },
    { day: "2027-03-10", domain: "all" as const, level: "L3" as const },
    { day: "2027-03-10", domain: "number-operation" as const, level: "L3" as const },
  ];
  const adjustments = [{ id: 1, node_id: node.id, kind: "test-out", reason: "확인 문제 2개를 힌트 없이 맞혀 개념·원리를 건너뛰었어요.", created_at: at(1), reverted_at: null }];
  const text = loadFeedbackText();
  const report = buildWeeklyReport({ attempts, progress, nodes, assessments, history, adjustments, text, now: NOW });
  return <WeeklyReportView child={{ id: "dev", nickname: "도이" }} report={report} settings={{ autoAdjust: true, override: {} }} text={text} tablesReady />;
}

import type { ConceptNode } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { hasStarted } from "@/lib/learn/started";

/** 이달의 생각거리 (T198) 한 편: 초등용 하나, 중등용 하나가 한 달 묶음 */
export type IssueLevel = "elementary" | "middle";
export type IssueState = "new" | "reading" | "done";
export type Issue = { nodeId: string; month: string; level: IssueLevel; title: string; summary: string; state: IssueState; href: string };
export type IssueBundle = { month: string; label: string; stale: boolean; issues: Issue[] };

/** 1년이 지난 묶음에 붙이는 안내 */
export const STALE_NOTE = "1년 넘게 지난 이야기라, 지금은 상황이 달라졌을 수 있어요.";

const MONTH_RE = /\.(\d{4})-(\d{2})$/;

/** id 끝의 발행 달 "YYYY-MM" (예: k.e5.issue.2027-01 → 2027-01). 없으면 undefined */
export function issueMonth(id: string): string | undefined {
  const m = MONTH_RE.exec(id);
  return m ? `${m[1]}-${m[2]}` : undefined;
}

export function monthLabel(month: string): string {
  const [y, m] = month.split("-");
  return `${y}년 ${Number(m)}월`;
}

/** 발행 달에서 12개월이 넘게 지났는지 (예: 2027-01 묶음은 2028-02 부터 안내를 붙인다) */
export function isStale(month: string, now: Date): boolean {
  const [y, m] = month.split("-").map(Number);
  const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  return months > 12;
}

function levelOf(n: ConceptNode): IssueLevel {
  return n.grade.startsWith("e") ? "elementary" : "middle";
}

/** 생각거리를 달마다 묶어 최신 달부터 늘어놓는다. 묶음 안에서는 초등 → 중등 */
export function issueBundles(nodes: ConceptNode[], now: Date, progress: NodeProgress[] = []): IssueBundle[] {
  const byId = new Map(progress.map((p) => [p.nodeId, p]));
  const months = new Map<string, Issue[]>();
  for (const n of nodes) {
    const month = issueMonth(n.id);
    if (!month) continue;
    const p = byId.get(n.id);
    const state: IssueState = p?.status === "mastered" || p?.status === "review" ? "done" : hasStarted(p, n) ? "reading" : "new";
    const href = state === "reading" && p && p.currentStage !== "concept" ? `/learn/${n.id}?stage=${p.currentStage}` : `/learn/${n.id}`;
    months.set(month, [...(months.get(month) ?? []), { nodeId: n.id, month, level: levelOf(n), title: n.title, summary: n.summary, state, href }]);
  }
  return [...months.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([month, issues]) => ({
      month,
      label: monthLabel(month),
      stale: isStale(month, now),
      issues: issues.sort((a, b) => (a.level === b.level ? 0 : a.level === "elementary" ? -1 : 1)),
    }));
}

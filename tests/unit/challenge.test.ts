import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import type { NodeProgress } from "@/lib/engine/mastery";
import { challengeAccess, publicProblems, solvedIds, teamLine } from "@/lib/learn/challenge";
import { POINTS } from "@/lib/rewards/config";
import { deservedEvents, earnedBadges, selectNewEvents, type AttemptLite, type PointEvent } from "@/lib/rewards/points";

const ch = loadChallenge("m.e5.ch.frac-simplify-common")!;
const prog = (nodeId: string, status: NodeProgress["status"], giftedTier = 0): NodeProgress => ({
  nodeId, mastery: 90, status, currentStage: "apply", consecutivePasses: 2, lastStudiedAt: null, nextReviewAt: null, reviewStep: 0, deepenDone: false, giftedTier,
});

describe("단원 도전 열림 조건", () => {
  it("단원 개념을 모두 익히고 2층 통과가 하나 있어야 열린다", () => {
    const all = ch.nodes.map((id, i) => prog(id, i === 0 ? "review" : "mastered", i === 1 ? 2 : 1));
    expect(challengeAccess(ch, all)).toEqual({ open: true });
  });
  it("익히지 않은 개념과 2층 조건을 알려 준다", () => {
    const a = challengeAccess(ch, [prog(ch.nodes[0]!, "mastered", 1), prog(ch.nodes[1]!, "learning", 3)], new Map([[ch.nodes[1]!, "약분"]]));
    expect(a.open).toBe(false);
    if (!a.open) expect(a.reasons[0]).toContain("약분");
    const b = challengeAccess(ch, ch.nodes.map((id) => prog(id, "mastered", 1)));
    expect(b).toEqual({ open: false, reasons: ["단원 개념 중 하나에서 🚀 도전 문제 층을 통과하면 열려요."] });
  });
});

describe("푼 문제와 풀이 숨기기", () => {
  const at = (pid: string, result: string, node = ch.id, stage = "challenge") => ({ node_id: node, stage, problem_id: pid, result });
  it("이 단원 도전에서 맞힌 문제만", () => {
    expect(solvedIds([at("c1", "correct"), at("c1", "correct"), at("c2", "wrong"), at("c3", "correct", "other"), at("c3", "correct", ch.id, "apply"), at("zz", "correct")], ch)).toEqual(["c1"]);
  });
  it("풀이는 맞힌 문제만 보낸다", () => {
    const ps = publicProblems(ch, ["c2"]);
    expect(ps.map((p) => Boolean(p.solution))).toEqual([false, true, false]);
    expect(ps[0]!.hints).toHaveLength(3);
  });
  it("팀 합계 문장은 친구가 있을 때만", () => {
    expect(teamLine(null, 3)).toBeNull();
    expect(teamLine({ members: 1, solved: 1 }, 3)).toBeNull();
    expect(teamLine({ members: 3, solved: 2 }, 3)).toBe("우리 팀이 함께 푼 단원 도전: 2 / 3");
    expect(teamLine({ members: 3, solved: 9 }, 3)).toBe("우리 팀이 함께 푼 단원 도전: 3 / 3");
  });
});

describe("단원 도전 포인트·배지", () => {
  const a = (pid: string, result: AttemptLite["result"], t: string): AttemptLite => ({ node_id: ch.id, stage: "challenge", problem_id: pid, result, hint_level: 2, confidence: null, created_at: t });
  const now = new Date("2027-03-10T12:00:00+09:00");
  it("문제당 한 번 80점, 정답·다시 도전 점수는 따로 없다", () => {
    const ev = deservedEvents({
      attempts: [a("c1", "wrong", "2027-03-10T01:00:00Z"), a("c1", "correct", "2027-03-10T01:05:00Z"), a("c1", "correct", "2027-03-11T01:05:00Z"), a("made-up", "correct", "2027-03-10T01:06:00Z")],
      progress: [],
      passRules: new Map(),
      existing: [],
      now,
      challengeProblems: new Set([`${ch.id}:c1`]),
    });
    expect(ev.filter((e) => e.kind === "challenge")).toEqual([{ key: `challenge:${ch.id}:c1`, kind: "challenge", points: POINTS.challengeSolved, day: "2027-03-10", node_id: ch.id }]);
    expect(ev.some((e) => e.kind === "correct" || e.kind === "effort")).toBe(false);
    expect(ev.some((e) => e.kind === "daily")).toBe(true);
  });
  it("하루 상한을 넘어도 단원 도전 점수는 준다", () => {
    const full: PointEvent[] = [{ key: "x", kind: "correct", points: POINTS.dailyCap, day: "2027-03-10", node_id: null }];
    const cand: PointEvent[] = [
      { key: "challenge:a:c1", kind: "challenge", points: 80, day: "2027-03-10", node_id: "a" },
      { key: "y", kind: "correct", points: 10, day: "2027-03-10", node_id: null },
    ];
    expect(selectNewEvents(cand, full).map((e) => e.key)).toEqual(["challenge:a:c1"]);
    // 이미 받은 단원 도전 점수는 다른 포인트의 하루 상한 계산에 들어가지 않는다
    expect(selectNewEvents([{ key: "z", kind: "correct", points: 10, day: "2027-03-10", node_id: null }], [{ key: "challenge:a:c1", kind: "challenge", points: 80, day: "2027-03-10" }])).toHaveLength(1);
  });
  it("단원 문제를 모두 풀면 단원 배지", () => {
    const rule = { id: ch.id, badgeId: ch.badge.id, problemIds: ["c1", "c2", "c3"] };
    const ev = (ids: string[]) => ids.map((pid) => ({ kind: "challenge" as const, key: `challenge:${ch.id}:${pid}` }));
    expect(earnedBadges(ev(["c1", "c2"]), [rule])).not.toContain(ch.badge.id);
    expect(earnedBadges(ev(["c1", "c2", "c3"]), [rule])).toContain(ch.badge.id);
    expect(earnedBadges(ev(["c1"]), [{ ...rule, problemIds: [] }])).toEqual([]);
  });
});

import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { loadChallenges } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import { loadBadges } from "@/lib/rewards/badges";
import { fixtureRewardsView, fixtureSummary } from "@/lib/rewards/fixtures";
import { groupGained } from "@/lib/rewards/labels";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));
const { loadRewardStatus, syncRewards } = await import("@/lib/rewards/server");

const KID = "kid";
const NOW = new Date("2027-03-10T20:00:00+09:00");
const nodes = loadAllNodes();

function seed() {
  const fake = new FakeSupabase();
  const t = (m: number) => new Date(Date.parse("2027-03-10T10:00:00+09:00") + m * 60_000).toISOString();
  ["c1", "c2", "c3"].forEach((p, i) =>
    fake.insertRow("attempts", { child_id: KID, node_id: "m.e5.frac.simplify", stage: "concept", problem_id: p, result: "correct", hint_level: 0, confidence: null, created_at: t(i) }),
  );
  fake.insertRow("attempts", { child_id: KID, node_id: "m.e5.frac.simplify", stage: "apply", problem_id: "a1", result: "correct", hint_level: 0, confidence: 4, created_at: t(9) });
  fake.insertRow("attempts", { child_id: "other", node_id: "m.e5.frac.simplify", stage: "concept", problem_id: "c1", result: "correct", hint_level: 0, confidence: null, created_at: t(1) });
  return fake;
}

describe("포인트 동기화 (서버)", () => {
  it("기록에서 포인트·배지를 계산해 저장하고, 다시 불러도 중복 지급하지 않는다", async () => {
    const fake = seed();
    const db = fake as unknown as SupabaseClient;
    const first = await syncRewards(db, KID, nodes, NOW);
    // 오늘 첫 공부 10 + 정답 4개 40 + 개념 단계 통과 20 + 노드 완주 30
    expect(first.gainedTotal).toBe(100);
    expect(first.levelBefore.level).toBe(1);
    expect(first.levelAfter.level).toBe(2);
    expect(first.newBadges.map((b) => b.id)).toEqual(["first-node", "stage-perfect"]);
    expect(fake.tables.point_events?.every((e) => e.child_id === KID)).toBe(true);

    const again = await syncRewards(db, KID, nodes, NOW);
    expect(again.gainedTotal).toBe(0);
    expect(again.newBadges).toEqual([]);
  });

  it("잔액 = 받은 포인트 − 승인 − 대기", async () => {
    const fake = seed();
    const db = fake as unknown as SupabaseClient;
    await syncRewards(db, KID, nodes, NOW);
    fake.insertRow("reward_requests", { child_id: KID, cost: 30, status: "approved" });
    fake.insertRow("reward_requests", { child_id: KID, cost: 20, status: "pending" });
    const s = await loadRewardStatus(db, KID);
    expect(s).toMatchObject({ xp: 100, available: 50, held: 20 });
  });

  it("DB 오류는 알린다", async () => {
    const fake = seed();
    fake.failOn = "select:attempts";
    await expect(syncRewards(fake as unknown as SupabaseClient, KID, nodes, NOW)).rejects.toThrow("fail");
  });
});

describe("표시용 도우미", () => {
  it("같은 종류 포인트를 묶는다", () => {
    expect(groupGained([{ kind: "correct", points: 10 }, { kind: "correct", points: 10 }, { kind: "node", points: 30 }])).toEqual([
      { kind: "correct", label: "스스로 맞힌 문제", count: 2, points: 20 },
      { kind: "node", label: "개념 끝까지 완주", count: 1, points: 30 },
    ]);
  });
  it("점검용 예시 데이터는 배지 콘텐츠와 맞는다", () => {
    const badges = loadBadges();
    const challengeBadges = loadChallenges().map((c) => c.badge.id);
    expect(badges.filter((b) => b.id.startsWith("ch-")).map((b) => b.id).sort()).toEqual(challengeBadges.sort());
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
    expect(badges.filter((b) => !b.id.startsWith("ch-"))).toHaveLength(15);
    expect(fixtureRewardsView(badges).badges.filter((b) => b.earned)).toHaveLength(3);
    const s = fixtureSummary(badges);
    expect(s.gained.reduce((t, g) => t + g.points, 0)).toBe(s.gainedTotal);
  });
});

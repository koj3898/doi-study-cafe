import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));
const { guestProgressView, loadPracticeView, loadProgressView } = await import("@/lib/learn/views");

const node = loadNode("m.e5.frac.simplify");
const NOW = new Date("2027-03-10T09:00:00+09:00");
const first = node.stages.concept.problems[0]?.id as string;

describe("나의 진도 데이터", () => {
  it("연결 전 미리보기: 레벨 1, 첫 노드 학습 가능", () => {
    const v = guestProgressView([node], NOW);
    expect(v.level.level).toBe(1);
    expect(v.groups[0]?.nodes[0]?.status).toBe("learning");
    expect(v.readOnly).toBe(false);
  });

  it("로그인한 아이: 레벨·배지·이번 주·지도", async () => {
    const fake = new FakeSupabase();
    fake.insertRow("point_events", { child_id: "k", points: 150 });
    fake.insertRow("badges_earned", { child_id: "k", badge_id: "first-node" });
    fake.insertRow("attempts", { child_id: "k", created_at: "2027-03-09T08:00:00+09:00" });
    fake.insertRow("node_progress", { child_id: "k", node_id: node.id, mastery: 30, status: "learning", current_stage: "principle", consecutive_passes: 0, last_studied_at: null, next_review_at: null, review_step: 0, deepen_done: false });
    const v = await loadProgressView(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, [node], true, NOW);
    expect(v).toMatchObject({ nickname: "도이", badges: 1, available: 150, readOnly: true });
    expect(v.level.level).toBe(2);
    expect(v.week.studiedDays).toBe(1);
    expect(v.groups[0]?.nodes[0]).toMatchObject({ mastery: 30, stagesDone: 1 });
  });

  it("DB 오류는 알린다", async () => {
    const fake = new FakeSupabase();
    fake.failOn = "select:badges_earned";
    await expect(loadProgressView(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, [node], false, NOW)).rejects.toThrow("fail");
  });
});

describe("다시 풀기 데이터", () => {
  it("오늘 복습과 다시 도전할 문제", async () => {
    const fake = new FakeSupabase();
    fake.insertRow("node_progress", { child_id: "k", node_id: node.id, mastery: 90, status: "mastered", current_stage: "apply", consecutive_passes: 2, last_studied_at: null, next_review_at: "2027-03-09T00:00:00Z", review_step: 0, deepen_done: false });
    fake.insertRow("attempts", { child_id: "k", node_id: node.id, stage: "concept", problem_id: first, result: "wrong", created_at: "2027-03-09T08:00:00+09:00" });
    const v = await loadPracticeView(fake as unknown as SupabaseClient, "k", [node], NOW);
    expect(v.reviews.map((r) => r.nodeId)).toEqual([node.id]);
    expect(v.retry).toEqual([{ nodeId: node.id, stage: "concept", problemId: first }]);
  });
});

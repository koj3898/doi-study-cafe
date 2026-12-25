import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));
const { adaptiveFor, assessFor, kstDate, loadChildSettings, loadLevelHistory, loadWeeklyReport, parseOverride, recordAdjustment, snapshotLevels } = await import("@/lib/assess/server");
const { loadFeedbackText } = await import("@/lib/content/feedback");

const node = loadNode("m.e5.frac.simplify");
const NOW = new Date("2027-03-10T09:00:00+09:00");
const sb = (f: FakeSupabase) => f as unknown as SupabaseClient;

function seed(f: FakeSupabase, n: number) {
  for (let i = 0; i < n; i++) {
    f.insertRow("attempts", { child_id: "k", node_id: node.id, stage: "concept", problem_id: `x${i}`, result: "correct", hint_level: 0, created_at: "2027-03-09T10:00:00+09:00", response: null });
  }
  f.insertRow("node_progress", { child_id: "k", node_id: node.id, mastery: 70, status: "learning", current_stage: "apply", consecutive_passes: 0, last_studied_at: "2027-03-09T10:00:00+09:00", next_review_at: null, review_step: 0, deepen_done: false });
}

describe("수준 평가 서버", () => {
  it("한국 날짜, 보호자 지정 읽기", async () => {
    expect(kstDate(new Date("2027-03-09T20:00:00Z"))).toBe("2027-03-10");
    expect(parseOverride({ all: "L3", "number-operation": "L9" })).toEqual({ all: "L3" });
    expect(parseOverride(null)).toEqual({});
    const f = new FakeSupabase();
    f.insertRow("profiles", { id: "k", auto_adjust: false, level_override: { all: "L2" } });
    expect(await loadChildSettings(sb(f), "k")).toEqual({ autoAdjust: false, override: { all: "L2" } });
    f.failOn = "select:profiles"; // 마이그레이션 전: 기본값
    expect(await loadChildSettings(sb(f), "k")).toEqual({ autoAdjust: true, override: {} });
  });

  it("판정하고 오늘 줄을 저장, 레벨이 오르면 up", async () => {
    const f = new FakeSupabase();
    seed(f, 12);
    f.insertRow("level_snapshots", { child_id: "k", day: "2027-03-01", domain: "all", level: "L1" });
    const r = await snapshotLevels(sb(f), "k", [node], NOW);
    expect(r).toMatchObject({ level: "L2", change: "up" });
    // 레벨 변경은 조정 기록에 남고, 되돌리면 이전 레벨로
    expect(f.tables.adjustments).toEqual([expect.objectContaining({ kind: "level", node_id: null, undo: { level: "L1" }, reason: expect.stringContaining("1단계 → 2단계") })]);
    expect(f.tables.level_snapshots?.filter((s) => s.day === "2027-03-10").map((s) => s.domain)).toEqual(["all", "number-operation"]);
    // 같은 날 다시 불러도 한 줄, 변화 없음
    const again = await snapshotLevels(sb(f), "k", [node], NOW);
    expect(again.change).toBe("same");
    expect(f.tables.level_snapshots?.length).toBe(3);
    expect((await loadLevelHistory(sb(f), "k", 28, NOW)).map((h) => h.day)).toEqual(["2027-03-01", "2027-03-10", "2027-03-10"]);
  });

  it("처음 판정·알아보는 중", async () => {
    const f = new FakeSupabase();
    seed(f, 3);
    expect(await snapshotLevels(sb(f), "k", [node], NOW)).toMatchObject({ level: "unknown", change: "same" });
    const g = new FakeSupabase();
    seed(g, 12);
    g.insertRow("level_snapshots", { child_id: "k", day: "2027-03-01", domain: "all", level: "unknown" });
    expect((await snapshotLevels(sb(g), "k", [node], NOW)).change).toBe("first");
  });

  it("보호자 지정이 있으면 그 레벨", async () => {
    const f = new FakeSupabase();
    seed(f, 12);
    f.insertRow("profiles", { id: "k", auto_adjust: true, level_override: { all: "L4" } });
    const r = await assessFor(sb(f), "k", [node], NOW);
    expect(r[0]).toMatchObject({ domain: "all", level: "L4", overridden: true });
  });

  it("주간 리포트: 기록 표가 없으면 추이·조정 없이", async () => {
    const f = new FakeSupabase();
    seed(f, 12);
    f.insertRow("adjustments", { id: 1, child_id: "k", node_id: node.id, kind: "test-out", reason: "확인 문제 통과", created_at: "2027-03-09T10:00:00+09:00", reverted_at: null });
    const ok = await loadWeeklyReport(sb(f), "k", [node], loadFeedbackText(), NOW);
    expect(ok.tablesReady).toBe(true);
    expect(ok.report.adjustments).toHaveLength(1);
    f.failOn = "select:level_snapshots";
    expect((await loadWeeklyReport(sb(f), "k", [node], loadFeedbackText(), NOW)).tablesReady).toBe(false);
    f.failOn = "select:adjustments";
    const r = await loadWeeklyReport(sb(f), "k", [node], loadFeedbackText(), NOW);
    expect(r.tablesReady).toBe(false);
    expect(r.report.adjustments).toEqual([]);
  });

  it("자동 조정 값: 꺼져 있으면 하루 1개·배율 1", async () => {
    const f = new FakeSupabase();
    seed(f, 12);
    f.insertRow("profiles", { id: "k", auto_adjust: false, level_override: {} });
    expect(await adaptiveFor(sb(f), "k", [node], NOW)).toMatchObject({ level: "L2", newCount: 1, reviewMultiplier: 1, settings: { autoAdjust: false } });
    const g = new FakeSupabase();
    seed(g, 12);
    expect((await adaptiveFor(sb(g), "k", [node], NOW)).settings.autoAdjust).toBe(true);
  });

  it("조정 기록은 같은 날 같은 종류·노드 한 번만", async () => {
    const f = new FakeSupabase();
    const row = { kind: "test-out", nodeId: node.id, reason: "확인 문제 통과" };
    expect(await recordAdjustment(sb(f), "k", row, NOW)).toBe(true);
    expect(await recordAdjustment(sb(f), "k", row, NOW)).toBe(false);
    expect(await recordAdjustment(sb(f), "k", { ...row, kind: "level", nodeId: null }, NOW)).toBe(true);
    expect(await recordAdjustment(sb(f), "k", row, new Date(NOW.getTime() + 86_400_000))).toBe(true);
    expect(f.tables.adjustments).toHaveLength(3);
  });

  it("DB 오류는 알린다", async () => {
    const f = new FakeSupabase();
    f.failOn = "upsert:level_snapshots";
    await expect(snapshotLevels(sb(f), "k", [node], NOW)).rejects.toThrow("fail");
  });
});

import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import { newProgress } from "@/lib/engine/mastery";
import { attemptToRow, progressFromRow, progressToRow } from "@/lib/progress/rows";
import type { AttemptRecord } from "@/lib/progress/store";
import { createSupabaseProgressStore, loadProgress, recommendTodayFor } from "@/lib/progress/supabase-store";
import { FakeSupabase } from "./fake-supabase";

const CHILD = "child-1";
const T0 = new Date("2027-03-02T09:00:00.000Z");
const at = (d: number) => new Date(T0.getTime() + d * DAY_MS);
const node = (id: string, prerequisites: string[] = []) => ({ id, prerequisites }) as unknown as ConceptNode;

function setup(now = T0) {
  const fake = new FakeSupabase();
  let clock = now;
  const deps = { client: fake as unknown as SupabaseClient, childId: CHILD, now: () => clock };
  return { fake, deps, store: createSupabaseProgressStore(deps), setNow: (d: Date) => (clock = d) };
}

const rec = (over: Partial<AttemptRecord> = {}): AttemptRecord => ({
  nodeId: "a",
  stage: "apply",
  problemId: "a1",
  response: { kind: "number", value: 1 },
  result: "correct",
  hintLevel: 0,
  durationMs: 1000,
  createdAt: T0.toISOString(),
  ...over,
});

describe("rows", () => {
  it("진도 행 ↔ 객체 왕복", () => {
    const p = { ...newProgress("a", true), mastery: 42.4, lastStudiedAt: T0.toISOString() };
    const row = progressToRow(CHILD, p);
    expect(row.mastery).toBe(42);
    expect(progressFromRow({ ...row, last_studied_at: "2027-03-02T18:00:00+09:00" }).lastStudiedAt).toBe(T0.toISOString());
  });
  it("기록 행은 힌트 0~5, 시간 0 이상으로 맞춘다", () => {
    const row = attemptToRow(CHILD, rec({ hintLevel: 9, durationMs: -5, response: undefined }));
    expect([row.hint_level, row.duration_ms, row.response]).toEqual([5, 0, null]);
  });
});

describe("Supabase 진도 저장소", () => {
  it("문제를 풀면 기록을 남기고 숙달도를 올린다", async () => {
    const { fake, store, deps } = setup();
    await store.recordAttempt(rec());
    await store.recordAttempt(rec({ result: "wrong" }));
    expect(fake.tables.attempts).toHaveLength(2);
    const [p] = await loadProgress(deps);
    expect(p?.mastery).toBe(12 - 6);
    expect(p?.status).toBe("learning");
  });

  it("apply 를 두 번 통과하고 숙달도 80 이상이면 익힘, 다음 날 복습 추천", async () => {
    const { store, deps, setNow } = setup();
    for (let i = 0; i < 7; i++) await store.recordAttempt(rec());
    await store.completeStage({ nodeId: "a", stage: "apply", passed: true });
    await store.completeStage({ nodeId: "a", stage: "apply", passed: true });
    const [p] = await loadProgress(deps);
    expect(p?.status).toBe("mastered");
    expect(p?.masteredAt).toBe(T0.toISOString());
    setNow(at(1));
    expect(await recommendTodayFor(deps, [node("a"), node("b", ["a"])])).toEqual({ newConcept: "b", review: "a" });
  });

  it("기다리지 않고 연달아 저장해도 단계 이동과 숙달도가 서로 덮어쓰지 않는다 (T254)", async () => {
    const { store, deps } = setup();
    // 학습 화면은 채점 기록과 단계 마침을 기다리지 않고 보낸다 (마지막 문제 확인 → 바로 '다음')
    const a = store.recordAttempt(rec({ stage: "concept" }));
    const b = store.completeStage({ nodeId: "a", stage: "concept", passed: true });
    await Promise.all([a, b]);
    const [p] = await loadProgress(deps);
    expect(p?.mastery).toBe(12);
    expect(p?.currentStage).toBe("principle");
  });

  it("앞 저장이 실패해도 다음 저장은 한다 (T254)", async () => {
    const { store, deps, fake } = setup();
    fake.failOn = "insert:attempts";
    const a = store.recordAttempt(rec());
    const b = store.completeStage({ nodeId: "a", stage: "concept", passed: true });
    await expect(a).rejects.toThrow("fail");
    await b;
    const [p] = await loadProgress(deps);
    expect(p?.currentStage).toBe("principle");
  });

  it("익힌 개념에서 심화만 풀면 복습으로 치지 않는다 (T255)", async () => {
    const { store, deps, fake } = setup();
    const due = at(-1).toISOString();
    fake.tables.node_progress.push({ child_id: CHILD, node_id: "a", mastery: 90, status: "mastered", current_stage: "apply", consecutive_passes: 1, last_studied_at: T0.toISOString(), next_review_at: due, review_step: 1, deepen_done: false, gifted_tier: 0 });
    await store.recordAttempt(rec({ stage: "deepen", result: "wrong" }));
    await store.recordAttempt(rec({ stage: "deepen" }));
    await store.saveNodeResult({ nodeId: "a", passedStages: ["deepen"], confidence: null, finishedAt: T0.toISOString() });
    const [p] = await loadProgress(deps);
    // 복습 일정·단계는 그대로 (틀린 심화 문제로 1일 뒤로 되돌아가지도, 맞혀서 뒤로 밀리지도 않는다)
    expect(p?.nextReviewAt).toBe(due);
    expect(p?.reviewStep).toBe(1);
  });

  it("익힌 개념을 개념~응용부터 다시 풀면 지금처럼 복습으로 친다 (T255)", async () => {
    const { store, deps, fake } = setup();
    fake.tables.node_progress.push({ child_id: CHILD, node_id: "a", mastery: 90, status: "mastered", current_stage: "apply", consecutive_passes: 1, last_studied_at: T0.toISOString(), next_review_at: at(-1).toISOString(), review_step: 1, deepen_done: false, gifted_tier: 0 });
    await store.recordAttempt(rec({ stage: "concept" }));
    await store.recordAttempt(rec({ stage: "deepen", result: "wrong" }));
    await store.saveNodeResult({ nodeId: "a", passedStages: ["concept"], confidence: null, finishedAt: T0.toISOString() });
    const [p] = await loadProgress(deps);
    expect(p?.reviewStep).toBe(2);
    expect(p?.nextReviewAt).toBe(at(7).toISOString());
  });

  it("운영 DB에 mastered_at 열이 없으면 그 열만 빼고 저장한다", async () => {
    const { store, deps, fake } = setup();
    fake.missingColumn = "mastered_at";
    for (let i = 0; i < 7; i++) await store.recordAttempt(rec());
    await store.completeStage({ nodeId: "a", stage: "apply", passed: true });
    await store.completeStage({ nodeId: "a", stage: "apply", passed: true });
    const [p] = await loadProgress(deps);
    expect(p?.status).toBe("mastered");
    expect(p?.masteredAt).toBeUndefined();
  });

  it("익힌 노드를 다시 풀면 복습: 틀림 없으면 간격 3일, 틀리면 1일", async () => {
    const { fake, store, deps, setNow } = setup(at(1));
    fake.tables.node_progress.push(
      progressToRow(CHILD, { ...newProgress("a", true), status: "mastered", mastery: 90, lastStudiedAt: T0.toISOString(), nextReviewAt: at(1).toISOString() }),
    );
    await store.recordAttempt(rec());
    await store.saveNodeResult({ nodeId: "a", passedStages: [], confidence: null, finishedAt: "" });
    let [p] = await loadProgress(deps);
    expect(p?.nextReviewAt).toBe(at(4).toISOString());

    setNow(at(4));
    await store.recordAttempt(rec({ result: "wrong" }));
    await store.recordAttempt(rec());
    await store.saveNodeResult({ nodeId: "a", passedStages: [], confidence: null, finishedAt: "" });
    [p] = await loadProgress(deps);
    expect(p?.reviewStep).toBe(0);
    expect(p?.nextReviewAt).toBe(at(5).toISOString());
  });

  it("자신감은 그 노드의 가장 최근 기록에 붙는다", async () => {
    const { fake, store } = setup();
    await store.recordAttempt(rec({ createdAt: "2027-03-02T09:00:00Z" }));
    await store.recordAttempt(rec({ createdAt: "2027-03-02T09:05:00Z" }));
    await store.saveNodeResult({ nodeId: "a", passedStages: ["concept"], confidence: 4, finishedAt: "" });
    expect(fake.tables.attempts?.map((r) => r.confidence)).toEqual([undefined, 4]);
  });

  it("기록이 없는 노드의 자신감은 건너뛴다", async () => {
    const { fake, store } = setup();
    await store.saveNodeResult({ nodeId: "zz", passedStages: [], confidence: 3, finishedAt: "" });
    expect(fake.tables.attempts).toHaveLength(0);
  });

  it("처음 시작한 아이: 첫 노드만 열리고 저장된다", async () => {
    const { fake, deps } = setup();
    expect(await recommendTodayFor(deps, [node("b", ["a"]), node("a")])).toEqual({ newConcept: "a" });
    expect(fake.tables.node_progress?.map((r) => [r.node_id, r.status])).toEqual([
      ["b", "locked"],
      ["a", "learning"],
    ]);
    // 다시 불러도 바뀐 것이 없으면 저장하지 않는다
    fake.failOn = "upsert:node_progress";
    await expect(recommendTodayFor(deps, [node("b", ["a"]), node("a")])).resolves.toEqual({ newConcept: "a" });
  });

  it("새 노드와 기존 노드가 함께 바뀌어도 gifted_tier 가 null 로 저장되지 않는다", async () => {
    const { fake, deps } = setup();
    // 기존 행: 영재 층 정보가 있는 잠긴 노드 b (a 를 익히면 열림)
    fake.tables.node_progress = [
      { child_id: CHILD, node_id: "a", mastery: 90, status: "mastered", current_stage: "deepen", consecutive_passes: 2, last_studied_at: "2027-03-01T00:00:00Z", next_review_at: "2027-04-01T00:00:00Z", review_step: 1, deepen_done: true, gifted_tier: 0 },
      { child_id: CHILD, node_id: "b", mastery: 0, status: "locked", current_stage: "concept", consecutive_passes: 0, last_studied_at: null, next_review_at: null, review_step: 0, deepen_done: false, gifted_tier: 0 },
    ];
    // 새로 추가된 콘텐츠 노드 c (행 없음)
    await expect(recommendTodayFor(deps, [node("a"), node("b", ["a"]), node("c", ["b"])])).resolves.toBeDefined();
    expect(fake.tables.node_progress?.find((r) => r.node_id === "b")?.status).toBe("learning");
    expect(fake.tables.node_progress?.some((r) => r.gifted_tier === null)).toBe(false);
  });

  it("바뀐 익힘 기준(apply 1회)을 채운 기존 학습 중 기록은 익힘으로 저장되고 다음 노드가 열린다 (T252)", async () => {
    const { fake, deps } = setup();
    fake.tables.node_progress = [
      { child_id: CHILD, node_id: "a", mastery: 100, status: "learning", current_stage: "creative", consecutive_passes: 1, last_studied_at: "2027-03-01T00:00:00Z", next_review_at: null, review_step: 0, deepen_done: false, gifted_tier: 0, mastered_at: null },
      { child_id: CHILD, node_id: "b", mastery: 0, status: "locked", current_stage: "concept", consecutive_passes: 0, last_studied_at: null, next_review_at: null, review_step: 0, deepen_done: false, gifted_tier: 0, mastered_at: null },
    ];
    await recommendTodayFor(deps, [node("a"), node("b", ["a"])]);
    const a = fake.tables.node_progress?.find((r) => r.node_id === "a");
    expect(a).toMatchObject({ status: "mastered", review_step: 0, next_review_at: at(1).toISOString(), mastered_at: T0.toISOString() });
    expect(fake.tables.node_progress?.find((r) => r.node_id === "b")?.status).toBe("learning");
  });

  it("DB 오류는 그대로 알린다", async () => {
    const { fake, store, deps } = setup();
    fake.failOn = "insert:attempts";
    await expect(store.recordAttempt(rec())).rejects.toThrow("fail");
    fake.failOn = "select:node_progress";
    await expect(loadProgress(deps)).rejects.toThrow("fail");
    await expect(store.completeStage({ nodeId: "a", stage: "concept", passed: true })).rejects.toThrow("fail");
    fake.failOn = "upsert:node_progress";
    await expect(store.completeStage({ nodeId: "a", stage: "concept", passed: true })).rejects.toThrow("fail");
    await expect(recommendTodayFor(deps, [node("a")])).rejects.toThrow("fail");
    fake.failOn = "select:attempts";
    await expect(store.saveNodeResult({ nodeId: "a", passedStages: [], confidence: 2, finishedAt: "" })).rejects.toThrow("fail");
  });
});

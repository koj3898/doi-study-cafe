import type { SupabaseClient } from "@supabase/supabase-js";
import { stageOrderOf, tierOfStage, type ConceptNode } from "@/lib/content/types";
import {
  applyAttempt,
  completeReview,
  completeGiftedTier,
  completeStage,
  curriculumOrder,
  newProgress,
  promoteReady,
  recommendToday,
  unlockReady,
  type NodeProgress,
  type TodayPlan,
} from "@/lib/engine/mastery";
import { attemptToRow, progressFromRow, progressToRow, type NodeProgressRow } from "./rows";
import type { ProgressStore } from "./store";

/** reviewMultiplier: 복습 간격 배율 (T13, 기본 1) */
type Deps = { client: SupabaseClient; childId: string; now?: () => Date; reviewMultiplier?: number };

export async function loadProgress({ client, childId }: Deps): Promise<NodeProgress[]> {
  const { data, error } = await client.from("node_progress").select("*").eq("child_id", childId);
  if (error) throw error;
  return (data as NodeProgressRow[]).map(progressFromRow);
}

async function loadOne(deps: Deps, nodeId: string): Promise<NodeProgress> {
  const { data, error } = await deps.client
    .from("node_progress")
    .select("*")
    .eq("child_id", deps.childId)
    .eq("node_id", nodeId)
    .maybeSingle();
  if (error) throw error;
  // 행이 없으면 아이가 이 노드를 처음 연 것: 학습 중으로 시작
  return data ? progressFromRow(data as NodeProgressRow) : newProgress(nodeId, true);
}

/** 운영 DB에 mastered_at 열이 아직 없으면(T13-2 마이그레이션 전) 그 열만 빼고 다시 저장한다 */
const missingMasteredAt = (e: { message?: string } | null) => !!e?.message?.includes("mastered_at");

async function save(deps: Deps, p: NodeProgress) {
  const row = { ...progressToRow(deps.childId, p), updated_at: (deps.now?.() ?? new Date()).toISOString() };
  const { error } = await deps.client.from("node_progress").upsert(row);
  if (missingMasteredAt(error)) {
    const { mastered_at: _drop, ...rest } = row;
    void _drop;
    const retry = await deps.client.from("node_progress").upsert(rest);
    if (retry.error) throw retry.error;
    return;
  }
  if (error) throw error;
}

/** 지금 기준으로 익힘을 다시 판정하고(T252) 선수 관계로 잠금을 풀어 저장한 뒤 오늘의 추천을 돌려준다 */
export async function recommendTodayFor(deps: Deps, nodes: ConceptNode[]): Promise<TodayPlan> {
  const now = deps.now?.() ?? new Date();
  const before = await loadProgress(deps);
  const after = unlockReady(promoteReady(before, nodes, now), nodes);
  const changed = after.filter((p) => {
    const prev = before.find((b) => b.nodeId === p.nodeId);
    return !prev || prev.status !== p.status;
  });
  if (changed.length > 0) {
    const { error } = await deps.client
      .from("node_progress")
      // 새로 생긴 행(gifted_tier·mastered_at 없음)과 기존 행이 섞이면 PostgREST 가 빠진 열을 null 로 채워
      // gifted_tier NOT NULL 위반이 난다. defaultToNull: false 로 빠진 열은 DB 기본값을 쓰게 한다.
      .upsert(
        changed.map((p) => ({ ...progressToRow(deps.childId, p), updated_at: now.toISOString() })),
        { defaultToNull: false },
      );
    if (error) throw error;
  }
  return recommendToday(after, curriculumOrder(nodes), now);
}

/** 로그인한 아이의 진도를 Supabase에 저장하는 ProgressStore */
export function createSupabaseProgressStore(deps: Deps): ProgressStore {
  const now = () => deps.now?.() ?? new Date();
  // 이미 익힌 노드를 다시 풀면 복습으로 본다. 노드별로 이번 세션에 틀린 적이 있는지 기억한다.
  const reviewHadWrong = new Map<string, boolean>();
  // 저장은 모두 "읽고 → 고쳐 → 쓰기"라서, 화면이 기다리지 않고 연달아 부르면(문제 채점 직후 '다음') 먼저 읽은 쪽이
  // 나중에 써서 단계 이동·숙달도를 덮어쓴다 (T254). 같은 저장소의 일은 부른 순서대로 하나씩 한다. 앞 일이 실패해도 다음 일은 한다.
  let chain: Promise<unknown> = Promise.resolve();
  const inOrder = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = chain.then(() => fn());
    chain = run.catch(() => undefined);
    return run;
  };

  const store: ProgressStore = {
    async recordAttempt(record) {
      const { error } = await deps.client.from("attempts").insert(attemptToRow(deps.childId, record));
      if (error) throw error;
      // 영재 트랙 문제는 기록만 남기고 숙달도는 건드리지 않는다 (T11 §1)
      if (tierOfStage(record.stage) !== null) return;
      const p = await loadOne(deps, record.nodeId);
      // 익힌 개념을 다시 풀면 복습으로 친다. 심화(deepen)만 풀면 기본 개념을 다시 본 게 아니라 복습으로 치지 않는다 (T257, 보호자 결정)
      const isReview = (p.status === "mastered" || p.status === "review") && record.stage !== "deepen";
      if (isReview && record.result === "wrong") reviewHadWrong.set(record.nodeId, true);
      else if (isReview && !reviewHadWrong.has(record.nodeId)) reviewHadWrong.set(record.nodeId, false);
      await save(deps, applyAttempt(p, { result: record.result, hintLevel: record.hintLevel, isReview }, now()));
    },
    async completeStage(record) {
      const p = await loadOne(deps, record.nodeId);
      await save(deps, completeStage(p, record.stage, record.passed, now(), stageOrderOf(record.subject), record.kind));
    },
    async completeGiftedTier(record) {
      if (!record.passed) return;
      const p = await loadOne(deps, record.nodeId);
      await save(deps, completeGiftedTier(p, record.tier, record.passed));
    },
    async saveNodeResult(result) {
      const hadWrong = reviewHadWrong.get(result.nodeId);
      if (hadWrong !== undefined) {
        const p = await loadOne(deps, result.nodeId);
        await save(deps, completeReview(p, hadWrong, now(), deps.reviewMultiplier ?? 1));
        reviewHadWrong.delete(result.nodeId);
      }
      if (result.confidence !== null) {
        // 이 노드의 가장 최근 기록에 자신감을 붙인다
        const { data, error } = await deps.client
          .from("attempts")
          .select("id")
          .eq("child_id", deps.childId)
          .eq("node_id", result.nodeId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (data) {
          const { error: e2 } = await deps.client.from("attempts").update({ confidence: result.confidence }).eq("id", (data as { id: number }).id);
          if (e2) throw e2;
        }
      }
    },
  };
  return {
    recordAttempt: (r) => inOrder(async () => store.recordAttempt(r)),
    completeStage: (r) => inOrder(async () => store.completeStage(r)),
    completeGiftedTier: (r) => inOrder(async () => store.completeGiftedTier(r)),
    saveNodeResult: (r) => inOrder(async () => store.saveNodeResult(r)),
  };
}

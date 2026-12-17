import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { DAILY_TEST_ID, buildDailySet, doneOn, dayKey, learnedEnglish, type DailyRow, type DailySet } from "./daily";

export type DailyState = { learned: ConceptNode[]; rows: DailyRow[] };

/** 아이 한 명의 익힌 영어 노드와 오늘의 영어 5분 기록 (T242). 표를 못 읽으면 빈 기록으로 본다 */
export async function loadDailyState(client: SupabaseClient, childId: string, nodes: ConceptNode[]): Promise<DailyState> {
  const [progress, results] = await Promise.all([
    client.from("node_progress").select("*").eq("child_id", childId),
    client.from("unit_test_results").select("items, created_at").eq("child_id", childId).eq("test_id", DAILY_TEST_ID),
  ]);
  const learned = learnedEnglish(nodes, ((progress.data ?? []) as NodeProgressRow[]).map(progressFromRow));
  return { learned, rows: results.error ? [] : ((results.data ?? []) as DailyRow[]) };
}

export function dailySetFor(state: DailyState, nodes: ConceptNode[], now: Date): DailySet {
  return buildDailySet(state.learned, nodes.filter((n) => n.subject === "english"), state.rows, now);
}

/** 홈 카드에 쓸 요약: 오늘 이미 했거나 볼 단어가 없으면 null */
export function dailyCardInfo(state: DailyState, nodes: ConceptNode[], now: Date): { words: number; speak: number } | null {
  if (state.learned.length === 0 || doneOn(state.rows, dayKey(now))) return null;
  const set = dailySetFor(state, nodes, now);
  return set.words.length > 0 ? { words: set.words.length, speak: set.speak.length } : null;
}

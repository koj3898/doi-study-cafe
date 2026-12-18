import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { learnedEnglish, type DailyRow } from "./daily";
import { STORY_TEST_ID, storyLevelFor, type StoryLevel } from "./story";

export type StoryState = { level: StoryLevel; rows: DailyRow[] };

/** 아이 한 명의 이야기 학년과 매일 3분 영어 이야기 기록 (T249). 표를 못 읽으면 빈 기록으로 본다 */
export async function loadStoryState(client: SupabaseClient, childId: string, nodes: ConceptNode[]): Promise<StoryState> {
  const [progress, results] = await Promise.all([
    client.from("node_progress").select("*").eq("child_id", childId),
    client.from("unit_test_results").select("items, created_at").eq("child_id", childId).eq("test_id", STORY_TEST_ID),
  ]);
  const learned = learnedEnglish(nodes, ((progress.data ?? []) as NodeProgressRow[]).map(progressFromRow));
  return { level: storyLevelFor(learned), rows: results.error ? [] : ((results.data ?? []) as DailyRow[]) };
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { readingMileage, stageWordMap, storyIdsOf } from "./mileage";
import type { StoryBook } from "./story";

/** 아이 한 명의 읽은 단어 마일리지 (T250). 기록을 못 읽으면 0 부터 센다 */
export async function loadMileage(client: SupabaseClient, childId: string, nodes: ConceptNode[], storyRows: { items: unknown }[], book: StoryBook): Promise<number> {
  const { data, error } = await client.from("attempts").select("node_id, stage").eq("child_id", childId).like("node_id", "en.%");
  return readingMileage(stageWordMap(nodes), error ? [] : ((data ?? []) as { node_id: string; stage: string }[]), storyIdsOf(storyRows), book);
}

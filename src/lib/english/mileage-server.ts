import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { readingMileage, stageWordMap, storyIdsOf } from "./mileage";
import type { StoryBook } from "./story";

const PAGE = 1000;
const MAX_PAGES = 100;

/**
 * 아이의 영어 풀이 기록 (노드·단계만). 한 번에 읽는 줄 수에 한도가 있어 쪽마다 나눠 끝까지 읽는다 (Codex 지적).
 * 못 읽은 쪽이 있으면 거기까지만 센다.
 */
export async function englishAttempts(client: SupabaseClient, childId: string): Promise<{ node_id: string; stage: string }[]> {
  const out: { node_id: string; stage: string }[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await client
      .from("attempts")
      .select("node_id, stage")
      .eq("child_id", childId)
      .like("node_id", "en.%")
      .order("created_at", { ascending: true })
      .range(page * PAGE, page * PAGE + PAGE - 1);
    if (error || !data) break;
    out.push(...(data as { node_id: string; stage: string }[]));
    if (data.length < PAGE) break;
  }
  return out;
}

/** 아이 한 명의 읽은 단어 마일리지 (T250). 기록을 못 읽으면 0 부터 센다 */
export async function loadMileage(client: SupabaseClient, childId: string, nodes: ConceptNode[], storyRows: { items: unknown }[], book: StoryBook): Promise<number> {
  return readingMileage(stageWordMap(nodes), await englishAttempts(client, childId), storyIdsOf(storyRows), book);
}

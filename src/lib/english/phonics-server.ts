import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CHECK_TEST_ID, phonicsState, type PhonicsCheck, type PhonicsState, type ResultRow } from "./phonics";

/** 아이 한 명의 소리·철자 진단 상태 (T243). 표를 못 읽으면 진단 전으로 본다 */
export async function loadPhonicsState(client: SupabaseClient, childId: string, check: PhonicsCheck): Promise<PhonicsState> {
  const { data, error } = await client
    .from("unit_test_results")
    .select("test_id, correct, items, created_at")
    .eq("child_id", childId)
    .like("test_id", `${CHECK_TEST_ID}%`);
  if (error) return phonicsState(check, []);
  return phonicsState(check, (data ?? []) as ResultRow[]);
}

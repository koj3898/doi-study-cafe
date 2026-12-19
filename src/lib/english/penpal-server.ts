import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PENPAL_TEST_ID, savedLetters } from "./penpal";

export async function loadPenpalRows(client: SupabaseClient, childId: string) {
  const { data, error } = await client.from("unit_test_results").select("items").eq("child_id", childId).eq("test_id", PENPAL_TEST_ID).order("created_at", { ascending: true });
  if (error) return [];
  return savedLetters((data ?? []) as { items: unknown }[]);
}

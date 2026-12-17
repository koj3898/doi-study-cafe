import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { DAY_MS } from "@/lib/engine/config";
import { buildWritings, WRITING_DAYS, type Writing, type WritingRow } from "./writings";

/** 보호자 "글 모아 보기" (T155). client = 보호자 로그인 클라이언트 (RLS 로 자기 아이 기록만 읽힌다) */
export async function loadWritings(client: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<Writing[]> {
  const since = new Date(now.getTime() - WRITING_DAYS * DAY_MS).toISOString();
  const { data, error } = await client
    .from("attempts")
    .select("node_id, stage, problem_id, response, created_at")
    .eq("child_id", childId)
    .eq("response->>kind", "essay")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return buildWritings((data ?? []) as WritingRow[], nodes);
}

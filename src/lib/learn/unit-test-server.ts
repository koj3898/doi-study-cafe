import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { UnitTest } from "@/lib/content/types";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { bestScores, unitTestAccess, type UnitTestAccess } from "./unit-test";
import { sectionOf } from "@/lib/content/catalog";

export type UnitTestState = {
  id: string;
  title: string;
  unit: string;
  /** 과목·학교급 제목 (T111, 예: "중등 수학") */
  section?: { key: string; label: string };
  access: UnitTestAccess;
  /** 1·2·3회 가장 좋은 점수 (안 본 회는 null) */
  best: (number | null)[];
};

/** 아이 한 명 기준 단원 평가 상태 (T64) */
export async function loadUnitTestState(client: SupabaseClient, childId: string, test: UnitTest, titles: Map<string, string>): Promise<UnitTestState> {
  const [rows, results] = await Promise.all([
    client.from("node_progress").select("*").eq("child_id", childId),
    client.from("unit_test_results").select("test_id, round, score").eq("child_id", childId).eq("test_id", test.id),
  ]);
  const progress = ((rows.data ?? []) as NodeProgressRow[]).map(progressFromRow);
  return {
    id: test.id,
    title: test.title,
    unit: test.unit,
    ...(test.subject ? { section: sectionOf(test.subject, test.grade) } : {}),
    access: unitTestAccess(test, progress, titles),
    best: bestScores((results.data ?? []) as { test_id: string; round: number; score: number }[], test.id),
  };
}

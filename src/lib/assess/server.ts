import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { loadChallenges } from "@/lib/content/challenges";
import { DAY_MS } from "@/lib/engine/config";
import { loadProgress } from "@/lib/progress/supabase-store";
import { parseLevel, type LevelOrUnknown } from "./config";
import type { FeedbackText } from "./feedback";
import { levelChange, type LevelChange } from "./level";
import type { AssessAttempt, DomainKey } from "./metrics";
import { buildWeeklyReport, type AdjustmentRow, type WeeklyReport } from "./report";
import { assessChild, type DomainAssessment, type LevelOverride } from "./summary";

/** 판정에 쓰는 기록 기간 (응용 첫 통과일을 찾으려고 평가 기간보다 길게 본다) */
const HISTORY_DAYS = 180;

async function must<T>(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<T> {
  const { data, error } = await q;
  if (error) throw error;
  return data as T;
}

/** 한국 시간 날짜 (YYYY-MM-DD) */
export function kstDate(now: Date): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function parseOverride(raw: unknown): LevelOverride {
  if (typeof raw !== "object" || raw === null) return {};
  const out: LevelOverride = {};
  for (const [k, v] of Object.entries(raw)) {
    const level = parseLevel(v);
    if (level) out[k as DomainKey] = level;
  }
  return out;
}

export type ChildSettings = { autoAdjust: boolean; override: LevelOverride };

/** client 는 아이 본인·그 보호자 로그인 클라이언트 또는 서비스 클라이언트 (RLS로 막힘) */
export async function loadChildSettings(client: SupabaseClient, childId: string): Promise<ChildSettings> {
  const row = await must<{ auto_adjust?: boolean; level_override?: unknown } | null>(
    client.from("profiles").select("auto_adjust, level_override").eq("id", childId).maybeSingle(),
  ).catch(() => null); // T13 마이그레이션 전이면 기본값
  return { autoAdjust: row?.auto_adjust ?? true, override: parseOverride(row?.level_override) };
}

export async function assessFor(client: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<DomainAssessment[]> {
  const since = new Date(now.getTime() - HISTORY_DAYS * DAY_MS).toISOString();
  const [attempts, progress, settings] = await Promise.all([
    must<AssessAttempt[]>(
      client.from("attempts").select("node_id, stage, problem_id, result, hint_level, created_at, response").eq("child_id", childId).gte("created_at", since),
    ),
    loadProgress({ client, childId }),
    loadChildSettings(client, childId),
  ]);
  const challenges = loadChallenges().map((c) => ({ id: c.id, nodes: c.nodes }));
  return assessChild({ attempts, progress, nodes, challenges, now, override: settings.override });
}

export type SnapshotResult = { assessments: DomainAssessment[]; change: LevelChange; level: LevelOrUnknown };

/**
 * 판정하고 오늘 줄(하루·영역당 한 줄)을 저장한다. admin = 서비스 키 클라이언트 (서버 전용).
 * change 는 직전에 저장된 전체 레벨과 비교한 결과 (오르면 홈에서 축하).
 */
export async function snapshotLevels(admin: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<SnapshotResult> {
  const [assessments, last] = await Promise.all([
    assessFor(admin, childId, nodes, now),
    must<{ level: string }[]>(
      admin.from("level_snapshots").select("level").eq("child_id", childId).eq("domain", "all").order("day", { ascending: false }).limit(1),
    ),
  ]);
  const all = assessments.find((a) => a.domain === "all");
  const level = all?.level ?? "unknown";
  const prev = last[0]?.level;
  const change = levelChange(prev === "unknown" ? "unknown" : parseLevel(prev), level);
  const day = kstDate(now);
  await must(
    admin.from("level_snapshots").upsert(
      assessments.map((a) => ({ child_id: childId, day, domain: a.domain, level: a.level, metrics: { ...a.metrics, reason: a.reason }, updated_at: now.toISOString() })),
      { onConflict: "child_id,day,domain" },
    ),
  );
  return { assessments, change, level };
}

export type SnapshotRow = { day: string; domain: DomainKey; level: LevelOrUnknown };

export async function loadLevelHistory(client: SupabaseClient, childId: string, days: number, now = new Date()): Promise<SnapshotRow[]> {
  const since = kstDate(new Date(now.getTime() - days * DAY_MS));
  return must<SnapshotRow[]>(client.from("level_snapshots").select("day, domain, level").eq("child_id", childId).gte("day", since).order("day"));
}

export type ReportData = { report: WeeklyReport; settings: ChildSettings; tablesReady: boolean };

/** 보호자 주간 리포트. client = 보호자 로그인 클라이언트 (RLS로 자기 아이만) */
export async function loadWeeklyReport(client: SupabaseClient, childId: string, nodes: ConceptNode[], text: FeedbackText, now = new Date()): Promise<ReportData> {
  const since = new Date(now.getTime() - HISTORY_DAYS * DAY_MS).toISOString();
  const [attempts, progress, settings] = await Promise.all([
    must<AssessAttempt[]>(
      client.from("attempts").select("node_id, stage, problem_id, result, hint_level, created_at, response").eq("child_id", childId).gte("created_at", since),
    ),
    loadProgress({ client, childId }),
    loadChildSettings(client, childId),
  ]);
  const challenges = loadChallenges().map((c) => ({ id: c.id, nodes: c.nodes }));
  const assessments = assessChild({ attempts, progress, nodes, challenges, now, override: settings.override });
  // 운영 DB에 T13 표가 아직 없으면 추이·조정 기록 없이 보여 준다
  let tablesReady = true;
  const [history, adjustments] = await Promise.all([
    loadLevelHistory(client, childId, 35, now).catch(() => {
      tablesReady = false;
      return [];
    }),
    must<AdjustmentRow[]>(
      client.from("adjustments").select("id, node_id, kind, reason, created_at, reverted_at").eq("child_id", childId).gte("created_at", new Date(now.getTime() - 14 * DAY_MS).toISOString()).order("created_at"),
    ).catch(() => {
      tablesReady = false;
      return [];
    }),
  ]);
  return { report: buildWeeklyReport({ attempts, progress, nodes, assessments, history, adjustments, text, now }), settings, tablesReady };
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConceptNode } from "@/lib/content/types";
import { loadChallenges } from "@/lib/content/challenges";
import { DAY_MS } from "@/lib/engine/config";
import { loadProgress } from "@/lib/progress/supabase-store";
import { parseLevel, type LevelOrUnknown } from "./config";
import { adjustReason, newPerDay, reviewMultiplier } from "./adjust";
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

/** 학습 레벨 판정에 쓰는 기록 (최근 HISTORY_DAYS 일) */
export async function loadAssessAttempts(client: SupabaseClient, childId: string, now = new Date()): Promise<AssessAttempt[]> {
  const since = new Date(now.getTime() - HISTORY_DAYS * DAY_MS).toISOString();
  return must<AssessAttempt[]>(
    client.from("attempts").select("node_id, stage, problem_id, result, hint_level, created_at, response").eq("child_id", childId).gte("created_at", since),
  );
}

export type ChildSettings = { autoAdjust: boolean; override: LevelOverride };

/** client 는 아이 본인·그 보호자 로그인 클라이언트 또는 서비스 클라이언트 (RLS로 막힘) */
export async function loadChildSettings(client: SupabaseClient, childId: string): Promise<ChildSettings> {
  const row = await must<{ auto_adjust?: boolean; level_override?: unknown } | null>(
    client.from("profiles").select("auto_adjust, level_override").eq("id", childId).maybeSingle(),
  ).catch(() => null); // T13 마이그레이션 전이면 기본값
  return { autoAdjust: row?.auto_adjust ?? true, override: parseOverride(row?.level_override) };
}

export type Adaptive = {
  assessments: DomainAssessment[];
  /** 전체 학습 레벨 (보호자 지정 반영) */
  level: LevelOrUnknown;
  settings: ChildSettings;
  /** 하루 새 개념 수 1~3 */
  newCount: number;
  /** 복습 간격 배율. 자동 조정이 꺼져 있으면 1 */
  reviewMultiplier: number;
};

/** 판정과 자동 조정 값을 한 번에 (T13 §2·§3) */
export async function adaptiveFor(client: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<Adaptive> {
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
  const all = assessments.find((a) => a.domain === "all");
  const level = all?.level ?? "unknown";
  return {
    assessments,
    level,
    settings,
    newCount: settings.autoAdjust ? newPerDay(level, attempts, now) : 1,
    reviewMultiplier: settings.autoAdjust ? reviewMultiplier(all?.metrics) : 1,
  };
}

export async function assessFor(client: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<DomainAssessment[]> {
  return (await adaptiveFor(client, childId, nodes, now)).assessments;
}

/**
 * 자동 조정 하나를 기록한다 (이유 한 줄, 보호자가 되돌릴 수 있음). admin = 서비스 키 클라이언트.
 * 같은 날 같은 종류·노드는 한 번만.
 */
export async function recordAdjustment(
  admin: SupabaseClient,
  childId: string,
  row: { kind: string; nodeId: string | null; reason: string; undo?: Record<string, unknown> },
  now = new Date(),
): Promise<boolean> {
  const dayStart = new Date(Date.parse(`${kstDate(now)}T00:00:00+09:00`)).toISOString();
  let q = admin.from("adjustments").select("id").eq("child_id", childId).eq("kind", row.kind).gte("created_at", dayStart);
  if (row.nodeId) q = q.eq("node_id", row.nodeId);
  const existing = await must<{ id: number }[]>(q);
  if (existing.length > 0) return false;
  await must(
    admin.from("adjustments").insert({ child_id: childId, node_id: row.nodeId, kind: row.kind, reason: row.reason, undo: row.undo ?? {}, created_at: now.toISOString() }),
  );
  return true;
}

export type SnapshotResult = Adaptive & { change: LevelChange };

/**
 * 판정하고 오늘 줄(하루·영역당 한 줄)을 저장한다. admin = 서비스 키 클라이언트 (서버 전용).
 * change 는 직전에 저장된 전체 레벨과 비교한 결과 (오르면 홈에서 축하).
 */
export async function snapshotLevels(admin: SupabaseClient, childId: string, nodes: ConceptNode[], now = new Date()): Promise<SnapshotResult> {
  const [adaptive, last] = await Promise.all([
    adaptiveFor(admin, childId, nodes, now),
    must<{ level: string }[]>(
      admin.from("level_snapshots").select("level").eq("child_id", childId).eq("domain", "all").order("day", { ascending: false }).limit(1),
    ),
  ]);
  const { assessments, level } = adaptive;
  const all = assessments.find((a) => a.domain === "all");
  const prev = last[0]?.level;
  const prevLevel = prev === "unknown" ? "unknown" : parseLevel(prev);
  const change = levelChange(prevLevel, level);
  const day = kstDate(now);
  await must(
    admin.from("level_snapshots").upsert(
      assessments.map((a) => ({ child_id: childId, day, domain: a.domain, level: a.level, metrics: { ...a.metrics, reason: a.reason }, updated_at: now.toISOString() })),
      { onConflict: "child_id,day,domain" },
    ),
  );
  // 자동 판정으로 레벨이 바뀌면 조정 기록에 남긴다 (보호자가 되돌리면 이전 레벨로 고정)
  if ((change === "up" || change === "down") && all && !all.overridden && prevLevel && prevLevel !== "unknown") {
    await recordAdjustment(admin, childId, { kind: "level", nodeId: null, reason: adjustReason("level", "", `${prevLevel} → ${level} (${all.reason})`), undo: { level: prevLevel } }, now);
  }
  return { ...adaptive, change };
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

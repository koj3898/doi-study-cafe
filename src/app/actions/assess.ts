"use server";

import { revalidatePath } from "next/cache";
import { ADJUST_KINDS, adjustReason, type AdjustKind } from "@/lib/assess/adjust";
import { parseLevel } from "@/lib/assess/config";
import { adaptiveFor, loadChildSettings, recordAdjustment } from "@/lib/assess/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { createServiceClient } from "@/lib/db/server";

async function parent() {
  const me = await getCurrentProfile();
  return me && me.profile.role === "parent" ? me : null;
}

/** 보호자: 자동 조정 켜기·끄기 (자기 아이만, DB 함수가 확인) */
export async function setAutoAdjust(form: FormData): Promise<void> {
  const me = await parent();
  if (!me) return;
  await me.client.rpc("set_auto_adjust", { p_child: String(form.get("childId") ?? ""), p_on: form.get("on") === "true" });
  revalidatePath("/parent/report");
}

/** 보호자: 학습 레벨 직접 지정. 빈 값이면 자동 판정으로 돌아간다 */
export async function setLevelOverride(form: FormData): Promise<void> {
  const me = await parent();
  if (!me) return;
  const level = parseLevel(form.get("level")) ?? null;
  await me.client.rpc("set_level_override", { p_child: String(form.get("childId") ?? ""), p_level: level });
  revalidatePath("/parent/report");
  revalidatePath("/progress");
}

/** 보호자: 자동 조정 하나 되돌리기 */
export async function revertAdjustment(form: FormData): Promise<void> {
  const me = await parent();
  if (!me) return;
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await me.client.rpc("revert_adjustment", { p_id: id });
  revalidatePath("/parent/report");
}

export type MyAdaptive = { autoAdjust: boolean; reviewMultiplier: number };

/** 아이: 학습 화면에서 쓰는 자동 조정 값. 실패하면 기본값(켜짐, 배율 1) */
export async function myAdaptiveSettings(): Promise<MyAdaptive> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return { autoAdjust: false, reviewMultiplier: 1 };
  try {
    const a = await adaptiveFor(me.client, me.profile.id, loadAllNodes());
    return { autoAdjust: a.settings.autoAdjust, reviewMultiplier: a.reviewMultiplier };
  } catch {
    return { autoAdjust: true, reviewMultiplier: 1 };
  }
}

/**
 * 아이: 학습 중 일어난 자동 조정을 기록한다 (보호자 리포트에서 이유를 보고 되돌릴 수 있음).
 * 이유 문장은 서버가 콘텐츠에서 만든다. detail 은 선수 노드 id 또는 오개념 id 만 받는다.
 */
export async function recordMyAdjustment(kind: AdjustKind, nodeId: string, detail?: string): Promise<boolean> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child" || !(ADJUST_KINDS as readonly string[]).includes(kind)) return false;
  const nodes = loadAllNodes();
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return false;
  const settings = await loadChildSettings(me.client, me.profile.id);
  if (!settings.autoAdjust) return false;
  const extra =
    kind === "prereq-review"
      ? (nodes.find((n) => n.id === detail)?.title ?? "")
      : kind === "misconception"
        ? (node.misconceptions?.find((m) => m.id === detail)?.description ?? "")
        : "";
  try {
    return await recordAdjustment(createServiceClient(), me.profile.id, { kind, nodeId, reason: adjustReason(kind, node.title, extra) });
  } catch {
    return false; // 운영 DB에 표가 아직 없으면 기록만 건너뛴다
  }
}

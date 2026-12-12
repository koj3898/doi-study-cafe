"use server";

import { revalidatePath } from "next/cache";
import { parseLevel } from "@/lib/assess/config";
import { getCurrentProfile } from "@/lib/auth/session";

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

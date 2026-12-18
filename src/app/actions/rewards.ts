"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadLearnableNodes } from "@/lib/content/loader";
import { createServiceClient } from "@/lib/db/server";
import { balance } from "@/lib/rewards/points";
import { syncRewards, type RewardSummary } from "@/lib/rewards/server";
import { isValidRewardCost } from "@/lib/rewards/cost";

export type ActionState = { error?: string; message?: string };

/** 노드를 마친 뒤: 받은 포인트·레벨·배지를 계산해 저장하고 요약을 돌려준다 */
export async function syncMyRewards(): Promise<RewardSummary | null> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return null;
  return syncRewards(createServiceClient(), me.profile.id, loadLearnableNodes()) // 고전 서재(T197) 단계 통과도 포인트;
}

/** 아이가 보상 신청: 잔액 확인 후 서버가 기록한다 */
export async function requestReward(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child") return { error: "다시 로그인해 볼까?" };
  const rewardId = String(form.get("rewardId") ?? "");

  // 아이 권한으로 읽히는 보상만 신청 가능 (자기 보호자가 켜 둔 것)
  const { data: reward } = await me.client.from("rewards").select("id, cost, title").eq("id", rewardId).maybeSingle();
  if (!reward) return { error: "지금은 신청할 수 없는 보상이에요." };

  const admin = createServiceClient();
  const [{ data: points }, { data: requests }] = await Promise.all([
    admin.from("point_events").select("points").eq("child_id", me.profile.id),
    admin.from("reward_requests").select("cost, status").eq("child_id", me.profile.id),
  ]);
  const b = balance((points ?? []) as { points: number }[], (requests ?? []) as { cost: number; status: "pending" | "approved" | "declined" }[]);
  const r = reward as { id: string; cost: number; title: string };
  if (b.available < r.cost) return { error: `${r.cost - b.available}점만 더 모으면 신청할 수 있어!` };

  const { error } = await admin.from("reward_requests").insert({ child_id: me.profile.id, reward_id: r.id, cost: r.cost });
  if (error) return { error: "신청하지 못했어. 잠시 뒤 다시 해 볼까?" };
  revalidatePath("/rewards");
  return { message: `'${r.title}' 신청했어! 보호자가 확인하면 알려 줄게.` };
}

/** 보호자: 신청 승인 또는 다음에 */
export async function decideRequest(form: FormData): Promise<void> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") return;
  const id = String(form.get("requestId") ?? "");
  const approve = form.get("decision") === "approve";
  const admin = createServiceClient();
  const { data: req } = await admin.from("reward_requests").select("id, child_id, status").eq("id", id).maybeSingle();
  if (!req || (req as { status: string }).status !== "pending") return;
  const { data: child } = await admin.from("profiles").select("guardian_id").eq("id", (req as { child_id: string }).child_id).maybeSingle();
  if ((child as { guardian_id: string | null } | null)?.guardian_id !== me.profile.id) return;
  await admin
    .from("reward_requests")
    .update({ status: approve ? "approved" : "declined", decided_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending");
  revalidatePath("/parent");
}

/** 보호자: 보상 만들기 (RLS로 본인 것만) */
export async function createReward(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") return { error: "보호자로 로그인해 주세요." };
  const title = String(form.get("title") ?? "").trim();
  const emoji = String(form.get("emoji") ?? "").trim() || "🎁";
  const cost = Number(form.get("cost"));
  if (!title || title.length > 40) return { error: "보상 이름을 1~40자로 적어 주세요." };
  if (!isValidRewardCost(cost)) return { error: "필요 포인트는 1,000점 단위로 적어 주세요. (예: 1000, 2000, 5000)" };
  const { error } = await me.client.from("rewards").insert({ guardian_id: me.profile.id, title, emoji, cost });
  if (error) return { error: "보상을 만들지 못했습니다." };
  revalidatePath("/parent");
  return { message: `'${title}' 보상을 만들었습니다.` };
}

/** 보호자: 보상 켜기/숨기기 */
export async function setRewardActive(form: FormData): Promise<void> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") return;
  await me.client
    .from("rewards")
    .update({ active: form.get("active") === "true" })
    .eq("id", String(form.get("rewardId") ?? ""));
  revalidatePath("/parent");
}

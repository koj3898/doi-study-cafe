"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/session";
import { newInviteCode, normalizeCode, redeemMessage } from "@/lib/together/invite";

export type FriendState = { error?: string; message?: string; code?: string; expiresAt?: string };

async function parent() {
  const me = await getCurrentProfile();
  return me && me.profile.role === "parent" ? me : null;
}

/** 보호자: 아이 한 명의 친구 초대 코드 만들기 (8자리, 48시간, 한 번만) */
export async function createInvite(_prev: FriendState, form: FormData): Promise<FriendState> {
  const me = await parent();
  if (!me) return { error: "보호자로 로그인해 주세요." };
  const childId = String(form.get("childId") ?? "");
  // 코드가 겹치면 (아주 드묾) 한 번 더 만든다
  for (let i = 0; i < 3; i += 1) {
    const code = newInviteCode();
    const { data, error } = await me.client.rpc("create_friend_invite", { p_child: childId, p_code: code });
    if (!error) {
      revalidatePath("/parent");
      return { code, expiresAt: String(data), message: "코드를 친구 보호자에게 직접 전해 주세요. 48시간 동안 한 번 쓸 수 있어요." };
    }
    if (error.message.includes("too_many_invites")) return { error: "아직 쓰지 않은 코드가 5개 있어요. 기존 코드를 먼저 써 주세요." };
    if (error.message.includes("not_guardian")) return { error: "내 아이 계정만 고를 수 있어요." };
  }
  return { error: "코드를 만들지 못했습니다. 잠시 뒤 다시 해 주세요." };
}

/** 보호자: 받은 코드를 넣어 내 아이와 친구 맺기 */
export async function redeemInvite(_prev: FriendState, form: FormData): Promise<FriendState> {
  const me = await parent();
  if (!me) return { error: "보호자로 로그인해 주세요." };
  const code = normalizeCode(String(form.get("code") ?? ""));
  if (!/^[A-Z2-9]{8}$/.test(code)) return { error: "코드 8자리를 확인해 주세요." };
  const { data, error } = await me.client.rpc("redeem_friend_invite", { p_code: code, p_child: String(form.get("childId") ?? "") });
  if (error) return { error: "친구를 맺지 못했습니다. 잠시 뒤 다시 해 주세요." };
  const row = (data as { status: string; friend_nickname: string | null }[] | null)?.[0];
  const result = redeemMessage(row?.status ?? "invalid", row?.friend_nickname);
  if (result.message) revalidatePath("/parent");
  return result;
}

/** 보호자: 친구 끊기 */
export async function removeFriend(form: FormData): Promise<void> {
  const me = await parent();
  if (!me) return;
  await me.client.rpc("remove_friend", { p_child: String(form.get("childId") ?? ""), p_friend: String(form.get("friendId") ?? "") });
  revalidatePath("/parent");
}

/** 보호자: 주간 도전 켜기/끄기 */
export async function setChallenge(form: FormData): Promise<void> {
  const me = await parent();
  if (!me) return;
  await me.client.rpc("set_challenge_enabled", { p_child: String(form.get("childId") ?? ""), p_on: form.get("on") === "true" });
  revalidatePath("/parent");
}

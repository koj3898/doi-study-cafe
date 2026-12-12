import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildTogetherView, weekStart, type LastWeekSummary, type TeamRow, type TogetherView } from "./weekly";

export const TEAM_BADGE = "team-week";

/** 아이: 주간 도전을 함께하는 친구가 있는지 (이동 막대 🤝 표시용) */
export async function hasTogether(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client.rpc("my_challenge_friend_count");
  return !error && typeof data === "number" && data > 0;
}

/** 아이: 이번 주 친구별 지표 + 지난주 팀 합계. 서버 함수가 이번 주가 아닌 날짜는 거절한다. */
export async function loadTogether(client: SupabaseClient, now = new Date()): Promise<TogetherView | null> {
  const start = weekStart(now);
  const [thisWeek, lastWeek] = await Promise.all([
    client.rpc("weekly_team", { p_week_start: start }),
    client.rpc("last_week_team_summary"),
  ]);
  if (thisWeek.error) throw thisWeek.error;
  return buildTogetherView((thisWeek.data ?? []) as TeamRow[], ((lastWeek.data ?? []) as LastWeekSummary[])[0] ?? null, now);
}

/**
 * 이번 주나 지난주에 팀 목표를 이뤘으면 "팀 도전 성공" 배지를 준다 (포인트는 주지 않는다, T12 §5).
 * 일요일에 목표를 이루고 월요일에 처음 들어와도 지난주 기준으로 받는다.
 * admin = 서비스 키 클라이언트. 배지는 한 번만 저장된다.
 */
export async function awardTeamBadge(admin: SupabaseClient, childId: string, view: TogetherView | null): Promise<boolean> {
  if (!view?.goal.reached && !view?.lastWeek?.reached) return false;
  const { error } = await admin.from("badges_earned").upsert({ child_id: childId, badge_id: TEAM_BADGE }, { onConflict: "child_id,badge_id", ignoreDuplicates: true });
  return !error;
}

/** 보호자: 아이마다 친구 목록·주간 도전 스위치·안 쓴 코드 */
export async function loadParentFriends(client: SupabaseClient, guardianId: string, kids: { id: string; nickname: string }[], now = new Date()) {
  const [profiles, invites, lists] = await Promise.all([
    client.from("profiles").select("id, challenge_enabled").eq("guardian_id", guardianId),
    client.from("friend_invites").select("code, child_id, expires_at, used_at").eq("guardian_id", guardianId).order("created_at"),
    Promise.all(kids.map((k) => client.rpc("friend_list", { p_child: k.id }))),
  ]);
  const enabled = new Map(((profiles.data ?? []) as { id: string; challenge_enabled: boolean }[]).map((p) => [p.id, p.challenge_enabled]));
  const open = ((invites.data ?? []) as { code: string; child_id: string; expires_at: string; used_at: string | null }[]).filter(
    (i) => !i.used_at && Date.parse(i.expires_at) > now.getTime(),
  );
  return kids.map((k, i) => ({
    id: k.id,
    nickname: k.nickname,
    challengeEnabled: enabled.get(k.id) ?? true,
    friends: ((lists[i]?.data ?? []) as { friend_id: string; nickname: string }[]).map((f) => ({ id: f.friend_id, nickname: f.nickname })),
    openInvites: open.filter((o) => o.child_id === k.id).map((o) => ({ code: o.code, expiresAt: o.expires_at })),
  }));
}

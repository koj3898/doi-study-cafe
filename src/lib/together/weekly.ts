import { localDay } from "@/lib/home/streak";

/** 주간 도전 (T12). 친구에게 보이는 것은 이번 주 노력 지표뿐이다. */
export const TIME_ZONE = "Asia/Seoul";
/** 팀 목표: 한 사람당 공부한 날 4일 */
export const DAYS_PER_MEMBER = 4;
export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** weekly_team 서버 함수가 돌려주는 줄 */
export type TeamRow = {
  child_id: string;
  nickname: string;
  is_me: boolean;
  study_days: number[];
  nodes_done: number;
  retries: number;
  gifted_tries: number;
};

/** last_week_team_summary 서버 함수 결과 (지난주는 팀 합계만) */
export type LastWeekSummary = { members: number; total_days: number };

export type MemberView = {
  id: string;
  nickname: string;
  avatar: string;
  isMe: boolean;
  /** 월~일 7칸: 그날 공부했는지 */
  days: boolean[];
  dayCount: number;
  nodesDone: number;
  retries: number;
  giftedTries: number;
};

export type TeamGoal = { total: number; goal: number; reached: boolean };

export type TogetherView = {
  weekStart: string;
  members: MemberView[];
  goal: TeamGoal;
  cheer: string;
  lastWeek: TeamGoal | null;
};

const DAY_MS = 86_400_000;

/** 날짜 문자열(YYYY-MM-DD)에 n일 더하기 */
export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/** 한국 시간 기준 이번 주 월요일 (월요일 0시에 새 주가 시작된다) */
export function weekStart(now: Date, timeZone = TIME_ZONE): string {
  const today = localDay(now, timeZone);
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0=일
  return addDays(today, -((dow + 6) % 7));
}

const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐯", "🐨", "🐧", "🦉", "🐢", "🐬"];

/** 별명 대신 사진을 쓰지 않으므로, id 로 고정된 동물 이모지를 고른다 */
export function avatarOf(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATARS[h % AVATARS.length]!;
}

/** 별명 가나다순 고정 (등수 순서로 정렬하지 않는다) */
export function byNickname<T extends { nickname: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));
}

export function toMember(r: TeamRow): MemberView {
  const days = WEEKDAYS.map((_, i) => r.study_days.includes(i));
  return {
    id: r.child_id,
    nickname: r.nickname,
    avatar: avatarOf(r.child_id),
    isMe: r.is_me,
    days,
    dayCount: days.filter(Boolean).length,
    nodesDone: r.nodes_done,
    retries: r.retries,
    giftedTries: r.gifted_tries,
  };
}

/** 협동 목표: 모두의 공부한 날 합계가 인원 × 4일 이상이면 성공 */
export function teamGoal(members: Pick<MemberView, "dayCount">[]): TeamGoal {
  const total = members.reduce((s, m) => s + m.dayCount, 0);
  const goal = members.length * DAYS_PER_MEMBER;
  return { total, goal, reached: members.length > 1 && total >= goal };
}

/**
 * 응원 문구. 앞서거나 뒤처졌다는 표현은 쓰지 않는다 (T12 §3).
 * 오늘 공부한 친구가 있으면 그 친구 이름으로 함께 하자고 말한다.
 */
export function cheerFor(members: MemberView[], todayIndex: number): string {
  const me = members.find((m) => m.isMe);
  const goal = teamGoal(members);
  if (goal.reached) return "우리 팀 목표를 이뤘어! 다 같이 정말 잘했어 🎉";
  const friend = members.find((m) => !m.isMe && m.days[todayIndex]);
  if (me && !me.days[todayIndex]) {
    return friend ? `${friend.nickname}도 오늘 열심히 하고 있어! 같이 해 볼까?` : "오늘 한 걸음 공부하면 우리 팀 목표에 가까워져!";
  }
  return "오늘도 함께했어! 내일도 같이 해 볼까?";
}

/** 오늘이 이번 주 몇 번째 날인지 (월=0) */
export function dayIndex(now: Date, timeZone = TIME_ZONE): number {
  const start = weekStart(now, timeZone);
  return Math.round((Date.parse(`${localDay(now, timeZone)}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
}

/** 서버 함수 결과로 화면에 쓸 값을 만든다. 친구가 없으면 null */
export function buildTogetherView(thisWeek: TeamRow[], lastWeek: LastWeekSummary | null, now: Date): TogetherView | null {
  const members = byNickname(thisWeek.map(toMember));
  if (members.filter((m) => !m.isMe).length === 0) return null;
  return {
    weekStart: weekStart(now),
    members,
    goal: teamGoal(members),
    cheer: cheerFor(members, dayIndex(now)),
    lastWeek:
      lastWeek && lastWeek.members > 1
        ? { total: lastWeek.total_days, goal: lastWeek.members * DAYS_PER_MEMBER, reached: lastWeek.total_days >= lastWeek.members * DAYS_PER_MEMBER }
        : null,
  };
}

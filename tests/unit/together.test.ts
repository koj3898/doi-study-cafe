import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { fixtureTogetherView } from "@/lib/together/fixtures";
import { addDays, avatarOf, buildTogetherView, byNickname, cheerFor, dayIndex, teamGoal, toMember, weekStart, type TeamRow } from "@/lib/together/weekly";

const row = (id: string, nickname: string, isMe: boolean, days: number[]): TeamRow => ({
  child_id: id,
  nickname,
  is_me: isMe,
  study_days: days,
  nodes_done: 1,
  retries: 2,
  gifted_tries: 0,
});

describe("한 주의 시작 (한국 시간 월요일 0시)", () => {
  it("일요일 23:59(한국)는 그 주, 월요일 0:00(한국)은 새 주", () => {
    expect(weekStart(new Date("2027-03-14T23:59:00+09:00"))).toBe("2027-03-08");
    expect(weekStart(new Date("2027-03-15T00:00:00+09:00"))).toBe("2027-03-15");
  });
  it("UTC로는 일요일이어도 한국 시간 월요일이면 새 주", () => {
    expect(weekStart(new Date("2027-03-14T15:30:00Z"))).toBe("2027-03-15");
  });
  it("수요일은 그 주 월요일, 월말·연말을 넘어도 맞다", () => {
    expect(weekStart(new Date("2027-03-10T12:00:00+09:00"))).toBe("2027-03-08");
    expect(weekStart(new Date("2027-01-01T12:00:00+09:00"))).toBe("2026-12-28");
    expect(addDays("2026-12-28", 7)).toBe("2027-01-04");
  });
  it("오늘이 몇 번째 날인지 (월=0, 일=6)", () => {
    expect(dayIndex(new Date("2027-03-08T00:00:00+09:00"))).toBe(0);
    expect(dayIndex(new Date("2027-03-14T23:59:00+09:00"))).toBe(6);
  });
});

describe("친구 줄", () => {
  it("별명 가나다순으로 고정한다 (지표 순서가 아님)", () => {
    const rows = [row("1", "하늘", false, [0, 1, 2, 3, 4]), row("2", "가온", false, []), row("3", "도이", true, [0])];
    expect(byNickname(rows.map(toMember)).map((m) => m.nickname)).toEqual(["가온", "도이", "하늘"]);
  });
  it("공부한 날 7칸과 날 수", () => {
    const m = toMember(row("1", "도이", true, [0, 6]));
    expect(m.days).toEqual([true, false, false, false, false, false, true]);
    expect(m.dayCount).toBe(2);
    expect(m).toMatchObject({ nodesDone: 1, retries: 2, giftedTries: 0, isMe: true });
  });
  it("아바타는 id 마다 늘 같다", () => {
    expect(avatarOf("abc")).toBe(avatarOf("abc"));
    expect(avatarOf("abc")).toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe("팀 목표 (인원 × 4일)", () => {
  it("합계가 목표 이상이면 성공", () => {
    expect(teamGoal([{ dayCount: 4 }, { dayCount: 4 }])).toEqual({ total: 8, goal: 8, reached: true });
    expect(teamGoal([{ dayCount: 7 }, { dayCount: 0 }, { dayCount: 4 }])).toEqual({ total: 11, goal: 12, reached: false });
  });
  it("혼자서는 팀 목표를 이룰 수 없다", () => {
    expect(teamGoal([{ dayCount: 7 }]).reached).toBe(false);
  });
});

describe("응원 문구 (앞섬·뒤처짐 표현 없음)", () => {
  const members = (meDays: number[], friendDays: number[]) => [toMember(row("1", "도이", true, meDays)), toMember(row("2", "별", false, friendDays))];
  it("오늘 친구가 공부했고 나는 아직이면 같이 하자고 한다", () => {
    expect(cheerFor(members([], [2]), 2)).toBe("별도 오늘 열심히 하고 있어! 같이 해 볼까?");
  });
  it("오늘 아무도 안 했으면 한 걸음 권한다", () => {
    expect(cheerFor(members([], []), 2)).toContain("한 걸음");
  });
  it("오늘 나도 했으면 함께했다고 말한다", () => {
    expect(cheerFor(members([2], []), 2)).toContain("함께했어");
  });
  it("목표를 이루면 다 같이 칭찬", () => {
    expect(cheerFor(members([0, 1, 2, 3], [0, 1, 2, 3]), 3)).toContain("목표를 이뤘어");
  });
  it("어떤 문구도 등수·뒤처짐 표현을 쓰지 않는다", () => {
    const all = [cheerFor(members([], [2]), 2), cheerFor(members([], []), 2), cheerFor(members([2], []), 2), cheerFor(members([0, 1, 2, 3], [0, 1, 2, 3]), 3)];
    for (const s of all) expect(s).not.toMatch(/등|1위|꼴찌|뒤처|졌|이겼|앞서/);
  });
});

describe("화면 값 만들기", () => {
  const now = new Date("2027-03-10T09:00:00+09:00");
  it("친구가 없으면 null", () => {
    expect(buildTogetherView([row("1", "도이", true, [0])], null, now)).toBeNull();
  });
  it("이번 주와 지난주 팀 목표를 함께 만든다", () => {
    const v = buildTogetherView([row("2", "별", false, [0]), row("1", "도이", true, [2])], { members: 2, total_days: 8 }, now)!;
    expect(v.weekStart).toBe("2027-03-08");
    expect(v.members.map((m) => m.nickname)).toEqual(["도이", "별"]);
    expect(v.goal).toEqual({ total: 2, goal: 8, reached: false });
    expect(v.lastWeek).toEqual({ total: 8, goal: 8, reached: true });
  });
  it("지난주에 혼자였으면 지난주 줄은 없다", () => {
    expect(buildTogetherView([row("2", "별", false, [0]), row("1", "도이", true, [2])], { members: 1, total_days: 3 }, now)?.lastWeek).toBeNull();
  });
  it("예시 화면 데이터", () => {
    expect(fixtureTogetherView().goal.reached).toBe(false);
    expect(fixtureTogetherView(true).goal.reached).toBe(true);
    expect(fixtureTogetherView().members.map((m) => m.nickname)).toEqual(["달", "도이", "별"]);
  });
});

describe("초대 코드", () => {
  it("8자리, 헷갈리는 글자 없음", async () => {
    const { newInviteCode, CODE_ALPHABET } = await import("@/lib/together/invite");
    for (let i = 0; i < 50; i += 1) expect(newInviteCode()).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    expect(newInviteCode(() => 0)).toBe("AAAAAAAA");
    expect(newInviteCode(() => CODE_ALPHABET.length - 1)).toBe("99999999");
  });
  it("입력 정리", async () => {
    const { normalizeCode } = await import("@/lib/together/invite");
    expect(normalizeCode(" abcd-ef23 ")).toBe("ABCDEF23");
  });
  it("결과 문장", async () => {
    const { redeemMessage } = await import("@/lib/together/invite");
    expect(redeemMessage("ok", "별").message).toContain("별과 친구");
    expect(redeemMessage("ok", "도이").message).toContain("도이와 친구");
    expect(redeemMessage("ok").message).toContain("친구와 친구");
    for (const s of ["used", "expired", "own", "already", "full", "not_guardian", "invalid", "???"]) expect(redeemMessage(s).error).toBeTruthy();
  });
});

describe("팀 도전 성공 배지", () => {
  it("이번 주나 지난주에 목표를 이뤘으면 준다", async () => {
    const { awardTeamBadge } = await import("@/lib/together/server");
    const calls: unknown[] = [];
    const admin = { from: () => ({ upsert: async (row: unknown) => (calls.push(row), { error: null }) }) } as never;
    const base = fixtureTogetherView();
    expect(await awardTeamBadge(admin, "c1", null)).toBe(false);
    expect(await awardTeamBadge(admin, "c1", { ...base, lastWeek: null })).toBe(false);
    expect(await awardTeamBadge(admin, "c1", base)).toBe(true); // 지난주 성공
    expect(await awardTeamBadge(admin, "c1", { ...fixtureTogetherView(true), lastWeek: null })).toBe(true);
    expect(calls).toEqual([{ child_id: "c1", badge_id: "team-week" }, { child_id: "c1", badge_id: "team-week" }]);
  });
});

import { buildTogetherView, type TeamRow, type TogetherView } from "./weekly";

/** 화면 점검용 예시 (실제 아이 데이터 아님). 2027-03-10(수) 기준 */
export const FIXTURE_NOW = new Date("2027-03-10T09:00:00+09:00");

const row = (id: string, nickname: string, isMe: boolean, days: number[], nodes: number, retries: number, gifted: number): TeamRow => ({
  child_id: id,
  nickname,
  is_me: isMe,
  study_days: days,
  nodes_done: nodes,
  retries,
  gifted_tries: gifted,
});

export function fixtureTogetherView(reached = false): TogetherView {
  const thisWeek = [
    row("c-star", "별", false, reached ? [0, 1, 2, 3] : [0, 2], 3, 4, 1),
    row("c-doi", "도이", true, reached ? [0, 1, 2, 4] : [0, 1], 2, 3, 0),
    row("c-moon", "달", false, reached ? [1, 2, 3, 5] : [1], 1, 0, 0),
  ];
  const lastWeek = [row("c-doi", "도이", true, [0, 2, 4, 6], 4, 5, 1), row("c-star", "별", false, [1, 3, 5], 2, 1, 0), row("c-moon", "달", false, [0, 1, 2, 3, 4], 3, 2, 0)];
  return buildTogetherView(thisWeek, lastWeek, FIXTURE_NOW)!;
}

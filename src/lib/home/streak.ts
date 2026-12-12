const DAY_MS = 24 * 60 * 60 * 1000;

/** 주어진 시간대의 날짜 문자열 (YYYY-MM-DD) */
export function localDay(d: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/**
 * 연속 학습일: 오늘(또는 어제)부터 거꾸로 하루도 빠짐없이 공부한 날 수.
 * 오늘 아직 안 했어도 어제까지 이어졌으면 끊긴 것으로 보지 않는다.
 */
export function streakDays(studiedAt: string[], now: Date, timeZone = "Asia/Seoul"): number {
  const days = new Set(studiedAt.map((t) => localDay(new Date(t), timeZone)));
  let cursor = now;
  if (!days.has(localDay(cursor, timeZone))) cursor = new Date(cursor.getTime() - DAY_MS);
  let count = 0;
  while (days.has(localDay(cursor, timeZone))) {
    count += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return count;
}

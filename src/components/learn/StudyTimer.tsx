"use client";

import { useEffect, useState } from "react";

/**
 * 공부 화면 위쪽의 시간 기록 (T63). 이번에 들어온 뒤 흐른 시간을 분 단위로 올려 세기만 한다.
 * 남은 시간·카운트다운은 보여 주지 않는다 (AGENTS.md 5절 시간 압박 금지).
 */
export function StudyTimer() {
  const [minutes, setMinutes] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => setMinutes(Math.floor((Date.now() - start) / 60_000)), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="flex min-h-12 shrink-0 items-center rounded-full bg-retry-soft px-3 text-lg font-bold" aria-label={`이번 공부 ${minutes}분`} role="timer">
      <span aria-hidden="true">⏱</span>&nbsp;{minutes}분
    </span>
  );
}

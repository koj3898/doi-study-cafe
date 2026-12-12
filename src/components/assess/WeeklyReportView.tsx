import Link from "next/link";
import { revertAdjustment, setAutoAdjust, setLevelOverride } from "@/app/actions/assess";
import { LEARNING_LEVELS, levelRank, type LevelOrUnknown } from "@/lib/assess/config";
import type { FeedbackText } from "@/lib/assess/feedback";
import type { WeeklyReport } from "@/lib/assess/report";
import type { ChildSettings } from "@/lib/assess/server";

const btn = "min-h-12 rounded-full border-2 border-line bg-white px-5 text-lg";
const WEEK_LABELS = ["3주 전", "2주 전", "지난주", "이번 주"];
const fmt = (iso: string) => new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric" }).format(new Date(iso));

/** 4주 추이: 레벨 1~5를 세로축으로 한 작은 선 그래프 (기록 없는 주는 건너뜀) */
function TrendChart({ weeks, label }: { weeks: (LevelOrUnknown | null)[]; label: string }) {
  const W = 240;
  const H = 96;
  const x = (i: number) => 20 + (i * (W - 40)) / 3;
  const y = (l: LevelOrUnknown) => H - 12 - ((levelRank(l) - 1) / 4) * (H - 24);
  const pts = weeks.flatMap((l, i) => (l && l !== "unknown" ? [[x(i), y(l)] as const] : []));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-60" role="img" aria-label={`${label} 4주 추이: ${weeks.map((l, i) => `${WEEK_LABELS[i]} ${l ?? "기록 없음"}`).join(", ")}`}>
      {[1, 2, 3, 4, 5].map((r) => (
        <line key={r} x1={12} x2={W - 12} y1={H - 12 - ((r - 1) / 4) * (H - 24)} y2={H - 12 - ((r - 1) / 4) * (H - 24)} stroke="currentColor" className="text-line" strokeWidth={1} />
      ))}
      {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" className="text-brand" strokeWidth={3} />}
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r={5} fill="currentColor" className="text-brand" />
      ))}
    </svg>
  );
}

function dropped(weeks: (LevelOrUnknown | null)[], now: LevelOrUnknown): boolean {
  const known = [...weeks, now].filter((l): l is LevelOrUnknown => l !== null && l !== "unknown");
  return known.length >= 2 && levelRank(known[known.length - 1] as LevelOrUnknown) < levelRank(known[known.length - 2] as LevelOrUnknown);
}

export function WeeklyReportView({
  child,
  report,
  settings,
  text,
  tablesReady,
}: {
  child: { id: string; nickname: string };
  report: WeeklyReport;
  settings: ChildSettings;
  text: FeedbackText;
  tablesReady: boolean;
}) {
  const levelName = (l: LevelOrUnknown) => `${text.levels[l].emoji} ${l === "unknown" ? "" : `${l} `}${text.levels[l].name}`;
  const s = report.summary;
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-3">
        <Link href="/parent" aria-label="보호자 화면으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">📊 {child.nickname} 주간 리포트</h1>
        <span className="text-lg text-ink-soft">{fmt(`${report.weekStart}T00:00:00+09:00`)} 주</span>
      </header>
      {!tablesReady && <p className="rounded-xl bg-retry-soft px-4 py-3 text-lg">레벨 기록 표가 아직 운영 DB에 없어 추이와 조정 기록은 비어 있습니다.</p>}

      <section aria-label="이번 주 요약" className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">1. 이번 주 요약</h2>
        <ul className="grid grid-cols-1 gap-3 text-xl sm:grid-cols-3">
          <li className="rounded-2xl border border-line bg-white p-4">📅 공부한 날 <b>{s.studiedDays}일</b></li>
          <li className="rounded-2xl border border-line bg-white p-4">✅ 응용까지 통과한 개념 <b>{s.nodesFinished}개</b></li>
          <li className="rounded-2xl border border-line bg-white p-4">🔁 복습 {s.reviewTotal > 0 ? <b>{s.reviewTotal}문제 중 {s.reviewKept}문제 유지</b> : "아직 없음"}</li>
        </ul>
      </section>

      <section aria-label="학습 레벨" className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">2. 영역별 학습 레벨과 4주 추이</h2>
        <ul className="flex flex-col gap-3">
          {report.levels.map((l) => (
            <li key={l.domain} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4">
              <div className="flex min-w-60 flex-1 flex-col gap-1">
                <p className="text-xl font-bold">
                  {l.name} · {levelName(l.level)}
                  {l.overridden && <span className="ml-2 text-lg font-normal text-ink-soft">(보호자 지정)</span>}
                </p>
                <p className="text-lg text-ink-soft">근거: {l.reason}</p>
                <p className="text-lg">아이에게 보이는 목표: {l.goal}</p>
                {dropped(l.weeks, l.level) && <p className="text-lg text-retry">지난 기록보다 레벨이 내려갔습니다. 아이 화면에는 알리지 않고 기초 복습을 권합니다.</p>}
              </div>
              <TrendChart weeks={l.weeks} label={l.name} />
            </li>
          ))}
        </ul>
        <p className="text-lg text-ink-soft">그래프 세로축은 L1(아래)~L5(위), 가로축은 3주 전 → 이번 주입니다. 레벨은 매일 첫 접속 때 다시 계산합니다.</p>
      </section>

      <section aria-label="강점" className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">3. 강점</h2>
        {report.strengths.length > 0 ? (
          <ul className="list-disc pl-6 text-xl">{report.strengths.map((t) => <li key={t}>{t}</li>)}</ul>
        ) : (
          <p className="text-lg text-ink-soft">아직 판단할 만큼 기록이 쌓이지 않았습니다 (개념당 3문제 이상, 첫 시도 정답률 80% 이상일 때 표시).</p>
        )}
      </section>

      <section aria-label="보완할 점" className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">4. 보완할 점 (최근 30일 자주 나온 오개념)</h2>
        {report.improve.length > 0 ? (
          <ul className="list-disc pl-6 text-xl">
            {report.improve.map((m) => (
              <li key={`${m.nodeId}-${m.description}`}>
                {m.title}: {m.description} ({m.count}번)
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-ink-soft">반복된 오개념이 없습니다.</p>
        )}
      </section>

      <section aria-label="자동 조정 기록" className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">5. 이번 주 자동 조정</h2>
        {report.adjustments.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {report.adjustments.map((a) => (
              <li key={a.id} className={`flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-xl ${a.reverted_at ? "opacity-50" : ""}`}>
                {fmt(a.created_at)} · {a.reason}
                {a.reverted_at ? (
                  <span className="ml-auto text-lg text-ink-soft">되돌림</span>
                ) : (
                  <form action={revertAdjustment} className="ml-auto">
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className={btn}>되돌리기</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-ink-soft">이번 주 자동 조정이 없습니다.</p>
        )}
      </section>

      <section aria-label="다음 주 추천" className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">6. 다음 주 추천</h2>
        <ul className="list-disc pl-6 text-xl">{report.nextWeek.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section aria-label="조정 설정" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-2xl font-bold">설정</h2>
        <div className="flex flex-wrap items-center gap-3 text-xl">
          자동 조정 {settings.autoAdjust ? "켜짐" : "꺼짐"}
          <form action={setAutoAdjust}>
            <input type="hidden" name="childId" value={child.id} />
            <input type="hidden" name="on" value={settings.autoAdjust ? "false" : "true"} />
            <button type="submit" className={btn}>{settings.autoAdjust ? "자동 조정 끄기" : "자동 조정 켜기"}</button>
          </form>
        </div>
        <form action={setLevelOverride} className="flex flex-wrap items-center gap-3 text-xl">
          <input type="hidden" name="childId" value={child.id} />
          <label htmlFor="level">학습 레벨 지정</label>
          <select id="level" name="level" defaultValue={settings.override.all ?? ""} className="min-h-12 rounded-xl border-2 border-line bg-white px-3 text-lg">
            <option value="">자동 판정</option>
            {LEARNING_LEVELS.map((l) => (
              <option key={l} value={l}>{levelName(l)}</option>
            ))}
          </select>
          <button type="submit" className={btn}>저장</button>
        </form>
        <p className="text-lg text-ink-soft">레벨을 지정하면 자동 판정 대신 그 레벨로 추천합니다. 판정 결과는 위 근거에서 계속 볼 수 있습니다.</p>
      </section>
    </main>
  );
}

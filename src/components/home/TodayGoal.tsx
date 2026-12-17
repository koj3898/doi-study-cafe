import type { DailyProgress } from "@/lib/rewards/points";
import { POINTS } from "@/lib/rewards/config";

function Bar({ label, value, goal, unit, icon }: { label: string; value: number; goal: number; unit: string; icon: string }) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  return (
    <div className="flex min-w-56 flex-1 flex-col gap-1">
      <span className="text-xl font-bold">
        <span aria-hidden="true">{icon}</span> {label} {value}
        {unit} / {goal}
        {unit}
      </span>
      <div className="h-4 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(value, goal)}>
        <div className={`h-full rounded-full ${value >= goal ? "bg-success" : "bg-brand"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * 홈: 오늘 목표(시간·문제 수) 진행 (T63). 남은 시간이 아니라 쌓인 시간만 보여 준다(시간 압박 없음).
 */
export function TodayGoal({ today }: { today: DailyProgress }) {
  return (
    <section aria-label="오늘 목표" className="flex flex-wrap items-center gap-6 rounded-[var(--radius-card)] border border-line bg-white px-5 py-4">
      <Bar label="오늘 공부" value={today.minutes} goal={today.goalMinutes} unit="분" icon="⏰" />
      <Bar label="오늘 목표 문제" value={today.problems} goal={today.goalProblems} unit="개" icon="✏️" />
      {today.reached ? (
        <p className="rounded-full bg-success-soft px-4 py-2 text-xl font-bold">🎯 오늘 목표 달성! +{POINTS.goalReached}점</p>
      ) : (
        <p className="text-lg text-ink-soft">둘 다 채우면 +{POINTS.goalReached}점</p>
      )}
    </section>
  );
}

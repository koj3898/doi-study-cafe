import Link from "next/link";
import { ChildNav } from "@/components/nav/ChildNav";
import { ListenButton } from "@/components/ui/ListenButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { WEEKDAYS, type MemberView, type TogetherView } from "@/lib/together/weekly";

/**
 * 같이 도전 (T12). 협동 목표를 먼저, 그다음 친구별 줄(별명 가나다순 고정).
 * 등수·왕관·색 강조 없이 모두 같은 모양으로 보여 준다.
 */
export function TogetherScreen({ view }: { view: TogetherView }) {
  const { goal } = view;
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="홈으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">🤝 같이 도전</h1>
      </header>

      <section aria-label="이번 주 우리 팀 목표" className="flex flex-col gap-4 rounded-3xl border-2 border-line bg-white p-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">이번 주 우리 팀 목표</h2>
          {goal.reached && (
            <span className="rounded-full bg-success-soft px-4 py-1 text-lg font-bold text-success">
              <span aria-hidden="true">🏅 </span>팀 도전 성공!
            </span>
          )}
        </div>
        <p className="text-xl">
          다 같이 공부한 날 <strong>{goal.total}일</strong> / 목표 {goal.goal}일
        </p>
        <ProgressBar value={Math.min(goal.total, goal.goal)} max={goal.goal} label="우리 팀 목표까지" color="var(--color-success)" />
        <div className="flex items-center gap-3">
          <p className="text-xl">{view.cheer}</p>
          <ListenButton text={view.cheer} />
        </div>
      </section>

      <section aria-label="이번 주 함께한 친구" className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">이번 주 함께한 친구</h2>
        <ul className="flex flex-col gap-3">
          {view.members.map((m) => (
            <MemberRow key={m.id} m={m} />
          ))}
        </ul>
        <p className="text-lg text-ink-soft">월요일마다 새로 시작해요. 이름은 가나다순이에요.</p>
      </section>

      <Link href="/challenge" className="flex min-h-14 w-fit items-center gap-2 rounded-full border-2 border-line bg-white px-6 text-lg font-semibold">
        <span aria-hidden="true">🏆</span> 친구와 함께 푸는 단원 도전 보러 가기
      </Link>

      {view.lastWeek && (
        <p className="text-lg text-ink-soft">
          지난주 우리 팀: 공부한 날 {view.lastWeek.total}일 / 목표 {view.lastWeek.goal}일{view.lastWeek.reached ? " 🏅 성공!" : ""}
        </p>
      )}

      <div className="flex justify-center">
        <Link
          href="/"
          className="inline-flex min-h-16 min-w-48 items-center justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md"
        >
          <span aria-hidden="true" className="text-3xl">📚</span>
          오늘 공부하러 가기
        </Link>
      </div>
      <ChildNav current="together" together />
    </main>
  );
}

function MemberRow({ m }: { m: MemberView }) {
  return (
    <li aria-label={m.isMe ? `${m.nickname} (나)` : m.nickname} className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-line bg-white px-5 py-4">
      <span aria-hidden="true" className="text-4xl">{m.avatar}</span>
      <span className="min-w-24 text-xl font-bold">
        {m.nickname}
        {m.isMe && <span className="ml-2 text-lg font-normal text-ink-soft">(나)</span>}
      </span>
      <ol aria-label={`공부한 날 ${m.dayCount}일`} className="flex gap-1">
        {WEEKDAYS.map((d, i) => (
          <li key={d} className="flex flex-col items-center text-sm text-ink-soft">
            <span aria-hidden="true" className={`size-6 rounded-full border-2 ${m.days[i] ? "border-brand bg-brand" : "border-line bg-paper"}`} />
            {d}
          </li>
        ))}
      </ol>
      <span className="ml-auto flex flex-wrap gap-4 text-lg">
        <span title="끝까지 마친 개념">✅ 마친 개념 {m.nodesDone}</span>
        <span title="다시 도전해서 맞힌 문제">💪 다시 도전 {m.retries}</span>
        <span title="영재 트랙 도전">🧩 트랙 도전 {m.giftedTries}</span>
      </span>
    </li>
  );
}

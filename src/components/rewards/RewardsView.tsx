import type { BadgeDef } from "@/lib/rewards/badges";
import type { LevelInfo } from "@/lib/rewards/level";
import { LevelBadge } from "./LevelBadge";
import { RewardShop, type ShopReward } from "./RewardShop";

const STATUS_TEXT = { pending: "보호자 확인 기다리는 중", approved: "받았어요!", declined: "다음에 같이 정해 보자" } as const;

export type RewardsViewProps = {
  status: { level: LevelInfo; available: number; held: number };
  rewards: ShopReward[];
  requests: { id: string; cost: number; status: keyof typeof STATUS_TEXT; title: string; emoji: string }[];
  badges: (BadgeDef & { earned: boolean })[];
};

/** 보상 가게 화면 (데이터는 페이지가 넘겨준다) */
export function RewardsView({ status, rewards, requests, badges }: RewardsViewProps) {
  return (
    <>
      <LevelBadge level={status.level} available={status.available} />
      {status.held > 0 && <p className="text-lg text-ink-soft">신청해서 기다리는 포인트: {status.held}점</p>}

      <section aria-label="보상" className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">바꿀 수 있는 보상</h2>
        <RewardShop rewards={rewards} available={status.available} />
      </section>

      {requests.length > 0 && (
        <section aria-label="내 신청" className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold">내 신청</h2>
          <ul className="flex flex-col gap-2 text-xl">
            {requests.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
                <span aria-hidden="true">{r.emoji}</span>
                {r.title} · {r.cost}점
                <span className="ml-auto text-lg text-ink-soft">{STATUS_TEXT[r.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="배지" className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">내 배지</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {badges.map((b) => (
            <li key={b.id} className={`flex flex-col items-center gap-1 rounded-2xl border-2 border-line bg-white p-4 text-center ${b.earned ? "" : "opacity-50 grayscale"}`}>
              <span className="text-5xl" aria-hidden="true">{b.emoji}</span>
              <span className="text-lg font-bold">{b.title}</span>
              <span className="text-base text-ink-soft">{b.earned ? "받았어요!" : b.how}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

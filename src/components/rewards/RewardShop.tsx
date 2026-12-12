"use client";

import { useActionState } from "react";
import { requestReward, type ActionState } from "@/app/actions/rewards";

export type ShopReward = { id: string; title: string; emoji: string; cost: number };

function RewardCard({ reward, available }: { reward: ShopReward; available: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(requestReward, {});
  const enough = available >= reward.cost;
  return (
    <li className="flex flex-col gap-3 rounded-[var(--radius-card)] border-2 border-line bg-white p-5">
      <span className="text-5xl" aria-hidden="true">{reward.emoji}</span>
      <span className="text-2xl font-bold">{reward.title}</span>
      <span className="text-xl">🪙 {reward.cost}점</span>
      <form action={action}>
        <input type="hidden" name="rewardId" value={reward.id} />
        <button
          type="submit"
          disabled={!enough || pending}
          className="min-h-12 w-full rounded-full bg-brand px-5 text-xl font-bold text-white disabled:bg-line disabled:text-ink-soft"
        >
          {enough ? "신청하기" : `${reward.cost - available}점 더 모으자`}
        </button>
      </form>
      {state.error && <p role="alert" className="text-lg">🤔 {state.error}</p>}
      {state.message && <p role="status" className="text-lg text-success">🎉 {state.message}</p>}
    </li>
  );
}

export function RewardShop({ rewards, available }: { rewards: ShopReward[]; available: number }) {
  if (rewards.length === 0) return <p className="text-xl">아직 보상이 없어요. 보호자와 함께 정해 볼까?</p>;
  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {rewards.map((r) => (
        <RewardCard key={r.id} reward={r} available={available} />
      ))}
    </ul>
  );
}

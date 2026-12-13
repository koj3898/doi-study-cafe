"use client";

import { useActionState } from "react";
import { createReward, type ActionState } from "@/app/actions/rewards";

const input = "min-h-12 rounded-xl border-2 border-line px-4 text-xl";

export function CreateRewardForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(createReward, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-lg">
        아이콘
        <input name="emoji" defaultValue="🎁" maxLength={8} className={`${input} w-20 text-center`} />
      </label>
      <label className="flex flex-1 flex-col gap-1 text-lg">
        보상 이름
        <input name="title" required maxLength={40} placeholder="예) 주말 게임 30분" className={input} />
      </label>
      <label className="flex flex-col gap-1 text-lg">
        필요 포인트 (1,000점 단위)
        <input name="cost" required type="number" min={1000} max={100000} step={1000} placeholder="1000" className={`${input} w-32`} />
      </label>
      <button type="submit" disabled={pending} className="min-h-12 rounded-full bg-brand px-6 text-xl font-bold text-white disabled:opacity-40">
        추가
      </button>
      {state.error && <p role="alert" className="w-full text-lg text-retry">{state.error}</p>}
      {state.message && <p role="status" className="w-full text-lg text-success">{state.message}</p>}
    </form>
  );
}

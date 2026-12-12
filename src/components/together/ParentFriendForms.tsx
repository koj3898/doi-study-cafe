"use client";

import { useActionState } from "react";
import { createInvite, redeemInvite, type FriendState } from "@/app/actions/friends";

const input = "min-h-12 rounded-xl border-2 border-line px-4 text-xl";
const button = "min-h-12 rounded-full bg-brand px-6 text-lg font-bold text-white disabled:opacity-40";

function Result({ state }: { state: FriendState }) {
  if (state.error) return <p role="alert" className="text-lg text-retry">{state.error}</p>;
  if (state.message) return <p role="status" className="text-lg text-success">{state.message}</p>;
  return null;
}

/** 아이 한 명의 친구 초대 코드 만들기 */
export function InviteForm({ childId, nickname }: { childId: string; nickname: string }) {
  const [state, action, pending] = useActionState<FriendState, FormData>(createInvite, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="childId" value={childId} />
      <button type="submit" disabled={pending} className={`${button} self-start`}>
        {nickname} 친구 초대 코드 만들기
      </button>
      {state.code && (
        <p className="text-xl">
          초대 코드 <strong aria-label={`초대 코드 ${state.code.split("").join(" ")}`} className="font-mono text-3xl tracking-widest">{state.code}</strong>
        </p>
      )}
      <Result state={state} />
    </form>
  );
}

/** 친구 보호자에게 받은 코드 입력 */
export function RedeemForm({ kids }: { kids: { id: string; nickname: string }[] }) {
  const [state, action, pending] = useActionState<FriendState, FormData>(redeemInvite, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <h3 className="text-xl font-bold">받은 코드 입력</h3>
      <div className="flex flex-wrap items-center gap-3">
        <input name="code" required maxLength={10} autoComplete="off" placeholder="8자리 코드" aria-label="받은 초대 코드" className={`${input} w-48 font-mono uppercase`} />
        {kids.length === 1 ? (
          <input type="hidden" name="childId" value={kids[0]!.id} />
        ) : (
          <select name="childId" aria-label="친구를 맺을 아이" required className={input}>
            {kids.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nickname}
              </option>
            ))}
          </select>
        )}
        <button type="submit" disabled={pending} className={button}>
          동의하고 친구 맺기
        </button>
      </div>
      <Result state={state} />
    </form>
  );
}

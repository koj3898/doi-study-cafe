"use client";

import { useActionState } from "react";
import { createChild, parentSignIn, parentSignUp, type FormState } from "@/app/actions/auth";

const input = "min-h-12 rounded-xl border-2 border-line px-4 text-xl";
const button = "min-h-12 rounded-full bg-brand px-6 text-xl font-bold text-white disabled:opacity-40";

function Result({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="text-lg text-retry">{state.error}</p>;
  if (state.message) return <p role="status" className="text-lg text-success">{state.message}</p>;
  return null;
}

export function ParentAuthForms() {
  const [inState, signIn, inPending] = useActionState<FormState, FormData>(parentSignIn, {});
  const [upState, signUp, upPending] = useActionState<FormState, FormData>(parentSignUp, {});
  return (
    <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2">
      <form action={signIn} className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">보호자 로그인</h2>
        <input name="email" type="email" required placeholder="이메일" autoComplete="email" className={input} />
        <input name="password" type="password" required placeholder="비밀번호" autoComplete="current-password" className={input} />
        <button type="submit" disabled={inPending} className={button}>로그인</button>
        <Result state={inState} />
      </form>
      <form action={signUp} className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">처음이라면 가입</h2>
        <input name="email" type="email" required placeholder="등록된 보호자 이메일" autoComplete="email" className={input} />
        <input name="password" type="password" required minLength={8} placeholder="비밀번호 (8자 이상)" autoComplete="new-password" className={input} />
        <button type="submit" disabled={upPending} className={button}>가입</button>
        <Result state={upState} />
      </form>
    </div>
  );
}

export function CreateChildForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createChild, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <h2 className="text-2xl font-bold">아이 계정 만들기</h2>
      <p className="text-lg text-ink-soft">실명 대신 별명을 써 주세요. PIN은 아이가 로그인할 때 누르는 숫자 4자리입니다.</p>
      <input name="nickname" required maxLength={20} placeholder="별명" className={input} />
      <input name="pin" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="PIN 4자리" className={input} />
      <button type="submit" disabled={pending} className={button}>만들기</button>
      <Result state={state} />
    </form>
  );
}

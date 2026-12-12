"use client";

import { useActionState, useState } from "react";
import { childSignIn, type FormState } from "@/app/actions/auth";
import { BigButton } from "@/components/ui/BigButton";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

export function ChildLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(childSignIn, {});
  const [pin, setPin] = useState("");

  const press = (k: string) => {
    if (k === "⌫") setPin((p) => p.slice(0, -1));
    else if (k) setPin((p) => (p.length < 4 ? p + k : p));
  };

  return (
    <form action={action} className="flex w-full max-w-md flex-col items-center gap-6">
      <label className="flex w-full flex-col gap-2 text-xl">
        내 별명
        <input name="nickname" required maxLength={20} autoComplete="username" className="min-h-14 rounded-xl border-2 border-line px-4 text-2xl" />
      </label>
      <input type="hidden" name="pin" value={pin} />
      <div className="flex gap-3" aria-label={`비밀 숫자 ${pin.length}개 입력됨`} role="status">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`size-6 rounded-full border-2 border-ink ${i < pin.length ? "bg-ink" : ""}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((k, i) =>
          k ? (
            <button
              key={i}
              type="button"
              onClick={() => press(k)}
              aria-label={k === "⌫" ? "지우기" : k}
              className="size-20 rounded-2xl border-2 border-line bg-white text-3xl font-bold active:scale-95"
            >
              {k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
      {state.error && (
        <p className="rounded-xl bg-retry-soft px-4 py-3 text-xl" role="alert">
          🤔 {state.error}
        </p>
      )}
      <BigButton type="submit" icon="🚪" disabled={pin.length !== 4 || pending}>
        들어가기
      </BigButton>
    </form>
  );
}

"use client";

import { useState } from "react";
import type { Fraction } from "@/lib/content/types";

type Slot = "num" | "den";
type Props = { onChange: (value: Fraction | null) => void; disabled?: boolean };

/** 분자·분모 두 칸 + 숫자 패드. 펜·손가락으로 누르기 쉽게 큰 버튼. */
export function FractionInput({ onChange, disabled = false }: Props) {
  const [num, setNum] = useState("");
  const [den, setDen] = useState("");
  const [slot, setSlot] = useState<Slot>("num");

  const emit = (n: string, d: string) => onChange(n !== "" && d !== "" ? [Number(n), Number(d)] : null);

  const press = (key: string) => {
    const current = slot === "num" ? num : den;
    let next = current;
    if (key === "⌫") next = current.slice(0, -1);
    else if (current.length < 3) next = current === "0" ? key : current + key;
    if (slot === "num") {
      setNum(next);
      emit(next, den);
    } else {
      setDen(next);
      emit(num, next);
    }
  };

  const slotClass = (s: Slot) =>
    `flex h-16 w-24 items-center justify-center rounded-xl border-2 text-3xl font-bold ${slot === s ? "border-brand bg-retry-soft" : "border-line bg-white"}`;

  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col items-center gap-2" aria-label="분수 입력">
        <button type="button" disabled={disabled} className={slotClass("num")} onClick={() => setSlot("num")} aria-label={`분자 ${num || "비어 있음"}`}>
          {num}
        </button>
        <div className="h-1 w-24 rounded bg-ink" aria-hidden="true" />
        <button type="button" disabled={disabled} className={slotClass("den")} onClick={() => setSlot("den")} aria-label={`분모 ${den || "비어 있음"}`}>
          {den}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "↕"].map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => (k === "↕" ? setSlot(slot === "num" ? "den" : "num") : press(k))}
            aria-label={k === "⌫" ? "지우기" : k === "↕" ? "분자 분모 칸 바꾸기" : k}
            className="size-14 rounded-xl border border-line bg-white text-2xl font-semibold shadow-sm active:scale-95 disabled:opacity-40"
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

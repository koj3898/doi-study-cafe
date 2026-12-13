"use client";

import { useState } from "react";
import type { Fraction } from "@/lib/content/types";
import { SignButton } from "@/components/ui/SignButton";
import type { MixedParts } from "@/lib/engine/grade";

type Slot = "whole" | "num" | "den";
type Props = {
  onChange: (value: Fraction | null, mixed?: MixedParts) => void;
  disabled?: boolean;
  /** 대분수 입력: 자연수 칸을 하나 더 둔다. 값은 가분수로 넘긴다 (T14 §4) */
  mixed?: boolean;
  /** 부호(+/−) 버튼을 두어 음수 분수도 쓰게 한다 (T41) */
  signed?: boolean;
};

/** 대분수 칸 값을 가분수로 바꾼다. 분수 칸이 비면 자연수만 (예: 3 → 3/1) */
export function mixedToFraction(whole: string, num: string, den: string): { value: Fraction; parts: MixedParts } | null {
  const w = whole === "" ? 0 : Number(whole);
  if (num === "" && den === "") return whole === "" ? null : { value: [w, 1], parts: { whole: w, num: 0, den: 1 } };
  if (num === "" || den === "") return null;
  const n = Number(num);
  const d = Number(den);
  return { value: [w * d + n, d], parts: { whole: w, num: n, den: d } };
}

/** 분자·분모 두 칸(대분수면 자연수 칸까지 세 칸) + 숫자 패드. 펜·손가락으로 누르기 쉽게 큰 버튼. */
export function FractionInput({ onChange, disabled = false, mixed = false, signed = false }: Props) {
  const [negative, setNegative] = useState(false);
  const [whole, setWhole] = useState("");
  const [num, setNum] = useState("");
  const [den, setDen] = useState("");
  const [slot, setSlot] = useState<Slot>(mixed ? "whole" : "num");
  const order: Slot[] = mixed ? ["whole", "num", "den"] : ["num", "den"];

  const emit = (w: string, n: string, d: string, neg = negative) => {
    const sign = (f: Fraction | null): Fraction | null => (f && neg ? [-f[0], f[1]] : f);
    if (mixed) {
      const r = mixedToFraction(w, n, d);
      onChange(r ? sign(r.value) : null, r?.parts);
    } else onChange(sign(n !== "" && d !== "" ? [Number(n), Number(d)] : null));
  };

  const press = (key: string) => {
    const current = { whole, num, den }[slot];
    let next = current;
    if (key === "⌫") next = current.slice(0, -1);
    else if (current.length < 3) next = current === "0" ? key : current + key;
    const v = { whole, num, den, [slot]: next };
    if (slot === "whole") setWhole(next);
    else if (slot === "num") setNum(next);
    else setDen(next);
    emit(v.whole, v.num, v.den);
  };

  const slotClass = (s: Slot, size: string) =>
    `flex ${size} items-center justify-center rounded-xl border-2 text-3xl font-bold ${slot === s ? "border-brand bg-retry-soft" : "border-line bg-white"}`;
  const label = { whole: "자연수", num: "분자", den: "분모" };
  const value = { whole, num, den };
  const slotButton = (s: Slot, size: string) => (
    <button type="button" disabled={disabled} className={slotClass(s, size)} onClick={() => setSlot(s)} aria-label={`${label[s]} ${value[s] || "비어 있음"}`}>
      {value[s]}
    </button>
  );

  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-3" aria-label={mixed ? "대분수 입력" : "분수 입력"}>
        {signed && (
          <SignButton
            negative={negative}
            disabled={disabled}
            onToggle={() => {
              setNegative(!negative);
              emit(whole, num, den, !negative);
            }}
          />
        )}
        {mixed && slotButton("whole", "h-24 w-20")}
        <div className="flex flex-col items-center gap-2">
          {slotButton("num", "h-16 w-24")}
          <div className="h-1 w-24 rounded bg-ink" aria-hidden="true" />
          {slotButton("den", "h-16 w-24")}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "↕"].map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => (k === "↕" ? setSlot(order[(order.indexOf(slot) + 1) % order.length]) : press(k))}
            aria-label={k === "⌫" ? "지우기" : k === "↕" ? "입력 칸 바꾸기" : k}
            className="size-14 rounded-xl border border-line bg-white text-2xl font-semibold shadow-sm active:scale-95 disabled:opacity-40"
          >
            {k}
          </button>
        ))}
      </div>
      {mixed && <p className="sr-only">자연수 칸, 분자 칸, 분모 칸 순서로 써. 진분수만 있으면 자연수 칸은 비워 둬.</p>}
    </div>
  );
}

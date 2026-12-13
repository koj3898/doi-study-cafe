"use client";

/** 부호 버튼: 누를 때마다 + 와 − 가 바뀐다. 태블릿 숫자 키패드에 − 가 없어서 둔다 (T41) */
export function SignButton({ negative, disabled, onToggle }: { negative: boolean; disabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-label={negative ? "부호: 음수(−), 누르면 양수로" : "부호: 양수(+), 누르면 음수로"}
      aria-pressed={negative}
      className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 text-3xl font-bold ${negative ? "border-brand bg-retry-soft" : "border-line bg-white"}`}
    >
      {negative ? "−" : "+"}
    </button>
  );
}

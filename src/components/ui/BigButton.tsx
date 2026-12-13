import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode };

/** 화면당 하나인 주 행동 버튼. 높이 64px 이상. */
export function BigButton({ icon, children, className = "", ...rest }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-16 min-w-48 items-center whitespace-nowrap justify-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md transition active:scale-95 hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...rest}
    >
      {icon && <span aria-hidden="true" className="text-3xl">{icon}</span>}
      {children}
    </button>
  );
}

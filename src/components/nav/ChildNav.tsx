import Link from "next/link";

export type NavKey = "home" | "progress" | "practice" | "rewards" | "together";

const ITEMS: { key: NavKey; href: string; icon: string; label: string }[] = [
  { key: "home", href: "/", icon: "🏠", label: "홈" },
  { key: "progress", href: "/progress", icon: "🗺️", label: "나의 진도" },
  { key: "practice", href: "/practice", icon: "🔁", label: "다시 풀기" },
  { key: "rewards", href: "/rewards", icon: "🎁", label: "보상" },
];
const TOGETHER = { key: "together" as const, href: "/together", icon: "🤝", label: "같이 도전" };

/**
 * 아이 화면 아래 이동 막대 (T10 §4). 큰 버튼과 겹치지 않게 회색 톤. 학습 화면에서는 쓰지 않는다.
 * together: 주간 도전을 함께하는 친구가 있을 때만 🤝 같이 도전을 보여 준다 (T12).
 */
export function ChildNav({ current, together = false }: { current: NavKey; together?: boolean }) {
  const items = together ? [...ITEMS, TOGETHER] : ITEMS;
  return (
    <nav aria-label="이동" className="sticky bottom-0 -mx-8 mt-4 border-t-2 border-line bg-paper/95 px-4 py-2 backdrop-blur">
      <ul className="mx-auto flex max-w-xl justify-around gap-2">
        {items.map((it) => {
          const active = it.key === current;
          return (
            <li key={it.key}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 min-w-20 flex-col items-center justify-center rounded-2xl px-3 text-lg ${
                  active ? "bg-line font-bold text-ink" : "text-ink-soft"
                }`}
              >
                <span aria-hidden="true" className="text-2xl">
                  {it.icon}
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

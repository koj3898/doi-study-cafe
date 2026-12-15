"use client";

import { usePathname, useRouter } from "next/navigation";
import { rememberScope, scopeQuery, type Scope, type ScopeTabs as Tabs } from "@/lib/content/scope";

/**
 * 과목 탭 + 학교급 탭 (T112). 누르면 이 기기에 기억(쿠키)하고 같은 화면을 새 주소로 연다.
 * 콘텐츠가 없는 과목·학교급은 회색 "준비 중"으로 눌리지 않는다.
 */
export function ScopeTabs({ tabs }: { tabs: Tabs }) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (next: Scope) => {
    rememberScope(next);
    // 다른 주소 값(보호자 화면의 ?child= 등)은 남긴다
    const q = new URLSearchParams(window.location.search);
    for (const [k, v] of new URLSearchParams(scopeQuery(next))) q.set(k, v);
    router.push(`${pathname}?${q.toString()}`);
  };
  // 다른 과목으로 가면 그 과목에 콘텐츠가 있는 첫 학교급을 연다 (T114)
  const firstSchool = (subject: Scope["subject"]) => (subject === tabs.current.subject ? tabs.current.school : (tabs.subjects.find((s) => s.id === subject)?.school ?? "elementary"));

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="과목">
        <ul className="flex flex-wrap gap-3">
          {tabs.subjects.map((s) => {
            const active = s.id === tabs.current.subject;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!s.enabled}
                  aria-pressed={active}
                  aria-label={s.enabled ? s.label : `${s.label}: 준비 중`}
                  onClick={() => go({ subject: s.id, school: firstSchool(s.id) })}
                  className={`flex min-h-14 items-center gap-2 rounded-full border-2 px-5 text-xl ${
                    active ? "border-brand bg-retry-soft font-bold" : s.enabled ? "border-line bg-white" : "border-line bg-line/40 text-ink-soft"
                  }`}
                >
                  <span aria-hidden="true">{s.icon}</span>
                  {s.label}
                  {!s.enabled && <span className="text-lg">준비 중</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <nav aria-label="학교급">
        <ul className="grid grid-cols-3 gap-3">
          {tabs.schools.map((l) => {
            const active = l.id === tabs.current.school;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  disabled={!l.enabled}
                  aria-pressed={active}
                  aria-label={l.enabled ? l.label : `${l.label}: 준비 중`}
                  onClick={() => go({ subject: tabs.current.subject, school: l.id })}
                  className={`flex min-h-16 w-full items-center justify-center gap-2 rounded-[var(--radius-card)] border-4 text-2xl ${
                    active ? "border-brand bg-retry-soft font-bold" : l.enabled ? "border-line bg-white" : "border-line bg-line/40 text-ink-soft"
                  }`}
                >
                  <span aria-hidden="true">{l.icon}</span>
                  {l.label}
                  {!l.enabled && <span className="text-lg">준비 중</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

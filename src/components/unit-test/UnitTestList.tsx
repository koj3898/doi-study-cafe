import Link from "next/link";
import type { UnitTestState } from "@/lib/learn/unit-test-server";

/** 단원 평가 목록 (T64): 단원마다 1·2·3회, 회차별 가장 좋은 점수. 과목·학교급이 바뀌면 제목 (T111) */
export function UnitTestList({ items }: { items: UnitTestState[] }) {
  if (items.length === 0) return <p className="text-xl">아직 준비된 단원 평가가 없어요.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {items.map((t, i) => (
        <li key={t.id} className="flex flex-col gap-3">
          {t.section && t.section.key !== items[i - 1]?.section?.key && <h2 className="mt-2 text-2xl font-bold">{t.section.label}</h2>}
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-white p-5">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="text-4xl">{t.access.open ? "📝" : "🔒"}</span>
            <p className="flex-1 text-xl font-bold">{t.title}</p>
          </div>
          {!t.access.open && t.access.reasons.map((r) => <p key={r} className="text-lg text-ink-soft">{r}</p>)}
          {t.access.open && (
            <div className="flex flex-wrap gap-3">
              {[1, 2, 3].map((round) => {
                const best = t.best[round - 1];
                return (
                  <Link
                    key={round}
                    href={`/unit-test/${t.id}?round=${round}`}
                    className="flex min-h-14 items-center gap-2 rounded-full border-2 border-brand bg-white px-6 text-xl font-bold"
                  >
                    {round}회
                    <span className="text-lg font-normal text-ink-soft">{best === null ? "풀기" : `최고 ${best}점`}</span>
                  </Link>
                );
              })}
            </div>
          )}
          </div>
        </li>
      ))}
    </ul>
  );
}

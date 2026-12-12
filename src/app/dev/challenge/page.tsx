import { ChallengeList } from "@/components/challenge/ChallengeList";
import { loadChallenge } from "@/lib/content/challenges";
import { DevChallenge } from "./DevChallenge";

/** 단원 도전 화면 점검용 (예시). ?list=1 이면 목록, ?solved=c1 이면 c1 을 푼 상태 */
export default async function DevChallengePage({ searchParams }: PageProps<"/dev/challenge">) {
  const ch = loadChallenge("m.e5.ch.frac-simplify-common")!;
  const sp = await searchParams;
  const solved = typeof sp.solved === "string" ? sp.solved.split(",") : [];
  if (sp.list === "1") {
    const base = { id: ch.id, title: ch.title, unit: ch.unit, badge: ch.badge, problems: ch.problems };
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
        <h1 className="text-3xl font-bold">🏆 단원 도전</h1>
        <ChallengeList
          items={[
            { ...base, access: { open: true }, solved: ["c1"], team: "우리 팀이 함께 푼 단원 도전: 2 / 3" },
            { ...base, id: "locked", access: { open: false, reasons: ["단원 개념을 모두 익히면 열려요. 남은 개념: 통분, 분모가 다른 분수의 크기 비교"] }, solved: [], team: null },
          ]}
        />
      </main>
    );
  }
  return <DevChallenge ch={ch} solved={solved} />;
}

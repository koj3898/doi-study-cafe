import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadChallenges } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadChallengeState } from "@/lib/learn/challenge-server";
import { ChallengeList } from "@/components/challenge/ChallengeList";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "단원 도전 | DOI STUDY CAFE" };

export default function ChallengeListPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/progress" aria-label="나의 진도로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">🏆 단원 도전</h1>
      </header>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  await connection();
  const challenges = loadChallenges();
  if (!isSupabaseConfigured()) return <p className="text-xl">로그인하면 단원 도전을 볼 수 있어요. ({challenges.length}개 단원 준비됨)</p>;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const titles = new Map(loadAllNodes().map((n) => [n.id, n.title]));
  const [items, together] = await Promise.all([Promise.all(challenges.map((c) => loadChallengeState(me.client, me.profile.id, c, titles))), hasTogether(me.client)]);
  return (
    <>
      <p className="text-lg text-ink-soft">단원 개념을 모두 익히고 🚀 도전 문제 층을 하나 통과하면 열려요. 친구가 없어도 혼자 풀 수 있어요.</p>
      <ChallengeList items={items} />
      <ChildNav current="progress" together={together} />
    </>
  );
}

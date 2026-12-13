import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChildNav } from "@/components/nav/ChildNav";
import { UnitTestList } from "@/components/unit-test/UnitTestList";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadUnitTestState } from "@/lib/learn/unit-test-server";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "단원 평가 | DOI STUDY CAFE" };

export default function UnitTestListPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/progress" aria-label="나의 진도로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">📝 단원 평가</h1>
      </header>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  await connection();
  const tests = loadUnitTests();
  if (!isSupabaseConfigured()) return <p className="text-xl">로그인하면 단원 평가를 볼 수 있어요. ({tests.length}개 단원 준비됨)</p>;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const titles = new Map(loadAllNodes().map((n) => [n.id, n.title]));
  const [items, together] = await Promise.all([Promise.all(tests.map((t) => loadUnitTestState(me.client, me.profile.id, t, titles))), hasTogether(me.client)]);
  return (
    <>
      <p className="text-lg text-ink-soft">단원 개념을 모두 익히면 열려요. 한 회는 25문제이고, 다 풀고 나서 한 번에 채점해요. 여러 번 풀어도 괜찮아요.</p>
      <UnitTestList items={items} />
      <ChildNav current="progress" together={together} />
    </>
  );
}

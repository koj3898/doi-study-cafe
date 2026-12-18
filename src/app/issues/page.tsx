import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { IssueBundles } from "@/components/issues/IssueBundles";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadIssueNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { issueBundles } from "@/lib/issues/monthly";
import { loadProgress } from "@/lib/progress/supabase-store";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "이달의 생각거리 | DOI STUDY CAFE" };

/** 이달의 생각거리 (T198): 매달 초등·중등 한 편씩, 지난 달은 보관함 */
export default function IssuesPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="홈으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">🗞️ 이달의 생각거리</h1>
      </header>
      <p className="text-xl text-ink-soft">요즘 세상에서 일어나는 일을 읽고, 쟁점과 근거를 찾아 내 생각을 써 보는 곳이야.</p>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <Bundles />
      </Suspense>
    </main>
  );
}

async function Bundles() {
  await connection(); // 오늘 날짜로 1년 지난 묶음을 가린다
  const issues = loadIssueNodes();
  if (!isSupabaseConfigured()) return <IssueBundles bundles={issueBundles(issues, new Date())} />;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const [progress, together] = await Promise.all([loadProgress({ client: me.client, childId: me.profile.id }), hasTogether(me.client)]);
  return (
    <>
      <IssueBundles bundles={issueBundles(issues, new Date(), progress)} />
      <ChildNav current="home" together={together} />
    </>
  );
}

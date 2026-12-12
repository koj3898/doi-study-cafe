import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TogetherScreen } from "@/components/together/TogetherScreen";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";
import { createServiceClient } from "@/lib/db/server";
import { awardTeamBadge, loadTogether } from "@/lib/together/server";

export const metadata = { title: "같이 도전 | DOI STUDY CAFE" };

export default function TogetherPage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader />
    </Suspense>
  );
}

function Empty() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <p className="text-2xl">아직 같이 도전하는 친구가 없어요. 보호자에게 이야기해 볼까?</p>
      <Link href="/" className="inline-flex min-h-16 items-center rounded-full bg-brand px-10 text-2xl font-bold text-white">
        🏠 홈으로
      </Link>
    </main>
  );
}

async function Loader() {
  await connection(); // 이번 주를 요청 시점으로 계산한다
  if (!isSupabaseConfigured()) return <Empty />;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const view = await loadTogether(me.client);
  if (!view) return <Empty />;
  await awardTeamBadge(createServiceClient(), me.profile.id, view);
  return <TogetherScreen view={view} />;
}

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProgressScreen } from "@/components/progress/ProgressScreen";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { guestProgressView, loadProgressView } from "@/lib/learn/views";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "나의 진도 | DOI STUDY CAFE" };

export default function ProgressPage({ searchParams }: PageProps<"/progress">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ searchParams }: Pick<PageProps<"/progress">, "searchParams">) {
  await connection();
  const nodes = loadAllNodes();
  if (!isSupabaseConfigured()) return <ProgressScreen view={guestProgressView(nodes)} />;

  const me = await getCurrentProfile();
  if (!me) redirect("/login");

  if (me.profile.role === "parent") {
    const childId = (await searchParams).child;
    if (typeof childId !== "string") redirect("/parent");
    // RLS: 보호자는 자기 아이 프로필만 읽을 수 있다
    const { data: child } = await me.client.from("profiles").select("id, nickname").eq("id", childId).eq("role", "child").eq("guardian_id", me.profile.id).maybeSingle();
    if (!child) redirect("/parent");
    return <ProgressScreen view={await loadProgressView(me.client, child as { id: string; nickname: string }, nodes, true)} />;
  }
  const [view, together] = await Promise.all([loadProgressView(me.client, me.profile, nodes, false), hasTogether(me.client)]);
  return <ProgressScreen view={view} together={together} />;
}

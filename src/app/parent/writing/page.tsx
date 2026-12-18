import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { WritingListView } from "@/components/writing/WritingListView";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadLearnableNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadWritings } from "@/lib/writing/server";

export const metadata = { title: "글 모아 보기 | DOI STUDY CAFE" };

export default function WritingPage({ searchParams }: PageProps<"/parent/writing">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ searchParams }: Pick<PageProps<"/parent/writing">, "searchParams">) {
  await connection();
  if (!isSupabaseConfigured()) redirect("/parent");
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") redirect("/parent");
  const childId = (await searchParams).child;
  if (typeof childId !== "string") redirect("/parent");
  // RLS: 보호자는 자기 아이 프로필·기록만 읽을 수 있다
  const { data: child } = await me.client.from("profiles").select("id, nickname").eq("id", childId).eq("role", "child").eq("guardian_id", me.profile.id).maybeSingle();
  if (!child) redirect("/parent");
  const writings = await loadWritings(me.client, childId, loadLearnableNodes()) // 고전 서재 글(T197)도 함께;
  return <WritingListView nickname={(child as { nickname: string }).nickname} writings={writings} />;
}

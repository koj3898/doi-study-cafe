import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DiarySession } from "@/components/english/DiarySession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { diaryPromptFor } from "@/lib/english/diary";
import { loadDiaryBook } from "@/lib/english/diary-content";
import { isStoryLevel } from "@/lib/english/story";
import { loadStoryState } from "@/lib/english/story-server";

export const metadata = { title: "한 줄 영어 일기 | DOI STUDY CAFE" };

export default function DiaryPage({ searchParams }: PageProps<"/english/diary">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">쓸 거리를 준비하는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/english/diary">, "searchParams">) {
  await connection();
  const requested = (await searchParams).level;
  if (!isSupabaseConfigured()) redirect(`/dev/english-diary${isStoryLevel(requested) ? `?level=${requested}` : ""}`);
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const state = await loadStoryState(me.client, me.profile.id, loadAllNodes());
  const level = isStoryLevel(requested) ? requested : state.level;
  const prompt = diaryPromptFor(loadDiaryBook(), level, new Date().toISOString().slice(0, 10));
  return <DiarySession key={prompt.id} prompt={prompt} level={level} />;
}

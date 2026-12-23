import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitStory } from "@/app/actions/story";
import { StorySession } from "@/components/english/StorySession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { dayKey } from "@/lib/english/daily";
import { isStoryLevel, publicStory, storyFor } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";
import { loadStoryState } from "@/lib/english/story-server";

export const metadata = { title: "매일 3분 영어 이야기 | DOI STUDY CAFE" };

/** 매일 3분 영어 이야기 (T249). ?level=e6 처럼 다른 학년 이야기를 고를 수 있다 */
export default function StoryPage({ searchParams }: PageProps<"/english/story">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ searchParams }: Pick<PageProps<"/english/story">, "searchParams">) {
  await connection();
  if (!isSupabaseConfigured()) redirect("/dev/english-story");
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const sp = await searchParams;
  const state = await loadStoryState(me.client, me.profile.id, loadAllNodes());
  const level = isStoryLevel(sp.level) ? sp.level : state.level;
  const day = dayKey(new Date());
  const story = storyFor(loadStoryBook(), level, day, state.rows);
  if (!story) redirect("/?subject=english");
  return (
    <StorySession
      key={story.id}
      day={day}
      story={publicStory(story)}
      level={level}
      levelHrefBase="/english/story?level="
      submit={submitStory}
      exitHref="/?subject=english"
    />
  );
}

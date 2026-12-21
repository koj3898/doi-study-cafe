import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { StemSession } from "@/components/english/StemSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadStemBook } from "@/lib/english/stem-content";
import { stemLessonFor, stemLessonsFor, type StemSubject } from "@/lib/english/stem";
import { isStoryLevel } from "@/lib/english/story";
import { loadStoryState } from "@/lib/english/story-server";

export const metadata = { title: "수학·과학을 영어로 | DOI STUDY CAFE" };
const isSubject = (value: unknown): value is StemSubject => value === "math" || value === "science";

export default function StemPage({ searchParams }: PageProps<"/english/stem">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">영어 미니 수업을 준비하는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/english/stem">, "searchParams">) {
  await connection();
  const query = await searchParams;
  const requestedLevel = query.level;
  const requestedSubject = query.subject;
  if (!isSupabaseConfigured()) redirect(`/dev/english-stem${isStoryLevel(requestedLevel) ? `?level=${requestedLevel}${isSubject(requestedSubject) ? `&subject=${requestedSubject}` : ""}` : ""}`);
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const state = await loadStoryState(me.client, me.profile.id, loadAllNodes());
  const level = isStoryLevel(requestedLevel) ? requestedLevel : state.level;
  const subject = isSubject(requestedSubject) ? requestedSubject : "math";
  const book = loadStemBook();
  return <StemSession key={`${level}:${subject}`} lesson={stemLessonFor(book, level, subject)} lessons={stemLessonsFor(book, level)} level={level} />;
}

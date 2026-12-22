import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DialogueSession } from "@/components/english/DialogueSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { dialogueFor, dialoguesFor } from "@/lib/english/dialogue";
import { loadDialogueBook } from "@/lib/english/dialogue-content";
import { loadStoryState } from "@/lib/english/story-server";

export const metadata = { title: "상황 영어 대화 | DOI STUDY CAFE" };

export default function DialoguePage({ searchParams }: PageProps<"/english/dialogue">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">대화를 준비하는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/english/dialogue">, "searchParams">) {
  await connection();
  const requested = (await searchParams).id;
  const id = typeof requested === "string" ? requested : undefined;
  if (!isSupabaseConfigured()) redirect(`/dev/english-dialogue${id ? `?id=${encodeURIComponent(id)}` : ""}`);
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const state = await loadStoryState(me.client, me.profile.id, loadAllNodes());
  const book = loadDialogueBook();
  const dialogue = dialogueFor(book, state.level, id);
  return <DialogueSession key={dialogue.id} dialogue={dialogue} choices={dialoguesFor(book, state.level)} />;
}

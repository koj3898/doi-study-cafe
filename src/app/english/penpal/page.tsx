import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitPenpalLetter } from "@/app/actions/penpal";
import { PenpalSession } from "@/components/english/PenpalSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { nextLetter, penpalFor, penpalLevel } from "@/lib/english/penpal";
import { loadPenpalBook } from "@/lib/english/penpal-content";
import { loadPenpalRows } from "@/lib/english/penpal-server";
import { loadProgress } from "@/lib/progress/supabase-store";

export const metadata = { title: "가상 펜팔 | DOI STUDY CAFE" };

export default function PenpalPage({ searchParams }: PageProps<"/english/penpal">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">편지를 가져오는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/english/penpal">, "searchParams">) {
  await connection();
  if (!isSupabaseConfigured()) redirect("/?subject=english");
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const rows = await loadPenpalRows(me.client, me.profile.id);
  const nodes = loadAllNodes().filter((n) => n.subject === "english");
  const progress = await loadProgress({ client: me.client, childId: me.profile.id }).catch(() => []);
  const learnedIds = new Set(progress.filter((p) => p.status === "mastered" || p.status === "review").map((p) => p.nodeId));
  const learned = nodes.filter((n) => learnedIds.has(n.id));
  const requested = (await searchParams).pal;
  const pals = loadPenpalBook().pals;
  const pal = penpalFor(pals, typeof requested === "string" ? requested : undefined, penpalLevel(learned.map((n) => n.grade)));
  const letterIndex = nextLetter(pal, rows);
  return <PenpalSession key={`${pal.id}:${letterIndex}`} pal={pal} pals={pals} letterIndex={letterIndex} saved={rows} submit={submitPenpalLetter} />;
}

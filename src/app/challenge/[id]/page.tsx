import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitChallengeAnswer } from "@/app/actions/challenge";
import { ChallengeSession } from "@/components/challenge/ChallengeSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { schoolOf, subjectOfId } from "@/lib/content/catalog";
import { scopeQuery } from "@/lib/content/scope";
import { loadChallenge } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { createServiceClient } from "@/lib/db/server";
import { awardTogetherBadge, loadChallengeState } from "@/lib/learn/challenge-server";

export const metadata = { title: "단원 도전 | DOI STUDY CAFE" };

export default function ChallengePage({ params }: PageProps<"/challenge/[id]">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: Pick<PageProps<"/challenge/[id]">, "params">) {
  await connection();
  const { id } = await params;
  const ch = loadChallenge(id);
  if (!ch) notFound();
  const subject = subjectOfId(ch.id);
  const backHref = subject ? `/challenge?${scopeQuery({ subject, school: schoolOf(ch.grade) })}` : "/challenge";
  if (!isSupabaseConfigured()) redirect(backHref);
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const state = await loadChallengeState(me.client, me.profile.id, ch, new Map(loadAllNodes().map((n) => [n.id, n.title])));
  if (!state.access.open) redirect(backHref);
  await awardTogetherBadge(createServiceClient(), me.profile.id, state.rawTeam);
  return <ChallengeSession subject={subject} backHref={backHref} title={state.title} intro={state.intro} problems={state.problems} solved={state.solved} team={state.team} submit={submitChallengeAnswer.bind(null, ch.id)} />;
}

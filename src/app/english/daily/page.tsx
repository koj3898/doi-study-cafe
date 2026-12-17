import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitDailyWords } from "@/app/actions/daily";
import { DailySession } from "@/components/english/DailySession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadDailyState, dailySetFor } from "@/lib/english/daily-server";
import { publicRound } from "@/lib/learn/unit-test";

export const metadata = { title: "오늘의 영어 5분 | DOI STUDY CAFE" };

/** 오늘의 영어 5분: 단어 복습 + 따라 말하기 (T242) */
export default function DailyEnglishPage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  await connection();
  if (!isSupabaseConfigured()) redirect("/dev/english-daily");
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const nodes = loadAllNodes();
  const state = await loadDailyState(me.client, me.profile.id, nodes);
  const set = dailySetFor(state, nodes, new Date());
  return (
    <DailySession
      day={set.day}
      wordCount={set.words.length}
      problems={publicRound(set.problems)}
      speak={set.speak}
      ready={state.learned.length > 0}
      submit={submitDailyWords}
      exitHref="/?subject=english&school=elementary"
    />
  );
}

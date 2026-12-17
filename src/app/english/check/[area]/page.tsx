import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitPhonicsPractice } from "@/app/actions/phonics";
import { PhonicsPracticeSession } from "@/components/english/PhonicsPracticeSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";
import { isPhonicsArea, publicCheck } from "@/lib/english/phonics";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";
import { loadPhonicsState } from "@/lib/english/phonics-server";

export const metadata = { title: "보충 카드 | DOI STUDY CAFE" };

/** 소리·철자 보충 카드 한 장 (T243) */
export default function PhonicsPracticePage({ params }: PageProps<"/english/check/[area]">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: Pick<PageProps<"/english/check/[area]">, "params">) {
  await connection();
  const { area } = await params;
  if (!isPhonicsArea(area)) notFound();
  if (!isSupabaseConfigured()) redirect(`/dev/english-check?area=${area}`);
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const check = loadPhonicsCheck();
  const state = await loadPhonicsState(me.client, me.profile.id, check);
  // 남은 보충 카드로 돌아갈 곳: 더 남았으면 다음 카드, 없으면 영어 홈
  const next = state.remaining.find((a) => a !== area);
  const back = next ? `/english/check/${next}` : "/?subject=english&school=elementary";
  const pub = publicCheck(check).areas.find((a) => a.id === area);
  if (!pub) notFound();
  return <PhonicsPracticeSession area={pub} pass={check.practicePass} submit={submitPhonicsPractice.bind(null, area)} backHref={back} />;
}

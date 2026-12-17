import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitPhonicsCheck } from "@/app/actions/phonics";
import { PhonicsCheckSession } from "@/components/english/PhonicsCheckSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";
import { publicCheck } from "@/lib/english/phonics";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";

export const metadata = { title: "소리·철자 확인 | DOI STUDY CAFE" };

/** 영어 소리·철자 진단 (T243) */
export default function PhonicsCheckPage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  await connection();
  if (!isSupabaseConfigured()) redirect("/dev/english-check");
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  return <PhonicsCheckSession check={publicCheck(loadPhonicsCheck())} submit={submitPhonicsCheck} exitHref="/?subject=english&school=elementary" />;
}

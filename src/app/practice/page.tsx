import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PracticeScreen } from "@/components/practice/PracticeScreen";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadRetryCatalog } from "@/lib/learn/practice-server";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "다시 풀기 | DOI STUDY CAFE" };
export default function PracticePage() {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}><Loader /></Suspense>;
}
async function Loader() {
  await connection();
  if (!isSupabaseConfigured()) return <PracticeScreen problems={[]} />;
  const me=await getCurrentProfile();
  if(!me)redirect("/login");
  if(me.profile.role!=="child")redirect("/parent");
  const [catalog,together]=await Promise.all([loadRetryCatalog(me.client,me.profile.id),hasTogether(me.client)]);
  return <PracticeScreen problems={catalog.problems} together={together} unitRetryAvailable={catalog.unitRetryAvailable} />;
}

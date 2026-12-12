import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { WeeklyReportView } from "@/components/assess/WeeklyReportView";
import { loadWeeklyReport } from "@/lib/assess/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";

export const metadata = { title: "주간 리포트 | DOI STUDY CAFE" };

export default function ReportPage({ searchParams }: PageProps<"/parent/report">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ searchParams }: Pick<PageProps<"/parent/report">, "searchParams">) {
  await connection();
  if (!isSupabaseConfigured()) redirect("/parent");
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") redirect("/parent");
  const childId = (await searchParams).child;
  if (typeof childId !== "string") redirect("/parent");
  // RLS: 보호자는 자기 아이 프로필만 읽을 수 있다
  const { data: child } = await me.client.from("profiles").select("id, nickname").eq("id", childId).eq("role", "child").eq("guardian_id", me.profile.id).maybeSingle();
  if (!child) redirect("/parent");
  const text = loadFeedbackText();
  const data = await loadWeeklyReport(me.client, childId, loadAllNodes(), text);
  return <WeeklyReportView child={child as { id: string; nickname: string }} text={text} {...data} />;
}

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { createServiceClient } from "@/lib/db/server";
import { guestHomeData, loadHomeData } from "@/lib/home/data";
import { loadRewardStatus, syncRewards } from "@/lib/rewards/server";
import { hasTogether } from "@/lib/together/server";

export default function Home() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <HomeLoader />
    </Suspense>
  );
}

async function HomeLoader() {
  await connection(); // 오늘 날짜로 추천을 계산하므로 요청 시점에 그린다
  const nodes = loadAllNodes();
  if (!isSupabaseConfigured()) return <HomeScreen data={guestHomeData(nodes)} />;

  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role === "parent") redirect("/parent");
  const data = await loadHomeData(me.client, me.profile, nodes);
  await syncRewards(createServiceClient(), me.profile.id, nodes); // 놓친 포인트(익힘 등)를 채운다
  const [status, together] = await Promise.all([loadRewardStatus(me.client, me.profile.id), hasTogether(me.client)]);
  return <HomeScreen data={{ ...data, reward: { level: status.level, available: status.available } }} together={together} />;
}

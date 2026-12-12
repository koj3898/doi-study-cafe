import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";
import { levelUpText } from "@/lib/assess/feedback";
import { snapshotLevels } from "@/lib/assess/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { createServiceClient } from "@/lib/db/server";
import { guestHomeData, loadHomeData } from "@/lib/home/data";
import { loadRewardStatus, syncRewards } from "@/lib/rewards/server";
import { awardTeamBadge, hasTogether, loadTogether } from "@/lib/together/server";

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
  const together = await hasTogether(me.client);
  // 같이 도전 화면을 안 열어도 이번 주·지난주 팀 목표 배지를 놓치지 않게 한다
  if (together) await awardTeamBadge(createServiceClient(), me.profile.id, await loadTogether(me.client));
  const status = await loadRewardStatus(me.client, me.profile.id);
  // 학습 레벨을 하루 한 줄 기록하고, 올랐으면 축하한다. 기록 표가 아직 없으면(운영 DB 적용 전) 건너뛴다
  const snap = await snapshotLevels(createServiceClient(), me.profile.id, nodes).catch((e: unknown) => {
    console.error("학습 레벨 기록 실패", e);
    return null;
  });
  const levelUp = snap?.change === "up" ? levelUpText(loadFeedbackText(), snap.level) : undefined;
  return <HomeScreen data={{ ...data, reward: { level: status.level, available: status.available }, ...(levelUp ? { levelUp } : {}) }} together={together} />;
}

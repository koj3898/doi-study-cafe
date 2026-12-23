import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { type ShopReward } from "@/components/rewards/RewardShop";
import { RewardsView } from "@/components/rewards/RewardsView";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadBadges } from "@/lib/rewards/badges";
import { loadRewardStatus } from "@/lib/rewards/server";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "보상 가게 | DOI STUDY CAFE" };

type RequestRow = { id: string; cost: number; status: "pending" | "approved" | "declined"; rewards: { title: string; emoji: string } | null };

export default function RewardsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="홈으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">🎁 보상 가게</h1>
      </header>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <Shop />
      </Suspense>
    </main>
  );
}

async function Shop() {
  // 로그인 쿠키로 아이·보호자 정보를 읽으므로 요청 시점에 그린다. 이것이 없으면 미리 그리기(prefetch) 중에
  // Supabase 가 Date.now() 를 불러 "unstable value" 오류가 난다 (T275)
  await connection();
  if (!isSupabaseConfigured()) {
    return (
      <>
        <p className="text-xl">로그인하면 포인트와 보상을 볼 수 있어요.</p>
        <ChildNav current="rewards" />
      </>
    );
  }
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");

  const [status, rewards, requests, earned, together] = await Promise.all([
    loadRewardStatus(me.client, me.profile.id),
    me.client.from("rewards").select("id, title, emoji, cost").eq("active", true).order("cost"),
    me.client.from("reward_requests").select("id, cost, status, created_at, rewards(title, emoji)").eq("child_id", me.profile.id).order("created_at", { ascending: false }).limit(10),
    me.client.from("badges_earned").select("badge_id").eq("child_id", me.profile.id),
    hasTogether(me.client),
  ]);
  const have = new Set(((earned.data ?? []) as { badge_id: string }[]).map((b) => b.badge_id));

  return (
    <>
      <RewardsView
        status={status}
        rewards={(rewards.data ?? []) as ShopReward[]}
        requests={((requests.data ?? []) as unknown as RequestRow[]).map((r) => ({ id: r.id, cost: r.cost, status: r.status, title: r.rewards?.title ?? "보상", emoji: r.rewards?.emoji ?? "🎁" }))}
        badges={loadBadges().map((b) => ({ ...b, earned: have.has(b.id) }))}
      />
      <ChildNav current="rewards" together={together} />
    </>
  );
}

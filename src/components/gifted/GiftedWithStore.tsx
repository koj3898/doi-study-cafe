"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { safeStore } from "@/components/learn/useChildStore";
import { syncMyRewards } from "@/app/actions/rewards";
import { Card } from "@/components/ui/Card";
import type { ConceptNode } from "@/lib/content/types";
import { createClient } from "@/lib/db/client";
import { isSupabaseConfigured } from "@/lib/db/env";
import type { NodeProgress } from "@/lib/engine/mastery";
import { TIER_LABEL, nextTierAccess, parseTier, tierAccess, tierData, type NextTier, type TierAccess } from "@/lib/learn/gifted";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { localGiftedTier, localProgressStore, type ProgressStore } from "@/lib/progress/store";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { GiftedSession } from "./GiftedSession";

const configured = isSupabaseConfigured();

/** tier: 이 확인이 어느 층 것인지. 층을 바꾸면(다음 층 바로 하기) 새로 확인할 때까지 기다린다 (T253) */
type Loaded = { tier: number; store: ProgressStore; access: TierAccess; next: NextTier | null };

/**
 * 영재 트랙 화면 진입: 로그인한 아이의 진도로 층이 열렸는지 확인한다.
 * 로그인 전 미리보기(Supabase 미설정)는 이 기기에서 통과한 층까지 + 1층은 항상 열어 둔다.
 */
export function GiftedWithStore({ node, titles }: { node: ConceptNode; titles: Record<string, string> }) {
  const router = useRouter();
  const tier = parseTier(useSearchParams().get("tier")) ?? 1;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    let alive = true;
    if (!configured) {
      const done = localGiftedTier(node.id);
      const fake: NodeProgress = {
        nodeId: node.id, mastery: 100, status: "mastered", currentStage: "apply", consecutivePasses: 2,
        lastStudiedAt: null, nextReviewAt: null, reviewStep: 0, deepenDone: false, giftedTier: done,
      };
      queueMicrotask(() => {
        const names = new Map(Object.entries(titles));
        if (alive) setLoaded({ tier, store: localProgressStore, access: tierAccess(node, tier, fake, [], names), next: nextTierAccess(node, tier, fake, [], names) });
      });
      return () => {
        alive = false;
      };
    }
    const client = createClient();
    void client.auth.getUser().then(async ({ data }) => {
      if (!alive) return;
      if (!data.user) return router.replace("/login");
      const childId = data.user.id;
      const { data: rows } = await client.from("node_progress").select("*").eq("child_id", childId);
      if (!alive) return;
      const all = ((rows ?? []) as NodeProgressRow[]).map(progressFromRow);
      const mine = all.find((p) => p.nodeId === node.id);
      const names = new Map(Object.entries(titles));
      setLoaded({
        tier,
        store: safeStore(createSupabaseProgressStore({ client, childId })),
        access: tierAccess(node, tier, mine, all, names),
        next: nextTierAccess(node, tier, mine, all, names),
      });
    });
    return () => {
      alive = false;
    };
  }, [router, node, tier, titles]);

  const data = tierData(node, tier);
  if (!loaded || loaded.tier !== tier) return <main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>;
  if (!data || !loaded.access.open) {
    const { icon, label } = TIER_LABEL[tier];
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center p-8">
        <Card className="flex flex-col items-center gap-6 text-center">
          <p className="text-6xl" aria-hidden="true">🔒</p>
          <h1 className="text-3xl font-bold">
            {icon} {node.title} · {label}
          </h1>
          <p className="text-xl">{loaded.access.open ? "이 층 문제를 준비하고 있어요." : loaded.access.reason}</p>
          <Link href="/progress" className="flex min-h-16 items-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">🗺️</span> 나의 진도로
          </Link>
        </Card>
      </main>
    );
  }
  return <GiftedSession key={tier} node={node} tier={tier} data={data} store={loaded.store} afterSave={configured ? syncMyRewards : undefined} next={loaded.next} />;
}

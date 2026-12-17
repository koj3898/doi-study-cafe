"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { offerTestOut, weakestPrereq, type AdjustKind } from "@/lib/assess/adjust";
import type { FeedbackText } from "@/lib/assess/feedback";
import type { ConceptNode } from "@/lib/content/types";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { defaultStartStage, parseStage } from "@/lib/learn/tools";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { createClient } from "@/lib/db/client";
import { isSupabaseConfigured } from "@/lib/db/env";
import { localProgressStore, type ProgressStore } from "@/lib/progress/store";
import { safeStore as safe } from "./useChildStore";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { syncMyRewards } from "@/app/actions/rewards";
import { myAdaptiveSettings, recordMyAdjustment } from "@/app/actions/assess";
import { LearnSession } from "./LearnSession";
import { TestOutGate } from "./TestOutGate";

const configured = isSupabaseConfigured();

type Props = {
  node: ConceptNode;
  feedbackText?: FeedbackText;
  /** 콘텐츠에 있는 노드 id·제목 (막혔을 때 선수 개념 추천용) */
  catalog?: { id: string; title: string }[];
};

/** 로그인했으면 Supabase에, 연결 전 미리보기면 브라우저에 진도를 저장한다 */
export function LearnWithStore({ node, feedbackText, catalog = [] }: Props) {
  const router = useRouter();
  const startStage = parseStage(useSearchParams().get("stage"));
  const [store, setStore] = useState<ProgressStore | null>(configured ? null : localProgressStore);
  const [progress, setProgress] = useState<NodeProgress | undefined>(undefined);
  const [all, setAll] = useState<NodeProgress[]>([]);
  const [autoAdjust, setAutoAdjust] = useState(!configured);
  /** 확인 문제를 끝냈는지: null = 아직, true = 건너뜀, false = 처음부터 */
  const [testOut, setTestOut] = useState<boolean | null>(null);

  useEffect(() => {
    if (!configured) return;
    const client = createClient();
    let alive = true;
    void client.auth.getUser().then(async ({ data }) => {
      if (!alive) return;
      if (!data.user) {
        router.replace("/login");
        return;
      }
      const childId = data.user.id;
      const [{ data: rows }, adaptive] = await Promise.all([
        client.from("node_progress").select("*").eq("child_id", childId),
        myAdaptiveSettings().catch(() => ({ autoAdjust: true, reviewMultiplier: 1 })),
      ]);
      if (!alive) return;
      const list = ((rows ?? []) as NodeProgressRow[]).map(progressFromRow);
      setAll(list);
      setProgress(list.find((p) => p.nodeId === node.id));
      setAutoAdjust(adaptive.autoAdjust);
      setStore(safe(createSupabaseProgressStore({ client, childId, reviewMultiplier: adaptive.reviewMultiplier })));
    });
    return () => {
      alive = false;
    };
  }, [router, node.id]);

  if (!store) return <main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>;

  const onAdjust = (kind: AdjustKind, detail?: string) => {
    if (configured) void recordMyAdjustment(kind, node.id, detail).catch(() => false);
  };

  // 처음 여는 개념이면 확인 문제로 앞부분을 건너뛸 기회를 준다 (단계를 직접 고른 경우는 제외)
  if (testOut === null && !startStage && feedbackText && offerTestOut(node, progress, autoAdjust)) {
    return (
      <TestOutGate
        node={node}
        store={store}
        text={feedbackText}
        onDone={(skipped) => {
          if (skipped) {
            setProgress({ ...(progress ?? newProgress(node.id, true)), currentStage: "reallife" });
            onAdjust("test-out");
          }
          setTestOut(skipped);
        }}
      />
    );
  }

  return (
    <LearnSession
      node={node}
      store={store}
      afterSave={configured ? syncMyRewards : undefined}
      startStage={testOut ? "reallife" : (startStage ?? defaultStartStage(progress))}
      progress={progress}
      feedbackText={feedbackText}
      autoAdjust={autoAdjust}
      prereq={weakestPrereq(node, all, catalog)}
      onAdjust={onAdjust}
    />
  );
}

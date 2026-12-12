"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { FeedbackText } from "@/lib/assess/feedback";
import type { ConceptNode } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { parseStage } from "@/lib/learn/tools";
import { progressFromRow, type NodeProgressRow } from "@/lib/progress/rows";
import { createClient } from "@/lib/db/client";
import { isSupabaseConfigured } from "@/lib/db/env";
import { localProgressStore, type ProgressStore } from "@/lib/progress/store";
import { safeStore as safe } from "./useChildStore";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { syncMyRewards } from "@/app/actions/rewards";
import { LearnSession } from "./LearnSession";

const configured = isSupabaseConfigured();

/** 로그인했으면 Supabase에, 연결 전 미리보기면 브라우저에 진도를 저장한다 */
export function LearnWithStore({ node, feedbackText }: { node: ConceptNode; feedbackText?: FeedbackText }) {
  const router = useRouter();
  const startStage = parseStage(useSearchParams().get("stage"));
  const [store, setStore] = useState<ProgressStore | null>(configured ? null : localProgressStore);
  const [progress, setProgress] = useState<NodeProgress | undefined>(undefined);

  useEffect(() => {
    if (!configured) return;
    const client = createClient();
    let alive = true;
    void client.auth.getUser().then(({ data }) => {
      if (!alive) return;
      if (!data.user) router.replace("/login");
      else {
        const childId = data.user.id;
        void client
          .from("node_progress")
          .select("*")
          .eq("child_id", childId)
          .eq("node_id", node.id)
          .maybeSingle()
          .then(({ data: row }) => {
            if (!alive) return;
            if (row) setProgress(progressFromRow(row as NodeProgressRow));
            setStore(safe(createSupabaseProgressStore({ client, childId })));
          });
      }
    });
    return () => {
      alive = false;
    };
  }, [router, node.id]);

  if (!store) return <main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>;
  return (
    <LearnSession
      node={node}
      store={store}
      afterSave={configured ? syncMyRewards : undefined}
      startStage={startStage}
      progress={progress}
      feedbackText={feedbackText}
    />
  );
}

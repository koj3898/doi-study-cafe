"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ConceptNode } from "@/lib/content/types";
import { createClient } from "@/lib/db/client";
import { localProgressStore, type ProgressStore } from "@/lib/progress/store";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { syncMyRewards } from "@/app/actions/rewards";
import { LearnSession } from "./LearnSession";

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** 저장 실패가 학습 화면을 멈추지 않도록 오류는 기록만 한다 */
function safe(store: ProgressStore): ProgressStore {
  const guard = async (fn: () => void | Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      console.error("진도 저장 실패", e);
    }
  };
  return {
    recordAttempt: (r) => guard(() => store.recordAttempt(r)),
    completeStage: (r) => guard(() => store.completeStage(r)),
    saveNodeResult: (r) => guard(() => store.saveNodeResult(r)),
  };
}

/** 로그인했으면 Supabase에, 연결 전 미리보기면 브라우저에 진도를 저장한다 */
export function LearnWithStore({ node }: { node: ConceptNode }) {
  const router = useRouter();
  const [store, setStore] = useState<ProgressStore | null>(configured ? null : localProgressStore);

  useEffect(() => {
    if (!configured) return;
    const client = createClient();
    let alive = true;
    void client.auth.getUser().then(({ data }) => {
      if (!alive) return;
      if (!data.user) router.replace("/login");
      else setStore(safe(createSupabaseProgressStore({ client, childId: data.user.id })));
    });
    return () => {
      alive = false;
    };
  }, [router]);

  if (!store) return <main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>;
  return <LearnSession node={node} store={store} afterSave={configured ? syncMyRewards : undefined} />;
}

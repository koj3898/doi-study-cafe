"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/db/client";
import { isSupabaseConfigured } from "@/lib/db/env";
import { localProgressStore, type ProgressStore } from "@/lib/progress/store";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";

const configured = isSupabaseConfigured();

/** 저장 실패가 화면을 멈추지 않도록 오류는 기록만 한다 */
export function safeStore(store: ProgressStore): ProgressStore {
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
    completeGiftedTier: (r) => guard(() => store.completeGiftedTier(r)),
  };
}

/** 로그인했으면 Supabase, 연결 전 미리보기면 브라우저 저장소. 준비 전에는 null */
export function useChildStore(strict = false): ProgressStore | null {
  const router = useRouter();
  const [store, setStore] = useState<ProgressStore | null>(configured ? null : localProgressStore);
  useEffect(() => {
    if (!configured) return;
    const client = createClient();
    let alive = true;
    void client.auth.getUser().then(({ data }) => {
      if (!alive) return;
      if (!data.user) router.replace("/login");
      else {
        const progress = createSupabaseProgressStore({ client, childId: data.user.id });
        setStore(strict ? progress : safeStore(progress));
      }
    });
    return () => {
      alive = false;
    };
  }, [router, strict]);
  return store;
}

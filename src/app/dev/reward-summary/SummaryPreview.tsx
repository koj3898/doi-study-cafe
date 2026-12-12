"use client";

import { useRouter } from "next/navigation";
import { RewardSummaryView } from "@/components/rewards/RewardSummaryView";
import type { RewardSummary } from "@/lib/rewards/server";

export function SummaryPreview({ summary }: { summary: RewardSummary }) {
  const router = useRouter();
  return <RewardSummaryView summary={summary} onDone={() => router.push("/")} />;
}

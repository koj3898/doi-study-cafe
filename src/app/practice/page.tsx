import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PracticeScreen } from "@/components/practice/PracticeScreen";
import type { RetryProblem } from "@/components/practice/RetrySession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { findProblem, type PracticeView } from "@/lib/learn/tools";
import { loadPracticeView } from "@/lib/learn/views";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "다시 풀기 | DOI STUDY CAFE" };

export default function PracticePage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  await connection();
  const nodes = loadAllNodes();
  let view: PracticeView = { reviews: [], retry: [], retryByNode: [] };
  let together = false;
  if (isSupabaseConfigured()) {
    const me = await getCurrentProfile();
    if (!me) redirect("/login");
    if (me.profile.role !== "child") redirect("/parent");
    [view, together] = await Promise.all([loadPracticeView(me.client, me.profile.id, nodes), hasTogether(me.client)]);
  }
  const problems: RetryProblem[] = view.retry.flatMap((r) => {
    const problem = findProblem(nodes, r);
    const node = nodes.find((n) => n.id === r.nodeId);
    return problem && node ? [{ nodeId: r.nodeId, nodeTitle: node.title, stage: r.stage, problem }] : [];
  });
  return <PracticeScreen view={{ reviews: view.reviews, retryByNode: view.retryByNode }} problems={problems} together={together} />;
}

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { submitUnitTestRound } from "@/app/actions/unit-test";
import { UnitTestSession } from "@/components/unit-test/UnitTestSession";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { isSupabaseConfigured } from "@/lib/db/env";
import { publicRound } from "@/lib/learn/unit-test";
import { loadUnitTestState } from "@/lib/learn/unit-test-server";

export const metadata = { title: "단원 평가 | DOI STUDY CAFE" };

export default function UnitTestPage({ params, searchParams }: PageProps<"/unit-test/[id]">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <Loader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ params, searchParams }: Pick<PageProps<"/unit-test/[id]">, "params" | "searchParams">) {
  await connection();
  const { id } = await params;
  const sp = await searchParams;
  const round = Number(sp.round ?? 1);
  const test = loadUnitTest(id);
  const r = test?.rounds.find((x) => x.round === round);
  if (!test || !r) notFound();
  if (!isSupabaseConfigured()) redirect("/unit-test");
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const state = await loadUnitTestState(me.client, me.profile.id, test, new Map(loadAllNodes().map((n) => [n.id, n.title])));
  if (!state.access.open) redirect("/unit-test");
  return <UnitTestSession subject={test.subject} title={test.title} round={round} problems={publicRound(r.problems)} submit={submitUnitTestRound.bind(null, test.id, round)} />;
}

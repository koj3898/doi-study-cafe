import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadChallenges } from "@/lib/content/challenges";
import { challengeUnits } from "@/lib/content/challenge-catalog";
import { GRADE_LABEL, SCHOOL_LEVELS } from "@/lib/content/catalog";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { autoScope, resolveScope, SCOPE_COOKIE, scopeFromCookie, scopeFromQuery, scopeQuery, scopeTabs, type Scope } from "@/lib/content/scope";
import { ScopeTabs } from "@/components/nav/ScopeTabs";
import { curriculumOrder } from "@/lib/engine/mastery";
import { loadProgress } from "@/lib/progress/supabase-store";
import type { ConceptNode, UnitTest } from "@/lib/content/types";
import { loadAllNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { loadChallengeState, type ChallengeState } from "@/lib/learn/challenge-server";
import { ChallengeList } from "@/components/challenge/ChallengeList";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "단원 도전 | DOI STUDY CAFE" };

export default function ChallengeListPage({ searchParams }: PageProps<"/challenge">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <h1 className="text-3xl font-bold">🏆 단원 도전</h1>
      </header>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <List searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function List({ searchParams }: Pick<PageProps<"/challenge">, "searchParams">) {
  await connection();
  const challenges = loadChallenges();
  const nodes = loadAllNodes();
  const titles = new Map(nodes.map((n) => [n.id, n.title]));
  const order = curriculumOrder(nodes);
  const requested = [scopeFromQuery(await searchParams), scopeFromCookie((await cookies()).get(SCOPE_COOKIE)?.value)];
  const me = isSupabaseConfigured() ? await getCurrentProfile() : null;
  if (isSupabaseConfigured() && !me) redirect("/login");
  if (me && me.profile.role !== "child") redirect("/parent");
  const progress = me ? await loadProgress({ client: me.client, childId: me.profile.id }) : [];
  const scope = resolveScope(nodes, requested, () => autoScope(progress, nodes, order));
  const byOrder = new Map(order.map((id, i) => [id, i]));
  const rank = (ids: string[]) => Math.min(...ids.map((id) => byOrder.get(id) ?? Number.MAX_SAFE_INTEGER));
  const units = challengeUnits(loadUnitTests(), challenges, scope).sort((a, b) => rank(a.unit.nodes) - rank(b.unit.nodes));
  const [items, together] = await Promise.all([
    Promise.all(units.map(async ({ unit, challenge }) => ({
      unit,
      state: challenge ? (me ? await loadChallengeState(me.client, me.profile.id, challenge, titles) : {
        id: challenge.id, title: challenge.title, unit: challenge.unit, badge: challenge.badge,
        access: { open: false as const, reasons: ["로그인하면 도전할 수 있어요."] },
        problems: [], solved: [], team: null, intro: challenge.intro,
      }) : undefined,
    }))),
    me ? hasTogether(me.client) : false,
  ]);
  return <Catalog nodes={nodes} scope={scope} items={items} together={together} guest={!me} />;
}

function Catalog({ nodes, scope, items, together, guest }: {
  nodes: ConceptNode[];
  scope: Scope;
  items: { unit: UnitTest; state?: ChallengeState }[];
  together: boolean;
  guest: boolean;
}) {
  const grades = SCHOOL_LEVELS.find((level) => level.id === scope.school)?.grades.filter((grade) => grade !== "e4" || items.some((item) => item.unit.grade === grade)) ?? [];
  return (
    <>
      <Link href={`/progress?${scopeQuery(scope)}`} aria-label="나의 진도로" className="flex min-h-12 items-center gap-2 text-lg font-semibold">← 나의 진도</Link>
      <p className="text-lg text-ink-soft">단원 개념을 모두 익히고 🚀 도전 문제 층을 하나 통과하면 열려요. 친구가 없어도 혼자 풀 수 있어요.</p>
      {guest && <p className="text-lg">로그인하면 단원 도전을 볼 수 있어요. 지금은 목록만 볼 수 있어요.</p>}
      <ScopeTabs tabs={scopeTabs(nodes, scope)} />
      {grades.map((grade) => (
        <section key={grade} className="flex flex-col gap-4" aria-label={GRADE_LABEL[grade]}>
          <h2 className="text-2xl font-bold">{GRADE_LABEL[grade]}</h2>
          {items.filter((item) => item.unit.grade === grade).length === 0 && <p className="text-lg text-ink-soft">이 학년의 단원 도전은 준비 중이에요.</p>}
          <ChallengeList items={items.filter((item) => item.unit.grade === grade).map(({ unit, state }) => state ?? { id: unit.id, title: `${unit.unit} 단원 도전`, pending: true })} />
        </section>
      ))}
      <ChildNav current="progress" together={together} />
    </>
  );
}

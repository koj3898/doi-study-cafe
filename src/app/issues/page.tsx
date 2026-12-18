import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { IssueBundles } from "@/components/issues/IssueBundles";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadIssueNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { issueBundles } from "@/lib/issues/monthly";
import { librarySubject, type LibrarySubject } from "@/lib/library/shelves";
import { loadProgress } from "@/lib/progress/supabase-store";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "이달의 생각거리 | DOI STUDY CAFE" };

const HEAD: Record<LibrarySubject, { title: string; intro: string }> = {
  korean: { title: "🗞️ 이달의 생각거리", intro: "요즘 세상에서 일어나는 일을 읽고, 쟁점과 근거를 찾아 내 생각을 써 보는 곳이야." },
  english: { title: "🗞️ 이달의 영어 뉴스", intro: "국어 이달의 생각거리와 같은 이야기를 쉬운 영어 기사로 읽고, 내 생각을 영어로 써 보는 곳이야." },
};

/** 이달의 생각거리 (T198, 국어)·이달의 영어 뉴스 (T245, ?subject=english): 매달 초등·중등 한 편씩, 지난 달은 보관함 */
export default function IssuesPage({ searchParams }: PageProps<"/issues">) {
  return (
    <Suspense fallback={<p className="p-8 text-xl">불러오는 중…</p>}>
      <IssuesLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function IssuesLoader({ searchParams }: Pick<PageProps<"/issues">, "searchParams">) {
  const subject = librarySubject((await searchParams).subject);
  const head = HEAD[subject];
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="홈으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">{head.title}</h1>
      </header>
      <p className="text-xl text-ink-soft">{head.intro}</p>
      <Bundles subject={subject} />
    </main>
  );
}

async function Bundles({ subject }: { subject: LibrarySubject }) {
  await connection(); // 오늘 날짜로 1년 지난 묶음을 가린다
  const issues = loadIssueNodes().filter((n) => n.subject === subject);
  if (!isSupabaseConfigured()) return <IssueBundles bundles={issueBundles(issues, new Date())} />;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const [progress, together] = await Promise.all([loadProgress({ client: me.client, childId: me.profile.id }), hasTogether(me.client)]);
  return (
    <>
      <IssueBundles bundles={issueBundles(issues, new Date(), progress)} />
      <ChildNav current="home" together={together} />
    </>
  );
}

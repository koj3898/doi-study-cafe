import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LibraryShelves } from "@/components/library/LibraryShelves";
import { ChildNav } from "@/components/nav/ChildNav";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadLibraryNodes } from "@/lib/content/loader";
import { isSupabaseConfigured } from "@/lib/db/env";
import { libraryShelves, librarySubject, type LibrarySubject } from "@/lib/library/shelves";
import { loadProgress } from "@/lib/progress/supabase-store";
import { hasTogether } from "@/lib/together/server";

export const metadata = { title: "서재 | DOI STUDY CAFE" };

const HEAD: Record<LibrarySubject, { title: string; intro: string }> = {
  korean: { title: "📚 고전 서재", intro: "읽고 싶은 책을 골라 봐. 줄거리를 듣고, 한 장면을 읽고, 내 생각을 써 보는 곳이야. 순서는 마음대로 골라도 돼." },
  english: { title: "📗 영어 서재", intro: "쉬운 영어로 다시 쓴 이야기를 골라 봐. 이야기를 듣고 읽은 뒤, 한 장면을 보고 내 생각을 영어로 써 보는 곳이야. 🔁 표시는 고전 서재에서 만난 작품이야." },
};

/** 서재: 국어 고전 서재(T197, 학년마다 4편)·영어 서재(T244, 학년마다 6편, ?subject=english). 단원 순서와 상관없이 골라 읽는다 */
export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <Suspense fallback={<p className="p-8 text-xl">불러오는 중…</p>}>
      <LibraryLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function LibraryLoader({ searchParams }: Pick<PageProps<"/library">, "searchParams">) {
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
      <Shelves subject={subject} />
    </main>
  );
}

async function Shelves({ subject }: { subject: LibrarySubject }) {
  await connection();
  const books = loadLibraryNodes().filter((b) => b.subject === subject);
  if (!isSupabaseConfigured()) return <LibraryShelves shelves={libraryShelves(books)} />;
  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role !== "child") redirect("/parent");
  const [progress, together] = await Promise.all([loadProgress({ client: me.client, childId: me.profile.id }), hasTogether(me.client)]);
  return (
    <>
      <LibraryShelves shelves={libraryShelves(books, progress)} />
      <ChildNav current="home" together={together} />
    </>
  );
}

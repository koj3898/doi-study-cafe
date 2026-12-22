import { Suspense } from "react";
import { DiarySession } from "@/components/english/DiarySession";
import { diaryPromptFor } from "@/lib/english/diary";
import { loadDiaryBook } from "@/lib/english/diary-content";
import { isStoryLevel } from "@/lib/english/story";

export const metadata = { title: "한 줄 영어 일기 점검 | DOI STUDY CAFE" };

export default function DevDiaryPage({ searchParams }: PageProps<"/dev/english-diary">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">쓸 거리를 준비하는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/dev/english-diary">, "searchParams">) {
  const requested = (await searchParams).level;
  const level = isStoryLevel(requested) ? requested : "e5";
  const prompt = diaryPromptFor(loadDiaryBook(), level, "2027-01-01");
  return <DiarySession key={prompt.id} prompt={prompt} level={level} levelHrefBase="/dev/english-diary?level=" exitHref="/dev/english-diary" />;
}

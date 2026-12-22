import { Suspense } from "react";
import { StemSession } from "@/components/english/StemSession";
import { loadStemBook } from "@/lib/english/stem-content";
import { stemLessonFor, stemLessonsFor, type StemSubject } from "@/lib/english/stem";
import { isStoryLevel } from "@/lib/english/story";

export const metadata = { title: "수학·과학 영어 점검 | DOI STUDY CAFE" };
const isSubject = (value: unknown): value is StemSubject => value === "math" || value === "science";

export default function DevStemPage({ searchParams }: PageProps<"/dev/english-stem">) {
  return <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">영어 미니 수업을 준비하는 중…</main>}><Loader searchParams={searchParams} /></Suspense>;
}

async function Loader({ searchParams }: Pick<PageProps<"/dev/english-stem">, "searchParams">) {
  const query = await searchParams;
  const level = isStoryLevel(query.level) ? query.level : "e5";
  const subject = isSubject(query.subject) ? query.subject : "math";
  const book = loadStemBook();
  return <StemSession key={`${level}:${subject}`} lesson={stemLessonFor(book, level, subject)} lessons={stemLessonsFor(book, level)} level={level} levelHrefBase="/dev/english-stem?level=" lessonHrefBase="/dev/english-stem?level=" exitHref="/dev/english-stem" />;
}

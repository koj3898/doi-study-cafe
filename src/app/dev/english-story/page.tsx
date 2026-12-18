import { dayKey } from "@/lib/english/daily";
import { isStoryLevel, storyFor } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";
import { DevStory } from "./DevStory";

/** 매일 3분 영어 이야기 화면 점검용 (T249): 기록 없음. ?day=2026-12-18&level=m1 로 날짜·학년을 고정할 수 있다 */
export default async function DevEnglishStoryPage({ searchParams }: PageProps<"/dev/english-story">) {
  const sp = await searchParams;
  const day = typeof sp.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.day) ? sp.day : dayKey(new Date());
  const level = isStoryLevel(sp.level) ? sp.level : "e5";
  const story = storyFor(loadStoryBook(), level, day)!;
  return <DevStory day={day} story={story} level={level} />;
}

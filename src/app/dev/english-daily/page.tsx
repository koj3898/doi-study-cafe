import { loadAllNodes } from "@/lib/content/loader";
import { buildDailySet } from "@/lib/english/daily";
import { DevDaily } from "./DevDaily";

/** 오늘의 영어 5분 화면 점검용 (T242): 영어 노드를 모두 익혔고 기록은 없다고 본다. ?day=2026-12-17 로 날짜를 고정할 수 있다 */
export default async function DevEnglishDailyPage({ searchParams }: PageProps<"/dev/english-daily">) {
  const sp = await searchParams;
  const english = loadAllNodes().filter((n) => n.subject === "english");
  const now = typeof sp.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.day) ? new Date(`${sp.day}T12:00:00+09:00`) : new Date();
  return <DevDaily set={buildDailySet(english, english, [], now)} />;
}

import { notFound } from "next/navigation";
import { HomeScreen } from "@/components/home/HomeScreen";
import { levelUpText } from "@/lib/assess/feedback";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes } from "@/lib/content/loader";
import { FIXTURE_STATES, fixtureHomeData, type FixtureState } from "@/lib/home/fixtures";

/** 홈 화면 점검용: /dev/home/new · /dev/home/learning · /dev/home/review (?levelup=1 이면 학습 레벨 축하) */
export function generateStaticParams() {
  return FIXTURE_STATES.map((state) => ({ state }));
}

const FIXED_NOW = new Date("2027-03-10T09:00:00+09:00");

export default async function DevHomePage({ params, searchParams }: PageProps<"/dev/home/[state]">) {
  const { state } = await params;
  if (!(FIXTURE_STATES as readonly string[]).includes(state)) notFound();
  const data = fixtureHomeData(state as FixtureState, loadAllNodes(), FIXED_NOW);
  const levelUp = (await searchParams).levelup === "1" ? levelUpText(loadFeedbackText(), "L3") : undefined;
  return <HomeScreen data={levelUp ? { ...data, levelUp } : data} />;
}

import { TogetherScreen } from "@/components/together/TogetherScreen";
import { fixtureTogetherView } from "@/lib/together/fixtures";

/** 같이 도전 화면 점검용 (예시 데이터). ?reached=1 이면 팀 목표 성공 모습 */
export default async function DevTogetherPage({ searchParams }: PageProps<"/dev/together">) {
  const { reached } = await searchParams;
  return <TogetherScreen view={fixtureTogetherView(reached === "1")} />;
}

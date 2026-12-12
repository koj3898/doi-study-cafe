import { loadBadges } from "@/lib/rewards/badges";
import { fixtureSummary } from "@/lib/rewards/fixtures";
import { SummaryPreview } from "./SummaryPreview";

/** 노드 완료 뒤 포인트·레벨 업 화면 점검용 (예시 데이터) */
export default function DevRewardSummaryPage() {
  return <SummaryPreview summary={fixtureSummary(loadBadges())} />;
}

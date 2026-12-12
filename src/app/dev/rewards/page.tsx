import { RewardsView } from "@/components/rewards/RewardsView";
import { loadBadges } from "@/lib/rewards/badges";
import { fixtureRewardsView } from "@/lib/rewards/fixtures";

/** 보상 가게 화면 점검용 (예시 데이터) */
export default function DevRewardsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <h1 className="text-3xl font-bold">🎁 보상 가게</h1>
      <RewardsView {...fixtureRewardsView(loadBadges())} />
    </main>
  );
}

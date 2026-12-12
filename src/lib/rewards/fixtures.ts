import type { RewardsViewProps } from "@/components/rewards/RewardsView";
import type { BadgeDef } from "./badges";
import { levelFromXp } from "./level";
import type { RewardSummary } from "./server";

/** 화면 점검용 예시 (실제 아이 데이터 아님) */
export function fixtureRewardsView(badges: BadgeDef[]): RewardsViewProps {
  return {
    status: { level: levelFromXp(820), available: 420, held: 100 },
    rewards: [
      { id: "r1", title: "좋아하는 간식", emoji: "🍪", cost: 150 },
      { id: "r2", title: "주말 게임 30분", emoji: "🎮", cost: 300 },
      { id: "r3", title: "새 책 한 권", emoji: "📚", cost: 800 },
    ],
    requests: [{ id: "q1", title: "공원 나들이", emoji: "🛝", cost: 100, status: "pending" }],
    badges: badges.map((b, i) => ({ ...b, earned: i < 3 })),
  };
}

export function fixtureSummary(badges: BadgeDef[]): RewardSummary {
  return {
    gained: [
      { kind: "daily", points: 10 },
      ...Array.from({ length: 9 }, () => ({ kind: "correct" as const, points: 10 })),
      ...Array.from({ length: 3 }, () => ({ kind: "effort" as const, points: 6 })),
      ...Array.from({ length: 4 }, () => ({ kind: "stage" as const, points: 20 })),
      { kind: "node", points: 30 },
    ],
    gainedTotal: 10 + 90 + 18 + 80 + 30,
    levelBefore: levelFromXp(150),
    levelAfter: levelFromXp(378),
    newBadges: badges.filter((b) => b.id === "first-node"),
  };
}

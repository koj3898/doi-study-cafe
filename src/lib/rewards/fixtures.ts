import type { RewardsViewProps } from "@/components/rewards/RewardsView";
import type { BadgeDef } from "./badges";
import { levelFromXp } from "./level";
import type { RewardSummary } from "./server";

/** 화면 점검용 예시 (실제 아이 데이터 아님) */
export function fixtureRewardsView(badges: BadgeDef[]): RewardsViewProps {
  return {
    status: { level: levelFromXp(820), available: 2420, held: 1000 },
    rewards: [
      { id: "r1", title: "좋아하는 간식", emoji: "🍪", cost: 1000 },
      { id: "r2", title: "주말 게임 30분", emoji: "🎮", cost: 2000 },
      { id: "r3", title: "새 책 한 권", emoji: "📚", cost: 5000 },
    ],
    requests: [{ id: "q1", title: "공원 나들이", emoji: "🛝", cost: 1000, status: "pending" }],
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
      ...Array.from({ length: 2 }, () => ({ kind: "wrong" as const, points: -20 })),
      { kind: "goal", points: 100 },
    ],
    gainedTotal: 10 + 90 + 18 + 80 + 30 - 40 + 100,
    levelBefore: levelFromXp(150),
    levelAfter: levelFromXp(478),
    newBadges: badges.filter((b) => b.id === "first-node"),
  };
}

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadChallenges } from "@/lib/content/challenges";
import type { BadgeId } from "./points";

export type BadgeDef = { id: BadgeId; emoji: string; title: string; how: string };

/** content/meta/badges.json + 단원 도전 배지 (배지 문구는 콘텐츠로 관리) */
export function loadBadges(root = join(process.cwd(), "content")): BadgeDef[] {
  const base = JSON.parse(readFileSync(join(root, "meta/badges.json"), "utf8")) as BadgeDef[];
  return [...base, ...loadChallenges(root).map((c) => ({ ...c.badge, id: c.badge.id as BadgeId }))];
}

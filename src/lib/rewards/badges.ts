import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BadgeId } from "./points";

export type BadgeDef = { id: BadgeId; emoji: string; title: string; how: string };

/** content/meta/badges.json (배지 문구는 콘텐츠로 관리) */
export function loadBadges(root = join(process.cwd(), "content")): BadgeDef[] {
  return JSON.parse(readFileSync(join(root, "meta/badges.json"), "utf8")) as BadgeDef[];
}

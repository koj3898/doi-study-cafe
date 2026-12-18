import type { ConceptNode, Stage } from "@/lib/content/types";
import { storyWords, type StoryBook } from "./story";

/**
 * 읽은 단어 마일리지 (T250).
 * 아이가 푼 영어 단계(단원·영어 서재·영어 뉴스)의 영어 지문과 들은 매일 3분 영어 이야기의 영어 낱말 수를 쌓는다.
 * 같은 단계·같은 이야기는 한 번만 센다. 1,000·10,000·50,000 낱말에 배지. 내 기록만 보이고 순위·비교는 없다.
 */

export const MILEAGE_BADGES = [
  { id: "words-1k", at: 1_000 },
  { id: "words-10k", at: 10_000 },
  { id: "words-50k", at: 50_000 },
] as const;

export type MileageBadgeId = (typeof MILEAGE_BADGES)[number]["id"];

/** 영어 노드 단계마다 지문의 영어 낱말 수 (지문이 없거나 영어 낱말이 없는 단계는 뺀다). 열쇠는 "노드id:단계" */
export function stageWordMap(nodes: ConceptNode[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const n of nodes) {
    if (n.subject !== "english") continue;
    for (const [stage, s] of Object.entries(n.stages) as [string, Stage | undefined][]) {
      const words = (s?.intro ?? []).reduce((sum, b) => sum + (b.type === "passage" ? b.paragraphs.reduce((t, p) => t + storyWords(p), 0) : 0), 0);
      if (words > 0) map.set(`${n.id}:${stage}`, words);
    }
  }
  return map;
}

/** 저장된 이야기 기록에서 들은 이야기 id (중복 없이) */
export function storyIdsOf(rows: { items: unknown }[]): string[] {
  const ids = new Set<string>();
  for (const r of rows) {
    if (!Array.isArray(r.items)) continue;
    for (const i of r.items as { story?: unknown }[]) if (typeof i?.story === "string") ids.add(i.story);
  }
  return [...ids];
}

/** 읽은 낱말 수: 문제를 하나라도 푼 영어 단계의 지문 + 들은 이야기 */
export function readingMileage(map: Map<string, number>, attempts: { node_id: string; stage: string }[], storyIds: string[], book: StoryBook | null): number {
  const stages = new Set(attempts.map((a) => `${a.node_id}:${a.stage}`));
  let total = 0;
  for (const key of stages) total += map.get(key) ?? 0;
  const byId = new Map((book?.stories ?? []).map((s) => [s.id, s]));
  for (const id of new Set(storyIds)) total += byId.has(id) ? storyWords(byId.get(id)!.text) : 0;
  return total;
}

/** 받을 마일리지 배지 */
export const mileageBadges = (total: number): MileageBadgeId[] => MILEAGE_BADGES.filter((b) => total >= b.at).map((b) => b.id);

/** 다음 배지까지 (다 받았으면 null) */
export function nextMileage(total: number): { at: number; left: number } | null {
  const next = MILEAGE_BADGES.find((b) => total < b.at);
  return next ? { at: next.at, left: next.at - total } : null;
}

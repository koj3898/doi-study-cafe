import { LEVEL_NAMES, LEVEL_STEP } from "./config";

export type LevelInfo = { level: number; name: string; xpIntoLevel: number; xpForNext: number };

/** 레벨 n 에 도달하는 데 필요한 누적 XP: step × (1 + 2 + … + (n−1)) */
export function xpToReach(level: number): number {
  return (LEVEL_STEP * level * (level - 1)) / 2;
}

export function levelFromXp(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(xp));
  let level = 1;
  while (xpToReach(level + 1) <= safe) level += 1;
  const name = LEVEL_NAMES[Math.min(Math.floor((level - 1) / 5), LEVEL_NAMES.length - 1)] ?? LEVEL_NAMES[0];
  return { level, name, xpIntoLevel: safe - xpToReach(level), xpForNext: LEVEL_STEP * level };
}

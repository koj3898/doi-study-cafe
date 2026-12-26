import { subjectOfId } from "./catalog";
import { inScope, type Scope } from "./scope";
import type { UnitChallenge, UnitTest } from "./types";

/** 첫 도전의 ID는 기존 시도·보상 기록과 연결되므로 절대로 바꾸지 않는다. */
export const challengeIdForUnit = (unit: UnitTest): string =>
  unit.id === "m.e5.ut.frac-simplify" ? "m.e5.ch.frac-simplify-common" : unit.id.replace(".ut.", ".ch.");

export type ChallengeUnit = { unit: UnitTest; challenge?: UnitChallenge };

/** 평가 단원 목록이 정규 단원 카탈로그다. 도전 파일이 없는 단원도 준비 중으로 보여 준다. */
export function challengeUnits(units: UnitTest[], challenges: UnitChallenge[], scope: Scope): ChallengeUnit[] {
  const byId = new Map(challenges.map((ch) => [ch.id, ch]));
  return units.filter((u) => u.subject !== undefined && inScope({ subject: u.subject, grade: u.grade }, scope)).map((unit) => {
    const ch = byId.get(challengeIdForUnit(unit));
    const challenge = ch && ch.grade === unit.grade && subjectOfId(ch.id) === unit.subject && unit.nodes.every((id) => ch.nodes.includes(id)) ? ch : undefined;
    return { unit, challenge };
  });
}

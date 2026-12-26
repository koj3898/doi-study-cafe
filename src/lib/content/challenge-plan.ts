import { readdirSync } from "node:fs";
import { basename, join } from "node:path";
import planData from "../../../content/meta/challenge-unit-plan.json";
import { schoolOf } from "./catalog";
import { challengeUnits } from "./challenge-catalog";
import { gradeDirs } from "./content-dirs";
import type { Scope } from "./scope";
import type { Grade, Subject, UnitChallenge, UnitTest } from "./types";

/** DOI 학습 순서표 기준. 출판사의 교과서별 단원 순서와 동일하다고 가정하지 않는다. */
export type PlannedUnit = { subject: Subject; grade: Grade; number: number; title: string; course?: string };
export const challengePlan = planData as PlannedUnit[];

/** 같은 폴더로 통합된 수학 단원도 순서표에서는 독립 단원이다. */
const sharedFolderNumbers: Record<string, number> = {
  "m.e5.ut.frac-add-sub": 5,
  "m.e6.ut.frac-div-ext": 7,
  "m.e6.ut.decimal-div-ext": 8,
};

/** 실제 단원 노드의 wNN 폴더에서 순서표 번호를 확인한다. 선수 관계에 따라 단원 번호가 바뀌지 않는다. */
export function unitNumbers(units: UnitTest[], root = join(process.cwd(), "content")): Map<string, number> {
  const nodePositions = new Map<string, { subject: Subject; grade: Grade; number: number }>();
  for (const at of gradeDirs(root)) {
    for (const folder of readdirSync(at.dir, { withFileTypes: true })) {
      const match = /^w(\d+)-/.exec(folder.name);
      if (!folder.isDirectory() || !match) continue;
      for (const file of readdirSync(join(at.dir, folder.name), { withFileTypes: true })) {
        if (file.isFile() && file.name.endsWith(".json") && file.name !== "graph.json")
          nodePositions.set(basename(file.name, ".json"), { subject: at.subject, grade: at.grade, number: Number(match[1]) });
      }
    }
  }
  return new Map(units.map((unit) => {
    const positions = unit.nodes.map((id) => nodePositions.get(id));
    if (positions.some((pos) => !pos || pos.subject !== unit.subject || pos.grade !== unit.grade))
      throw new Error(`단원 위치 오류: ${unit.id}`);
    const numbers = new Set(positions.map((pos) => pos!.number));
    if (numbers.size !== 1) throw new Error(`단원 폴더 불일치: ${unit.id}`);
    return [unit.id, sharedFolderNumbers[unit.id] ?? positions[0]!.number];
  }));
}

export type PlannedChallengeUnit = PlannedUnit & { unit?: UnitTest; challenge?: UnitChallenge };

/** 미구현 정규 단원도 계획에 따라 번호와 제목을 보여 준다. */
export function plannedChallengeUnits(units: UnitTest[], challenges: UnitChallenge[], scope: Scope, positions: Map<string, number>): PlannedChallengeUnit[] {
  const scoped = challengeUnits(units, challenges, scope);
  const byPosition = new Map<string, (typeof scoped)[number]>();
  for (const item of scoped) {
    const position = positions.get(item.unit.id);
    const key = `${item.unit.grade}:${position}`;
    if (position === undefined || byPosition.has(key)) throw new Error(`단원 번호 오류: ${item.unit.id}`);
    byPosition.set(key, item);
  }
  const rows = challengePlan.filter((p) => p.subject === scope.subject && schoolOf(p.grade) === scope.school);
  const result = rows.map((p) => {
    const key = `${p.grade}:${p.number}`;
    const item = byPosition.get(key);
    byPosition.delete(key);
    return { ...p, ...item };
  });
  if (byPosition.size) throw new Error(`순서표에 없는 단원: ${[...byPosition.values()].map((x) => x.unit.id).join(", ")}`);
  return result;
}

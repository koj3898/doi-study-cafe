import { describe, expect, it } from "vitest";
import { challengeIdForUnit, challengeUnits } from "@/lib/content/challenge-catalog";
import { loadChallenges } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { SCHOOL_LEVELS, SUBJECTS, subjectOfId } from "@/lib/content/catalog";

describe("단원 도전 과목·학교급 분리", () => {
  const units = loadUnitTests();
  const challenges = loadChallenges();
  const nodes = new Map(loadAllNodes().map((node) => [node.id, node]));
  it("모든 평가 단원은 자기 과목·학년의 개념만 참조하며 중복되지 않는다", () => {
    const ids = new Set<string>();
    for (const unit of units) {
      expect(subjectOfId(unit.id)).toBe(unit.subject);
      expect(unit.id.split(".")[1]).toBe(unit.grade);
      for (const id of unit.nodes) {
        expect(nodes.get(id)).toMatchObject({ subject: unit.subject, grade: unit.grade });
        expect(ids.has(id)).toBe(false);
        ids.add(id);
      }
    }
  });
  it("12개 과목·학교급 화면은 교차 없이 모든 단원을 정확히 한 번 표시한다", () => {
    const all = SUBJECTS.flatMap(({ id: subject }) => SCHOOL_LEVELS.flatMap(({ id: school, grades }) => {
      const shown = challengeUnits(units, challenges, { subject, school });
      for (const { unit, challenge } of shown) {
        expect(unit.subject).toBe(subject);
        expect(grades).toContain(unit.grade);
        if (challenge) {
          expect(subjectOfId(challenge.id)).toBe(subject);
          expect(challenge.grade).toBe(unit.grade);
        }
      }
      return shown;
    }));
    expect(all.map(({ unit }) => unit.id).sort()).toEqual(units.map((u) => u.id).sort());
    expect(all.filter(({ challenge }) => challenge).map(({ challenge }) => challenge!.id).sort())
      .toEqual(challenges.map((ch) => ch.id).sort());
  });
  it("기존 초5 도전 ID를 보존하고 다른 과목에서 분수 도전이 나오지 않는다", () => {
    const math = challengeUnits(units, challenges, { subject: "math", school: "elementary" });
    const first = math.find(({ unit }) => unit.id === "m.e5.ut.frac-simplify");
    expect(first?.challenge?.id).toBe("m.e5.ch.frac-simplify-common");
    for (const subject of ["science", "english", "korean"] as const) {
      expect(challengeUnits(units, challenges, { subject, school: "elementary" }).some(({ challenge }) => challenge?.id === "m.e5.ch.frac-simplify-common")).toBe(false);
    }
    expect(challengeUnits(units, [], { subject: "math", school: "elementary" }).every(({ challenge }) => !challenge)).toBe(true);
  });
  it("도전 단원 id·학년·과목·개념·배지의 연결이 정확하다", () => {
    const byId = new Map(units.map((u) => [challengeIdForUnit(u), u]));
    const badges = new Set<string>();
    for (const ch of challenges) {
      const unit = byId.get(ch.id);
      expect(unit).toBeDefined();
      expect(ch.grade).toBe(unit!.grade);
      expect(ch.unit).toBe(unit!.unit);
      expect(subjectOfId(ch.id)).toBe(unit!.subject);
      expect(ch.id.split(".")[1]).toBe(ch.grade);
      expect(new Set(ch.nodes).size).toBe(ch.nodes.length);
      for (const id of unit!.nodes) expect(ch.nodes).toContain(id);
      for (const id of ch.nodes) expect(nodes.get(id)).toMatchObject({ subject: unit!.subject, grade: unit!.grade });
      expect(badges.has(ch.badge.id)).toBe(false);
      badges.add(ch.badge.id);
    }
  });
});

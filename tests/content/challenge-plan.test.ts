import { describe, expect, it } from "vitest";
import { challengePlan, plannedChallengeUnits, unitNumbers } from "@/lib/content/challenge-plan";
import { loadChallenges } from "@/lib/content/challenges";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { SCHOOL_LEVELS, SUBJECTS } from "@/lib/content/catalog";

describe("T452 학년별 단원 번호·과목 구분", () => {
  const units = loadUnitTests();
  const challenges = loadChallenges();
  const positions = unitNumbers(units);
  it("순서표 총 318개 및 각 학년 번호는 1부터 연속적이고 과목 범위를 지킨다", () => {
    expect(challengePlan).toHaveLength(318);
    for (const { id: subject } of SUBJECTS) {
      for (const grade of SCHOOL_LEVELS.flatMap(s => s.grades).filter(g => g !== "e4")) {
        const rows = challengePlan.filter(p => p.subject === subject && p.grade === grade);
        expect(rows.map(p => p.number)).toEqual(Array.from({ length: rows.length }, (_, i) => i+1));
        expect(rows.length).toBeGreaterThan(0);
      }
    }
    expect(challengePlan.filter(p => p.subject === "science" && p.grade === "h3")).toHaveLength(30);
    expect(challengePlan.filter(p => p.subject === "korean" && p.grade === "h3")).toHaveLength(8);
  });
  it("현재 정규 평가를 계획의 정확한 과목·학년·단원에 한 번씩 연결하고 미래 단원도 숨기지 않는다", () => {
    const all = SUBJECTS.flatMap(({ id: subject }) => SCHOOL_LEVELS.flatMap(({ id: school }) =>
      plannedChallengeUnits(units, challenges, { subject, school }, positions)));
    expect(all).toHaveLength(318);
    expect(all.flatMap(p => p.unit ? [p.unit.id] : []).sort()).toEqual(units.map(u => u.id).sort());
    expect(all.flatMap(p => p.challenge ? [p.challenge.id] : []).sort()).toEqual(challenges.map(ch => ch.id).sort());
    expect(all.filter(p=>!p.unit)).toHaveLength(318-units.length);
    expect(all.filter(p=>!p.unit).every(p=>!p.challenge)).toBe(true);
  });
  it("폴더 공유 예외는 학습 순서표 번호로 분리한다", () => {
    expect(positions.get("m.e5.ut.frac-simplify")).toBe(4);
    expect(positions.get("m.e5.ut.frac-add-sub")).toBe(5);
    expect(positions.get("m.e6.ut.frac-div")).toBe(1);
    expect(positions.get("m.e6.ut.frac-div-ext")).toBe(7);
    expect(positions.get("m.e6.ut.decimal-div")).toBe(3);
    expect(positions.get("m.e6.ut.decimal-div-ext")).toBe(8);
  });
  it("고등 세부 과목 표기와 단원 번호 예시가 일치한다", () => {
    expect(challengePlan.find(p=>p.subject==="math" && p.grade==="h1" && p.number===10)).toMatchObject({course:"공통수학2",title:"평면좌표와 직선"});
    expect(challengePlan.find(p=>p.subject==="science" && p.grade==="h2" && p.number===13)).toMatchObject({course:"생명과학",title:"생명 시스템과 물질대사"});
    expect(challengePlan.find(p=>p.subject==="english" && p.grade==="h2" && p.number===5)?.course).toBe("영어Ⅱ");
  });
});

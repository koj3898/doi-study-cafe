import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GRADE_LABEL, SCHOOL_LEVELS, schoolOf, sectionOf, SUBJECTS } from "@/lib/content/catalog";
import { gradeDirs } from "@/lib/content/content-dirs";
import { loadChallenges } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { curriculumOrder } from "@/lib/engine/mastery";
import { buildConceptMap } from "@/lib/learn/tools";

/** T111: content/<과목>/<학교급>/<학년>/ 구조 */
describe("과목 · 학교급 구조", () => {
  it("수학이 초등(e5, e6)·중등(m1~m3)으로 나뉘어 있다", () => {
    const dirs = gradeDirs(join(process.cwd(), "content"));
    // 고등 수학(T303~)은 h1~h3 폴더에 단원 PR 마다 들어온다 (h-math-sequence.md)
    expect(dirs.filter((d) => d.subject === "math" && d.school === "high").every((d) => ["h1", "h2", "h3"].includes(d.grade))).toBe(true);
    expect(dirs.filter((d) => d.subject === "math" && d.school !== "high").map((d) => `${d.subject}/${d.school}/${d.grade}`)).toEqual([
      "math/elementary/e5",
      "math/elementary/e6",
      "math/middle/m1",
      "math/middle/m2",
      "math/middle/m3",
    ]);
    // T113: 과학 폴더는 수학 다음에 읽는다
    const firstScience = dirs.findIndex((d) => d.subject === "science");
    if (firstScience >= 0) expect(dirs.slice(firstScience).every((d) => d.subject === "science" || d.subject === "english" || d.subject === "korean")).toBe(true);
    // T202: 영어 폴더는 과학 다음, 국어 앞에 읽는다 (과목 목록 순서)
    const firstEnglish = dirs.findIndex((d) => d.subject === "english");
    if (firstEnglish >= 0) expect(dirs.slice(firstEnglish).every((d) => d.subject === "english" || d.subject === "korean")).toBe(true);
    // T158: 국어 폴더는 과학 다음에 읽는다 (과목 목록 순서)
    const firstKorean = dirs.findIndex((d) => d.subject === "korean");
    if (firstKorean >= 0) expect(dirs.slice(firstKorean).every((d) => d.subject === "korean")).toBe(true);
  });

  it("옮긴 뒤에도 노드·단원 평가·단원 도전이 모두 읽힌다", () => {
    // 초5~중3 수량 (고등 수학 수량은 curriculum-audit.test.ts 가 고정한다)
    expect(loadAllNodes().filter((n) => n.subject === "math" && !n.grade.startsWith("h"))).toHaveLength(184);
    const tests = loadUnitTests();
    expect(tests.filter((t) => t.subject === "math" && !t.grade.startsWith("h"))).toHaveLength(51);
    expect(tests.every((t) => t.subject === "math" || t.subject === "science" || t.subject === "english" || t.subject === "korean")).toBe(true);
    expect(loadChallenges().length).toBeGreaterThan(0);
  });

  it("학습 순서는 초등 노드가 모두 끝난 뒤 중등 노드가 온다 (수학)", () => {
    const nodes = loadAllNodes().filter((n) => n.subject === "math");
    const grade = new Map(nodes.map((n) => [n.id, n.grade]));
    const schools = curriculumOrder(nodes).map((id) => schoolOf(grade.get(id)!));
    expect(schools.lastIndexOf("elementary")).toBeLessThan(schools.indexOf("middle"));
  });

  it("모든 학년이 정확히 한 학교급에 속하고 이름표가 있다", () => {
    const all = SCHOOL_LEVELS.flatMap((l) => l.grades);
    expect(new Set(all).size).toBe(all.length);
    expect(Object.keys(GRADE_LABEL).sort()).toEqual([...all].sort());
    expect(SUBJECTS.filter((s) => s.active).map((s) => s.id)).toEqual(["math", "science", "english", "korean"]);
  });

  it("화면 제목은 학교급 + 과목", () => {
    expect(sectionOf("math", "e6")).toEqual({ key: "math:elementary", label: "초등 수학" });
    expect(sectionOf("math", "m2")).toEqual({ key: "math:middle", label: "중등 수학" });
    expect(sectionOf("science", "h1")).toEqual({ key: "science:high", label: "고등 과학" });
  });

  it("개념 지도 묶음에 학교급 제목이 붙고, 같은 제목끼리 이어진다", () => {
    const nodes = loadAllNodes();
    const groups = buildConceptMap([], nodes, curriculumOrder(nodes), new Date("2027-03-10T09:00:00+09:00"));
    const sections = groups.map((g) => g.section.label).filter((l, i, a) => l !== a[i - 1]);
    expect(new Set(sections).size).toBe(sections.length);
    expect(sections.slice(0, 2)).toEqual(["초등 수학", "중등 수학"]);
    expect(sections).toContain("초등 과학");
  });

  it("단원 평가의 학년이 폴더와 다르면 예외", () => {
    const root = mkdtempSync(join(tmpdir(), "content-"));
    const dir = join(root, "math", "middle", "m1", "unit-tests");
    mkdirSync(dir, { recursive: true });
    const sample = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/unit-tests/m.e5.ut.divisors.json"), "utf8"));
    writeFileSync(join(dir, `${sample.id}.json`), JSON.stringify(sample));
    expect(() => loadUnitTests(root)).toThrow(/폴더\(middle\/m1\)와 다릅니다/);
  });
});

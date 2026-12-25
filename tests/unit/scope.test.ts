import { describe, expect, it, vi } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { autoScope, resolveScope, scopeFromCookie, scopeFromQuery, scopeTabs } from "@/lib/content/scope";
import { curriculumOrder, unlockReady } from "@/lib/engine/mastery";
import { buildConceptMap } from "@/lib/learn/tools";

vi.mock("server-only", () => ({}));
const { guestProgressView } = await import("@/lib/learn/views");

const NOW = new Date("2027-03-10T09:00:00+09:00");
const nodes = loadAllNodes();
const order = curriculumOrder(nodes);

/** T112 과목 · 학교급 선택 */
describe("과목·학교급 선택", () => {
  it("주소와 쿠키 값은 맞는 것만 읽는다", () => {
    expect(scopeFromQuery({ subject: "math", school: "middle" })).toEqual({ subject: "math", school: "middle" });
    expect(scopeFromQuery({ subject: "math", school: "college" })).toBeUndefined();
    expect(scopeFromQuery({ subject: ["math"], school: "middle" })).toBeUndefined();
    expect(scopeFromCookie("math.elementary")).toEqual({ subject: "math", school: "elementary" });
    expect(scopeFromCookie("art.elementary")).toBeUndefined();
    expect(scopeFromCookie(undefined)).toBeUndefined();
  });

  it("탭: 수학·과학·영어·국어를 누를 수 있고, 수학 학교급은 초등·중등·고등 (T303 고등 수학 첫 단원)", () => {
    const t = scopeTabs(nodes, { subject: "math", school: "middle" });
    expect(t.subjects.filter((s) => s.enabled).map((s) => s.id)).toEqual(["math", "science", "english", "korean"]);
    // 영어 탭은 첫 영어 단원(T202 초5 1단원)이 들어오면 눌린다
    expect(t.subjects.find((s) => s.id === "english")?.school).toBe("elementary");
    // 국어 탭도 국어 콘텐츠가 있는 첫 학교급으로 간다 (T158 첫 국어 단원)
    expect(t.subjects.find((s) => s.id === "korean")?.school).toBe("elementary");
    // 과학 탭을 누르면 과학 콘텐츠가 있는 첫 학교급으로 간다 (T114)
    expect(t.subjects.find((s) => s.id === "science")?.school).toBe("elementary");
    expect(t.subjects.map((s) => s.label)).toEqual(["수학", "과학", "영어", "국어"]);
    expect(t.schools.map((s) => [s.label, s.enabled])).toEqual([
      ["초등", true],
      ["중등", true],
      ["고등", true],
    ]);
  });

  it("T278·T303·T341: 영어·수학·과학은 고등 단원이 들어오면 고등 탭이 열리고, 국어의 고등 탭은 그대로 준비 중", () => {
    const t = scopeTabs(nodes, { subject: "english", school: "high" });
    expect(t.schools.map((s) => [s.label, s.enabled])).toEqual([
      ["초등", true],
      ["중등", true],
      ["고등", true],
    ]);
    const auto = () => ({ subject: "math" as const, school: "elementary" as const });
    expect(resolveScope(nodes, [{ subject: "english", school: "high" }], auto)).toEqual({ subject: "english", school: "high" });
    expect(scopeTabs(nodes, { subject: "korean", school: "elementary" }).schools.find((s) => s.id === "high")?.enabled).toBe(false);
    for (const subject of ["math", "science"] as const) {
      expect(scopeTabs(nodes, { subject, school: "elementary" }).schools.find((s) => s.id === "high")?.enabled, subject).toBe(true);
    }
    // T337: 잠금은 학교급 안에서만 푼다. 고등 영어·수학 첫 개념은 중3을 마치지 않아도 열리고, 그다음은 차례로 열린다
    const start = unlockReady([], nodes).filter((p) => p.status === "learning").map((p) => p.nodeId);
    expect(start.length).toBeGreaterThan(0);
    expect(start.filter((id) => id.startsWith("en.h"))).toEqual(["en.h1.start.words"]);
    expect(start.filter((id) => id.startsWith("m.h"))).toEqual(["m.h1.poly.arrange"]);
    expect(start.filter((id) => id.startsWith("s.h"))).toEqual(["s.h1.basics.scale"]);
  });

  it("고른 적이 없으면: 새로 시작한 아이는 초등, 초등을 다 익히면 중등", () => {
    expect(autoScope(unlockReady([], nodes), nodes, order)).toEqual({ subject: "math", school: "elementary" });
    const elementary = nodes.filter((n) => n.grade.startsWith("e")).map((n) => n.id);
    const done = elementary.map((id) => ({ nodeId: id, status: "mastered" }));
    expect(autoScope([...done, ...nodes.filter((n) => n.grade === "m1").map((n) => ({ nodeId: n.id, status: "learning" }))], nodes, order)).toEqual({
      subject: "math",
      school: "middle",
    });
  });

  it("주소 → 쿠키 → 지금 배우는 곳 순서. 콘텐츠 없는 학교급은 건너뛴다", () => {
    const auto = () => ({ subject: "math" as const, school: "elementary" as const });
    expect(resolveScope(nodes, [undefined, { subject: "math", school: "middle" }], auto).school).toBe("middle");
    expect(resolveScope(nodes, [{ subject: "korean", school: "high" }, undefined], auto).school).toBe("elementary");
    expect(resolveScope(nodes, [{ subject: "science", school: "high" }, undefined], auto).school).toBe("high");
    expect(resolveScope(nodes, [{ subject: "english", school: "elementary" }], auto)).toEqual({ subject: "english", school: "elementary" });
    expect(resolveScope(nodes, [{ subject: "english", school: "middle" }], auto)).toEqual({ subject: "english", school: "middle" });
    expect(resolveScope(nodes, [{ subject: "science", school: "elementary" }], auto)).toEqual({ subject: "science", school: "elementary" });
  });

  it("개념 지도는 고른 학교급만 보여 주고, 먼저 익힐 개념은 같은 학교급(중등) 개념 이름으로 알려 준다 (T337)", () => {
    const only = new Set(nodes.filter((n) => n.subject === "math" && n.grade.startsWith("m")).map((n) => n.id));
    const groups = buildConceptMap(unlockReady([], nodes), nodes, order, NOW, only);
    expect(groups.every((g) => g.section.label === "중등 수학")).toBe(true);
    const needs = groups.flatMap((g) => g.nodes.flatMap((n) => n.needs));
    expect(needs.length).toBeGreaterThan(0);
    expect(needs.some((name) => /^m\.(e|m)\d\./.test(name))).toBe(false);
    const middleTitles = new Set(nodes.filter((n) => n.subject === "math" && n.grade.startsWith("m")).map((n) => n.title));
    expect(needs.every((name) => middleTitles.has(name))).toBe(true);
  });

  it("나의 진도 미리보기: 쿠키로 중등을 고르면 중등 개념 지도", () => {
    const v = guestProgressView(nodes, NOW, [undefined, { subject: "math", school: "middle" }]);
    expect(v.scope.current.school).toBe("middle");
    expect(v.groups[0]?.label).toMatch(/^중1/);
    expect(guestProgressView(nodes, NOW).groups[0]?.label).toMatch(/^초5/);
  });
});

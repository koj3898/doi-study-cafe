import { describe, expect, it } from "vitest";
import { schoolOf } from "@/lib/content/catalog";
import { loadAllNodes } from "@/lib/content/loader";
import type { ConceptNode, Grade, Subject } from "@/lib/content/types";
import { curriculumOrder, newProgress, unlockPrerequisites, unlockReady, type NodeProgress } from "@/lib/engine/mastery";
import { buildConceptMap } from "@/lib/learn/tools";

/**
 * T337: 단원은 초등·중등·고등 각 과정 안에서만 차례로 열린다.
 * 다른 학교급의 선수 노드는 잠금에 쓰지 않는다(학습 순서와 "먼저 볼 개념" 안내에는 남는다).
 */
const NOW = new Date("2027-03-10T09:00:00+09:00");
const nodes = loadAllNodes();
const byId = new Map(nodes.map((n) => [n.id, n]));
const order = curriculumOrder(nodes);
const status = (progress: NodeProgress[], id: string) => progress.find((p) => p.nodeId === id)?.status;
const ofScope = (subject: Subject, school: string) => nodes.filter((n) => n.subject === subject && schoolOf(n.grade) === school);

const fake = (id: string, grade: Grade, prerequisites: string[] = []) => ({ id, grade, subject: "math", prerequisites }) as unknown as ConceptNode;

describe("학교급 안에서만 잠금 풀기 (작은 예)", () => {
  const e = fake("e", "e6");
  const m1 = fake("m1", "m1", ["e"]);
  const m2 = fake("m2", "m1", ["m1", "e"]);
  const h = fake("h", "h1", ["m2"]);
  const all = [e, m1, m2, h];

  it("다른 학교급 선수는 잠금에 쓰지 않는다", () => {
    const map = new Map(all.map((n) => [n.id, n]));
    expect(unlockPrerequisites(m1, map)).toEqual([]);
    expect(unlockPrerequisites(m2, map)).toEqual(["m1"]);
    expect(unlockPrerequisites(h, map)).toEqual([]);
    // 콘텐츠에 없는 선수 id 와 학년을 모르는 노드는 예전처럼 그대로 둔다
    expect(unlockPrerequisites(fake("x", "m1", ["m.e4.missing"]), map)).toEqual(["m.e4.missing"]);
    expect(unlockPrerequisites({ prerequisites: ["e"] } as ConceptNode, map)).toEqual(["e"]);
  });

  it("처음 시작하면 각 과정의 첫 개념이 열리고, 같은 과정 안의 다음 개념은 잠겨 있다", () => {
    expect(unlockReady([], all).map((p) => [p.nodeId, p.status])).toEqual([
      ["e", "learning"],
      ["m1", "learning"],
      ["m2", "locked"],
      ["h", "learning"],
    ]);
  });

  it("같은 과정 안의 선수를 익히면 다음 개념이 열린다 (초등 선수는 안 익혀도)", () => {
    const start = unlockReady([], all);
    const done = start.map((p) => (p.nodeId === "m1" ? { ...p, status: "mastered" as const } : p));
    expect(status(unlockReady(done, all), "m2")).toBe("learning");
    expect(status(unlockReady(done, all), "e")).toBe("learning");
  });

  it("개념 지도의 '먼저 익힐 개념'은 같은 과정 안의 것만 보인다", () => {
    const map = buildConceptMap(unlockReady([], all), all, ["e", "m1", "m2", "h"], NOW);
    const m2Item = map.flatMap((g) => g.nodes).find((n) => n.nodeId === "m2");
    expect(m2Item).toMatchObject({ status: "locked", needs: ["m1"] });
    // 진도 행이 없을 때(미리보기)도 같은 규칙
    const preview = buildConceptMap([], all, ["e", "m1", "m2", "h"], NOW).flatMap((g) => g.nodes);
    expect(preview.map((n) => [n.nodeId, n.status])).toEqual([
      ["e", "learning"],
      ["m1", "learning"],
      ["m2", "locked"],
      ["h", "learning"],
    ]);
  });
});

describe("학교급 안에서만 잠금 풀기 (실제 콘텐츠, 4과목)", () => {
  const start = unlockReady([], nodes);
  const subjects: Subject[] = ["math", "science", "english", "korean"];
  const schools = ["elementary", "middle", "high"] as const;

  it("처음 시작한 아이: 콘텐츠가 있는 모든 과목·학교급에 바로 배울 수 있는 개념이 있다", () => {
    for (const subject of subjects) {
      for (const school of schools) {
        const scopeNodes = ofScope(subject, school);
        if (scopeNodes.length === 0) continue;
        const open = scopeNodes.filter((n) => status(start, n.id) === "learning");
        expect(open.length, `${subject} ${school}`).toBeGreaterThan(0);
        // 열린 개념은 모두 같은 과정 안의 선수가 없는 개념이다
        for (const n of open) expect(unlockPrerequisites(n, byId).filter((id) => byId.has(id)), n.id).toEqual([]);
        // 같은 과정 안에 선수가 있는 개념은 잠겨 있다
        for (const n of scopeNodes.filter((x) => unlockPrerequisites(x, byId).some((id) => byId.has(id)))) expect(status(start, n.id), n.id).toBe("locked");
      }
    }
  });

  it("고등 영어·고등 수학·고등 과학·고등 국어 첫 개념은 중3을 마치지 않아도 열리고, 둘째 개념부터는 차례로 열린다", () => {
    expect(status(start, "k.h1.dialogue.coop")).toBe("learning");
    expect(status(start, "k.h1.dialogue.stock")).toBe("locked");
    expect(status(start, "s.h1.basics.scale")).toBe("learning");
    expect(status(start, "s.h1.basics.units")).toBe("locked");
    expect(status(start, "en.h1.start.words")).toBe("learning");
    expect(status(start, "en.h1.start.willhave")).toBe("locked");
    expect(status(start, "m.h1.poly.arrange")).toBe("learning");
    expect(status(start, "m.h1.poly.multiply")).toBe("locked");
    // 중1 첫 개념도 초등 선수를 기다리지 않는다
    expect(status(start, "m.m1.prime.prime-composite")).toBe("learning");
    expect(status(start, "m.m1.prime.factorize")).toBe("locked");
  });

  it("학습 순서는 그대로 초등 → 중등 → 고등이라, 처음 추천은 여전히 초등 첫 개념이다", () => {
    const firstLearning = order.find((id) => status(start, id) === "learning");
    expect(firstLearning && schoolOf(byId.get(firstLearning)!.grade)).toBe("elementary");
  });

  it("이미 학습 기록이 있는 아이: 예전 규칙으로 잠겨 있던 과정 첫 개념이 열리고, 기록은 그대로다", () => {
    // 예전 규칙으로 저장된 진도: 초등 일부만 익힘, 중등·고등 첫 개념은 locked 로 저장돼 있음
    const firstElem = order.find((id) => id.startsWith("m.e5"))!;
    const saved: NodeProgress[] = [
      { ...newProgress(firstElem, true), status: "mastered", mastery: 90, consecutivePasses: 1, masteredAt: "2027-03-01T00:00:00.000Z" },
      { ...newProgress("m.e5.divisor.relation", true), mastery: 45, currentStage: "principle" },
      newProgress("m.m1.prime.prime-composite", false),
      newProgress("m.m1.prime.factorize", false),
      newProgress("en.h1.start.words", false),
      newProgress("m.h1.poly.arrange", false),
    ];
    const after = unlockReady(saved, nodes);
    const row = (id: string) => after.find((p) => p.nodeId === id)!;
    // 열린 것: 각 과정의 첫 개념. 점수·단계는 0 그대로
    for (const id of ["m.m1.prime.prime-composite", "en.h1.start.words", "m.h1.poly.arrange"]) expect(row(id)).toMatchObject({ status: "learning", mastery: 0 });
    // 같은 과정 안 선수를 아직 안 익힌 개념은 그대로 잠김
    expect(row("m.m1.prime.factorize").status).toBe("locked");
    // 익힌 개념과 배우던 개념은 그대로
    expect(row(firstElem)).toMatchObject({ status: "mastered", mastery: 90, masteredAt: "2027-03-01T00:00:00.000Z" });
    expect(row("m.e5.divisor.relation")).toMatchObject({ status: "learning", mastery: 45, currentStage: "principle" });
    // 한 번 열린 개념은 다시 잠그지 않는다
    const learningAll = nodes.map((n) => ({ ...newProgress(n.id, true) }));
    expect(unlockReady(learningAll, nodes).every((p) => p.status === "learning")).toBe(true);
  });
});

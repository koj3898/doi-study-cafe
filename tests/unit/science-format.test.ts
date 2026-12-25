import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { scopeTabs } from "@/lib/content/scope";
import { SCIENCE_BREAK_LABEL, stageLabel } from "@/lib/content/stage-labels";
import { SCIENCE_STAGE_ORDER, STAGE_ORDER, stageOf, stageOrderOf, stagesOf, type ConceptNode, type OrderAnswer, type Problem } from "@/lib/content/types";
import { validateConceptNode } from "@/lib/content/validate";
import { grade } from "@/lib/engine/grade";
import { completeStage, newProgress } from "@/lib/engine/mastery";
import { initSession, reduce, stageName, type SessionState } from "@/lib/learn/session";
import { buildConceptMap, parseStage, reachableStages } from "@/lib/learn/tools";
import { orderDisplay } from "@/lib/learn/shuffle";
import { answerText, publicAnswer } from "@/lib/learn/unit-test";

/** T113 과학 준비: 과학 노드 형식, 창의 사고 단계, 순서·짝 맞추기, 결과표, 과학 이야기 카드 */
const math = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json"), "utf8")) as ConceptNode;

const order: Problem = {
  id: "o1",
  type: "order",
  prompt: "지층이 만들어지는 순서대로 놓아 봐.",
  answer: { kind: "order", items: ["단단하게 굳는다", "물에 실려 온 알갱이가 쌓인다", "위에 또 쌓여 누른다"], correct: [1, 2, 0] },
  wrongAnswers: [{ value: [0, 1, 2], misconception: "mis-order" }],
};
const match: Problem = {
  id: "m1",
  type: "match",
  prompt: "알갱이 크기에 맞는 암석을 골라 봐.",
  answer: { kind: "match", left: ["진흙", "모래", "자갈"], right: ["사암", "역암", "이암"], correct: [2, 0, 1] },
};
const creative: Problem = { id: "c1", type: "create", prompt: "화석이 될 물건을 골라 이유를 써 봐.", answer: { kind: "self-check", rubric: ["이유를 썼다"] } };

/** 수학 예시 노드를 과학 노드로 바꾼 것 (창의 사고 단계 추가) */
function scienceNode(id = "s.e5.strata.layer"): ConceptNode {
  const base = structuredClone(math);
  return {
    ...base,
    id,
    subject: "science",
    domain: "earth-space",
    prerequisites: [],
    stages: {
      ...base.stages,
      reallife: { intro: [{ type: "visual", tool: "data-table", config: { headers: ["알갱이", "크기(mm)"], rows: [["모래", "0.1"], ["자갈", "?"]] } }], problems: [match], pass: { minCorrect: 1, of: 1 } },
      apply: { ...base.stages.apply, problems: [...base.stages.apply.problems, order], pass: { ...base.stages.apply.pass, of: base.stages.apply.problems.length + 1 } },
      creative: { intro: [{ type: "text", md: "내 생각을 써 보자" }], problems: [creative], pass: { minCorrect: 1, of: 1 } },
    },
    breakCards: [{ after: "principle", type: "story", title: "공룡 발자국", md: "우리나라 바닷가에는 공룡 발자국이 많이 남아 있어요.", reviewed: true }],
    misconceptions: [...(base.misconceptions ?? []), { id: "mis-order", description: "위층이 먼저 쌓였다고 생각한다" }],
  };
}

describe("T113 과학 노드 형식", () => {
  it("과학은 6단계(추리 다음 창의 사고), 수학은 지금 5단계", () => {
    expect(stageOrderOf("math")).toEqual(STAGE_ORDER);
    expect(stageOrderOf("science")).toEqual(["concept", "principle", "reallife", "apply", "creative", "deepen"]);
    expect(stagesOf(scienceNode())).toEqual(SCIENCE_STAGE_ORDER);
    expect(() => stageOf(math, "creative")).toThrow(/creative 단계가 없습니다/);
  });

  it("과목에 맞는 단계 이름표", () => {
    expect(stageLabel("reallife", "math").label).toBe("실생활");
    expect(stageLabel("concept", "science").label).toBe("기본 개념");
    expect(stageLabel("reallife", "science").label).toBe("탐구");
    expect(stageLabel("apply", "science").label).toBe("추리");
    expect(stageLabel("creative", "science").label).toBe("창의 사고");
    expect(stageLabel("deepen", "science").label).toBe("더 생각해 보기");
    expect(SCIENCE_BREAK_LABEL.story).toContain("재미난 과학 이야기");
    expect(SCIENCE_BREAK_LABEL.person).toContain("과학자의 어린 시절");
    expect(SCIENCE_BREAK_LABEL.field).toContain("실생활 속 과학");
  });

  it("스키마: 과학 노드는 창의 사고 단계가 있어야 하고, 수학 노드에는 없어야 한다", () => {
    expect(validateConceptNode(scienceNode())).toEqual({ valid: true });
    const noCreative = scienceNode();
    delete noCreative.stages.creative;
    expect(validateConceptNode(noCreative).valid).toBe(false);
    const mathWithCreative = { ...math, stages: { ...math.stages, creative: scienceNode().stages.creative } };
    expect(validateConceptNode(mathWithCreative).valid).toBe(false);
    expect(validateConceptNode(math)).toEqual({ valid: true });
  });

  it("스키마: 과학 영역·사고력 태그·결과표·이야기 카드를 받고 모르는 값은 막는다", () => {
    const n = scienceNode();
    n.stages.apply.problems[0] = { ...n.stages.apply.problems[0], tags: ["variables", "data"] };
    expect(validateConceptNode(n)).toEqual({ valid: true });
    expect(validateConceptNode({ ...n, domain: "chemistry" }).valid).toBe(false);
    expect(validateConceptNode({ ...n, breakCards: [{ ...n.breakCards![0], type: "joke" }] }).valid).toBe(false);
  });

  it("과학 폴더의 노드를 읽고, 내용이 생기면 과학 탭이 켜진다", () => {
    const root = mkdtempSync(join(tmpdir(), "content-"));
    const write = (path: string, data: unknown) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), JSON.stringify(data));
    };
    write("math/elementary/e5/m.e5.frac.simplify.json", math);
    write("science/elementary/e5/w01-strata/s.e5.strata.layer.json", scienceNode());
    const nodes = loadAllNodes(root);
    expect(nodes.map((n) => n.id)).toEqual(["m.e5.frac.simplify", "s.e5.strata.layer"]);
    const tabs = scopeTabs(nodes, { subject: "science", school: "elementary" });
    expect(tabs.subjects.find((s) => s.id === "science")?.enabled).toBe(true);
    expect(tabs.schools.find((s) => s.id === "elementary")?.enabled).toBe(true);
    expect(tabs.schools.find((s) => s.id === "middle")?.enabled).toBe(false);
    expect(scopeTabs([math], { subject: "math", school: "elementary" }).subjects.find((s) => s.id === "science")?.enabled).toBe(false);
  });
});

describe("T113 순서·짝 맞추기 채점", () => {
  it("순서 맞추기: 정답 순서면 맞음, 다 놓기 전에는 입력 안내, 오답은 오개념과 연결", () => {
    expect(grade(order, { kind: "order", sequence: [1, 2, 0] }).status).toBe("correct");
    expect(grade(order, { kind: "order", sequence: [1, 2] }).status).toBe("invalid");
    expect(grade(order, { kind: "order", sequence: [1, 1, 0] }).status).toBe("invalid");
    expect(grade(order, { kind: "order", sequence: [0, 1, 2] })).toEqual({ status: "wrong", feedbackKey: "wrong", misconception: "mis-order" });
    expect(grade(order, { kind: "choice", selected: [0] }).status).toBe("invalid");
  });

  it("짝 맞추기: 모두 맞아야 맞음, 안 고른 칸이 있으면 입력 안내", () => {
    expect(grade(match, { kind: "match", pairs: [2, 0, 1] }).status).toBe("correct");
    expect(grade(match, { kind: "match", pairs: [2, 1, 0] }).status).toBe("wrong");
    expect(grade(match, { kind: "match", pairs: [2, -1, 1] }).status).toBe("invalid");
    expect(grade(match, { kind: "match", pairs: [2, 0] }).status).toBe("invalid");
  });

  it("단원 평가: 아이 화면에는 정답 순서를 보내지 않고, 결과 화면에 정답을 글로 보여 준다", () => {
    // 정답 순서는 빼고, 화면에 놓을 차례(shown, T338)만 함께 보낸다
    const pubOrder = publicAnswer(order.answer);
    expect(pubOrder).toEqual({ kind: "order", items: (order.answer as { items: string[] }).items, correct: [], shown: orderDisplay(order.answer as OrderAnswer) });
    expect(publicAnswer(match.answer)).toMatchObject({ kind: "match", correct: [] });
    expect(answerText({ ...order, level: "basic" })).toBe("물에 실려 온 알갱이가 쌓인다 → 위에 또 쌓여 누른다 → 단단하게 굳는다");
    expect(answerText({ ...match, level: "basic" })).toBe("진흙 - 이암, 모래 - 사암, 자갈 - 역암");
  });
});

describe("T113 과학 학습 흐름", () => {
  const node = scienceNode();
  const solveStage = (s: SessionState): SessionState => {
    let st = reduce(node, s, { type: "start-problems" });
    for (const id of st.queue) {
      void id;
      st = reduce(node, st, { type: "graded", result: { status: "correct", feedbackKey: "correct" } });
      st = reduce(node, st, { type: "next" });
    }
    return st;
  };

  it("추리(apply) 다음에 창의 사고, 그다음 더 생각해 보기를 제안한다", () => {
    let st = initSession("apply", stagesOf(node));
    expect(stageName(st)).toBe("apply");
    st = solveStage(st);
    expect(st.phase).toBe("stage-done");
    st = reduce(node, st, { type: "next" });
    expect(stageName(st)).toBe("creative");
    expect(st.phase).toBe("intro");
    st = solveStage(st);
    expect(st.passed).toContain("creative");
    st = reduce(node, st, { type: "next" });
    expect(st.phase).toBe("deepen-offer");
  });

  it("수학 노드 흐름은 그대로: 응용 다음 바로 심화 제안", () => {
    let st = initSession("apply");
    st = reduce(math, st, { type: "start-problems" });
    for (const _ of st.queue) {
      void _;
      st = reduce(math, st, { type: "graded", result: { status: "correct", feedbackKey: "correct" } });
      st = reduce(math, st, { type: "next" });
    }
    st = reduce(math, st, { type: "next" });
    while (st.phase === "break") st = reduce(math, st, { type: "next" });
    expect(stageName(st)).toBe("deepen");
    expect(st.phase).toBe("deepen-offer");
  });

  it("진도: 과학은 추리를 통과하면 창의 사고로, 수학은 응용에 머문다. 익힘 판정은 둘 다 응용(추리) 통과로", () => {
    const now = new Date("2027-01-04T00:00:00Z");
    const p = { ...newProgress(node.id, true), currentStage: "apply" as const, mastery: 90, consecutivePasses: 1 };
    const sci = completeStage(p, "apply", true, now, SCIENCE_STAGE_ORDER);
    expect(sci.currentStage).toBe("creative");
    expect(sci.status).toBe("mastered");
    expect(completeStage(sci, "creative", true, now, SCIENCE_STAGE_ORDER).currentStage).toBe("creative");
    expect(completeStage(p, "apply", true, now).currentStage).toBe("apply");
    expect(completeStage({ ...p, currentStage: "reallife" }, "reallife", true, now, SCIENCE_STAGE_ORDER).currentStage).toBe("apply");
  });

  it("단계 표시줄: 과학은 창의 사고까지 열리고, 주소의 ?stage=creative 를 읽는다", () => {
    const p = { ...newProgress(node.id, true), currentStage: "creative" as const };
    expect(reachableStages(p, { stageIdx: 0, passed: [] }, SCIENCE_STAGE_ORDER)).toEqual(["concept", "principle", "reallife", "apply", "creative"]);
    expect(reachableStages(undefined, { stageIdx: 4, passed: ["apply"] }, SCIENCE_STAGE_ORDER)).toContain("deepen");
    expect(parseStage("creative")).toBe("creative");
    // 수학 노드에 creative 를 주면 처음 단계부터
    expect(stageName(initSession("creative"))).toBe("concept");
  });

  it("개념 지도: 과학 노드는 6단계로 센다", () => {
    const now = new Date("2027-01-04T00:00:00Z");
    const mastered = { ...newProgress(node.id, true), status: "mastered" as const, currentStage: "creative" as const, mastery: 90 };
    const [g] = buildConceptMap([mastered], [node], [node.id], now);
    expect(g.label).toBe("초5 · 지구와 우주");
    expect(g.section.label).toBe("초등 과학");
    expect(g.nodes[0].stages).toHaveLength(6);
    expect(g.nodes[0].stagesDone).toBe(5);
  });
});

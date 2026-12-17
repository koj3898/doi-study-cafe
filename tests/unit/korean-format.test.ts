import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { SUBJECTS } from "@/lib/content/catalog";
import { loadAllNodes } from "@/lib/content/loader";
import { scopeTabs } from "@/lib/content/scope";
import { KOREAN_BREAK_LABEL, breakLabelOf, stageLabel } from "@/lib/content/stage-labels";
import { SCIENCE_STAGE_ORDER, stagesOf, type ConceptNode, type Problem, type Stage } from "@/lib/content/types";
import { validateConceptNode } from "@/lib/content/validate";
import { unitTestIssues } from "@/lib/content/unit-tests";
import { essayLength, grade, normalizeText } from "@/lib/engine/grade";
import { completeStage, newProgress } from "@/lib/engine/mastery";
import { initSession, reduce, stageName, type SessionState } from "@/lib/learn/session";
import { DOMAIN_LABEL, buildConceptMap } from "@/lib/learn/tools";
import { TAG_LABEL } from "@/lib/learn/gifted";
import { answerText, publicAnswer } from "@/lib/learn/unit-test";
import { buildWritings } from "@/lib/writing/writings";

/** T155 국어 준비: 국어 노드 형식, 생각 테마 노드, 지문, 짧은 답·근거 고르기·긴 글, 글 모아 보기 */
const math = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json"), "utf8")) as ConceptNode;
const sample = JSON.parse(readFileSync(join(process.cwd(), "content/meta/korean-ui-sample.json"), "utf8")) as Record<string, unknown>;
const text = sample.text as Problem;
const highlight = { ...(sample.highlight as Problem), wrongAnswers: [{ value: 0, misconception: "mis-fact-opinion" }] };
const essay = sample.essay as Problem;
const passage = sample.passage as Stage["intro"][number];

const stage = (problems: Problem[], intro: Stage["intro"] = [{ type: "text", md: "안내" }], minCorrect = problems.length): Stage => ({ intro, problems, pass: { minCorrect, of: problems.length } });

/** 수학 예시 노드를 국어 개념 노드로 바꾼 것 */
function koreanNode(id = "k.e5.summary.main-sentence"): ConceptNode {
  const base = structuredClone(math);
  return {
    ...base,
    id,
    subject: "korean",
    domain: "reading",
    prerequisites: [],
    stages: {
      ...base.stages,
      reallife: stage([text, highlight], [passage]),
      creative: stage([essay]),
    },
    breakCards: [{ after: "principle", type: "person", title: "작가 이야기", md: "이야기를 쓴 사람의 어린 시절", reviewed: true }],
    misconceptions: [...(base.misconceptions ?? []), { id: "mis-fact-opinion", description: "사실과 의견을 헷갈린다" }],
  };
}

/** 생각 테마 노드: 읽고 확인 → 쟁점 → 근거 나누기 → 내 생각 쓰기 → 반대편 생각 → (예시 글과 견주기) */
function themeNode(id = "k.e5.summary.theme-allowance"): ConceptNode {
  const choice = (pid: string): Problem => ({ id: pid, type: "choice", prompt: "알맞은 것을 골라 봐.", answer: { kind: "choice", options: ["가", "나"], correct: [0] } });
  const e = (pid: string): Problem => ({ ...essay, id: pid });
  return {
    id,
    version: "0.2",
    subject: "korean",
    grade: "e5",
    domain: "writing",
    kind: "theme",
    title: "용돈은 어떻게 쓰면 좋을까?",
    summary: "용돈 이야기를 읽고 내 생각을 써 본다.",
    prerequisites: [],
    estimatedMinutes: 25,
    stages: {
      concept: stage([choice("c1"), text], [passage]),
      principle: stage([choice("p1"), choice("p2")]),
      reallife: stage([highlight, choice("r2")], [passage]),
      apply: stage([e("a1")]),
      creative: stage([e("cr1")]),
      deepen: { ...stage([e("d1")]), pass: { minCorrect: 1, of: 1, optional: true } },
    },
  };
}

describe("T155 국어 노드 형식", () => {
  it("국어는 6단계(과학과 같은 키), 국어 탭은 켜져 있다", () => {
    expect(stagesOf(koreanNode())).toEqual(SCIENCE_STAGE_ORDER);
    expect(SUBJECTS.find((s) => s.id === "korean")?.active).toBe(true);
  });

  it("개념 노드·생각 테마 노드의 단계 이름표, 카드 이름, 영역·태그 이름", () => {
    expect(stageLabel("reallife", "korean").label).toBe("실제 글 읽기");
    expect(stageLabel("creative", "korean").label).toBe("내 생각 쓰기");
    expect(stageLabel("concept", "korean", "theme").label).toBe("읽고 확인");
    expect(stageLabel("principle", "korean", "theme").label).toBe("쟁점 찾기");
    expect(stageLabel("apply", "korean", "theme").label).toBe("내 생각 쓰기");
    expect(stageLabel("creative", "korean", "theme").label).toBe("반대편 생각");
    // 수학·과학 이름은 그대로
    expect(stageLabel("reallife", "math").label).toBe("실생활");
    expect(stageLabel("reallife", "science", "theme").label).toBe("탐구");
    expect(KOREAN_BREAK_LABEL.person).toContain("작가 이야기");
    expect(breakLabelOf("korean", "story")).toContain("오늘의 생각 질문");
    expect(breakLabelOf("math", "story")).toBeNull();
    expect(DOMAIN_LABEL["listen-speak"]).toBe("듣기·말하기");
    expect(DOMAIN_LABEL.media).toBe("매체");
    expect(TAG_LABEL.argue).toBe("논증");
  });

  it("스키마: 국어 개념 노드·생각 테마 노드를 받고, 창의 단계가 없거나 다른 과목의 테마는 막는다", () => {
    expect(validateConceptNode(koreanNode())).toEqual({ valid: true });
    expect(validateConceptNode(themeNode())).toEqual({ valid: true });
    const noCreative = koreanNode();
    delete noCreative.stages.creative;
    expect(validateConceptNode(noCreative).valid).toBe(false);
    expect(validateConceptNode({ ...math, kind: "theme" }).valid).toBe(false);
    expect(validateConceptNode({ ...koreanNode(), domain: "poetry" }).valid).toBe(false);
    expect(validateConceptNode({ ...koreanNode(), kind: "essay" }).valid).toBe(false);
    const tagged = koreanNode();
    tagged.stages.apply.problems[0] = { ...tagged.stages.apply.problems[0], tags: ["argue", "perspective", "infer"] };
    expect(validateConceptNode(tagged)).toEqual({ valid: true });
  });

  it("스키마: 지문 블록·새 문제 형식의 모양을 검사한다", () => {
    const badPassage = koreanNode();
    badPassage.stages.reallife.intro = [{ type: "passage", paragraphs: [] }];
    expect(validateConceptNode(badPassage).valid).toBe(false);
    const badText = koreanNode();
    badText.stages.reallife.problems[0] = { ...text, answer: { kind: "text", accept: [] } };
    expect(validateConceptNode(badText).valid).toBe(false);
    const badEssay = koreanNode();
    badEssay.stages.creative!.problems[0] = { ...essay, answer: { kind: "essay", minChars: 0, rubric: ["x"] } };
    expect(validateConceptNode(badEssay).valid).toBe(false);
  });

  it("국어 폴더의 노드를 읽고, 내용이 생기면 국어 탭이 켜진다", () => {
    const root = mkdtempSync(join(tmpdir(), "content-"));
    const write = (path: string, data: unknown) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), JSON.stringify(data));
    };
    write("math/elementary/e5/m.e5.frac.simplify.json", math);
    write("korean/elementary/e5/w01-summary/k.e5.summary.main-sentence.json", koreanNode());
    write("korean/elementary/e5/w01-summary/k.e5.summary.theme-allowance.json", themeNode());
    const nodes = loadAllNodes(root);
    expect(nodes.map((n) => n.id)).toEqual(["m.e5.frac.simplify", "k.e5.summary.main-sentence", "k.e5.summary.theme-allowance"]);
    const tabs = scopeTabs(nodes, { subject: "korean", school: "elementary" });
    expect(tabs.subjects.find((s) => s.id === "korean")?.enabled).toBe(true);
    expect(scopeTabs([math], { subject: "math", school: "elementary" }).subjects.find((s) => s.id === "korean")?.enabled).toBe(false);
  });
});

describe("T155 짧은 답·근거 고르기·긴 글 채점", () => {
  it("짧은 답: 띄어쓰기·앞뒤 공백·끝 문장 부호는 보지 않는다. 빈칸은 입력 안내", () => {
    expect(normalizeText("  용돈 기입장. ")).toBe("용돈기입장");
    expect(grade(text, { kind: "text", value: "용돈 기입장" }).status).toBe("correct");
    expect(grade(text, { kind: "text", value: "용돈기입장!" }).status).toBe("correct");
    expect(grade(text, { kind: "text", value: "용돈 공책" }).status).toBe("wrong");
    expect(grade(text, { kind: "text", value: "   " }).status).toBe("invalid");
    expect(grade(text, { kind: "choice", selected: [0] }).status).toBe("invalid");
  });

  it("근거 고르기: 고른 문장 묶음이 같아야 맞음, 안 고르면 입력 안내, 오답은 오개념과 연결", () => {
    expect(grade(highlight, { kind: "highlight", selected: [2] }).status).toBe("correct");
    expect(grade(highlight, { kind: "highlight", selected: [1, 2] }).status).toBe("wrong");
    expect(grade(highlight, { kind: "highlight", selected: [] }).status).toBe("invalid");
    expect(grade(highlight, { kind: "highlight", selected: [9] }).status).toBe("invalid");
    expect(grade(highlight, { kind: "highlight", selected: [0] })).toEqual({ status: "wrong", feedbackKey: "wrong", misconception: "mis-fact-opinion" });
  });

  it("긴 글: 짧으면 '조금만 더' 입력 안내(시도 아님), 충분하면 스스로 점검. 점수는 없다", () => {
    expect(grade(essay, { kind: "essay", text: "", checked: [false, false, false] }).status).toBe("invalid");
    expect(grade(essay, { kind: "essay", text: "다 써도 된다.", checked: [true, false, false] })).toEqual({ status: "invalid", feedbackKey: "too-short" });
    const long = "나는 용돈의 일부는 꼭 모아야 한다고 생각한다. 왜냐하면 큰 물건을 살 수 있기 때문이다.";
    expect(essayLength(long)).toBeGreaterThanOrEqual(30);
    expect(grade(essay, { kind: "essay", text: long, checked: [true, true, false] })).toEqual({ status: "self", feedbackKey: "self-check" });
    expect(grade(essay, { kind: "essay", text: "가".repeat(2001), checked: [] }).status).toBe("invalid");
  });

  it("단원 평가: 짧은 답 정답·근거 문장 번호는 아이 화면에 보내지 않고, 긴 글은 평가에 넣을 수 없다", () => {
    expect(publicAnswer(text.answer)).toEqual({ kind: "text", accept: [] });
    expect(publicAnswer(highlight.answer)).toMatchObject({ kind: "highlight", correct: [] });
    expect(answerText({ ...text, level: "basic" })).toBe("용돈 기입장");
    expect(answerText({ ...highlight, level: "basic" })).toContain("간식에 가장 많은 돈");
    const ok = { ...text, level: "basic" as const };
    const test = {
      id: "ut.k.e5.summary",
      grade: "e5" as const,
      unit: "글의 구조와 요약",
      title: "글의 구조와 요약",
      nodes: ["k.e5.summary.main-sentence"],
      rounds: [1, 2, 3].map((round) => ({
        round: round as 1 | 2 | 3,
        problems: Array.from({ length: 25 }, (_, i) => ({ ...ok, id: `r${round}-${i}`, level: (i < 8 ? "basic" : i < 15 ? "apply" : i < 20 ? "composite" : i < 23 ? "gifted" : "olympiad") as "basic", solution: "풀이" })),
      })),
    };
    expect(unitTestIssues(test)).toEqual([]);
    test.rounds[0]!.problems[0] = { ...test.rounds[0]!.problems[0]!, type: "essay", answer: essay.answer };
    expect(unitTestIssues(test).join()).toMatch(/essay/);
  });
});

describe("T155 생각 테마 노드 흐름", () => {
  const node = themeNode();
  const solveStage = (s: SessionState, status: "correct" | "self"): SessionState => {
    let st = reduce(node, s, { type: "start-problems" });
    for (const id of st.queue) {
      void id;
      st = reduce(node, st, { type: "graded", result: { status, feedbackKey: status === "self" ? "self-check" : "correct" } });
      st = reduce(node, st, { type: "next" });
    }
    return st;
  };

  it("내 생각 쓰기 → 반대편에서 생각하기 → 예시 글과 견주기 제안", () => {
    let st = initSession("apply", stagesOf(node));
    st = solveStage(st, "self");
    expect(st.passed).toContain("apply");
    st = reduce(node, st, { type: "next" });
    expect(stageName(st)).toBe("creative");
    st = solveStage(st, "self");
    expect(st.passed).toContain("creative");
    st = reduce(node, st, { type: "next" });
    expect(st.phase).toBe("deepen-offer");
  });

  it("진도: 반대편에서 생각하기까지 끝내면 숙달도와 관계없이 익힘, 간격 복습은 잡지 않는다", () => {
    const now = new Date("2027-03-10T00:00:00Z");
    const p = { ...newProgress(node.id, true), currentStage: "apply" as const, mastery: 30 };
    const afterApply = completeStage(p, "apply", true, now, SCIENCE_STAGE_ORDER, "theme");
    expect(afterApply.status).toBe("learning");
    expect(afterApply.currentStage).toBe("creative");
    const done = completeStage(afterApply, "creative", true, now, SCIENCE_STAGE_ORDER, "theme");
    expect(done.status).toBe("mastered");
    expect(done.mastery).toBeGreaterThanOrEqual(80);
    expect(done.nextReviewAt).toBeNull();
    expect(done.masteredAt).toBe(now.toISOString());
    // 개념 노드는 지금처럼 응용 통과·숙달도로 판정
    expect(completeStage(p, "creative", true, now, SCIENCE_STAGE_ORDER).status).toBe("learning");
  });

  it("개념 지도: 국어 묶음 이름과 노드 종류", () => {
    const now = new Date("2027-03-10T00:00:00Z");
    const [g] = buildConceptMap([], [node], [node.id], now);
    expect(g.label).toBe("초5 · 쓰기");
    expect(g.section.label).toBe("초등 국어");
    expect(g.nodes[0].kind).toBe("theme");
    expect(g.nodes[0].stages).toHaveLength(6);
  });
});

describe("T155 보호자 글 모아 보기", () => {
  it("긴 글 기록만 골라 최신순으로, 노드 제목·단계 이름·문제·체크한 항목을 붙인다", () => {
    const node = themeNode();
    const rows = [
      { node_id: node.id, stage: "apply", problem_id: "a1", response: { kind: "essay", text: " 첫 번째 글 ", checked: [true, false, true] }, created_at: "2027-03-09T01:00:00Z" },
      { node_id: node.id, stage: "creative", problem_id: "cr1", response: { kind: "essay", text: "두 번째 글", checked: [false, false, false] }, created_at: "2027-03-10T01:00:00Z" },
      { node_id: node.id, stage: "concept", problem_id: "c1", response: { kind: "choice", selected: [0] }, created_at: "2027-03-10T02:00:00Z" },
      { node_id: node.id, stage: "apply", problem_id: "a1", response: { kind: "essay", text: "   ", checked: [] }, created_at: "2027-03-10T03:00:00Z" },
      { node_id: "k.gone", stage: "apply", problem_id: "x", response: { kind: "essay", text: "사라진 노드", checked: [true] }, created_at: "2027-03-01T00:00:00Z" },
    ];
    const list = buildWritings(rows, [node]);
    expect(list.map((w) => w.text)).toEqual(["두 번째 글", "첫 번째 글", "사라진 노드"]);
    expect(list[0]).toMatchObject({ nodeTitle: node.title, stageLabel: "반대편 생각", chars: 6, checked: [], rubricTotal: 3 });
    expect(list[1]).toMatchObject({ stageLabel: "내 생각 쓰기", checked: ["내 생각이 첫 문장에 드러난다", "다시 읽으며 맞춤법을 살폈다"] });
    expect(list[2]).toMatchObject({ nodeTitle: "k.gone", prompt: "x", rubricTotal: 0 });
  });
});

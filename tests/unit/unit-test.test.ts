import { describe, expect, it } from "vitest";
import { UNIT_TEST_MIX, type UnitTestProblem } from "@/lib/content/types";
import { loadUnitTest, loadUnitTests, unitTestIssues } from "@/lib/content/unit-tests";
import type { NodeProgress } from "@/lib/engine/mastery";
import { answerText, bestScores, publicAnswer, publicRound, scoreRound, unitTestAccess } from "@/lib/learn/unit-test";
import { POINTS } from "@/lib/rewards/config";
import { selectNewEvents, type PointEvent } from "@/lib/rewards/points";

const test = loadUnitTest("m.e5.ut.mixed-calc")!;
const r1 = test.rounds[0]!.problems;
const prog = (nodeId: string, status: NodeProgress["status"]): NodeProgress => ({
  nodeId, mastery: 90, status, currentStage: "apply", consecutivePasses: 2, lastStudiedAt: null, nextReviewAt: null, reviewStep: 0, deepenDone: false,
});

describe("단원 평가 파일 형식 (T64)", () => {
  it("저장소의 단원 평가는 모두 형식에 맞고 회마다 8·7·5·3·2 배합", () => {
    const all = loadUnitTests();
    expect(all.length).toBeGreaterThan(0);
    expect(Object.values(UNIT_TEST_MIX).reduce((a, b) => a + b)).toBe(25);
    for (const t of all) expect(unitTestIssues(t)).toEqual([]);
  });

  it("회 수·문항 수·배합·풀이·채점 안 되는 문제를 잡는다", () => {
    const bad = structuredClone(test);
    bad.rounds = bad.rounds.slice(0, 2);
    expect(unitTestIssues(bad)).toContain("rounds 는 3회");

    const mix = structuredClone(test);
    mix.rounds[0]!.problems[0]!.level = "olympiad";
    expect(unitTestIssues(mix)).toEqual(expect.arrayContaining(["1회 basic 8개 (지금 7개)", "1회 olympiad 2개 (지금 3개)"]));

    const sol = structuredClone(test);
    const g = sol.rounds[1]!.problems.find((p) => p.level === "gifted")!;
    delete g.solution;
    expect(unitTestIssues(sol)).toContain(`${g.id} 복합·영재·올림피아드는 풀이 필수`);

    const ex = structuredClone(test);
    ex.rounds[2]!.problems[0] = { ...ex.rounds[2]!.problems[0]!, type: "explain", answer: { kind: "self-check", rubric: ["x"] } };
    expect(unitTestIssues(ex).some((s) => s.includes("explain·create·essay·speak 금지"))).toBe(true);

    const dup = structuredClone(test);
    dup.rounds[1]!.problems[0]!.id = dup.rounds[0]!.problems[0]!.id;
    expect(unitTestIssues(dup).some((s) => s.includes("중복"))).toBe(true);
  });
});

describe("열림 조건", () => {
  it("단원 개념을 모두 익히면(익힘·복습) 열린다", () => {
    expect(unitTestAccess(test, test.nodes.map((id, i) => prog(id, i % 2 ? "review" : "mastered")))).toEqual({ open: true });
  });
  it("남은 개념 이름을 알려 준다", () => {
    const a = unitTestAccess(test, test.nodes.slice(1).map((id) => prog(id, "mastered")), new Map([[test.nodes[0]!, "덧셈과 뺄셈이 섞인 식"]]));
    expect(a).toEqual({ open: false, reasons: ["단원 개념을 모두 익히면 열려요. 남은 개념: 덧셈과 뺄셈이 섞인 식"] });
  });
});

describe("채점", () => {
  const right = (p: UnitTestProblem) =>
    p.answer.kind === "choice" ? { kind: "choice" as const, selected: p.answer.correct } : { kind: "number" as const, value: p.answer.kind === "number" ? p.answer.value : null };

  it("모두 맞히면 100점, 수준별 개수도 센다", () => {
    const r = scoreRound(r1, Object.fromEntries(r1.map((p) => [p.id, right(p)])));
    expect(r.score).toBe(100);
    expect(r.correct).toBe(25);
    expect(r.byLevel.olympiad).toEqual({ correct: 2, total: 2 });
  });

  it("한 문항 4점, 답하지 않은 문항은 틀린 것", () => {
    const responses = Object.fromEntries(r1.slice(0, 10).map((p) => [p.id, right(p)]));
    responses[r1[10]!.id] = { kind: "number", value: 999999 };
    const r = scoreRound(r1, responses);
    expect(r.score).toBe(40);
    expect(r.items[10]).toMatchObject({ correct: false, answered: true });
    expect(r.items[11]).toMatchObject({ correct: false, answered: false });
    expect(r.byLevel.basic).toEqual({ correct: 8, total: 8 });
    expect(r.byLevel.apply).toEqual({ correct: 2, total: 7 });
  });

  it("회차별 가장 좋은 점수", () => {
    const rows = [
      { test_id: test.id, round: 1, score: 60 },
      { test_id: test.id, round: 1, score: 84 },
      { test_id: test.id, round: 3, score: 100 },
      { test_id: "other", round: 2, score: 90 },
    ];
    expect(bestScores(rows, test.id)).toEqual([84, null, 100]);
  });
});

describe("아이 화면으로 보내는 문제와 정답 표시", () => {
  it("풀기 전에는 풀이·힌트·오답 연결을 보내지 않는다", () => {
    const pub = publicRound(test.rounds[2]!.problems);
    expect(pub.some((p) => p.solution || p.hints || p.wrongAnswers)).toBe(false);
    // 정답 값도 보내지 않는다: 수는 0, 선택은 0부터 차례(개수만 같음)
    const json = JSON.stringify(pub);
    for (const p of test.rounds[2]!.problems) {
      const q = pub.find((x) => x.id === p.id)!;
      expect(q.answer.kind).toBe(p.answer.kind);
      if (q.answer.kind === "number") expect(q.answer.value).toBe(0);
      if (q.answer.kind === "choice" && p.answer.kind === "choice") {
        expect(q.answer.options).toEqual(p.answer.options);
        expect(q.answer.correct).toEqual(p.answer.correct.map((_, i) => i));
      }
    }
    expect(json).not.toContain("solution");
  });
  it("분수·모음 답도 값은 빼고 입력 모양만 남긴다", () => {
    expect(publicAnswer({ kind: "fraction", value: [7, 3], mixed: true, requireSimplest: true })).toEqual({ kind: "fraction", value: [0, 1], acceptEquivalent: true, mixed: true });
    expect(publicAnswer({ kind: "number-set", values: [1, 2, 4], exact: true })).toEqual({ kind: "number-set", values: [] });
    expect(publicAnswer({ kind: "number", value: -3, signed: true })).toEqual({ kind: "number", value: 0, signed: true });
  });
  it("정답 문자열", () => {
    const base = { id: "x", level: "basic" as const, type: "number" as const, prompt: "?" };
    expect(answerText({ ...base, answer: { kind: "number", value: 2450 } })).toBe("$2450$");
    expect(answerText({ ...base, type: "fraction", answer: { kind: "fraction", value: [7, 3], mixed: true } })).toBe("$2\\frac{1}{3}$");
    expect(answerText({ ...base, type: "fraction", answer: { kind: "fraction", value: [-3, 4] } })).toBe("$-\\frac{3}{4}$");
    expect(answerText({ ...base, type: "choice", answer: { kind: "choice", options: ["가", "나", "다"], correct: [0, 2] } })).toBe("가, 다");
  });
});

describe("단원 평가 완료 포인트", () => {
  it("회마다 처음 한 번 +50, 하루 한도를 다 채운 날에도 받는다", () => {
    const day = "2026-12-14";
    const ev = (key: string): PointEvent => ({ kind: "unittest", key, points: POINTS.unitTestDone, day, node_id: null });
    const existing = [
      { key: "unittest:x:1", kind: "unittest" as const, points: POINTS.unitTestDone, day },
      { key: "stage:a", kind: "stage" as const, points: POINTS.dailyCap, day },
    ];
    const got = selectNewEvents([ev("unittest:x:1"), ev("unittest:x:2")], existing);
    expect(got.map((e) => [e.key, e.points])).toEqual([["unittest:x:2", POINTS.unitTestDone]]);
  });
});

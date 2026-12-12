import { describe, expect, it } from "vitest";
import { challengeIssues, loadChallenge, loadChallenges } from "@/lib/content/challenges";
import { loadAllNodes } from "@/lib/content/loader";
import type { Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";

/** 단원 도전 정답 검증 (T12 §6): Claude가 쓴 정답을 컴퓨터로 전부 세어 다시 확인한다. */
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

const ch = loadChallenge("m.e5.ch.frac-simplify-common")!;
const problem = (id: string): Problem => ch.problems.find((p) => p.id === id)!;

describe("약분과 통분 단원 도전 정답", () => {
  it("c1: 분모 2~9 기약분수 중 1/3과 1/2 사이 → 4개", () => {
    const found = range(2, 9).flatMap((d) => range(1, d - 1).filter((n) => gcd(n, d) === 1 && n * 3 > d && n * 2 < d).map((n) => `${n}/${d}`));
    expect(found).toEqual(["2/5", "3/7", "3/8", "4/9"]);
    expect(problem("c1").answer).toEqual({ kind: "number", value: found.length });
  });
  it("c2: 조건을 만족하는 분수는 9/24 하나뿐 (분모 1000까지)", () => {
    const found = range(1, 1000).flatMap((d) => range(1, 1000).filter((n) => (n + 3) * 2 === d && (d + 3) === n * 3).map((n) => [n, d]));
    expect(found).toEqual([[9, 24]]);
    expect(grade(problem("c2"), { kind: "fraction", value: [9, 24] }).status).toBe("correct");
    expect(grade(problem("c2"), { kind: "fraction", value: [3, 8] }).status).toBe("wrong");
  });
  it("c3: 공통분모 < 100 이고 세 분자의 합 < 100", () => {
    const ok = range(1, 99).filter((d) => d % 2 === 0 && d % 3 === 0 && d % 4 === 0 && (d / 2) * 1 + (d / 3) * 2 + (d / 4) * 3 < 100);
    expect(ok).toEqual([12, 24, 36, 48]);
    expect(problem("c3").answer).toEqual({ kind: "number-set", values: ok, exact: true });
    expect(grade(problem("c3"), { kind: "number-set", values: [48, 12, 36, 24] }).status).toBe("correct");
    expect(grade(problem("c3"), { kind: "number-set", values: [12, 24, 36] }).status).toBe("wrong");
  });
});

describe("단원 도전 공통 규칙", () => {
  const all = loadChallenges();
  it("문제 1~3개, 힌트 3개 이상, 풀이·사고력 태그, 배지가 있다", () => {
    expect(all.length).toBeGreaterThan(0);
    for (const c of all) expect(challengeIssues(c)).toEqual([]);
  });
  it("단원 노드 id 는 교육과정 순서에 있는 노드 형식이고, 개념 노드 파일과 겹치지 않는다", () => {
    const nodeIds = new Set(loadAllNodes().map((n) => n.id));
    for (const c of all) {
      expect(nodeIds.has(c.id)).toBe(false);
      for (const id of c.nodes) expect(id).toMatch(/^m\.e5\.frac\./);
    }
  });
  it("형식이 틀리면 이유를 알려 준다", () => {
    expect(challengeIssues({})).toContain("problems 는 1~3개");
    expect(challengeIssues({ ...ch, problems: [{ ...ch.problems[0], hints: ["a"], solution: "" }] })).toEqual(["problems[0] 힌트 3개 이상", "problems[0] 풀이 없음"]);
    expect(challengeIssues({ ...ch, badge: { ...ch.badge, id: "x" } })[0]).toMatch(/badge/);
  });
});

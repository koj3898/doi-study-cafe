import { describe, expect, it } from "vitest";
import type { Problem, StageName } from "@/lib/content/types";
import { loadNode } from "@/lib/content/loader";
import { grade } from "@/lib/engine/grade";
import { gcd, isSimplest } from "@/lib/engine/fraction";

const node = loadNode("m.e5.frac.simplify");
const p = (stage: StageName, id: string): Problem => {
  const found = node.stages[stage]?.problems.find((x) => x.id === id);
  if (!found) throw new Error(`${stage}/${id} 없음`);
  return found;
};
const frac = (n: number, d: number) => ({ kind: "fraction" as const, value: [n, d] as [number, number] });

describe("예시 노드 m.e5.frac.simplify 채점", () => {
  it("c1: 3/4 정답, 6/8은 분모가 다른 같은 크기(wrong-denominator)", () => {
    expect(grade(p("concept", "c1"), frac(3, 4)).status).toBe("correct");
    expect(grade(p("concept", "c1"), frac(6, 8))).toEqual({ status: "wrong", feedbackKey: "wrong-denominator" });
    expect(grade(p("concept", "c1"), frac(2, 4)).feedbackKey).toBe("wrong");
  });

  it("c2: 선택지 0번이 정답, 2번은 divide-one-part 오개념", () => {
    expect(grade(p("concept", "c2"), { kind: "choice", selected: [0] }).status).toBe("correct");
    expect(grade(p("concept", "c2"), { kind: "choice", selected: [2] })).toEqual({
      status: "wrong",
      feedbackKey: "wrong",
      misconception: "divide-one-part",
    });
    expect(grade(p("concept", "c2"), { kind: "choice", selected: [] }).status).toBe("invalid");
  });

  it("p2: 4/6과 2/3 모두 정답, 4/8은 subtract-same, 8/12는 rejected", () => {
    expect(grade(p("principle", "p2"), frac(4, 6)).status).toBe("correct");
    expect(grade(p("principle", "p2"), frac(2, 3)).status).toBe("correct");
    expect(grade(p("principle", "p2"), frac(4, 8)).misconception).toBe("subtract-same");
    expect(grade(p("principle", "p2"), frac(8, 12)).feedbackKey).toBe("rejected");
  });

  it("p3: 설명 문제는 자기 점검", () => {
    expect(grade(p("principle", "p3"), { kind: "self-check", checked: [true, false, true] })).toEqual({
      status: "self",
      feedbackKey: "self-check",
    });
    expect(grade(p("principle", "p3"), { kind: "self-check", checked: [] }).status).toBe("invalid");
  });

  it("r1: 기약분수 2/3만 정답, 8/12는 not-simplest", () => {
    expect(grade(p("reallife", "r1"), frac(2, 3)).status).toBe("correct");
    expect(grade(p("reallife", "r1"), frac(8, 12))).toEqual({ status: "wrong", feedbackKey: "not-simplest" });
    expect(grade(p("reallife", "r1"), frac(4, 6)).feedbackKey).toBe("not-simplest");
  });

  it("응용 a1~a5: 기약분수 정답", () => {
    const expected: Record<string, [number, number]> = { a1: [3, 4], a2: [3, 7], a3: [2, 5], a4: [1, 3], a5: [2, 3] };
    for (const [id, [n, d]] of Object.entries(expected)) {
      expect(grade(p("apply", id), frac(n, d)).status).toBe("correct");
    }
  });

  it("d1: 순서와 중복에 상관없이 다섯 개를 모두 찾아야 정답", () => {
    const all: [number, number][] = [[12, 18], [4, 6], [10, 15], [6, 9], [8, 12], [4, 6]];
    expect(grade(p("deepen", "d1"), { kind: "fraction-set", values: all }).status).toBe("correct");
    expect(grade(p("deepen", "d1"), { kind: "fraction-set", values: [[4, 6], [6, 9]] }).status).toBe("wrong");
    expect(grade(p("deepen", "d1"), { kind: "fraction-set", values: [[4, 6], [2, 3]] }).status).toBe("wrong");
    expect(grade(p("deepen", "d1"), { kind: "fraction-set", values: [] }).status).toBe("invalid");
  });

  it("d2: 3/4와 크기가 같은 분수를 만들면 정답, 3/4 자신은 rejected", () => {
    expect(grade(p("deepen", "d2"), frac(30, 40)).status).toBe("correct");
    expect(grade(p("deepen", "d2"), frac(3, 4)).feedbackKey).toBe("rejected");
    expect(grade(p("deepen", "d2"), frac(3, 5)).status).toBe("wrong");
  });
});

describe("입력 검증", () => {
  const fractionProblem = p("apply", "a1");
  it.each([
    ["분모 0", frac(3, 0)],
    ["음수", frac(-3, 4)],
    ["소수", frac(1.5, 4)],
    ["빈 입력", { kind: "fraction" as const, value: null }],
    ["다른 종류 응답", { kind: "number" as const, value: 3 }],
  ])("%s는 invalid", (_label, response) => {
    expect(grade(fractionProblem, response).status).toBe("invalid");
  });
});

describe("number / choice / fraction-set(exact=false) 규격", () => {
  const base = { id: "x", prompt: "", type: "number" as const };
  it("number", () => {
    const prob: Problem = { ...base, answer: { kind: "number", value: 12 } };
    expect(grade(prob, { kind: "number", value: 12 }).status).toBe("correct");
    expect(grade(prob, { kind: "number", value: 11 }).status).toBe("wrong");
    expect(grade(prob, { kind: "number", value: null }).status).toBe("invalid");
    expect(grade(prob, { kind: "number", value: Number.NaN }).status).toBe("invalid");
  });
  it("signed number: 음수 답 (T41)", () => {
    const prob: Problem = { ...base, answer: { kind: "number", value: -7, signed: true } };
    expect(grade(prob, { kind: "number", value: -7 }).status).toBe("correct");
    expect(grade(prob, { kind: "number", value: 7 }).status).toBe("wrong");
  });
  it("signed fraction: 음수 분수는 부호 있는 문제에서만 받는다 (T41)", () => {
    const prob: Problem = { ...base, type: "fraction", answer: { kind: "fraction", value: [-3, 4], acceptEquivalent: true, requireSimplest: true, signed: true } };
    expect(grade(prob, frac(-3, 4)).status).toBe("correct");
    expect(grade(prob, frac(3, 4)).status).toBe("wrong");
    expect(grade(prob, frac(-6, 8)).feedbackKey).toBe("not-simplest");
    expect(grade(prob, frac(-3, 0)).status).toBe("invalid");
    const plain: Problem = { ...base, type: "fraction", answer: { kind: "fraction", value: [3, 4] } };
    expect(grade(plain, frac(-3, 4)).status).toBe("invalid");
  });
  it("복수 선택 choice", () => {
    const prob: Problem = { ...base, type: "choice", answer: { kind: "choice", options: ["a", "b", "c"], correct: [0, 2] } };
    expect(grade(prob, { kind: "choice", selected: [2, 0] }).status).toBe("correct");
    expect(grade(prob, { kind: "choice", selected: [0] }).status).toBe("wrong");
  });
  it("exact=false 이면 일부만 찾아도 정답, 틀린 것이 섞이면 오답", () => {
    const prob: Problem = { ...base, type: "multi-answer", answer: { kind: "fraction-set", values: [[1, 2], [2, 4]], exact: false } };
    expect(grade(prob, { kind: "fraction-set", values: [[2, 4]] }).status).toBe("correct");
    expect(grade(prob, { kind: "fraction-set", values: [[2, 4], [1, 3]] }).status).toBe("wrong");
    expect(grade(prob, { kind: "fraction-set", values: [[2, 0]] }).status).toBe("invalid");
  });
  it("rule 규격에 params.to가 없으면 콘텐츠 오류로 예외", () => {
    const prob: Problem = { ...base, type: "create", answer: { kind: "rule", rule: "equivalent-fraction" } };
    expect(() => grade(prob, frac(1, 2))).toThrow();
  });
  it("rule 규격에 분수가 아닌 응답은 invalid", () => {
    const prob: Problem = { ...base, type: "create", answer: { kind: "rule", rule: "equivalent-fraction", params: { to: [1, 2] } } };
    expect(grade(prob, { kind: "number", value: 1 }).status).toBe("invalid");
    expect(grade(prob, frac(1, 2)).status).toBe("correct");
  });
});

describe("분수 유틸", () => {
  it("gcd, isSimplest", () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(0, 5)).toBe(5);
    expect(isSimplest([2, 3])).toBe(true);
    expect(isSimplest([4, 6])).toBe(false);
  });
});

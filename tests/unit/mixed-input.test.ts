import { describe, expect, it } from "vitest";
import { mixedToFraction } from "@/components/ui/FractionInput";
import type { Problem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";

/** 대분수 입력 (T14 §4) */
const problem: Problem = {
  id: "m1",
  type: "fraction",
  prompt: "2 1/3 + 1 1/2",
  answer: { kind: "fraction", value: [23, 6], acceptEquivalent: true, requireSimplest: true, mixed: true },
};
const answer = (whole: string, num: string, den: string) => {
  const r = mixedToFraction(whole, num, den);
  return grade(problem, { kind: "fraction", value: r?.value ?? null, mixed: r?.parts });
};

describe("대분수 입력", () => {
  it("칸 값을 가분수로 바꾼다", () => {
    expect(mixedToFraction("3", "5", "6")?.value).toEqual([23, 6]);
    expect(mixedToFraction("", "5", "6")?.value).toEqual([5, 6]);
    expect(mixedToFraction("4", "", "")?.value).toEqual([4, 1]);
    expect(mixedToFraction("", "", "")).toBeNull();
    expect(mixedToFraction("1", "5", "")).toBeNull();
  });
  it("대분수로 맞게 쓰면 정답, 약분 안 하면 더 간단히", () => {
    expect(answer("3", "5", "6").status).toBe("correct");
    expect(grade({ ...problem, answer: { ...problem.answer, value: [7, 2] } as Problem["answer"] }, { kind: "fraction", value: [21, 6], mixed: { whole: 3, num: 3, den: 6 } }).feedbackKey).toBe("not-simplest");
    expect(answer("2", "5", "6").status).toBe("wrong");
  });
  it("분수 부분이 분모 이상이면 대분수로 다시 쓰게 안내 (시도로 세지 않음)", () => {
    expect(answer("2", "11", "6")).toEqual({ status: "invalid", feedbackKey: "not-mixed" });
    expect(answer("", "23", "6")).toEqual({ status: "invalid", feedbackKey: "not-mixed" });
  });
  it("대분수 문제가 아니면 가분수 그대로 채점", () => {
    const plain: Problem = { ...problem, answer: { kind: "fraction", value: [23, 6], acceptEquivalent: true } };
    expect(grade(plain, { kind: "fraction", value: [23, 6] }).status).toBe("correct");
  });
});

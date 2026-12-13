import { describe, expect, it } from "vitest";
import { applySign, parseNumberInput, parseNumberList } from "@/components/learn/AnswerInput";

describe("수 하나 입력 읽기 (T19)", () => {
  it("자연수와 소수", () => {
    expect(parseNumberInput("42")).toBe(42);
    expect(parseNumberInput(" 4.3 ")).toBe(4.3);
    expect(parseNumberInput("0.5")).toBe(0.5);
  });
  it("세 자리마다 쓴 쉼표는 빼고 읽는다", () => {
    expect(parseNumberInput("25,000")).toBe(25000);
    expect(parseNumberInput("4,000,000")).toBe(4000000);
    expect(parseNumberInput("1,234.5")).toBe(1234.5);
  });
  it("자리가 맞지 않는 쉼표나 글자는 읽지 않는다", () => {
    expect(parseNumberInput("2,50")).toBeNull();
    expect(parseNumberInput("12a")).toBeNull();
    expect(parseNumberInput("")).toBeNull();
    expect(parseNumberInput("   ")).toBeNull();
  });
  it("음수: - 와 − 를 모두 읽고, 부호 버튼과 곱한다 (T41)", () => {
    expect(parseNumberInput("-3")).toBe(-3);
    expect(parseNumberInput("−2.5")).toBe(-2.5);
    expect(applySign(true, 4)).toBe(-4);
    expect(applySign(false, 4)).toBe(4);
    expect(applySign(true, null)).toBeNull();
  });
});

describe("수직선 글자 (T41)", () => {
  it("정수는 분모 없이, 음수는 − 로", async () => {
    const { formatMark } = await import("@/components/visual/NumberLine");
    expect(formatMark([3, 4])).toBe("3/4");
    expect(formatMark([-2, 1])).toBe("−2");
    expect(formatMark([-5, 2])).toBe("−5/2");
  });
});

describe("parseNumberList (T41 음수)", () => {
  it("유니코드 빼기표가 섞인 목록도 읽는다", () => {
    expect(parseNumberList("−3, 3")).toEqual([-3, 3]);
    expect(parseNumberList("–2 -1 0")).toEqual([-2, -1, 0]);
    expect(parseNumberList("1, 2")).toEqual([1, 2]);
    expect(parseNumberList("3, x")).toBeNull();
  });
});

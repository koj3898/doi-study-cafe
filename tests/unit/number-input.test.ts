import { describe, expect, it } from "vitest";
import { parseNumberInput } from "@/components/learn/AnswerInput";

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
});

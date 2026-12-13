import { describe, expect, it } from "vitest";
import { toSpeech } from "@/components/ui/ListenButton";

describe("toSpeech", () => {
  it("분수 수식을 한국어 읽기로 바꾼다", () => {
    expect(toSpeech("$\\frac{3}{4}$ 을 **기약분수**로")).toBe("4분의 3 을 기약분수로");
  });

  it("혼합 계산 기호를 말로 읽는다", () => {
    expect(toSpeech("25 − 8 + 6 을 계산해 봐.")).toBe("25 빼기 8 더하기 6 을 계산해 봐.");
    expect(toSpeech("(20 + 5) × 3")).toBe("(20 더하기 5) 곱하기 3");
    expect(toSpeech("54 ÷ □ × 4 = 24")).toBe("54 나누기 네모 곱하기 4 은 24");
  });

  it("거듭제곱을 '의 몇 제곱'으로 읽는다", () => {
    expect(toSpeech("$2^3 \\times 3^{2}$")).toBe("2의 3제곱 곱하기 3의 2제곱");
  });
});

import { describe, expect, it } from "vitest";
import { toSpeech } from "@/components/ui/ListenButton";

describe("toSpeech", () => {
  it("분수 수식을 한국어 읽기로 바꾼다", () => {
    expect(toSpeech("$\\frac{3}{4}$ 을 **기약분수**로")).toBe("4분의 3 을 기약분수로");
  });
});

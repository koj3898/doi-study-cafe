import { describe, expect, it } from "vitest";
import { isKorean, pickKoreanVoice, scoreVoice, splitSentences, voiceSettings, type VoiceLike } from "@/lib/speech/voice";

const v = (name: string, lang = "ko-KR", extra: Partial<VoiceLike> = {}): VoiceLike => ({
  name,
  lang,
  voiceURI: name,
  localService: true,
  default: false,
  ...extra,
});

describe("pickKoreanVoice", () => {
  it("Edge의 Natural 음성을 가장 먼저 고른다", () => {
    const voices = [v("Microsoft Heami - Korean (Korean)"), v("Google 한국의"), v("Microsoft SunHi Online (Natural) - Korean (Korea)")];
    expect(pickKoreanVoice(voices)?.name).toBe("Microsoft SunHi Online (Natural) - Korean (Korea)");
  });

  it("아이패드에서는 기본 Yuna보다 Premium·Enhanced 음성을 고른다", () => {
    expect(pickKoreanVoice([v("Yuna"), v("Yuna (Enhanced)")])?.name).toBe("Yuna (Enhanced)");
    expect(pickKoreanVoice([v("Yuna (Enhanced)"), v("Yuna (Premium)")])?.name).toBe("Yuna (Premium)");
    expect(pickKoreanVoice([v("Yuna"), v("유나(향상됨)")])?.name).toBe("유나(향상됨)");
  });

  it("크롬에서는 구글 음성을 기본 음성보다 우선한다", () => {
    expect(pickKoreanVoice([v("Microsoft Heami - Korean (Korean)", "ko-KR", { default: true }), v("Google 한국의")])?.name).toBe("Google 한국의");
  });

  it("장난감 목소리와 다른 언어는 고르지 않는다", () => {
    expect(pickKoreanVoice([v("Grandma", "ko-KR"), v("Samantha (Premium)", "en-US")])).toBeNull();
    expect(pickKoreanVoice([v("Rocko"), v("Yuna")])?.name).toBe("Yuna");
  });

  it("점수가 같으면 목록 순서와 상관없이 늘 같은 목소리를 고른다", () => {
    const a = [v("Minsu"), v("Yuna")];
    expect(pickKoreanVoice(a)?.name).toBe("Minsu");
    expect(pickKoreanVoice([...a].reverse())?.name).toBe("Minsu");
  });

  it("목록이 비면 null", () => {
    expect(pickKoreanVoice([])).toBeNull();
  });
});

describe("isKorean / scoreVoice / voiceSettings", () => {
  it("ko, ko_KR 표기도 한국어로 본다", () => {
    expect(isKorean(v("x", "ko"))).toBe(true);
    expect(isKorean(v("x", "ko_KR"))).toBe(true);
    expect(isKorean(v("x", "kok-IN"))).toBe(false);
  });

  it("기본 음성 표시는 작은 가산점", () => {
    expect(scoreVoice(v("Yuna", "ko-KR", { default: true }))).toBeGreaterThan(scoreVoice(v("Yuna")));
    expect(scoreVoice(v("Yuna", "ko"))).toBeLessThan(scoreVoice(v("Yuna")));
  });

  it("고품질 음성은 원래 속도에 가깝게, 기본 음성은 조금 느리게", () => {
    expect(voiceSettings(v("Yuna (Premium)"))).toEqual({ rate: 0.95, pitch: 1 });
    expect(voiceSettings(v("Yuna"))).toEqual({ rate: 0.9, pitch: 1.05 });
    expect(voiceSettings(null)).toEqual({ rate: 0.9, pitch: 1.05 });
  });
});

describe("splitSentences", () => {
  it("문장 단위로 나누고 소수점은 자르지 않는다", () => {
    expect(splitSentences("0.5는 2분의 1이에요. 맞나요? 네!\n다음")).toEqual(["0.5는 2분의 1이에요.", "맞나요?", "네!", "다음"]);
  });

  it("아주 긴 문장은 띄어쓰기에서 나눈다", () => {
    const parts = splitSentences("가나 다라 마바 사아", 5);
    expect(parts).toEqual(["가나 다라", "마바 사아"]);
    expect(splitSentences("가나다라마바사", 3)).toEqual(["가나다", "라마바", "사"]);
  });

  it("빈 글은 빈 목록", () => {
    expect(splitSentences("  ")).toEqual([]);
  });
});

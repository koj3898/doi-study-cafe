import { describe, expect, it } from "vitest";
import { isKorean, pickKoreanVoice, pickVoice, resolveVoice, scoreVoice, splitSentences, voiceChoices, voiceQuality, voiceSettings, type VoiceLike } from "@/lib/speech/voice";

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

// 애플 기기는 이름에 품질 표시가 없고 내부 이름(voiceURI)에만 적는다 (T255)
const apple = (name: string, quality: "compact" | "enhanced" | "premium", lang = "en-US"): VoiceLike => ({
  name,
  lang,
  voiceURI: `com.apple.voice.${quality}.${lang}.${name}`,
  localService: true,
  default: true,
});

describe("voiceURI 로 고품질 음성 알아보기 (T255)", () => {
  it("이름이 같아도 내부 이름이 enhanced·premium 이면 고품질로 고른다", () => {
    expect(pickVoice([apple("Aaron", "compact"), apple("Aaron", "enhanced")], "en")?.voiceURI).toBe("com.apple.voice.enhanced.en-US.Aaron");
    expect(pickVoice([apple("Aaron", "enhanced"), apple("Ava", "premium")], "en")?.name).toBe("Ava");
    expect(pickKoreanVoice([apple("Yuna", "compact", "ko-KR"), apple("Yuna", "enhanced", "ko-KR")])?.voiceURI).toContain("enhanced");
  });

  it("고품질 음성(compact 아님)이 다른 이름의 기본 음성보다 앞선다", () => {
    expect(pickVoice([apple("Aaron", "compact"), apple("Samantha", "compact"), apple("Nicky", "enhanced")], "en")?.name).toBe("Nicky");
  });

  it("compact 는 표시 없는 같은 음성보다 조금 뒤", () => {
    expect(scoreVoice(apple("Aaron", "compact"), "en")).toBeLessThan(scoreVoice(v("Aaron", "en-US", { default: true }), "en"));
  });

  it("고품질은 원래 속도에 가깝게 읽는다", () => {
    expect(voiceSettings(apple("Aaron", "enhanced"), "en").rate).toBe(0.9);
    expect(voiceSettings(apple("Aaron", "compact"), "en").rate).toBe(0.85);
  });

  it("내부 이름에 장난감 목소리가 있으면 빼고, 이름이 같은 음성도 뺀다", () => {
    expect(scoreVoice({ name: "Grandpa (영어(미국))", lang: "en-US", voiceURI: "com.apple.eloquence.en-US.Grandpa", localService: true, default: true }, "en")).toBe(-1);
    expect(scoreVoice({ name: "Rocko", lang: "en-US", voiceURI: "com.apple.eloquence.en-US.Rocko", localService: true, default: true }, "en")).toBe(-1);
  });

  it("품질 표시", () => {
    expect(voiceQuality(apple("Aaron", "enhanced"))).toBe("고품질");
    expect(voiceQuality(apple("Ava", "premium"))).toBe("고품질");
    expect(voiceQuality(v("Microsoft Aria Online (Natural) - English (United States)", "en-US"))).toBe("고품질");
    expect(voiceQuality(apple("Aaron", "compact"))).toBe("기본");
    expect(voiceQuality(v("Google US English", "en-US"))).toBeNull();
  });
});

describe("voiceChoices / resolveVoice (T255)", () => {
  const voices = [apple("Aaron", "compact"), apple("Aaron", "enhanced"), apple("Aaron", "enhanced"), v("Rocko", "en-US"), apple("Yuna", "compact", "ko-KR")];

  it("고르기 목록: 언어에 맞는 것만, 좋은 순, 같은 voiceURI 는 하나", () => {
    expect(voiceChoices(voices, "en").map((x) => x.voiceURI)).toEqual(["com.apple.voice.enhanced.en-US.Aaron", "com.apple.voice.compact.en-US.Aaron"]);
    expect(voiceChoices(voices, "ko").map((x) => x.name)).toEqual(["Yuna"]);
    expect(voiceChoices([v("B", "en-US"), v("A", "en-US")], "en").map((x) => x.name)).toEqual(["A", "B"]);
  });

  it("자동이거나 선택이 없으면 가장 자연스러운 목소리", () => {
    expect(resolveVoice(voices, "en", "auto")).toEqual({ voice: voices[1], system: false });
    expect(resolveVoice(voices, "en", null).voice?.voiceURI).toContain("enhanced");
  });

  it("고른 목소리가 있으면 그 목소리", () => {
    expect(resolveVoice(voices, "en", "com.apple.voice.compact.en-US.Aaron").voice).toBe(voices[0]);
  });

  it("고른 목소리가 없거나 언어가 다르면 자동으로", () => {
    expect(resolveVoice(voices, "en", "com.apple.voice.enhanced.en-US.Zoe").voice).toBe(voices[1]);
    expect(resolveVoice(voices, "ko", "com.apple.voice.compact.en-US.Aaron").voice?.name).toBe("Yuna");
  });

  it("기기 설정 목소리는 목소리를 정하지 않는다", () => {
    expect(resolveVoice(voices, "en", "system")).toEqual({ voice: null, system: true });
  });
});

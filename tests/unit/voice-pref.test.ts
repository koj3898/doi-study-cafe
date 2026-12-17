import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { speakParts } from "@/lib/speech/speak";
import type { VoiceLike } from "@/lib/speech/voice";
import { getVoicePref, setVoicePref, subscribeVoicePref } from "@/lib/speech/voice-pref";

/** 브라우저 흉내: localStorage 와 음성 합성 (T255) */
function fakeBrowser(voices: VoiceLike[], storage: Storage | null = memoryStorage()) {
  const spoken: { text: string; lang: string; voice: VoiceLike | null; rate: number }[] = [];
  const win = Object.assign(new EventTarget(), {
    localStorage: storage,
    speechSynthesis: { getVoices: () => voices, cancel: () => {}, speak: (u: FakeUtterance) => spoken.push({ text: u.text, lang: u.lang, voice: u.voice, rate: u.rate }) },
  });
  vi.stubGlobal("window", win);
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  return spoken;
}

class FakeUtterance {
  lang = "";
  voice: VoiceLike | null = null;
  rate = 1;
  pitch = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, val) => void map.set(k, val),
  };
}

const aaron = (q: string): VoiceLike => ({ name: "Aaron", lang: "en-US", voiceURI: `com.apple.voice.${q}.en-US.Aaron`, localService: true, default: true });
const yuna: VoiceLike = { name: "Yuna", lang: "ko-KR", voiceURI: "com.apple.voice.compact.ko-KR.Yuna", localService: true, default: true };

afterEach(() => vi.unstubAllGlobals());

describe("기기별 목소리 선택 저장 (T255)", () => {
  beforeEach(() => void fakeBrowser([]));

  it("처음에는 자동, 고르면 언어별로 저장, 자동으로 되돌리면 지운다", () => {
    expect(getVoicePref("en")).toBe("auto");
    setVoicePref("en", "com.apple.voice.enhanced.en-US.Aaron");
    setVoicePref("ko", "system");
    expect(getVoicePref("en")).toBe("com.apple.voice.enhanced.en-US.Aaron");
    expect(getVoicePref("ko")).toBe("system");
    setVoicePref("en", "auto");
    expect(getVoicePref("en")).toBe("auto");
    expect(window.localStorage.getItem("doi.voice.en")).toBeNull();
  });

  it("바뀌면 구독자에게 알리고, 구독을 끊으면 알리지 않는다", () => {
    const seen = vi.fn();
    const off = subscribeVoicePref(seen);
    setVoicePref("en", "system");
    window.dispatchEvent(new Event("storage"));
    expect(seen).toHaveBeenCalledTimes(2);
    off();
    setVoicePref("en", "auto");
    expect(seen).toHaveBeenCalledTimes(2);
  });

  it("저장소를 쓸 수 없으면 자동으로 둔다", () => {
    const broken = { ...memoryStorage(), getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } } as Storage;
    fakeBrowser([], broken);
    expect(() => setVoicePref("en", "system")).not.toThrow();
    expect(getVoicePref("en")).toBe("auto");
  });

  it("브라우저 밖(서버)에서는 자동", () => {
    vi.unstubAllGlobals();
    expect(getVoicePref("ko")).toBe("auto");
    expect(() => setVoicePref("ko", "system")).not.toThrow();
  });
});

describe("speakParts 가 저장한 선택을 따른다 (T255)", () => {
  const voices = [aaron("compact"), aaron("enhanced"), yuna];

  it("선택이 없으면 자동으로 고품질 음성", () => {
    const spoken = fakeBrowser(voices);
    expect(speakParts([{ lang: "en", text: "Hi." }, { lang: "ko", text: "안녕." }])).toBe(true);
    expect(spoken.map((s) => s.voice?.voiceURI)).toEqual(["com.apple.voice.enhanced.en-US.Aaron", yuna.voiceURI]);
  });

  it("고른 목소리로 읽고, 기기 설정이면 목소리를 정하지 않고 언어만 준다", () => {
    const spoken = fakeBrowser(voices);
    setVoicePref("en", "com.apple.voice.compact.en-US.Aaron");
    setVoicePref("ko", "system");
    speakParts([{ lang: "en", text: "Hi." }, { lang: "ko", text: "안녕." }]);
    expect(spoken[0]).toMatchObject({ voice: voices[0], lang: "en-US" });
    expect(spoken[1]).toMatchObject({ voice: null, lang: "ko-KR" });
  });

  it("미리 듣기는 저장한 선택 대신 준 목소리로 읽는다", () => {
    const spoken = fakeBrowser(voices);
    setVoicePref("en", "system");
    speakParts([{ lang: "en", text: "Hi." }], { prefs: { en: "com.apple.voice.compact.en-US.Aaron" }, slow: true });
    expect(spoken[0].voice).toBe(voices[0]);
    expect(spoken[0].rate).toBeCloseTo(0.85 * 0.7);
  });

  it("읽을 조각이 없으면 아무것도 하지 않는다", () => {
    fakeBrowser(voices);
    expect(speakParts([])).toBe(false);
  });
});

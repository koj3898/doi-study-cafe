import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { START_TIMEOUT_MS, speakLocalParts, speakParts, stopSpeaking } from "@/lib/speech/speak";
import type { VoiceLike } from "@/lib/speech/voice";
import { getVoicePref, setVoicePref, subscribeVoicePref } from "@/lib/speech/voice-pref";

/** 브라우저 흉내: localStorage 와 음성 합성 (T255) */
function fakeBrowser(voices: VoiceLike[], storage: Storage | null = memoryStorage()) {
  const spoken: { text: string; lang: string; voice: VoiceLike | null; rate: number; utter: FakeUtterance }[] = [];
  const win = Object.assign(new EventTarget(), {
    localStorage: storage,
    speechSynthesis: { getVoices: () => voices, cancel: () => {}, speak: (u: FakeUtterance) => spoken.push({ text: u.text, lang: u.lang, voice: u.voice, rate: u.rate, utter: u }) },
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
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e?: { error: string }) => void) | null = null;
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

// 읽기 시작 기다리기(T258) 타이머가 다른 테스트로 넘어가지 않게 가짜 시계를 쓴다
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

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

describe("자유 글은 기기 내장 목소리로만 읽는다 (T247)", () => {
  const remote: VoiceLike = { ...aaron("enhanced"), voiceURI: "remote", localService: false };
  it("원격 목소리만 있으면 읽지 않는다", () => {
    const spoken = fakeBrowser([remote]);
    expect(speakLocalParts([{ lang: "en", text: "My private diary." }])).toBe(false);
    expect(spoken).toEqual([]);
  });
  it("기기 내장 목소리를 고르고 실패해도 기본 음성으로 재시도하지 않는다", () => {
    const local = aaron("compact");
    const spoken = fakeBrowser([remote, local]);
    expect(speakLocalParts([{ lang: "en", text: "My private diary." }])).toBe(true);
    expect(spoken[0]?.voice).toBe(local);
    spoken[0]?.utter.onerror?.({ error: "synthesis-failed" });
    expect(spoken).toHaveLength(1);
  });
});

describe("정한 목소리가 재생되지 않으면 기기 기본 목소리로 다시 읽기 (T258)", () => {
  // 목소리마다 따로 기억하므로 테스트마다 다른 목소리를 쓴다
  const voice = (n: string): VoiceLike => ({ name: n, lang: "en-US", voiceURI: `com.apple.voice.enhanced.en-US.${n}`, localService: true, default: true });

  it("오류가 나면 목소리 없이 처음부터 다시 읽고, 다음에는 바로 기본 목소리", () => {
    const spoken = fakeBrowser([voice("Ava")]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }, { lang: "en", text: "Bye." }], { onEnd });
    expect(spoken.map((x) => x.voice?.name ?? null)).toEqual(["Ava", "Ava"]);
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    expect(spoken.slice(2).map((x) => [x.text, x.voice, x.lang])).toEqual([
      ["Hi.", null, "en-US"],
      ["Bye.", null, "en-US"],
    ]);
    expect(onEnd).not.toHaveBeenCalled();
    spoken[3].utter.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);

    speakParts([{ lang: "en", text: "Again." }]);
    expect(spoken.at(-1)?.voice).toBeNull();
  });

  it("정한 시간 안에 읽기 시작하지 않으면 다시 읽는다", () => {
    const spoken = fakeBrowser([voice("Zoe")]);
    speakParts([{ lang: "en", text: "Hi." }]);
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(spoken.map((x) => x.voice?.name ?? null)).toEqual(["Zoe", null]);
  });

  it("읽기 시작했으면 다시 읽지 않고, 오류가 나도 끝으로 본다", () => {
    const spoken = fakeBrowser([voice("Evan")]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }], { onEnd });
    spoken[0].utter.onstart?.();
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    spoken[0].utter.onerror?.({ error: "audio-busy" });
    expect(spoken).toHaveLength(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("멈추기로 끊긴 것은 다시 읽지 않는다", () => {
    const spoken = fakeBrowser([voice("Nathan")]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }], { onEnd });
    spoken[0].utter.onerror?.({ error: "interrupted" });
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(spoken).toHaveLength(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
    // 끝난 뒤 늦게 온 알림은 다시 알리지 않는다
    spoken[0].utter.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("읽기 시작 전에 멈추면 기다리던 다시 읽기를 하지 않는다", () => {
    const spoken = fakeBrowser([voice("Tom")]);
    speakParts([{ lang: "en", text: "Hi." }]);
    stopSpeaking();
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(spoken).toHaveLength(1);
  });

  it("한 번 실패한 목소리도 미리 듣기로는 다시 들어 본다", () => {
    const spoken = fakeBrowser([voice("Kate")]);
    speakParts([{ lang: "en", text: "Hi." }]);
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    speakParts([{ lang: "en", text: "Hi." }], { fallback: false, prefs: { en: "com.apple.voice.enhanced.en-US.Kate" } });
    expect(spoken.at(-1)?.voice?.name).toBe("Kate");
  });

  it("다시 읽기도 한 번만: 기본 목소리도 실패하면 끝", () => {
    const spoken = fakeBrowser([voice("Joelle")]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }], { onEnd });
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    spoken[1].utter.onerror?.({ error: "synthesis-failed" });
    expect(spoken).toHaveLength(2);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("목소리 미리 듣기(fallback: false)는 다시 읽지 않는다", () => {
    const spoken = fakeBrowser([voice("Noelle")]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }], { onEnd, fallback: false });
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    expect(spoken).toHaveLength(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("목소리를 정하지 않았으면 기다리지 않는다", () => {
    const spoken = fakeBrowser([]);
    const onEnd = vi.fn();
    speakParts([{ lang: "ko", text: "안녕." }], { onEnd });
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(spoken).toHaveLength(1);
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe("다른 버튼이 읽기를 끊으면 앞 버튼에 끝났다고 알린다 (T262 Codex)", () => {
  it("영어 보기를 읽으면 듣던 문제 소리 버튼이 멈추기 모양으로 남지 않는다", () => {
    const spoken = fakeBrowser([]);
    const questionEnd = vi.fn();
    const choiceEnd = vi.fn();
    speakParts([{ lang: "en", text: "Canada" }], { onEnd: questionEnd });
    speakParts([{ lang: "en", text: "Canada" }], { onEnd: choiceEnd });
    expect(questionEnd).toHaveBeenCalledTimes(1);
    expect(choiceEnd).not.toHaveBeenCalled();
    // 끊긴 쪽의 늦은 알림은 다시 알리지 않고, 새로 읽은 쪽은 끝날 때 한 번
    spoken[0].utter.onerror?.({ error: "interrupted" });
    expect(questionEnd).toHaveBeenCalledTimes(1);
    spoken[1].utter.onend?.();
    expect(choiceEnd).toHaveBeenCalledTimes(1);
  });

  it("멈추기도 읽던 쪽에 한 번만 알린다", () => {
    const spoken = fakeBrowser([]);
    const onEnd = vi.fn();
    speakParts([{ lang: "ko", text: "안녕." }], { onEnd });
    stopSpeaking();
    spoken[0].utter.onerror?.({ error: "canceled" });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("다시 읽기(T258)로 바뀌어도 끝 알림은 한 번", () => {
    const voice: VoiceLike = { name: "Lee", lang: "en-US", voiceURI: "com.apple.voice.enhanced.en-US.Lee", localService: true, default: true };
    const spoken = fakeBrowser([voice]);
    const onEnd = vi.fn();
    speakParts([{ lang: "en", text: "Hi." }], { onEnd });
    spoken[0].utter.onerror?.({ error: "synthesis-failed" });
    expect(onEnd).not.toHaveBeenCalled();
    spoken[1].utter.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

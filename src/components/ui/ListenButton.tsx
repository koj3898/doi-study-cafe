"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { pickKoreanVoice, splitSentences, voiceSettings } from "@/lib/speech/voice";

const noopSubscribe = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;

/** 기기 목소리 목록에서 가장 자연스러운 한국어 목소리 (목록은 늦게 채워질 수 있어 매번 다시 확인) */
function bestVoice(): SpeechSynthesisVoice | null {
  return pickKoreanVoice(window.speechSynthesis.getVoices());
}

/** 수식 기호를 소리 내어 읽기 좋은 말로 바꾼다. 예: $\frac{3}{4}$ → 4분의 3 */
export function toSpeech(text: string): string {
  return text
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "$2분의 $1")
    // 거듭제곱 (T40): 2^3, 2^{10} → 2의 3제곱
    .replace(/([0-9a-z])\^\{?(\d+)\}?/g, "$1의 $2제곱")
    .replace(/[$*_`#]/g, "")
    .replace(/\\times/g, " 곱하기 ")
    .replace(/\\div/g, " 나누기 ")
    // 혼합 계산 식 (T16): 기호를 말로 읽는다
    .replace(/×/g, " 곱하기 ")
    .replace(/÷/g, " 나누기 ")
    .replace(/(\d|\)|□)\s*[−-]\s*(?=\d|\(|□)/g, "$1 빼기 ")
    .replace(/(\d|\)|□)\s*\+\s*(?=\d|\(|□)/g, "$1 더하기 ")
    // 정수와 유리수 (T41): 절댓값 |−3|, 부호 (−3), (+5)
    .replace(/\|([^|]+)\|/g, " 절댓값 $1 ")
    .replace(/(^|[\s(])[−-](?=\d)/g, "$1마이너스 ")
    .replace(/(^|[\s(])\+(?=\d)/g, "$1플러스 ")
    .replace(/\s=\s/g, " 은 ")
    .replace(/□/g, " 네모 ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 지문 듣기 버튼 (브라우저 음성 합성, 기기에서 가장 자연스러운 한국어 목소리) */
export function ListenButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, () => false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    // 크롬 등은 목소리 목록을 늦게 불러온다. 미리 불러 두어 첫 재생부터 좋은 목소리를 쓰게 한다.
    const synth = window.speechSynthesis;
    const warm = () => void synth.getVoices();
    warm();
    synth.addEventListener?.("voiceschanged", warm);
    return () => {
      synth.removeEventListener?.("voiceschanged", warm);
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const sentences = splitSentences(toSpeech(text));
    if (sentences.length === 0) return;
    const voice = bestVoice();
    const { rate, pitch } = voiceSettings(voice);
    synth.cancel();
    sentences.forEach((sentence, i) => {
      const utter = new SpeechSynthesisUtterance(sentence);
      utter.lang = voice?.lang.replace("_", "-") ?? "ko-KR";
      if (voice) utter.voice = voice;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.onerror = () => setSpeaking(false);
      if (i === sentences.length - 1) utter.onend = () => setSpeaking(false);
      synth.speak(utter);
    });
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={speaking ? "읽기 멈추기" : "소리로 듣기"}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line bg-white text-2xl active:scale-95"
    >
      <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span>
    </button>
  );
}

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;

/** 수식 기호를 소리 내어 읽기 좋은 말로 바꾼다. 예: $\frac{3}{4}$ → 4분의 3 */
export function toSpeech(text: string): string {
  return text
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "$2분의 $1")
    .replace(/[$*_`#]/g, "")
    .replace(/\\times/g, " 곱하기 ")
    .replace(/\\div/g, " 나누기 ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 지문 듣기 버튼 (브라우저 음성 합성, 한국어) */
export function ListenButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, () => false);

  useEffect(() => {
    return () => {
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
    const utter = new SpeechSynthesisUtterance(toSpeech(text));
    utter.lang = "ko-KR";
    utter.rate = 0.9;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utter);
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

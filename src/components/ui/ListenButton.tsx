"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { hasSpeech, speakParts, speechParts, stopSpeaking, type ReadMode } from "@/lib/speech/speak";
import type { Subject } from "@/lib/content/types";

const noopSubscribe = () => () => {};

/** 읽기 방식 (T200). 영어 과목 화면은 한글은 한국어·영어는 영어 목소리로 읽는다. 기본은 한국어 */
const ReadModeContext = createContext<ReadMode>("ko");

/** 과목에 맞는 읽기 방식을 아래 듣기 버튼들에 알려 준다 (영어 → 섞어 읽기) */
export function ReadModeProvider({ subject, children }: { subject: Subject | undefined; children: ReactNode }) {
  return <ReadModeContext.Provider value={subject === "english" ? "mixed" : "ko"}>{children}</ReadModeContext.Provider>;
}

export const useReadMode = () => useContext(ReadModeContext);

/** 목소리 목록을 미리 불러 둔다 (크롬 등은 늦게 채운다). 화면을 떠나면 읽기를 멈춘다 */
export function useWarmVoices() {
  useEffect(() => {
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    const warm = () => void synth.getVoices();
    warm();
    synth.addEventListener?.("voiceschanged", warm);
    return () => {
      synth.removeEventListener?.("voiceschanged", warm);
      stopSpeaking();
    };
  }, []);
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
    .replace(/(\d|\)|[□○△▲▽▼◇●◎☆★♡♥])\s*[−-]\s*(?=\d|\(|[□○△▲▽▼◇●◎☆★♡♥])/g, "$1 빼기 ")
    .replace(/(\d|\)|[□○△▲▽▼◇●◎☆★♡♥])\s*\+\s*(?=\d|\(|[□○△▲▽▼◇●◎☆★♡♥])/g, "$1 더하기 ")
    // 정수와 유리수 (T41): 절댓값 |−3|, 부호 (−3), (+5)
    .replace(/\|([^|]+)\|/g, " 절댓값 $1 ")
    .replace(/(^|[\s(])[−-](?=\d)/g, "$1마이너스 ")
    .replace(/(^|[\s(])\+(?=\d)/g, "$1플러스 ")
    .replace(/\s=\s/g, " 은 ")
    .replace(/□/g, " 네모 ")
    // 도형 점 이름의 프라임 (B′, CB′) (T262)
    .replace(/′/g, " 프라임 ")
    // 수식의 빈칸 모양 (T262): 기호 그대로 두면 기기마다 읽기가 달라 이름으로 읽는다. △ABC 는 삼각형
    .replace(/[△▲](?=[A-Z]{3})/g, " 삼각형 ")
    .replace(/[△▲▽▼]/g, " 세모 ")
    .replace(/[◇◆]/g, " 마름모 ")
    .replace(/●/g, " 까만 동그라미 ")
    .replace(/○/g, " 동그라미 ")
    .replace(/◎/g, " 겹동그라미 ")
    .replace(/[☆★]/g, " 별 ")
    .replace(/[♡♥]/g, " 하트 ")
    .replace(/[♤♠]/g, " 스페이드 ")
    .replace(/[♧♣]/g, " 클로버 ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 지문 듣기 버튼 (브라우저 음성 합성, 기기에서 가장 자연스러운 목소리).
 * lang 을 주지 않으면 화면의 읽기 방식(ReadModeProvider)을 따른다: 보통은 한국어, 영어 과목은 섞어 읽기 (T200)
 */
export function ListenButton({ text, lang }: { text: string; lang?: ReadMode }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, () => false);
  const contextMode = useReadMode();
  useWarmVoices();

  if (!supported) return null;

  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (speakParts(speechParts(text, lang ?? contextMode, toSpeech), { onEnd: () => setSpeaking(false) })) setSpeaking(true);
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

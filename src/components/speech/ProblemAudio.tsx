"use client";

import { useState, useSyncExternalStore } from "react";
import { useWarmVoices } from "@/components/ui/ListenButton";
import { hasSpeech, speakParts, speechParts, stopSpeaking } from "@/lib/speech/speak";

const noopSubscribe = () => () => {};
const keepKorean = (t: string) => t;

/**
 * 영어 문장 듣기 버튼 두 개: 보통 속도와 천천히 (T200).
 * hidden 이면 글자를 보여 주지 않는다(듣기 문제). 글자를 보여 줄 때는 버튼 아래에 문장을 쓴다.
 */
export function EnglishAudio({ text, hidden = false, label }: { text: string; hidden?: boolean; label?: string }) {
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, () => false);
  useWarmVoices();

  const play = (speed: "normal" | "slow") => {
    if (playing === speed) {
      stopSpeaking();
      setPlaying(null);
      return;
    }
    if (speakParts(speechParts(text, "en", keepKorean), { slow: speed === "slow", onEnd: () => setPlaying(null) })) setPlaying(speed);
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-brand bg-retry-soft p-4" data-testid="english-audio">
      {label && <p className="text-lg font-semibold">{label}</p>}
      {supported ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => play("normal")}
            aria-label={playing === "normal" ? "듣기 멈추기" : "영어 문장 듣기"}
            className="flex h-16 min-w-40 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-2xl font-bold text-white active:scale-95"
          >
            <span aria-hidden="true">{playing === "normal" ? "⏹" : "🔊"}</span> 듣기
          </button>
          <button
            type="button"
            onClick={() => play("slow")}
            aria-label={playing === "slow" ? "듣기 멈추기" : "천천히 듣기"}
            className="flex h-16 min-w-40 items-center justify-center gap-2 rounded-2xl border-2 border-brand bg-white px-6 text-2xl font-bold active:scale-95"
          >
            <span aria-hidden="true">{playing === "slow" ? "⏹" : "🐢"}</span> 천천히
          </button>
        </div>
      ) : (
        <p className="text-lg text-ink-soft">이 기기에서는 소리를 낼 수 없어요. 아래 문장을 소리 내어 읽어 봐.</p>
      )}
      {(!hidden || !supported) && <p className="text-2xl font-semibold" lang="en">{text}</p>}
    </div>
  );
}

/** 문제의 영어 듣기 칸 (T200): problem.audio 가 있을 때만. 글자는 숨긴다 */
export function ProblemAudio({ audio }: { audio?: string }) {
  if (!audio) return null;
  return <EnglishAudio text={audio} hidden label="🎧 잘 듣고 답해 봐" />;
}

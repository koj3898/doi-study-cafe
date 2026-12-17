"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EnglishAudio } from "@/components/speech/ProblemAudio";
import type { Response } from "@/lib/engine/grade";

const noopSubscribe = () => () => {};
const canRecord = () => typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

/** 한 번 녹음할 수 있는 가장 긴 시간 */
const MAX_RECORD_MS = 10_000;

/**
 * 따라 말하기 (T200): 원어민 목소리 듣기 → 녹음 → 내 목소리 듣기 → 느낌 고르기.
 * 녹음은 이 화면의 메모리에만 있고, 화면을 떠나면 지운다. 저장·전송하지 않는다 (AGENTS.md 6절).
 * 마이크가 없거나 허락하지 않으면 "소리 내어 따라 말했어요" 버튼으로 대신한다.
 */
export function SpeakAnswer({ text, disabled, onChange }: { text: string; disabled: boolean; onChange: (r: Response) => void }) {
  const recordable = useSyncExternalStore(noopSubscribe, canRecord, () => false);
  const [micBlocked, setMicBlocked] = useState(false);
  const [recording, setRecording] = useState(false);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [rating, setRating] = useState<"same" | "again" | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  // 마이크 허락을 기다리는 중이면 다시 눌러도 녹음기를 하나 더 만들지 않는다
  const acquiring = useRef(false);
  const [waitingMic, setWaitingMic] = useState(false);

  // 화면을 떠나면 녹음을 멈추고 녹음 조각을 지운다
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);
  useEffect(() => () => void (clipUrl && URL.revokeObjectURL(clipUrl)), [clipUrl]);

  const report = (nextTries: number, nextRating: "same" | "again" | null) => onChange({ kind: "speak", tries: nextTries, rating: nextRating });

  const addTry = () => {
    const next = tries + 1;
    setTries(next);
    setRating(null);
    report(next, null);
  };

  const start = async () => {
    if (acquiring.current || recorder.current?.state === "recording") return;
    acquiring.current = true;
    setWaitingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 마이크 허락을 기다리는 사이 화면을 떠났으면 바로 마이크를 끄고 녹음하지 않는다
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!mounted.current) return;
        setClipUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })));
        setRecording(false);
        addTry();
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
      timer.current = setTimeout(() => rec.state === "recording" && rec.stop(), MAX_RECORD_MS);
    } catch {
      if (mounted.current) setMicBlocked(true);
    } finally {
      acquiring.current = false;
      if (mounted.current) setWaitingMic(false);
    }
  };

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  const choose = (r: "same" | "again") => {
    setRating(r);
    report(tries, r);
  };

  const useMic = recordable && !micBlocked;

  return (
    <div className="flex flex-col gap-4" data-testid="speak-answer">
      <EnglishAudio text={text} label="① 먼저 잘 들어 봐" />
      <div className="flex flex-col gap-3">
        <p className="text-lg font-semibold">② 따라 말해 봐</p>
        {useMic ? (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={disabled || waitingMic}
              onClick={recording ? stop : start}
              aria-label={recording ? "녹음 멈추기" : "녹음하기"}
              className="flex h-16 min-w-40 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-2xl font-bold text-white active:scale-95"
            >
              <span aria-hidden="true">{recording ? "⏹" : "🎙️"}</span> {recording ? "멈추기" : "녹음하기"}
            </button>
            {clipUrl && !recording && (
              <button
                type="button"
                onClick={() => void new Audio(clipUrl).play()}
                aria-label="내 목소리 듣기"
                className="flex h-16 min-w-40 items-center justify-center gap-2 rounded-2xl border-2 border-brand bg-white px-6 text-2xl font-bold active:scale-95"
              >
                <span aria-hidden="true">▶️</span> 내 목소리
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={addTry}
            className="flex h-16 w-fit items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-2xl font-bold text-white active:scale-95"
          >
            <span aria-hidden="true">🗣️</span> 소리 내어 따라 말했어요
          </button>
        )}
        <p className="text-lg text-ink-soft">🔒 녹음은 이 기기에서만 들어 보고, 어디에도 저장하지 않아요.</p>
      </div>
      {tries > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-lg font-semibold">③ 원어민 목소리와 비교하면 어땠어?</p>
          <div className="flex flex-wrap gap-3" role="group" aria-label="느낌 고르기">
            {(
              [
                ["same", "😊", "비슷했어요"],
                ["again", "🔁", "한 번 더 연습할래요"],
              ] as const
            ).map(([key, icon, label]) => (
              <button
                key={key}
                type="button"
                disabled={disabled}
                aria-pressed={rating === key}
                onClick={() => choose(key)}
                className={`flex min-h-14 items-center gap-2 rounded-2xl border-2 px-5 text-xl font-semibold ${rating === key ? "border-brand bg-retry-soft" : "border-line bg-white"}`}
              >
                <span aria-hidden="true">{icon}</span> {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 브라우저 음성 합성으로 글을 읽는다 (T200: 한국어·영어·섞인 글).
 * 화면 컴포넌트(ListenButton, 영어 듣기 문제, 따라 말하기)가 함께 쓴다. 브라우저에서만 부른다.
 */
import { pickVoice, SLOW_FACTOR, splitByLanguage, splitSentences, voiceSettings, type SpeechLang } from "./voice";

/** ko: 한국어로 읽기(지금까지 방식), en: 모두 영어로, mixed: 한글은 한국어·영어는 영어 목소리로 (영어 과목) */
export type ReadMode = SpeechLang | "mixed";

/** 영어 문장에서 마크다운 기호만 뺀다 (수식 읽기 바꾸기는 한국어에만) */
export const toEnglishSpeech = (text: string) => text.replace(/[*_`#$]/g, "").replace(/\s+/g, " ").trim();

/** 읽을 조각: 언어별로 나눈 뒤 문장 단위로 자른다 */
export function speechParts(text: string, mode: ReadMode, koSpeech: (t: string) => string): { lang: SpeechLang; text: string }[] {
  const segments = mode === "mixed" ? splitByLanguage(text) : [{ lang: mode, text }];
  return segments.flatMap((seg) => splitSentences(seg.lang === "en" ? toEnglishSpeech(seg.text) : koSpeech(seg.text)).map((t) => ({ lang: seg.lang, text: t })));
}

export const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function stopSpeaking() {
  if (hasSpeech()) window.speechSynthesis.cancel();
}

/** 조각을 차례로 읽는다. slow 면 0.7배 속도 (영어 "천천히" 버튼). 끝나거나 오류가 나면 onEnd */
export function speakParts(parts: { lang: SpeechLang; text: string }[], opts: { slow?: boolean; onEnd?: () => void } = {}) {
  if (!hasSpeech() || parts.length === 0) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const chosen = { ko: pickVoice(voices, "ko"), en: pickVoice(voices, "en") };
  synth.cancel();
  parts.forEach((part, i) => {
    const voice = chosen[part.lang];
    const { rate, pitch } = voiceSettings(voice, part.lang);
    const utter = new SpeechSynthesisUtterance(part.text);
    utter.lang = voice?.lang.replace("_", "-") ?? (part.lang === "en" ? "en-US" : "ko-KR");
    if (voice) utter.voice = voice;
    utter.rate = opts.slow ? rate * SLOW_FACTOR : rate;
    utter.pitch = pitch;
    utter.onerror = () => opts.onEnd?.();
    if (i === parts.length - 1) utter.onend = () => opts.onEnd?.();
    synth.speak(utter);
  });
  return true;
}

/**
 * 브라우저 음성 합성으로 글을 읽는다 (T200: 한국어·영어·섞인 글).
 * 화면 컴포넌트(ListenButton, 영어 듣기 문제, 따라 말하기)가 함께 쓴다. 브라우저에서만 부른다.
 */
import { resolveVoice, SLOW_FACTOR, splitByLanguage, splitSentences, voiceSettings, type SpeechLang, type VoicePref } from "./voice";
import { getVoicePref } from "./voice-pref";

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

/** 지금 읽는 차례. 새로 읽거나 멈추면 앞 차례의 알림(끝남·오류·다시 읽기 기다림)은 무시한다 (T258) */
let currentRun = 0;

export function stopSpeaking() {
  // 읽기 시작 전에 멈춰도, 기다리던 다시 읽기가 나중에 소리를 내지 않게 차례를 넘긴다 (T258 Codex)
  currentRun++;
  if (hasSpeech()) window.speechSynthesis.cancel();
}

/** 이 화면에서 재생이 시작되지 않은 목소리 (voiceURI). 다음부터는 바로 기기 기본 목소리로 읽는다 (T258) */
const silentVoices = new Set<string>();

/** 목소리를 정해 읽기 시작을 기다리는 시간. 넘으면 그 목소리를 빼고 다시 읽는다 (T258) */
export const START_TIMEOUT_MS = 3000;

/**
 * 조각을 차례로 읽는다. slow 면 0.7배 속도 (영어 "천천히" 버튼). 끝나거나 오류가 나면 onEnd.
 * prefs 를 주면 저장한 선택 대신 그 목소리로 읽는다 (목소리 고르기 화면의 미리 듣기, T255).
 * 아이패드 등은 목록에 있는 목소리도 재생하지 못할 때가 있다. 정한 목소리가 오류를 내거나 읽기 시작하지 않으면
 * 목소리를 빼고(언어만 알려) 한 번 다시 읽는다 (T258). fallback: false 면 다시 읽지 않는다 (목소리 미리 듣기)
 */
export function speakParts(
  parts: { lang: SpeechLang; text: string }[],
  opts: { slow?: boolean; onEnd?: () => void; prefs?: Partial<Record<SpeechLang, VoicePref>>; fallback?: boolean } = {},
) {
  if (!hasSpeech() || parts.length === 0) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  // 기기에 저장한 선택(T255)이 있으면 그 목소리, 없으면 자동으로 가장 자연스러운 목소리
  const pref = (lang: SpeechLang) => opts.prefs?.[lang] ?? getVoicePref(lang);
  // 미리 듣기(fallback: false)는 고른 목소리를 그대로 들려준다. 한 번 실패한 목소리도 다시 들어 볼 수 있게 (T258 Codex)
  const usable = (v: SpeechSynthesisVoice | null) => (v && (opts.fallback === false || !silentVoices.has(v.voiceURI)) ? v : null);
  const chosen = { ko: usable(resolveVoice(voices, "ko", pref("ko")).voice), en: usable(resolveVoice(voices, "en", pref("en")).voice) };
  synth.cancel();
  run(synth, parts, chosen, opts, opts.fallback !== false);
  return true;
}

function run(
  synth: SpeechSynthesis,
  parts: { lang: SpeechLang; text: string }[],
  chosen: Record<SpeechLang, SpeechSynthesisVoice | null>,
  opts: { slow?: boolean; onEnd?: () => void },
  canRetry: boolean,
) {
  const id = ++currentRun;
  let started = false;
  let finished = false;
  const usedVoices = [...new Set(parts.map((p) => chosen[p.lang]).filter((v): v is SpeechSynthesisVoice => v !== null))];
  const end = () => {
    if (id !== currentRun || finished) return;
    finished = true;
    opts.onEnd?.();
  };
  // 정한 목소리로 읽지 못했으면: 그 목소리를 기억해 두고, 목소리 없이 처음부터 다시 읽는다
  const retry = () => {
    if (id !== currentRun || finished) return;
    if (!canRetry || usedVoices.length === 0) return end();
    finished = true;
    usedVoices.forEach((v) => silentVoices.add(v.voiceURI));
    synth.cancel();
    run(synth, parts, { ko: null, en: null }, opts, false);
  };
  parts.forEach((part, i) => {
    const voice = chosen[part.lang];
    const { rate, pitch } = voiceSettings(voice, part.lang);
    const utter = new SpeechSynthesisUtterance(part.text);
    utter.lang = voice?.lang.replace("_", "-") ?? (part.lang === "en" ? "en-US" : "ko-KR");
    if (voice) utter.voice = voice;
    utter.rate = opts.slow ? rate * SLOW_FACTOR : rate;
    utter.pitch = pitch;
    utter.onstart = () => {
      started = true;
    };
    // 멈추기 버튼·새 읽기로 끊긴 것은 오류가 아니다
    utter.onerror = (e) => (e?.error === "canceled" || e?.error === "interrupted" || started ? end() : retry());
    if (i === parts.length - 1) utter.onend = end;
    synth.speak(utter);
  });
  if (canRetry && usedVoices.length > 0) {
    setTimeout(() => {
      if (!started) retry();
    }, START_TIMEOUT_MS);
  }
}

/**
 * 브라우저 음성 합성으로 글을 읽는다 (T200: 한국어·영어·섞인 글).
 * 화면 컴포넌트(ListenButton, 영어 듣기 문제, 따라 말하기)가 함께 쓴다. 브라우저에서만 부른다.
 */
import { pickVoice, resolveVoice, SLOW_FACTOR, splitByLanguage, splitSentences, voiceSettings, type SpeechLang, type VoicePref } from "./voice";
import { getVoicePref } from "./voice-pref";

/** ko: 한국어로 읽기(지금까지 방식), en: 모두 영어로, mixed: 한글은 한국어·영어는 영어 목소리로 (영어 과목) */
export type ReadMode = SpeechLang | "mixed";

/**
 * 강세 표시를 한 단어를 보통 단어로 (T262). 화면에는 음절을 하이픈으로 나누고 센 음절을 대문자로 쓰지만
 * (Ko-RE-a, CA-na-da, A-MER-i-ca, fif-TEEN), 그대로 읽히면 영어 목소리가 글자나 조각을 따로 읽는다.
 * 대문자 두 글자 이상인 조각과 소문자가 든 조각이 함께 있을 때만 강세 표시로 본다.
 * T-shirt, forty-five, self-check, CD-ROM 같은 낱말은 그대로 둔다.
 */
export function joinStressSyllables(text: string): string {
  const joined = text.replace(/(?<![A-Za-z'-])[A-Za-z]+(?:-[A-Za-z]+)+(?![A-Za-z'])/g, (word) => {
    const parts = word.split("-");
    const stressed = parts.some((p) => p.length >= 2 && p === p.toUpperCase()) && parts.some((p) => /[a-z]/.test(p));
    return stressed ? normalCase(parts.join(""), /^[A-Z]/.test(word)) : word;
  });
  // 하이픈 없이 강세만 대문자로 쓴 단어 (baNAna, CAnada). 모두 대문자인 TV·USA 와 TVs 같은 복수는 그대로
  return joined.replace(/(?<![A-Za-z])[A-Za-z]*[A-Z]{2,}[A-Za-z]*(?![A-Za-z])/g, (word) =>
    /[a-z]/.test(word) && !/^[A-Z]{2,}s$/.test(word) ? normalCase(word, /^[A-Z]/.test(word)) : word,
  );
}

const normalCase = (word: string, capital: boolean) => {
  const lower = word.toLowerCase();
  return capital ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
};

/** 영어 문장에서 마크다운 기호를 빼고, 강세 표시 단어를 합치고, 따로 떨어진 줄표는 쉼으로 읽는다 (수식 읽기 바꾸기는 한국어에만) */
export const toEnglishSpeech = (text: string) =>
  joinStressSyllables(text.replace(/[*_`#$]/g, "").replace(SHAPES, " "))
    .replace(/\s+[-–—]+\s+/g, ", ")
    .replace(/(^|\s)[-–—]+(?=\s|$)/g, "$1")
    // 영어 글자 앞에 떨어져 붙은 하이픈 (손뼉 표시를 뺀 Ko- -a 의 -a). 영어 조각에는 수식이 없다
    .replace(/(^|\s)-+(?=[A-Za-z])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** 그림 문자(이모지)와 그 꾸밈 글자, 국기 */
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0E\uFE0F\u200D\u20E3]/gu;
/** 따옴표·괄호 따옴표 (영어의 I'm 같은 줄임표는 아래에서 따로 지킨다) */
const QUOTES = /[“”„‟"«»「」『』〈〉《》‘’‚‛]/g;
/** 화살표와 꾸밈 기호. 수식의 빈칸 모양(□ ○ △ ◇ ● ☆ ♡ 등)은 여기 넣지 않는다: 한국어는 이름으로 읽고(toSpeech), 영어는 뺀다 */
const MARKS = /[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2BFF※♪♫♬✓✔✗✘•■◆▶▷◀◁►◄]/gu;
/** 수식의 빈칸 모양 (영어 읽기에서는 뺀다) */
export const SHAPES = /[□○△▲▽▼◇●◎☆★♡♥♤♠♧♣]/gu;

/**
 * 작은따옴표 가운데 도형 점 이름의 프라임 (B', CB') 만 ′ 로 바꾼다 (Codex 지적). 대문자 1~3자 바로 뒤에 붙고
 * 뒤에 영어가 오지 않으며, 앞에서 연 작은따옴표가 닫히지 않은 채가 아니어야 한다 ('A는 B' 의 끝은 닫는 따옴표).
 * 줄임표(I'm)와 따옴표는 그대로 두고, 따옴표는 뒤에서 뺀다.
 */
function markPrimes(text: string): string {
  let open = false;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch !== "'" && ch !== "‘" && ch !== "’") {
      out += ch;
      continue;
    }
    if (ch === "’") {
      // 굽은 닫는 따옴표 (단어 사이의 줄임표는 앞에서 ' 로 바꿨다)
      open = false;
      out += ch;
      continue;
    }
    const before = text[i - 1] ?? " ";
    const after = text[i + 1] ?? " ";
    const letter = /[A-Za-z]/;
    if (letter.test(before) && letter.test(after)) out += ch; // 줄임표
    else if (ch === "'" && !open && !letter.test(after) && /(?<![A-Za-z])[A-Z]{1,3}$/.test(text.slice(Math.max(0, i - 4), i))) out += "′";
    else {
      if (!open && !/\s/.test(after)) open = true; // 여는 따옴표
      else if (open) open = false; // 닫는 따옴표
      out += ch;
    }
  }
  return out;
}

/**
 * 읽지 않을 기호를 뺀다 (T262): 이모지, 따옴표, 화살표, 별표 같은 꾸밈 기호.
 * 목록 앞의 "- " 표시와 영어 앞뒤에 붙은 하이픈(-teen, fif-)도 뺀다. 가운뎃점(·)은 쉬어 읽게 띄어 쓴다.
 * 단어 사이의 줄임표(I'm, don't)와 도형 점 이름의 프라임(B')은 남긴다.
 */
export function stripSymbols(text: string): string {
  return text
    .replace(/(?<=[A-Za-z])[’‘](?=[A-Za-z])/g, "'")
    .replace(/[^\n]+/g, markPrimes)
    .replace(/^[ \t]*[-*•][ \t]+/gm, "")
    .replace(EMOJI, " ")
    .replace(QUOTES, " ")
    .replace(/(?<![A-Za-z])'|'(?![A-Za-z])/g, " ")
    .replace(MARKS, " ")
    .replace(/·/g, " ")
    .replace(/[^$]+|\$[^$]*\$?/g, (chunk) => (chunk.startsWith("$") ? chunk : dropAffixHyphens(chunk)))
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();
}

/**
 * 영어 앞뒤에 붙은 하이픈 (접미사 -teen, 접두사 fif-, 손뼉 표시를 뺀 Ko- -a) 은 읽지 않는다.
 * 두 글자 이상 영어에 붙은 것만 뺀다: 수식의 -x, a-b 는 빼기·음수 기호로 남긴다 ($ 수식 안은 부르지 않는다)
 */
const dropAffixHyphens = (text: string) =>
  text.replace(/(^|[\s(,])-+(?=[A-Za-z]{2})/gm, "$1").replace(/(?<=[A-Za-z]{2})-+(?=$|[\s,.!?)\uAC00-\uD7A3])/gm, "");

/** 읽을 조각: 기호를 빼고, 언어별로 나눈 뒤 문장 단위로 자른다 */
export function speechParts(text: string, mode: ReadMode, koSpeech: (t: string) => string): { lang: SpeechLang; text: string }[] {
  const clean = stripSymbols(text);
  const segments = mode === "mixed" ? splitByLanguage(clean) : [{ lang: mode, text: clean }];
  return segments.flatMap((seg) => splitSentences(seg.lang === "en" ? toEnglishSpeech(seg.text) : koSpeech(seg.text)).map((t) => ({ lang: seg.lang, text: t })));
}

/**
 * 영어 보기를 골랐을 때 읽어 줄 말 (T262). 한글이 든 보기, 영어가 없는 보기는 읽지 않는다(null).
 * 보기가 한 단어를 나눈 음절 조각(Ca·na·da)이고 이어 붙이면 듣기 문장의 단어가 되면, 조각 대신 그 단어를 읽는다
 * (조각만 따로 읽으면 이상한 소리가 나고 강세도 달라진다).
 */
export function choiceSpeech(option: string, options: readonly string[], audio?: string): string | null {
  if (/[\uAC00-\uD7A3\u3131-\u318E]/.test(option) || !/[A-Za-z]/.test(option)) return null;
  // 강세 자리만 다르게 쓴 보기들 (DOC-tor, doc-TOR, DOC-TOR): 모두 같은 단어이므로 그 단어로 읽는다.
  // 모두 대문자인 DOC-TOR 는 강세 표시로 알아보지 못해 글자로 읽힐 수 있어서 (T262 후속)
  const letters = (o: string) => o.replace(/-/g, "").toLowerCase();
  if (option.includes("-") && /^[A-Za-z-]+$/.test(option) && options.length >= 2 && options.every((o) => /^[A-Za-z-]+$/.test(o) && letters(o) === letters(option))) {
    const word = audio?.match(/[A-Za-z]+/g)?.find((w) => w.toLowerCase() === letters(option));
    return word ?? letters(option);
  }
  if (audio && options.length >= 2 && options.every((o) => /^[A-Za-z]{1,4}$/.test(o.trim()))) {
    const whole = options.map((o) => o.trim()).join("").toLowerCase();
    const word = audio.match(/[A-Za-z]+/g)?.find((w) => w.toLowerCase() === whole);
    if (word) return word;
  }
  return option;
}

export const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** 지금 읽는 차례. 새로 읽거나 멈추면 앞 차례의 알림(끝남·오류·다시 읽기 기다림)은 무시한다 (T258) */
let currentRun = 0;

/**
 * 지금 읽는 쪽의 끝 알림 (T262 Codex). 다른 버튼이 새로 읽거나 멈추면 앞 차례의 끝 알림은 무시되므로,
 * 끊기는 쪽(듣기 버튼이 멈추기 모양으로 남지 않게)에 먼저 끝났다고 알린다.
 */
let activeEnd: (() => void) | null = null;

function interruptActive() {
  const prev = activeEnd;
  activeEnd = null;
  prev?.();
}

export function stopSpeaking() {
  // 읽기 시작 전에 멈춰도, 기다리던 다시 읽기가 나중에 소리를 내지 않게 차례를 넘긴다 (T258 Codex)
  currentRun++;
  interruptActive();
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
  // 다른 버튼이 읽던 것을 끊으면 그 버튼에 끝났다고 알린다. 이번 끝 알림은 한 번만 (다시 읽기를 해도)
  interruptActive();
  let notified = false;
  const notify = () => {
    if (notified) return;
    notified = true;
    if (activeEnd === notify) activeEnd = null;
    opts.onEnd?.();
  };
  activeEnd = notify;
  synth.cancel();
  run(synth, parts, chosen, { ...opts, onEnd: notify }, opts.fallback !== false);
  return true;
}

/**
 * 아이가 직접 쓴 글처럼 외부 전송을 금지한 문장을 기기 내장 음성으로만 읽는다 (T247).
 * localService=true인 목소리가 모든 언어에 있을 때만 시작하며, 오류·무응답 때 시스템 기본 음성으로 재시도하지 않는다.
 */
export function speakLocalParts(parts: { lang: SpeechLang; text: string }[], opts: { onEnd?: () => void } = {}) {
  if (!hasSpeech() || parts.length === 0) return false;
  const synth = window.speechSynthesis;
  const local = synth.getVoices().filter((voice) => voice.localService);
  const choose = (lang: SpeechLang) => {
    const pref = getVoicePref(lang);
    if (pref !== "auto" && pref !== "system") {
      const selected = local.find((voice) => voice.voiceURI === pref && pickVoice([voice], lang) === voice);
      if (selected) return selected;
    }
    return pickVoice(local, lang);
  };
  const chosen = { ko: choose("ko"), en: choose("en") };
  if (parts.some((part) => chosen[part.lang] === null)) return false;

  interruptActive();
  let notified = false;
  const notify = () => {
    if (notified) return;
    notified = true;
    if (activeEnd === notify) activeEnd = null;
    opts.onEnd?.();
  };
  activeEnd = notify;
  synth.cancel();
  run(synth, parts, chosen, { onEnd: notify }, false);
  return true;
}

export function hasLocalVoice(lang: SpeechLang): boolean {
  return hasSpeech() && pickVoice(window.speechSynthesis.getVoices().filter((voice) => voice.localService), lang) !== null;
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

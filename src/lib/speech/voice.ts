/**
 * 기기에 깔린 음성 가운데 가장 자연스러운 한국어 목소리를 고른다.
 * 브라우저 음성 합성(SpeechSynthesis)은 기기마다 목소리 목록이 달라서,
 * 이름과 내부 이름(voiceURI)에 붙은 표시(Natural, Premium, Enhanced 등)로 품질을 추정해 점수를 매긴다.
 * 애플 기기는 이름에 "(고품질)" 표시 없이 내부 이름에만 품질을 적는다
 * (예: com.apple.voice.enhanced.en-US.Aaron, com.apple.voice.compact.en-US.Aaron) (T255).
 */

/** 목소리 고르기에 필요한 SpeechSynthesisVoice의 일부 */
export interface VoiceLike {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
  default: boolean;
}

/** 애플 기기의 장난감 목소리(효과음 성격). 학습 지문 읽기에 맞지 않아 뺀다. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|good news|grandma|grandpa|jester|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;

/** 읽기 언어 (T200 영어 추가) */
export type SpeechLang = "ko" | "en";

/** 한국어 목소리인지 (ko, ko-KR, ko_KR 모두 허용) */
export function isKorean(voice: VoiceLike): boolean {
  return /^ko([-_]|$)/i.test(voice.lang);
}

/** 영어 목소리인지 (en, en-US, en_GB 모두 허용) (T200) */
export function isEnglish(voice: VoiceLike): boolean {
  return /^en([-_]|$)/i.test(voice.lang);
}

/** 자연스러움 점수. 높을수록 사람 목소리에 가깝다고 본다. 음수면 쓰지 않는다. lang 은 고를 언어 (기본 한국어) */
export function scoreVoice(voice: VoiceLike, lang: SpeechLang = "ko"): number {
  if (lang === "en" ? !isEnglish(voice) : !isKorean(voice)) return -1;
  // 이름과 내부 이름을 함께 본다 (T255). 크롬·엣지는 둘이 같고, 애플은 품질을 내부 이름에만 적는다
  const name = `${voice.name} ${voice.voiceURI}`;
  if (NOVELTY.test(name)) return -1;

  let score = 10;
  // 애플의 가장 작은 기본 음성(compact)은 같은 이름의 고품질 음성보다 뒤로
  if (/\bcompact\b/i.test(name)) score -= 2;
  // Edge·Windows의 신경망 음성 (예: Microsoft SunHi Online (Natural))
  if (/natural|neural/i.test(name)) score += 100;
  // 애플 기기의 고품질 음성 (예: Yuna (Premium), Yuna (향상됨))
  if (/premium|프리미엄/i.test(name)) score += 90;
  if (/enhanced|향상|고품질/i.test(name)) score += 80;
  // 크롬의 구글 음성 (예: Google 한국의)
  if (/google/i.test(name)) score += 60;
  // 예전 윈도우 기본 음성은 기계음이 강하다
  if (/microsoft/i.test(name) && !/natural|neural|online/i.test(name)) score -= 5;
  // 표준 표기 ko-KR을 조금 우대. 영어는 교과서 듣기와 같은 미국 영어(en-US)를 먼저, 다음 영국 영어
  if (lang === "ko" && /^ko-KR$/i.test(voice.lang)) score += 2;
  if (lang === "en" && /^en[-_]US$/i.test(voice.lang)) score += 3;
  if (lang === "en" && /^en[-_]GB$/i.test(voice.lang)) score += 2;
  if (voice.default) score += 1;
  return score;
}

/**
 * 가장 자연스러운 한국어 목소리를 고른다. 없으면 null(브라우저 기본 한국어에 맡김).
 * 점수가 같으면 이름순으로 골라, 같은 기기에서는 늘 같은 목소리가 나온다.
 */
export function pickKoreanVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  return pickVoice(voices, "ko");
}

/** 언어에 맞는 가장 자연스러운 목소리 (T200). 없으면 null */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: SpeechLang): V | null {
  let best: V | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v, lang);
    if (s < 0) continue;
    if (s > bestScore || (s === bestScore && best !== null && v.name.localeCompare(best.name) < 0)) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

/** 기기에 저장한 목소리 선택 (T255). auto: 사이트가 고름(기본), system: 기기 설정 목소리에 맡김, 그 밖: 고른 목소리의 voiceURI */
export type VoicePref = "auto" | "system" | (string & {});

/**
 * 저장한 선택에 맞는 목소리. system 이면 voice 를 정하지 않고 언어만 알려 기기가 고르게 한다.
 * 고른 목소리가 이 기기 목록에 없으면(지워졌거나 다른 기기) 자동으로 고른다.
 */
export function resolveVoice<V extends VoiceLike>(voices: readonly V[], lang: SpeechLang, pref: VoicePref | null): { voice: V | null; system: boolean } {
  if (pref === "system") return { voice: null, system: true };
  if (pref && pref !== "auto") {
    const found = voices.find((v) => v.voiceURI === pref && (lang === "en" ? isEnglish(v) : isKorean(v)));
    if (found) return { voice: found, system: false };
  }
  return { voice: pickVoice(voices, lang), system: false };
}

/** 고르기 목록에 붙일 품질 표시 (T255). 표시가 없으면 null */
export function voiceQuality(voice: VoiceLike): "고품질" | "기본" | null {
  const text = `${voice.name} ${voice.voiceURI}`;
  if (/premium|프리미엄|enhanced|향상|고품질|natural|neural/i.test(text)) return "고품질";
  if (/\bcompact\b/i.test(text)) return "기본";
  return null;
}

/** 고르기 목록: 언어에 맞는 목소리를 자연스러운 순으로 (장난감 목소리 제외, 같은 voiceURI 는 하나만) */
export function voiceChoices<V extends VoiceLike>(voices: readonly V[], lang: SpeechLang): V[] {
  const seen = new Set<string>();
  return voices
    .filter((v) => scoreVoice(v, lang) >= 0)
    .sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang) || a.name.localeCompare(b.name))
    .filter((v) => (seen.has(v.voiceURI) ? false : (seen.add(v.voiceURI), true)));
}

/** 아이가 듣기 편한 기본 속도·높이. 고품질 음성은 원래 속도가 자연스러워 조금만 늦춘다. */
export function voiceSettings(voice: VoiceLike | null, lang: SpeechLang = "ko"): { rate: number; pitch: number } {
  if (lang === "en") return { rate: voice && scoreVoice(voice, "en") >= 70 ? 0.9 : 0.85, pitch: 1 };
  if (voice && scoreVoice(voice) >= 70) return { rate: 0.95, pitch: 1 };
  return { rate: 0.9, pitch: 1.05 };
}

/** 영어 "천천히" 버튼 속도 배율 (T200): 보통 속도의 0.7배 */
export const SLOW_FACTOR = 0.7;

/**
 * 한글과 영어가 섞인 글을 언어별 조각으로 나눈다 (T200 영어). 한글 조각은 한국어 목소리로,
 * 영어 조각은 영어 목소리로 읽는다. 숫자·문장 부호·띄어쓰기는 앞 조각에 붙인다.
 * 예) "다음 문장을 들어 봐: I get up at 7." → [ko "다음 문장을 들어 봐:", en "I get up at 7."]
 */
export function splitByLanguage(text: string): { lang: SpeechLang; text: string }[] {
  const out: { lang: SpeechLang; text: string }[] = [];
  let lang: SpeechLang | null = null;
  let buf = "";
  for (const ch of text) {
    const next: SpeechLang | null = /[\uAC00-\uD7A3\u3131-\u318E]/.test(ch) ? "ko" : /[A-Za-z]/.test(ch) ? "en" : null;
    if (next && lang && next !== lang) {
      out.push({ lang, text: buf });
      buf = "";
    }
    if (next) lang = next;
    buf += ch;
  }
  if (buf) out.push({ lang: lang ?? "ko", text: buf });
  // 영어 조각 앞에 붙은 여는 따옴표·괄호는 영어 조각으로 옮기지 않아도 읽기에 지장이 없다. 빈 조각만 뺀다
  return out.map((s) => ({ ...s, text: s.text.trim() })).filter((s) => s.text.length > 0);
}

/**
 * 긴 지문을 문장 단위로 나눈다. 문장마다 끊어 읽으면 쉼이 자연스럽고,
 * 크롬의 온라인 음성이 긴 글을 읽다 중간에 멈추는 문제도 피한다.
 */
export function splitSentences(text: string, maxLen = 160): string[] {
  // 문장부호 뒤에 띄어쓰기가 올 때만 자른다 (0.5 같은 소수점은 자르지 않는다)
  const parts = text.split(/(?<=[.!?。…])\s+|\n+/);
  const out: string[] = [];
  for (const raw of parts) {
    let s = raw.trim();
    while (s.length > maxLen) {
      const cut = s.lastIndexOf(" ", maxLen);
      const at = cut > 0 ? cut : maxLen;
      out.push(s.slice(0, at).trim());
      s = s.slice(at).trim();
    }
    if (s) out.push(s);
  }
  return out;
}

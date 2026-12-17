/**
 * 기기별 듣기 목소리 선택 (T255). 브라우저 localStorage 에만 둔다(서버·DB 에 보내지 않음).
 * 목소리 목록은 기기마다 달라서 기기마다 따로 고른다. 브라우저에서만 부른다.
 */
import type { SpeechLang, VoicePref } from "./voice";

const KEY: Record<SpeechLang, string> = { ko: "doi.voice.ko", en: "doi.voice.en" };
/** 같은 탭 안에서 선택이 바뀐 것을 알리는 이벤트 이름 */
const CHANGE = "doi-voice-pref";

export function getVoicePref(lang: SpeechLang): VoicePref {
  if (typeof window === "undefined") return "auto";
  try {
    return window.localStorage.getItem(KEY[lang]) || "auto";
  } catch {
    return "auto";
  }
}

export function setVoicePref(lang: SpeechLang, pref: VoicePref) {
  if (typeof window === "undefined") return;
  try {
    if (pref === "auto") window.localStorage.removeItem(KEY[lang]);
    else window.localStorage.setItem(KEY[lang], pref);
  } catch {
    // 저장할 수 없는 브라우저(개인 정보 보호 모드 등)는 이번 화면에서만 쓰지 못하고 자동으로 고른다
  }
  window.dispatchEvent(new Event(CHANGE));
}

/** 선택이 바뀌면(이 탭이나 다른 탭) 알려 준다. useSyncExternalStore 의 subscribe 로 쓴다 */
export function subscribeVoicePref(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

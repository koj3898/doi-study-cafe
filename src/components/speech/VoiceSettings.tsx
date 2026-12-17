"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { hasSpeech, speakParts, stopSpeaking } from "@/lib/speech/speak";
import { resolveVoice, voiceChoices, voiceQuality, type SpeechLang, type VoicePref } from "@/lib/speech/voice";
import { getVoicePref, setVoicePref, subscribeVoicePref } from "@/lib/speech/voice-pref";

const noopSubscribe = () => () => {};

/** 미리 듣기 문장 (화면 안내 문구, 학습 콘텐츠 아님) */
const SAMPLE: Record<SpeechLang, string> = { en: "Hello! Let's read together.", ko: "안녕! 같이 읽어 볼까?" };
const TITLE: Record<SpeechLang, string> = { en: "🇺🇸 영어 목소리", ko: "🇰🇷 한국어 목소리" };

/**
 * 기기의 음성 목록을 불러온다. 크롬은 voiceschanged 로 늦게 채우고,
 * 사파리는 이 알림을 빠뜨리기도 해서 잠깐 몇 번 더 물어본다.
 */
function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    const timers = [0, 300, 1000, 2500].map((ms) => setTimeout(load, ms));
    synth.addEventListener?.("voiceschanged", load);
    return () => {
      timers.forEach(clearTimeout);
      synth.removeEventListener?.("voiceschanged", load);
      stopSpeaking();
    };
  }, []);
  return voices;
}

/** 듣기 목소리 고르기 (T255): 언어마다 자동·기기 설정·목록에서 고르기, 미리 듣기. 선택은 이 기기에만 저장 */
export function VoiceSettings() {
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, () => false);
  const voices = useVoices();
  const [playing, setPlaying] = useState<string | null>(null);

  if (!supported) {
    return <p className="text-xl text-ink-soft">이 기기의 브라우저는 소리 내어 읽기를 지원하지 않아요.</p>;
  }

  const preview = (lang: SpeechLang, pref: VoicePref) => {
    const key = `${lang}:${pref}`;
    if (playing === key) {
      stopSpeaking();
      setPlaying(null);
      return;
    }
    if (speakParts([{ lang, text: SAMPLE[lang] }], { prefs: lang === "en" ? { en: pref } : { ko: pref }, fallback: pref === "auto", onEnd: () => setPlaying(null) })) setPlaying(key);
  };

  return (
    <div className="flex flex-col gap-8">
      {(["en", "ko"] as const).map((lang) => (
        <LangVoices key={lang} lang={lang} voices={voices} playing={playing} onPreview={preview} />
      ))}
      <section aria-label="보호자 안내" className="rounded-[var(--radius-card)] bg-retry-soft p-5 text-lg">
        <p className="font-bold">▶ 를 눌러도 소리가 안 나나요?</p>
        <p className="mt-1">그 목소리는 이 기기에서 재생되지 않는 거예요. 다른 목소리나 &ldquo;기기 설정 목소리&rdquo;를 골라 주세요. 자동으로 고르기는 소리가 안 나면 기기 기본 목소리로 다시 읽어요.</p>
        <p className="mt-3 font-bold">원하는 목소리가 목록에 없나요?</p>
        <p className="mt-1">
          아이패드·아이폰 사파리는 설정에서 따로 내려받은 고품질 목소리를 사이트에 넘겨주지 않을 수 있어요. 그럴 때는 &ldquo;기기 설정 목소리&rdquo;를 골라
          미리 들어 보세요. 목소리를 내려받은 뒤에는 사파리를 완전히 닫았다가 다시 열어야 목록에 나타날 수 있어요.
        </p>
      </section>
    </div>
  );
}

function LangVoices({
  lang,
  voices,
  playing,
  onPreview,
}: {
  lang: SpeechLang;
  voices: SpeechSynthesisVoice[];
  playing: string | null;
  onPreview: (lang: SpeechLang, pref: VoicePref) => void;
}) {
  const pref = useSyncExternalStore(subscribeVoicePref, () => getVoicePref(lang), () => "auto");
  const list = voiceChoices(voices, lang);
  // 고른 목소리가 이 기기 목록에 없으면(다른 기기·지워짐) 자동으로 고르는 중이라고 보여 준다
  const missing = pref !== "auto" && pref !== "system" && voices.length > 0 && !list.some((v) => v.voiceURI === pref);
  const current = missing ? "auto" : pref;
  const auto = resolveVoice(voices, lang, "auto").voice;
  const name = `voice-${lang}`;

  const options: { value: VoicePref; title: string; detail: string }[] = [
    { value: "auto", title: "자동으로 고르기 (추천)", detail: auto ? `지금은 ${auto.name}` : "기기에 맞는 목소리를 골라요" },
    { value: "system", title: "기기 설정 목소리", detail: "목소리를 정하지 않고 기기에 맡겨요" },
    ...list.map((v) => ({ value: v.voiceURI, title: v.name, detail: [voiceQuality(v), v.lang].filter(Boolean).join(" · ") })),
  ];

  return (
    <section className="flex flex-col gap-3" data-testid={`voice-settings-${lang}`}>
      <h2 className="text-2xl font-bold">{TITLE[lang]}</h2>
      {missing && <p className="text-lg text-ink-soft">고른 목소리가 이 기기에 없어서 자동으로 골라요.</p>}
      {voices.length === 0 && <p className="text-lg text-ink-soft">목소리 목록을 불러오는 중…</p>}
      <ul role="radiogroup" aria-label={TITLE[lang]} className="flex flex-col gap-2">
        {options.map((o) => {
          const checked = current === o.value;
          const playingThis = playing === `${lang}:${o.value}`;
          return (
            <li
              key={o.value}
              className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-2 pl-4 ${checked ? "border-brand bg-retry-soft" : "border-line"}`}
            >
              <label className="flex min-h-14 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name={name}
                  value={o.value}
                  checked={checked}
                  onChange={() => setVoicePref(lang, o.value)}
                  className="size-6 shrink-0 accent-[var(--color-brand)]"
                />
                <span className="flex flex-col">
                  <span className="text-xl font-semibold">{o.title}</span>
                  <span className="text-lg text-ink-soft">{o.detail}</span>
                </span>
              </label>
              <button
                type="button"
                onClick={() => onPreview(lang, o.value)}
                aria-label={playingThis ? "미리 듣기 멈추기" : `${o.title} 미리 듣기`}
                className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line bg-white text-2xl active:scale-95"
              >
                <span aria-hidden="true">{playingThis ? "⏹" : "▶"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

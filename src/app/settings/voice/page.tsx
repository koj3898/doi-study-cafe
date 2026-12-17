import Link from "next/link";
import { VoiceSettings } from "@/components/speech/VoiceSettings";

export const metadata = { title: "듣기 목소리 | DOI STUDY CAFE" };

/** 듣기 목소리 고르기 (T255). 로그인 없이 열린다: 선택은 이 기기의 브라우저에만 저장한다 */
export default function VoiceSettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="홈으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
          ←
        </Link>
        <h1 className="text-3xl font-bold">🔊 듣기 목소리</h1>
      </header>
      <p className="text-xl">듣기 버튼이 읽어 줄 목소리를 골라요. ▶ 를 누르면 미리 들을 수 있어요. 이 기기에만 저장돼요.</p>
      <VoiceSettings />
    </main>
  );
}

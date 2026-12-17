import { expect, test } from "@playwright/test";

/** 기기 음성 흉내 (T255): 애플 기기처럼 이름에는 품질 표시가 없고 내부 이름에만 있다 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const voices = [
      { name: "Samantha", lang: "en-US", voiceURI: "com.apple.voice.compact.en-US.Samantha", localService: true, default: true },
      { name: "Aaron", lang: "en-US", voiceURI: "com.apple.voice.enhanced.en-US.Aaron", localService: true, default: true },
      { name: "Rocko", lang: "en-US", voiceURI: "com.apple.eloquence.en-US.Rocko", localService: true, default: true },
      { name: "Yuna", lang: "ko-KR", voiceURI: "com.apple.voice.compact.ko-KR.Yuna", localService: true, default: true },
    ];
    const spoken: { text: string; voice: string | null; lang: string }[] = [];
    (window as unknown as { __spoken: typeof spoken }).__spoken = spoken;
    class FakeUtterance {
      text: string;
      lang = "";
      voice: { name: string } | null = null;
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    const synth = Object.assign(new EventTarget(), {
      getVoices: () => voices,
      cancel: () => {},
      speak: (u: FakeUtterance) => {
        spoken.push({ text: u.text, voice: u.voice?.name ?? null, lang: u.lang });
        setTimeout(() => u.onend?.(), 50);
      },
    });
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance, configurable: true });
  });
});

test("듣기 목소리 고르기: 고품질 음성을 알아보고, 고른 목소리를 기기에 기억한다 (T255)", async ({ page }) => {
  await page.goto("/settings/voice");
  const en = page.getByTestId("voice-settings-en");

  // 자동 선택은 이름에 표시가 없어도 내부 이름이 enhanced 인 Aaron 을 고른다
  await expect(en.getByRole("radio", { name: /자동으로 고르기/ })).toBeChecked();
  await expect(en.getByText("지금은 Aaron")).toBeVisible();
  await expect(en.getByText("고품질 · en-US")).toBeVisible();
  // 장난감 목소리는 목록에 없다
  await expect(en.getByText("Rocko")).toHaveCount(0);

  // 미리 듣기 버튼은 48px 이상, 누르면 그 목소리로 읽는다
  const preview = en.getByRole("button", { name: "Samantha 미리 듣기" });
  expect((await preview.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await preview.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __spoken: { voice: string | null }[] }).__spoken.at(-1)?.voice)).toBe("Samantha");

  // 고른 목소리는 다시 열어도 그대로
  await en.getByRole("radio", { name: /Samantha/ }).check();
  await page.reload();
  await expect(page.getByTestId("voice-settings-en").getByRole("radio", { name: /Samantha/ })).toBeChecked();

  // 기기 설정 목소리: 목소리를 정하지 않고 언어만 알린다
  const ko = page.getByTestId("voice-settings-ko");
  await ko.getByRole("radio", { name: /기기 설정 목소리/ }).check();
  await ko.getByRole("button", { name: "기기 설정 목소리 미리 듣기" }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __spoken: { voice: string | null; lang: string }[] }).__spoken.at(-1)))
    .toMatchObject({ voice: null, lang: "ko-KR" });
});

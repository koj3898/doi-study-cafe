import { describe, expect, it } from "vitest";
import { toSpeech } from "@/components/ui/ListenButton";
import { choiceSpeech, joinStressSyllables, speechParts, stripSymbols, toEnglishSpeech } from "@/lib/speech/speak";

describe("영어 강세 표시 단어 합치기 (T262)", () => {
  it("하이픈으로 나눈 음절을 한 단어로 합치고 보통 글자로 바꾼다", () => {
    expect(joinStressSyllables("Ko-RE-a, Ja-PAN, A-MER-i-ca")).toBe("Korea, Japan, America");
    expect(joinStressSyllables("CA-na-da")).toBe("Canada");
    expect(joinStressSyllables("CHI-na")).toBe("China");
    expect(joinStressSyllables("Aus-TRA-lia")).toBe("Australia");
    expect(joinStressSyllables("JA-pa-nese, Ja-pa-NESE, Chi-NESE")).toBe("Japanese, Japanese, Chinese");
    expect(joinStressSyllables("fif-TEEN, four-TEEN")).toBe("fifteen, fourteen");
  });

  it("하이픈 없이 강세만 대문자로 쓴 단어도 보통 글자로", () => {
    expect(joinStressSyllables("baNAna CAnada")).toBe("banana Canada");
  });

  it("보통 하이픈 낱말과 약자는 그대로 둔다", () => {
    expect(joinStressSyllables("T-shirt forty-five self-check CD-ROM")).toBe("T-shirt forty-five self-check CD-ROM");
    expect(joinStressSyllables("I watch TV. TVs are big. Go to the USA.")).toBe("I watch TV. TVs are big. Go to the USA.");
    expect(joinStressSyllables("I'm OK. Don't stop.")).toBe("I'm OK. Don't stop.");
  });

  it("영어 읽기는 마크다운 강조가 섞여도 합치고, 떨어진 줄표는 쉼으로 읽는다", () => {
    expect(toEnglishSpeech("**CA**-na-da.")).toBe("Canada.");
    expect(toEnglishSpeech("Ko-**RE**-a")).toBe("Korea");
    expect(toEnglishSpeech("Amy - Hello!")).toBe("Amy, Hello!");
    expect(toEnglishSpeech("- Hi, I'm Amy.")).toBe("Hi, I'm Amy.");
  });

  it("섞어 읽기에서 풀이의 강세 표시가 자연스러운 영어로 읽힌다 (스크린샷의 풀이)", () => {
    const parts = speechParts("Ko-**RE**-a, Ja-**PAN**, A-**MER**-i-ca는 둘째 부분, **CHI**-na만 첫째 부분이 강세야.", "mixed", toSpeech);
    expect(parts.filter((p) => p.lang === "en").map((p) => p.text)).toEqual(["Korea, Japan, America", "China"]);
    expect(speechParts("**CA**-na-da. 캐나다는 첫째 부분을 세게 말해.", "mixed", toSpeech)).toEqual([
      { lang: "en", text: "Canada." },
      { lang: "ko", text: "캐나다는 첫째 부분을 세게 말해." },
    ]);
  });

  it("접미사·접두사 표시 하이픈(-teen, fif-)은 읽지 않는다", () => {
    expect(speechParts("-teen은 뒤가 길어.", "mixed", toSpeech)).toEqual([
      { lang: "en", text: "teen" },
      { lang: "ko", text: "은 뒤가 길어." },
    ]);
    expect(stripSymbols("-teen·-ty 숫자")).toBe("teen ty 숫자");
    expect(stripSymbols("five가 아니라 fif-로 바뀌어.")).toBe("five가 아니라 fif로 바뀌어.");
    expect(speechParts("Ko-👏-a, 👏-na-da, Ja-👏!", "mixed", toSpeech)).toEqual([{ lang: "en", text: "Ko a, na-da, Ja !" }]);
    // 수식의 빼기와 음수는 그대로
    expect(stripSymbols("25 - 8, (-3)")).toBe("25 - 8, (-3)");
  });

  it("목록 표시 '- ' 는 읽지 않는다", () => {
    const parts = speechParts("대화를 들어 봐.\n- Amy: Hello!\n- Ben: Hi!", "mixed", toSpeech);
    expect(parts.map((p) => p.text).join(" ")).not.toContain("-");
  });
});

describe("읽지 않을 기호 빼기 (T262)", () => {
  it("이모지를 읽지 않는다", () => {
    expect(stripSymbols("🎉 맞았어! 잘 생각했어.")).toBe("맞았어! 잘 생각했어.");
    expect(stripSymbols("📖 풀이")).toBe("풀이");
    expect(stripSymbols("👍🏽 좋아 ❤️ 👨‍👩‍👧 🇰🇷")).toBe("좋아");
    expect(stripSymbols("1️⃣ 첫째")).toBe("1 첫째");
  });

  it("따옴표를 읽지 않는다", () => {
    expect(stripSymbols("“안녕”이라고 말했어. ‘봄’은 「희망」을 뜻해.")).toBe("안녕 이라고 말했어. 봄 은 희망 을 뜻해.");
    expect(stripSymbols('"Hello"를 골라 봐.')).toBe("Hello 를 골라 봐.");
  });

  it("영어 줄임표(I'm, don't, I’m)는 남기고 따옴표로 쓴 ' 는 뺀다", () => {
    expect(stripSymbols("I'm Amy. I don’t know.")).toBe("I'm Amy. I don't know.");
    expect(stripSymbols("'Hi' 는 인사야.")).toBe("Hi 는 인사야.");
  });

  it("화살표와 꾸밈 기호를 읽지 않는다", () => {
    expect(stripSymbols("물 → 수증기 ⇒ 구름")).toBe("물 수증기 구름");
    expect(stripSymbols("※ 주의 • 하나 ✔ 끝 ▶ 다음 ⬜ 아직")).toBe("주의 하나 끝 다음 아직");
    expect(stripSymbols("초5·초6")).toBe("초5 초6");
  });

  it("수식의 빈칸 모양(□ ○ △ ◇ ● ☆ ♡)은 남기고, 한국어는 이름으로 읽는다 (Codex 지적)", () => {
    expect(stripSymbols("54 ÷ □ = 9")).toBe("54 ÷ □ = 9");
    expect(stripSymbols("○○ 에 알맞은 말")).toBe("○○ 에 알맞은 말");
    expect(stripSymbols("왼쪽에서 △번째 세로줄, □ + △만큼")).toBe("왼쪽에서 △번째 세로줄, □ + △만큼");
    const ko = (t: string) => speechParts(t, "ko", toSpeech).map((p) => p.text).join(" ");
    expect(ko("왼쪽에서 △번째 세로줄, □ + △만큼")).toBe("왼쪽에서 세모 번째 세로줄, 네모 더하기 세모 만큼");
    expect(ko("▲ + ▲ − 15 = 27")).toBe("세모 더하기 세모 빼기 15 은 27");
    expect(ko("♡ = ☆ × 8 에서 ◇ 와 ●")).toBe("하트 은 별 곱하기 8 에서 마름모 와 까만 동그라미");
    expect(ko("△ABC ∽ △DEF")).toBe("삼각형 ABC ∽ 삼각형 DEF");
    // 영어 읽기에서는 모양을 뺀다
    expect(toEnglishSpeech("★ Great job! ★")).toBe("Great job!");
  });

  it("도형 점 이름의 프라임(B')은 따옴표로 보지 않고 '프라임'으로 읽는다 (Codex 지적)", () => {
    const ko = (t: string) => speechParts(t, "ko", toSpeech).map((p) => p.text).join(" ");
    expect(ko("꼭짓점 B가 점 B'으로 옮겨졌어. 선분 CB'의 교점")).toBe("꼭짓점 B가 점 B 프라임 으로 옮겨졌어. 선분 CB 프라임 의 교점");
    expect(ko("F 가 F′ 로 가.")).toBe("F 가 F 프라임 로 가.");
    expect(stripSymbols("'OK' 라고 해.")).toBe("OK 라고 해.");
    expect(stripSymbols("'A는 B' 꼴로 바로 빗댄 구절")).toBe("A는 B 꼴로 바로 빗댄 구절");
    expect(stripSymbols("‘A는 B’ 꼴이면 점 B'으로")).toBe("A는 B 꼴이면 점 B′으로");
    expect(stripSymbols("점 B'(9, −4)를 잡으면 PB = PB'이라")).toBe("점 B′(9, −4)를 잡으면 PB = PB′이라");
    expect(stripSymbols("I'm Amy.")).toBe("I'm Amy.");
  });

  it("수식의 빼기·음수 기호는 영어 하이픈 정리에서 지킨다 (Codex 지적)", () => {
    const ko = (t: string) => speechParts(t, "ko", toSpeech).map((p) => p.text).join(" ");
    expect(stripSymbols("$y = -x^2 + 6x - 5$의 가장 큰 값은?")).toBe("$y = -x^2 + 6x - 5$의 가장 큰 값은?");
    expect(stripSymbols("y = -x 의 그래프, a-b 의 값")).toBe("y = -x 의 그래프, a-b 의 값");
    expect(ko("$(-3) + (+5)$")).toBe("(마이너스 3) 더하기 (플러스 5)");
  });

  it("한국어 듣기 버튼으로 읽을 때 기호가 빠진다", () => {
    const text = speechParts("🎉 “잘했어!” → 다음 문제로 가자.", "ko", toSpeech).map((p) => p.text).join(" ");
    expect(text).toBe("잘했어! 다음 문제로 가자.");
  });

  it("수식 읽기는 그대로 된다", () => {
    expect(speechParts("25 − 8 + 6 을 계산해 봐.", "ko", toSpeech)).toEqual([{ lang: "ko", text: "25 빼기 8 더하기 6 을 계산해 봐." }]);
    expect(speechParts("(−3) + (+5)", "ko", toSpeech)).toEqual([{ lang: "ko", text: "(마이너스 3) 더하기 (플러스 5)" }]);
  });
});

describe("영어 보기 읽기 (T262)", () => {
  it("영어 보기는 그대로 읽는다", () => {
    expect(choiceSpeech("America", ["Japan", "America", "China", "Korea"])).toBe("America");
    expect(choiceSpeech("I'm fine.", ["I'm fine.", "I'm ten."])).toBe("I'm fine.");
  });

  it("한글이 든 보기, 영어가 없는 보기는 읽지 않는다", () => {
    expect(choiceSpeech("Ben은 스케이트를 탈 수 있다.", [])).toBeNull();
    expect(choiceSpeech("12", [])).toBeNull();
    expect(choiceSpeech("🙂", [])).toBeNull();
  });

  it("음절 조각 보기는 듣기 문장의 단어 전체를 읽는다", () => {
    const options = ["Ca", "na", "da"];
    expect(choiceSpeech("Ca", options, "Canada")).toBe("Canada");
    expect(choiceSpeech("da", options, "Canada")).toBe("Canada");
    expect(choiceSpeech("Ja", ["Ja", "PAN"], "I'm from Japan.")).toBe("Japan");
  });

  it("강세 자리만 다르게 쓴 보기들은 모두 같은 단어로 읽는다 (DOC-TOR 포함)", () => {
    const options = ["DOC-tor", "doc-TOR", "DOC-TOR"];
    expect(choiceSpeech("DOC-TOR", options, "doctor")).toBe("doctor");
    expect(choiceSpeech("doc-TOR", options)).toBe("doctor");
    expect(choiceSpeech("DOC-tor", options, "I want to be a doctor.")).toBe("doctor");
    expect(choiceSpeech("Ko-RE-a", ["KO-re-a", "Ko-RE-a", "Ko-re-A"], "Korea")).toBe("Korea");
    // 다른 단어가 섞이거나 하이픈이 없는 보기는 그대로
    expect(choiceSpeech("T-shirt", ["T-shirt", "sweater"])).toBe("T-shirt");
    expect(choiceSpeech("stomach-ake", ["stomachache", "stomacheache", "stomach-ake"])).toBe("stomach-ake");
  });

  it("조각을 이어도 듣기 단어가 아니면 보기 그대로 읽는다", () => {
    expect(choiceSpeech("cat", ["cut", "cat", "cot"], "cat")).toBe("cat");
    expect(choiceSpeech("b", ["b", "d", "p"], "bed")).toBe("b");
  });
});

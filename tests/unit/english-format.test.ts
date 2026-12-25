import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { SUBJECTS, subjectOfId } from "@/lib/content/catalog";
import { loadAllNodes } from "@/lib/content/loader";
import { scopeTabs } from "@/lib/content/scope";
import { ENGLISH_BREAK_LABEL, breakLabelOf, stageLabel } from "@/lib/content/stage-labels";
import { SCIENCE_STAGE_ORDER, stagesOf, type ConceptNode, type PassageBlock, type Problem, type Stage } from "@/lib/content/types";
import { validateConceptNode } from "@/lib/content/validate";
import { unitTestIssues } from "@/lib/content/unit-tests";
import { grade, normalizeEnglish } from "@/lib/engine/grade";
import { completeStage, newProgress } from "@/lib/engine/mastery";
import { DOMAIN_LABEL } from "@/lib/learn/tools";
import { TAG_LABEL } from "@/lib/learn/gifted";
import { answerText, publicAnswer } from "@/lib/learn/unit-test";
import { speechParts, toEnglishSpeech } from "@/lib/speech/speak";
import { pickVoice, scoreVoice, splitByLanguage, voiceSettings, type VoiceLike } from "@/lib/speech/voice";

/** T200 영어 준비: 영어 노드 형식, 월드 테마, 듣기 문제·받아쓰기·문장 만들기·따라 말하기, 영어 목소리 */
const math = JSON.parse(readFileSync(join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json"), "utf8")) as ConceptNode;
const sample = JSON.parse(readFileSync(join(process.cwd(), "content/meta/english-ui-sample.json"), "utf8")) as Record<string, unknown>;
const passage = sample.passage as PassageBlock;
const listen = sample.listen as Problem;
const dictation = { ...(sample.dictation as Problem), wrongAnswers: [{ value: "i like art", misconception: "mis-en-drop-word" }] };
const sentence = sample.sentence as Problem;
const speak = sample.speak as Problem;
const essay: Problem = { id: "w1", type: "essay", prompt: "내 생각을 영어로 써 봐.", answer: { kind: "essay", minChars: 20, rubric: ["I think 로 시작했다"], frame: "I think ___ because ___." } };

const stage = (problems: Problem[], intro: Stage["intro"] = [{ type: "text", md: "안내" }], minCorrect = problems.length): Stage => ({ intro, problems, pass: { minCorrect, of: problems.length } });

/** 수학 예시 노드를 영어 개념 노드로 바꾼 것 */
function englishNode(id = "en.e5.day.words"): ConceptNode {
  const base = structuredClone(math);
  return {
    ...base,
    id,
    subject: "english",
    domain: "vocab",
    prerequisites: [],
    stages: {
      ...base.stages,
      reallife: stage([listen, dictation, sentence], [passage]),
      creative: stage([speak, essay]),
    },
    breakCards: [{ after: "principle", type: "field", title: "세계의 생활", md: "나라마다 학교 가는 시간이 달라요", reviewed: true }],
    misconceptions: [...(base.misconceptions ?? []), { id: "mis-en-drop-word", description: "들은 문장에서 낱말을 빠뜨린다" }],
  };
}

function themeNode(id = "en.e5.day.theme"): ConceptNode {
  const choice = (pid: string): Problem => ({ id: pid, type: "choice", prompt: "알맞은 것을 골라 봐.", answer: { kind: "choice", options: ["A", "B"], correct: [0] } });
  return {
    id,
    version: "0.2",
    subject: "english",
    grade: "e5",
    domain: "writing",
    kind: "theme",
    title: "학교 시작 시간, 늦춰야 할까?",
    summary: "영어 글을 읽고 내 생각을 영어로 써 본다.",
    prerequisites: [],
    estimatedMinutes: 25,
    stages: {
      concept: stage([choice("c1"), listen], [passage]),
      principle: stage([choice("p1"), sentence]),
      reallife: stage([choice("r1"), choice("r2")]),
      apply: stage([{ ...essay, id: "a1" }]),
      creative: stage([{ ...essay, id: "cr1" }]),
      deepen: { ...stage([{ ...speak, id: "d1" }]), pass: { minCorrect: 1, of: 1, optional: true } },
    },
  };
}

describe("T200 영어 노드 형식", () => {
  it("영어는 6단계(과학·국어와 같은 키), 영어 탭이 켜져 있다", () => {
    expect(stagesOf(englishNode())).toEqual(SCIENCE_STAGE_ORDER);
    expect(SUBJECTS.find((s) => s.id === "english")?.active).toBe(true);
  });

  it("개념 노드·월드 테마 노드 단계 이름표, 카드 이름, 영역·태그 이름", () => {
    expect(stageLabel("concept", "english").label).toBe("단어와 소리");
    expect(stageLabel("principle", "english").label).toBe("문장 규칙");
    expect(stageLabel("reallife", "english").label).toBe("듣고 읽기");
    expect(stageLabel("creative", "english").label).toBe("말하고 쓰기");
    expect(stageLabel("principle", "english", "theme").label).toBe("핵심 표현");
    expect(stageLabel("creative", "english", "theme").label).toBe("반대편 생각");
    expect(stageLabel("reallife", "korean").label).toBe("실제 글 읽기");
    expect(ENGLISH_BREAK_LABEL.history).toContain("단어의 역사");
    expect(breakLabelOf("english", "field")).toContain("세계의 생활");
    expect(DOMAIN_LABEL.listening).toBe("듣기");
    expect(DOMAIN_LABEL.form).toBe("문장 규칙");
    expect(TAG_LABEL.culture).toBe("문화 이해");
  });

  it("스키마: 영어 개념 노드·월드 테마를 받고, 창의 단계가 없거나 모양이 틀리면 막는다", () => {
    expect(validateConceptNode(englishNode())).toEqual({ valid: true });
    expect(validateConceptNode(themeNode())).toEqual({ valid: true });
    const noCreative = englishNode();
    delete noCreative.stages.creative;
    expect(validateConceptNode(noCreative).valid).toBe(false);
    expect(validateConceptNode({ ...math, kind: "theme" }).valid).toBe(false);
    expect(validateConceptNode({ ...englishNode(), domain: "phonics" }).valid).toBe(false);
    const badSpeak = englishNode();
    badSpeak.stages.creative!.problems[0] = { ...speak, answer: { kind: "speak", text: "" } };
    expect(validateConceptNode(badSpeak).valid).toBe(false);
    const badGloss = englishNode();
    badGloss.stages.reallife.intro = [{ ...passage, glossary: [{ word: "", meaning: "뜻" }] }];
    expect(validateConceptNode(badGloss).valid).toBe(false);
    const badLang = englishNode();
    badLang.stages.reallife.problems[1] = { ...dictation, answer: { kind: "text", accept: ["x"], lang: "fr" as "en" } };
    expect(validateConceptNode(badLang).valid).toBe(false);
  });

  it("영어 폴더의 노드를 읽고, 내용이 생기면 영어 탭이 눌린다", () => {
    const root = mkdtempSync(join(tmpdir(), "content-"));
    const write = (path: string, data: unknown) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), JSON.stringify(data));
    };
    write("math/elementary/e5/m.e5.frac.simplify.json", math);
    write("english/elementary/e5/w02-day/en.e5.day.words.json", englishNode());
    write("english/elementary/e5/w02-day/en.e5.day.theme.json", themeNode());
    const nodes = loadAllNodes(root);
    expect(nodes.map((n) => n.id)).toEqual(["m.e5.frac.simplify", "en.e5.day.theme", "en.e5.day.words"].sort((a, b) => (a.startsWith("m") ? -1 : b.startsWith("m") ? 1 : 0)));
    expect(scopeTabs(nodes, { subject: "english", school: "elementary" }).subjects.find((s) => s.id === "english")?.enabled).toBe(true);
    expect(scopeTabs([math], { subject: "math", school: "elementary" }).subjects.find((s) => s.id === "english")?.enabled).toBe(false);
  });

  it("id 첫 칸으로 과목을 안다", () => {
    expect(subjectOfId("en.e5.day.words")).toBe("english");
    expect(subjectOfId("k.e5.guess.theme")).toBe("korean");
    expect(subjectOfId("m.e5.ch.frac")).toBe("math");
    expect(subjectOfId("s.e5.ut.body")).toBe("science");
    expect(subjectOfId("ui-text")).toBeUndefined();
  });
});

describe("T200 받아쓰기·문장 만들기·따라 말하기 채점", () => {
  it("영어 받아쓰기: 대소문자·문장 부호·굽은 따옴표는 너그럽게, 낱말 붙여 쓰기는 다른 답", () => {
    expect(normalizeEnglish("  I like  ART class! ")).toBe("i like art class");
    expect(normalizeEnglish("I’m fine.")).toBe("i'm fine");
    expect(grade(dictation, { kind: "text", value: "i like art class" }).status).toBe("correct");
    expect(grade(dictation, { kind: "text", value: "I like art class" }).status).toBe("correct");
    expect(grade(dictation, { kind: "text", value: "Ilikeartclass" }).status).toBe("wrong");
    expect(grade(dictation, { kind: "text", value: "I like art" })).toEqual({ status: "wrong", feedbackKey: "wrong", misconception: "mis-en-drop-word" });
    expect(grade(dictation, { kind: "text", value: " . " }).status).toBe("invalid");
  });

  it("국어 짧은 답 규칙은 그대로 (띄어쓰기를 보지 않음)", () => {
    const korean: Problem = { id: "k", type: "text", prompt: "써 봐", answer: { kind: "text", accept: ["용돈 기입장"] } };
    expect(grade(korean, { kind: "text", value: "용돈기입장" }).status).toBe("correct");
  });

  it("문장 만들기는 순서 맞추기 채점과 같다", () => {
    expect(grade(sentence, { kind: "order", sequence: [1, 3, 0, 2] }).status).toBe("correct");
    expect(grade(sentence, { kind: "order", sequence: [1, 0, 3, 2] }).status).toBe("wrong");
    expect(grade(sentence, { kind: "order", sequence: [1, 3] }).status).toBe("invalid");
    // 같은 단어 카드가 둘이면 어느 카드를 놓아도 같은 문장이므로 정답 (Codex P2)
    const twin = { ...sentence, answer: { kind: "order", items: ["I", "think", "I", "can."], correct: [0, 1, 2, 3], sentence: true } } as Problem;
    expect(grade(twin, { kind: "order", sequence: [2, 1, 0, 3] }).status).toBe("correct");
    expect(grade(twin, { kind: "order", sequence: [1, 0, 2, 3] }).status).toBe("wrong");
    expect(grade(twin, { kind: "order", sequence: [0, 0, 2, 3] }).status).toBe("invalid");
  });

  it("듣고 고르기: audio 가 있어도 채점은 고르기와 같다", () => {
    expect(listen.audio).toBe("Mina gets up at seven.");
    expect(grade(listen, { kind: "choice", selected: [1] }).status).toBe("correct");
  });

  it("따라 말하기: 녹음(또는 따라 말하기)과 느낌 고르기를 해야 스스로 점검, 점수는 없다", () => {
    expect(grade(speak, { kind: "speak", tries: 0, rating: null }).status).toBe("invalid");
    expect(grade(speak, { kind: "speak", tries: 1, rating: null }).status).toBe("invalid");
    expect(grade(speak, { kind: "speak", tries: 2, rating: "again" })).toEqual({ status: "self", feedbackKey: "self-check" });
    expect(grade(speak, { kind: "speak", tries: 1, rating: "same" }).status).toBe("self");
  });

  it("단원 평가: 받아쓰기 정답은 보내지 않고 lang·문장 만들기 표시는 남긴다. 따라 말하기는 평가에 넣을 수 없다", () => {
    expect(publicAnswer(dictation.answer)).toEqual({ kind: "text", accept: [], lang: "en" });
    // 화면에 놓을 차례(shown, T337)만 함께 보내고, 그 차례는 정답 문장 그대로가 아니다
    const pubSentence = publicAnswer(sentence.answer);
    expect(pubSentence).toMatchObject({ kind: "order", items: ["school", "I", "at eight.", "go to"], correct: [], sentence: true });
    if (pubSentence.kind !== "order" || sentence.answer.kind !== "order") throw new Error("order");
    expect([...pubSentence.shown!].sort()).toEqual([0, 1, 2, 3]);
    expect(pubSentence.shown).not.toEqual(sentence.answer.correct);
    expect(answerText({ ...sentence, level: "basic" })).toBe("I go to school at eight.");
    const ok = { ...dictation, level: "basic" as const, solution: "풀이" };
    const test = {
      id: "en.e5.ut.day",
      grade: "e5" as const,
      unit: "My Day",
      title: "My Day",
      nodes: ["en.e5.day.words"],
      rounds: [1, 2, 3].map((round) => ({
        round: round as 1 | 2 | 3,
        problems: Array.from({ length: 25 }, (_, i) => ({ ...ok, id: `r${round}-${i}`, level: (i < 8 ? "basic" : i < 15 ? "apply" : i < 20 ? "composite" : i < 23 ? "gifted" : "olympiad") as "basic" })),
      })),
    };
    expect(unitTestIssues(test)).toEqual([]);
    test.rounds[0]!.problems[0] = { ...test.rounds[0]!.problems[0]!, type: "speak", answer: speak.answer };
    expect(unitTestIssues(test).join()).toMatch(/speak/);
  });

  it("월드 테마는 반대편 생각까지 끝내면 익힘", () => {
    const now = new Date("2027-03-02T09:00:00Z");
    let p = newProgress("en.e5.day.theme", true);
    for (const s of ["concept", "principle", "reallife", "apply"] as const) p = completeStage(p, s, true, now, SCIENCE_STAGE_ORDER, "theme");
    expect(p.status).toBe("learning");
    p = completeStage(p, "creative", true, now, SCIENCE_STAGE_ORDER, "theme");
    expect(p.status).toBe("mastered");
  });
});

describe("T200 영어 목소리", () => {
  const v = (name: string, lang: string, extra: Partial<VoiceLike> = {}): VoiceLike => ({ name, lang, voiceURI: name, localService: true, default: false, ...extra });
  const voices = [v("Yuna", "ko-KR"), v("Samantha", "en-US"), v("Daniel (Enhanced)", "en-GB"), v("Google US English", "en-US"), v("Zarvox", "en-US")];

  it("언어에 맞는 가장 자연스러운 목소리를 고르고, 장난감 목소리는 빼며, 한국어 고르기는 그대로", () => {
    expect(pickVoice(voices, "en")?.name).toBe("Daniel (Enhanced)");
    expect(pickVoice(voices, "ko")?.name).toBe("Yuna");
    expect(scoreVoice(v("Zarvox", "en-US"), "en")).toBe(-1);
    expect(scoreVoice(v("Samantha", "en-US"))).toBe(-1);
    expect(pickVoice([v("Samantha", "en-US"), v("Karen", "en-AU")], "en")?.name).toBe("Samantha");
    expect(voiceSettings(null, "en").rate).toBeLessThan(0.9);
  });

  it("한글과 영어가 섞인 글은 언어별 조각으로 나눈다", () => {
    expect(splitByLanguage("다음 문장을 들어 봐: I get up at 7.")).toEqual([
      { lang: "ko", text: "다음 문장을 들어 봐:" },
      { lang: "en", text: "I get up at 7." },
    ]);
    expect(splitByLanguage("Hello!")).toEqual([{ lang: "en", text: "Hello!" }]);
    expect(splitByLanguage("7시")).toEqual([{ lang: "ko", text: "7시" }]);
    expect(splitByLanguage("")).toEqual([]);
  });

  it("읽을 조각: 한국어 모드는 지금처럼 모두 한국어, 섞어 읽기는 영어 조각만 영어로", () => {
    const ko = (t: string) => t.replace("x", "엑스").replace(/\*/g, "");
    expect(speechParts("x 와 *apple*", "ko", ko)).toEqual([{ lang: "ko", text: "엑스 와 apple" }]);
    expect(speechParts("사과는 *apple* 이야.", "mixed", ko)).toEqual([
      { lang: "ko", text: "사과는" },
      { lang: "en", text: "apple" },
      { lang: "ko", text: "이야." },
    ]);
    expect(toEnglishSpeech("**Hello**  there")).toBe("Hello there");
  });
});

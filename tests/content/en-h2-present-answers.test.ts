import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 4단원 Present It (T289) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.present.words/c1": [
    "퇴비"
  ],
  "en.h2.present.words/c2": [
    "청중"
  ],
  "en.h2.present.words/c3": [
    "leftovers",
    "leftover food",
    "leftover",
    "food waste"
  ],
  "en.h2.present.words/p1": [
    "presentation"
  ],
  "en.h2.present.words/p2": [
    [
      "reduce",
      "reduction"
    ],
    [
      "convert",
      "conversion"
    ],
    [
      "summarize",
      "summary"
    ]
  ],
  "en.h2.present.words/r1": [
    "채소"
  ],
  "en.h2.present.words/r2": [
    "The compost is then used in school gardens to make the soil richer."
  ],
  "en.h2.present.words/r3": [
    "survey",
    "poll",
    "questionnaire"
  ],
  "en.h2.present.words/a1": [
    "convert"
  ],
  "en.h2.present.words/a2": [
    [
      "soil",
      "흙"
    ],
    [
      "chart",
      "도표"
    ],
    [
      "reduce",
      "줄이다"
    ]
  ],
  "en.h2.present.words/a3": [
    "요점을 요약해 볼게요."
  ],
  "en.h2.present.words/a4": [
    "reduction"
  ],
  "en.h2.present.words/a5": [
    "막대 도표"
  ],
  "en.h2.present.words/d1": [
    "학생 대부분이 학교에서 점심을 먹는다."
  ],
  "en.h2.present.words/d2": [
    "약 33%"
  ],
  "en.h2.present.words/g1-1": [
    "chart, slide"
  ],
  "en.h2.present.words/g1-2": [
    "convert",
    "turn",
    "change",
    "make"
  ],
  "en.h2.present.words/g1-3": [
    [
      "present",
      "presenter"
    ],
    [
      "research",
      "researcher"
    ],
    [
      "farm",
      "farmer"
    ]
  ],
  "en.h2.present.words/g2-1": [
    "생선"
  ],
  "en.h2.present.words/g2-2": [
    "She is a great presenter.",
    "We need a short summary."
  ],
  "en.h2.present.words/g2-3": [
    "On this slide,",
    "you can see",
    "our survey results."
  ],
  "en.h2.present.words/g3-1": [
    "학교 텃밭의 흙을 기름지게 한다"
  ],
  "en.h2.present.words/g3-2": [
    "audience",
    "students",
    "class",
    "crowd"
  ],
  "en.h2.present.words/g3-3": [
    "Let me",
    "summarize",
    "the main points."
  ],
  "en.h2.present.tohave/c1": [
    "to have gotten"
  ],
  "en.h2.present.tohave/c2": [
    "그녀는 발표 화면을 다 만든 것 같다."
  ],
  "en.h2.present.tohave/c3": [
    "그 학교는 음식 쓰레기를 이미 줄인 것 같다."
  ],
  "en.h2.present.tohave/p1": [
    "of"
  ],
  "en.h2.present.tohave/p2": [
    [
      "It is hard for me to wake up early.",
      "나는 일찍 일어나기가 어렵다."
    ],
    [
      "The soup was too hot to eat.",
      "수프가 너무 뜨거워서 먹을 수 없었다."
    ],
    [
      "She asked me to help.",
      "그녀는 나에게 도와 달라고 부탁했다."
    ]
  ],
  "en.h2.present.tohave/r1": [
    "너무 작아서 남은 음식을 다 담지 못했다"
  ],
  "en.h2.present.tohave/r2": [
    "Finally, we persuaded the principal to give us a corner of the garden."
  ],
  "en.h2.present.tohave/r3": [
    "for"
  ],
  "en.h2.present.tohave/a1": [
    "통이 너무 무거워서 혼자 들 수 없었다"
  ],
  "en.h2.present.tohave/a2": [
    "to present"
  ],
  "en.h2.present.tohave/a3": [
    "It is careless of him to leave the lid open."
  ],
  "en.h2.present.tohave/a4": [
    "have"
  ],
  "en.h2.present.tohave/a5": [
    "The box was",
    "too small",
    "to hold all the leftovers."
  ],
  "en.h2.present.tohave/d1": [
    "그 가방은 책 열 권을 담을 만큼 튼튼하다."
  ],
  "en.h2.present.tohave/d2": [
    "old enough"
  ],
  "en.h2.present.tohave/g1-1": [
    "The students seem to have forgotten the rules."
  ],
  "en.h2.present.tohave/g1-2": [
    "of"
  ],
  "en.h2.present.tohave/g1-3": [
    [
      "persuade",
      "persuade him to come"
    ],
    [
      "let",
      "let him come"
    ],
    [
      "enjoy",
      "enjoy coming"
    ]
  ],
  "en.h2.present.tohave/g2-1": [
    "텃밭 한쪽을 퇴비장으로 쓰게 해 달라고"
  ],
  "en.h2.present.tohave/g2-2": [
    "It was difficult for us to find a good place for the bin.",
    "It was wise of her to say yes, because the garden looks greener now."
  ],
  "en.h2.present.tohave/g2-3": [
    "We persuaded",
    "our friends",
    "to leave less food."
  ],
  "en.h2.present.tohave/g3-1": [
    "안 될 것 같던 계획이 결국 이루어졌다"
  ],
  "en.h2.present.tohave/g3-2": [
    "too"
  ],
  "en.h2.present.tohave/g3-3": [
    "She seems",
    "to have finished",
    "her preparation."
  ],
  "en.h2.present.talk/c1": [
    "Minho: As you can see on this slide, our survey shows that about one third of our lunch is thrown away."
  ],
  "en.h2.present.talk/c2": [
    "다음 발표자에게 넘겨준다"
  ],
  "en.h2.present.talk/c3": [
    "see"
  ],
  "en.h2.present.talk/p1": [
    [
      "반별 남은 음식 양 비교",
      "chart"
    ],
    [
      "퇴비가 만들어지는 과정",
      "video"
    ],
    [
      "퇴비 통의 생김새",
      "photo"
    ]
  ],
  "en.h2.present.talk/p2": [
    "I'll make the slides. Could you find the data?"
  ],
  "en.h2.present.talk/r1": [
    "약 3분의 1"
  ],
  "en.h2.present.talk/r2": [
    "Sora: Thank you, Minho. Let me show you a short video about composting."
  ],
  "en.h2.present.talk/r3": [
    "sum"
  ],
  "en.h2.present.talk/a1": [
    "도표를 보여 준다"
  ],
  "en.h2.present.talk/a2": [
    "Today, we will talk about food waste.",
    "Now, Sora will explain composting.",
    "To sum up, let's start a compost bin."
  ],
  "en.h2.present.talk/a3": [
    "막대 도표"
  ],
  "en.h2.present.talk/a4": [
    "listening"
  ],
  "en.h2.present.talk/a5": [
    "앞 발표자에게 고마움을 표하며 이어받는다"
  ],
  "en.h2.present.talk/d1": [
    "Does anyone have any questions?"
  ],
  "en.h2.present.talk/d2": [
    "I'm not sure, but I'll find out."
  ],
  "en.h2.present.talk/g1-1": [
    "Sora: Thank you, Minho. Let me show you a short video about composting."
  ],
  "en.h2.present.talk/g1-2": [
    "shows",
    "presents",
    "displays",
    "gives"
  ],
  "en.h2.present.talk/g1-3": [
    [
      "Today, we will talk about ~",
      "여는 말"
    ],
    [
      "Now, Jun will explain ~",
      "넘겨주기"
    ],
    [
      "To sum up, ~",
      "맺는말"
    ]
  ],
  "en.h2.present.talk/g2-1": [
    "급식을 받을 때 먹을 만큼만 달라고 하기"
  ],
  "en.h2.present.talk/g2-2": [
    "Minho: Good morning. Today, our group will talk about food waste in our cafeteria.",
    "Minho: As you can see on this slide, our survey shows that about one third of our lunch is thrown away.",
    "Minho: Now, Sora will explain what we can do with the leftovers."
  ],
  "en.h2.present.talk/g2-3": [
    "여는 말",
    "자료 보여 주기",
    "넘겨주기"
  ],
  "en.h2.present.talk/g3-1": [
    "음식 찌꺼기가 퇴비가 되는 과정을 보여 주기 좋아서"
  ],
  "en.h2.present.talk/g3-2": [
    "Does",
    "anyone",
    "have any questions?"
  ],
  "en.h2.present.talk/g3-3": [
    "slides",
    "slide",
    "presentation",
    "PPT"
  ],
  "en.h2.present.talk/g4-1": [
    "3분"
  ],
  "en.h2.present.talk/g4-2": [
    "200g"
  ],
  "en.h2.present.talk/g4-3": [
    [
      "Yuri",
      "slides"
    ],
    [
      "Dan",
      "speaking"
    ],
    [
      "Eun",
      "data"
    ]
  ],
  "en.h2.present.theme/c1": [
    "퇴비"
  ],
  "en.h2.present.theme/c2": [
    "care"
  ],
  "en.h2.present.theme/p1": [
    [
      "food scraps",
      "음식 찌꺼기"
    ],
    [
      "regular",
      "꾸준한"
    ],
    [
      "attract",
      "끌어들이다"
    ]
  ],
  "en.h2.present.theme/p2": [
    "그 통은 냄새가 너무 나서 교실 가까이에 둘 수 없을지도 모른다."
  ],
  "en.h2.present.theme/r1": [
    "통을 관리할 선생님"
  ],
  "en.h2.present.theme/r2": [
    "It is easy for students to sort food scraps, and the garden will grow better."
  ],
  "en.h2.ut.present/r1-01": [
    "흙"
  ],
  "en.h2.ut.present/r1-02": [
    "설문 조사"
  ],
  "en.h2.ut.present/r1-03": [
    "summarize"
  ],
  "en.h2.ut.present/r1-04": [
    "compost"
  ],
  "en.h2.ut.present/r1-05": [
    "for"
  ],
  "en.h2.ut.present/r1-06": [
    "seems to have left"
  ],
  "en.h2.ut.present/r1-07": [
    "survey"
  ],
  "en.h2.ut.present/r1-08": [
    "too"
  ],
  "en.h2.ut.present/r1-09": [
    [
      "leftovers",
      "남은 음식"
    ],
    [
      "audience",
      "청중"
    ],
    [
      "convert",
      "바꾸다"
    ]
  ],
  "en.h2.ut.present/r1-10": [
    "It is kind",
    "of you",
    "to help us."
  ],
  "en.h2.ut.present/r1-11": [
    "We persuaded them to join us."
  ],
  "en.h2.ut.present/r1-12": [
    "It is wise of you to save energy."
  ],
  "en.h2.ut.present/r1-13": [
    "audience"
  ],
  "en.h2.ut.present/r1-14": [
    "presenter",
    "speaker"
  ],
  "en.h2.ut.present/r1-15": [
    "The tea is too hot to drink.",
    "She asked me to wait."
  ],
  "en.h2.ut.present/r1-16": [
    "쓰레기통"
  ],
  "en.h2.ut.present/r1-17": [
    "퇴비가 만들어지는 짧은 동영상"
  ],
  "en.h2.ut.present/r1-18": [
    "Good morning. Today, we will talk about recycling.",
    "As you can see on this chart, recycling is increasing.",
    "Thank you for listening."
  ],
  "en.h2.ut.present/r1-19": [
    "for를 of로 고친다."
  ],
  "en.h2.ut.present/r1-20": [
    "텃밭 한쪽"
  ],
  "en.h2.ut.present/r1-21": [
    "3kg"
  ],
  "en.h2.ut.present/r1-22": [
    "음식 찌꺼기를 따로 모아 달라"
  ],
  "en.h2.ut.present/r1-23": [
    "Sora: Thank you, Minho. Let me show you a short video about composting.",
    "Sora: Food scraps can be turned into compost, which helps plants grow.",
    "Sora: To sum up, we would like to persuade our school to start a compost bin."
  ],
  "en.h2.ut.present/r1-24": [
    "150kg"
  ],
  "en.h2.ut.present/r1-25": [
    [
      "Class 1",
      "video"
    ],
    [
      "Class 2",
      "chart"
    ],
    [
      "Class 3",
      "photo"
    ]
  ],
  "en.h2.ut.present/r2-01": [
    "남은 음식"
  ],
  "en.h2.ut.present/r2-02": [
    "바꾸다"
  ],
  "en.h2.ut.present/r2-03": [
    "chart"
  ],
  "en.h2.ut.present/r2-04": [
    "slide"
  ],
  "en.h2.ut.present/r2-05": [
    "of"
  ],
  "en.h2.ut.present/r2-06": [
    "too small to"
  ],
  "en.h2.ut.present/r2-07": [
    "reduction"
  ],
  "en.h2.ut.present/r2-08": [
    "have"
  ],
  "en.h2.ut.present/r2-09": [
    [
      "compost",
      "퇴비"
    ],
    [
      "slide",
      "발표 화면"
    ],
    [
      "waste",
      "쓰레기"
    ]
  ],
  "en.h2.ut.present/r2-10": [
    "The teacher encouraged",
    "us",
    "to ask questions."
  ],
  "en.h2.ut.present/r2-11": [
    "It is easy for us to sort the trash."
  ],
  "en.h2.ut.present/r2-12": [
    "She seems to have read the report yesterday."
  ],
  "en.h2.ut.present/r2-13": [
    "compost"
  ],
  "en.h2.ut.present/r2-14": [
    "summary"
  ],
  "en.h2.ut.present/r2-15": [
    "Now, Mina will talk about the survey.",
    "Next, Jun will explain the chart."
  ],
  "en.h2.ut.present/r2-16": [
    "퇴비 통 시작하기"
  ],
  "en.h2.ut.present/r2-17": [
    "숫자를 견주려고 도표를 썼다"
  ],
  "en.h2.ut.present/r2-18": [
    "Last month, our class wanted to start a compost bin.",
    "At first, the plan seemed to have no chance.",
    "Finally, we persuaded the principal to give us a corner of the garden."
  ],
  "en.h2.ut.present/r2-19": [
    "join을 to join으로 고친다."
  ],
  "en.h2.ut.present/r2-20": [
    "모아서 퇴비로 바꾼다"
  ],
  "en.h2.ut.present/r2-21": [
    "50분"
  ],
  "en.h2.ut.present/r2-22": [
    "잘 모르지만 알아보겠다고 했다"
  ],
  "en.h2.ut.present/r2-23": [
    "The first bin we bought was too small to hold all the leftovers."
  ],
  "en.h2.ut.present/r2-24": [
    "300번"
  ],
  "en.h2.ut.present/r2-25": [
    [
      "Ari",
      "first"
    ],
    [
      "Bo",
      "second"
    ],
    [
      "Cy",
      "third"
    ]
  ],
  "en.h2.ut.present/r3-01": [
    "자료"
  ],
  "en.h2.ut.present/r3-02": [
    "흙"
  ],
  "en.h2.ut.present/r3-03": [
    "audience"
  ],
  "en.h2.ut.present/r3-04": [
    "presentation",
    "speech",
    "talk"
  ],
  "en.h2.ut.present/r3-05": [
    "for"
  ],
  "en.h2.ut.present/r3-06": [
    "kind of you"
  ],
  "en.h2.ut.present/r3-07": [
    "presentation"
  ],
  "en.h2.ut.present/r3-08": [
    "to"
  ],
  "en.h2.ut.present/r3-09": [
    [
      "survey",
      "설문 조사"
    ],
    [
      "summarize",
      "요약하다"
    ],
    [
      "data",
      "자료"
    ]
  ],
  "en.h2.ut.present/r3-10": [
    "The school seems",
    "to have reduced",
    "its waste."
  ],
  "en.h2.ut.present/r3-11": [
    "To sum up, composting is easy and useful."
  ],
  "en.h2.ut.present/r3-12": [
    "The room is big enough to hold fifty people."
  ],
  "en.h2.ut.present/r3-13": [
    "summarize"
  ],
  "en.h2.ut.present/r3-14": [
    "chart",
    "graph",
    "table",
    "slide"
  ],
  "en.h2.ut.present/r3-15": [
    "It is hard for me to speak in front of people.",
    "It was nice of him to help."
  ],
  "en.h2.ut.present/r3-16": [
    "남은 음식으로 무엇을 할 수 있는지"
  ],
  "en.h2.ut.present/r3-17": [
    "요약하면, 작은 습관이 큰 차이를 만든다"
  ],
  "en.h2.ut.present/r3-18": [
    "Do a survey.",
    "Turn the data into a chart.",
    "Make the slides."
  ],
  "en.h2.ut.present/r3-19": [
    "it을 뺀다."
  ],
  "en.h2.ut.present/r3-20": [
    "텃밭이 지금 더 푸르러 보여서"
  ],
  "en.h2.ut.present/r3-21": [
    "4월 26일"
  ],
  "en.h2.ut.present/r3-22": [
    "냄새 걱정이 있으니 통을 교실에서 멀리 두자"
  ],
  "en.h2.ut.present/r3-23": [
    "It was difficult for us to find a good place for the bin.",
    "It was wise of her to say yes, because the garden looks greener now."
  ],
  "en.h2.ut.present/r3-24": [
    "40.5kg"
  ],
  "en.h2.ut.present/r3-25": [
    [
      "Team A",
      "compost"
    ],
    [
      "Team B",
      "water"
    ],
    [
      "Team C",
      "plastic"
    ]
  ]
};

type Value = string[] | string[][];
function value(p: Problem): Value | null {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "text":
      return a.accept;
    case "highlight":
      return a.correct.map((i) => a.sentences[i]);
    case "order":
      return a.correct.map((i) => a.items[i]);
    case "match":
      return a.left.map((l, i) => [l, a.right[a.correct[i]]]);
    default:
      return null;
  }
}

const nodeIds = ["en.h2.present.words", "en.h2.present.tohave", "en.h2.present.talk", "en.h2.present.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.present");
if (!ut) throw new Error("en.h2.ut.present 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 4단원 Present It (T289) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(EXPECTED[key], `${key} 정답 표`).toBeDefined();
    expect(value(p)).toEqual(EXPECTED[key]);
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });

  it("단원 평가는 3회 75문항", () => {
    expect(ut.rounds.flatMap((r) => r.problems).length).toBe(75);
  });
});

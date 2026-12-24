import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 2단원 Main Ideas (T279) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.main.words/c1": [
    "증거"
  ],
  "en.h1.main.words/c2": [
    "줄다, 줄이다"
  ],
  "en.h1.main.words/c3": [
    "habit"
  ],
  "en.h1.main.words/p1": [
    "affect"
  ],
  "en.h1.main.words/p2": [
    [
      "conclude",
      "conclusion"
    ],
    [
      "suggest",
      "suggestion"
    ],
    [
      "attend",
      "attention"
    ]
  ],
  "en.h1.main.words/r1": [
    "65%"
  ],
  "en.h1.main.words/r2": [
    "However, the survey does not prove that phones are the only cause."
  ],
  "en.h1.main.words/r3": [
    "affects",
    "influences"
  ],
  "en.h1.main.words/a1": [
    "conclude"
  ],
  "en.h1.main.words/a2": [
    [
      "survey",
      "설문 조사"
    ],
    [
      "attention",
      "주의, 집중"
    ],
    [
      "increase",
      "늘다"
    ]
  ],
  "en.h1.main.words/a3": [
    "음악은 기분에 좋은 영향을 줄 수 있다."
  ],
  "en.h1.main.words/a4": [
    "conclusion"
  ],
  "en.h1.main.words/a5": [
    "운동하는 학생이 더 잘 집중한다."
  ],
  "en.h1.main.words/d1": [
    "게임이 나쁜 성적의 원인이라고 말하기는 이르다."
  ],
  "en.h1.main.words/d2": [
    "자료가 보여 주는 내용을 소개하는 말"
  ],
  "en.h1.main.words/g1-1": [
    "increase, decrease"
  ],
  "en.h1.main.words/g1-2": [
    "survey",
    "poll"
  ],
  "en.h1.main.words/g1-3": [
    [
      "The study found that",
      "연구에서 밝혀졌다"
    ],
    [
      "According to",
      "~에 따르면"
    ],
    [
      "It is too early to say",
      "말하기는 이르다"
    ]
  ],
  "en.h1.main.words/g2-1": [
    "아침을 먹는 학생이 오전에 더 잘 집중한다."
  ],
  "en.h1.main.words/g2-2": [
    "Stress can affect your health.",
    "Exercise has a good effect on the brain."
  ],
  "en.h1.main.words/g2-3": [
    "According to the survey,",
    "many students",
    "don't get enough sleep."
  ],
  "en.h1.main.words/g3-1": [
    "조사가 휴대폰이 유일한 원인임을 증명하지 못해서"
  ],
  "en.h1.main.words/g3-2": [
    "average"
  ],
  "en.h1.main.words/g3-3": [
    "It is",
    "too early",
    "to draw a clear conclusion."
  ],
  "en.h1.main.thefact/c1": [
    "that"
  ],
  "en.h1.main.thefact/c2": [
    "노력하면 늘 보답받는다는 믿음"
  ],
  "en.h1.main.thefact/c3": [
    "많은 학생이 아침을 거른다는 사실이 걱정된다."
  ],
  "en.h1.main.thefact/p1": [
    "I like the idea that we share our notes."
  ],
  "en.h1.main.thefact/p2": [
    [
      "The rumor that he moved away is false.",
      "동격 (내용 풀이)"
    ],
    [
      "The bike that I lost was red.",
      "관계대명사 (빠진 자리)"
    ],
    [
      "It is clear that we need more time.",
      "가주어 It의 진주어"
    ]
  ],
  "en.h1.main.thefact/r1": [
    "몇 초"
  ],
  "en.h1.main.thefact/r2": [
    "However, the fact that our brains can focus on only one thing at a time is well known."
  ],
  "en.h1.main.thefact/r3": [
    "It"
  ],
  "en.h1.main.thefact/a1": [
    "It is true that exercise helps memory."
  ],
  "en.h1.main.thefact/a2": [
    [
      "I heard the news that our team won.",
      "우리 팀이 이겼다는 소식을 들었다."
    ],
    [
      "Whether we go depends on the weather.",
      "우리가 갈지는 날씨에 달려 있다."
    ],
    [
      "What I want is a new bike.",
      "내가 원하는 것은 새 자전거다."
    ]
  ],
  "en.h1.main.thefact/a3": [
    "What she said is true."
  ],
  "en.h1.main.thefact/a4": [
    "Whether"
  ],
  "en.h1.main.thefact/a5": [
    "꿀벌이 춤으로 소통한다는 사실"
  ],
  "en.h1.main.thefact/d1": [
    "비가 올 가능성이 있다."
  ],
  "en.h1.main.thefact/d2": [
    "that"
  ],
  "en.h1.main.thefact/g1-1": [
    "The idea that we can live on Mars excites me."
  ],
  "en.h1.main.thefact/g1-2": [
    "What"
  ],
  "en.h1.main.thefact/g1-3": [
    [
      "That he lied is clear.",
      "It is clear that he lied."
    ],
    [
      "That she won is amazing.",
      "It is amazing that she won."
    ],
    [
      "That we recycle is important.",
      "It is important that we recycle."
    ]
  ],
  "en.h1.main.thefact/g2-1": [
    "학교 축제가 취소된다는 소문"
  ],
  "en.h1.main.thefact/g2-2": [
    "What he needs is more practice.",
    "Whether she agrees is not certain."
  ],
  "en.h1.main.thefact/g2-3": [
    "It is",
    "clear",
    "that we should work together."
  ],
  "en.h1.main.thefact/g3-1": [
    "글의 요지를 정리한다."
  ],
  "en.h1.main.thefact/g3-2": [
    "fact"
  ],
  "en.h1.main.thefact/g3-3": [
    "Whether multitasking",
    "is useful",
    "is still debated."
  ],
  "en.h1.main.read/c1": [
    "첫 물음에 대한 답이나 In short 뒤 문장"
  ],
  "en.h1.main.read/c2": [
    "십 대가 아침에 일찍 일어나기 힘든 까닭"
  ],
  "en.h1.main.read/c3": [
    "result"
  ],
  "en.h1.main.read/p1": [
    [
      "As a result,",
      "원인·결과"
    ],
    [
      "On the other hand,",
      "비교·대조"
    ],
    [
      "One solution is",
      "문제·해결"
    ]
  ],
  "en.h1.main.read/p2": [
    "Teens sleep late because their body clocks change, not because they are lazy."
  ],
  "en.h1.main.read/r1": [
    "약 두 시간"
  ],
  "en.h1.main.read/r2": [
    "In short, teens are not lazy; their bodies simply work on a different schedule."
  ],
  "en.h1.main.read/r3": [
    "lazy"
  ],
  "en.h1.main.read/a1": [
    "문제와 해결"
  ],
  "en.h1.main.read/a2": [
    "Plastic bags are a big problem for the ocean.",
    "One solution is to use cloth bags.",
    "As a result, plastic use dropped."
  ],
  "en.h1.main.read/a3": [
    "비닐봉지 문제는 천 가방과 봉지 값 받기로 줄일 수 있다."
  ],
  "en.h1.main.read/a4": [
    "solution"
  ],
  "en.h1.main.read/a5": [
    "필요한 숫자만 찾아 읽었다."
  ],
  "en.h1.main.read/d1": [
    "두 원이 겹친 그림"
  ],
  "en.h1.main.read/d2": [
    "원인에서 결과로 가는 화살표"
  ],
  "en.h1.main.read/g1-1": [
    "앞 내용과 다른 점이나 반대 내용을 말한다."
  ],
  "en.h1.main.read/g1-2": [
    "short",
    "summary",
    "brief"
  ],
  "en.h1.main.read/g1-3": [
    [
      "skimming",
      "글의 큰 흐름을 빨리 알고 싶을 때"
    ],
    [
      "scanning",
      "숫자·이름 하나를 찾을 때"
    ],
    [
      "rereading",
      "어려운 문장을 다시 이해할 때"
    ]
  ],
  "en.h1.main.read/g2-1": [
    "나무를 심으면 도시가 더 시원해진다."
  ],
  "en.h1.main.read/g2-2": [
    "Scientists say the main reason is a change in the body clock.",
    "During the teenage years, the brain releases the sleep hormone about two hours later than before."
  ],
  "en.h1.main.read/g2-3": [
    "화제를 찾는다.",
    "요지를 한 문장으로 쓴다.",
    "예와 숫자는 뺀다."
  ],
  "en.h1.main.read/g3-1": [
    "십 대가 늦잠 자는 것을 게으름으로 오해하지 말라고"
  ],
  "en.h1.main.read/g3-2": [
    "Plastic bag use",
    "can be reduced",
    "with simple solutions."
  ],
  "en.h1.main.read/g3-3": [
    "reason",
    "cause"
  ],
  "en.h1.main.read/g4-1": [
    "밤 11시, 8시간"
  ],
  "en.h1.main.read/g4-2": [
    "700명"
  ],
  "en.h1.main.read/g4-3": [
    [
      "Text A",
      "example"
    ],
    [
      "Text B",
      "problem-solution"
    ],
    [
      "Text C",
      "compare-contrast"
    ]
  ],
  "en.h1.main.theme/c1": [
    "잠 부족과 스트레스"
  ],
  "en.h1.main.theme/c2": [
    "control"
  ],
  "en.h1.main.theme/p1": [
    [
      "supporter",
      "찬성하는 사람"
    ],
    [
      "critic",
      "반대하는 사람"
    ],
    [
      "keep in touch",
      "연락하며 지내다"
    ]
  ],
  "en.h1.main.theme/p2": [
    "찬성하는 사람들은 많이 쓰는 것이 잠 부족과 관련된다는 사실을 든다."
  ],
  "en.h1.main.theme/r1": [
    "스스로 시간을 관리하는 법을 배워야 해서"
  ],
  "en.h1.main.theme/r2": [
    "The fact that many teens sleep less because of SNS worries me."
  ],
  "en.h1.ut.main/r1-01": [
    "연구"
  ],
  "en.h1.ut.main/r1-02": [
    "늘다, 늘리다"
  ],
  "en.h1.ut.main/r1-03": [
    "attention"
  ],
  "en.h1.ut.main/r1-04": [
    "result",
    "outcome"
  ],
  "en.h1.ut.main/r1-05": [
    "affect"
  ],
  "en.h1.ut.main/r1-06": [
    "the fact that"
  ],
  "en.h1.ut.main/r1-07": [
    "Whether"
  ],
  "en.h1.ut.main/r1-08": [
    "result"
  ],
  "en.h1.ut.main/r1-09": [
    [
      "evidence",
      "증거"
    ],
    [
      "conclude",
      "결론을 내리다"
    ],
    [
      "habit",
      "습관"
    ]
  ],
  "en.h1.ut.main/r1-10": [
    "The news",
    "that she won",
    "made us happy."
  ],
  "en.h1.ut.main/r1-11": [
    "It is clear that we need more time."
  ],
  "en.h1.ut.main/r1-12": [
    "I agree with the idea that we should recycle."
  ],
  "en.h1.ut.main/r1-13": [
    "survey"
  ],
  "en.h1.ut.main/r1-14": [
    "What"
  ],
  "en.h1.ut.main/r1-15": [
    "Noise affects our focus.",
    "Noise has an effect on our focus."
  ],
  "en.h1.ut.main/r1-16": [
    "십 대는 게으른 게 아니라 생체 시계가 달라 늦게 잔다."
  ],
  "en.h1.ut.main/r1-17": [
    "원인과 결과"
  ],
  "en.h1.ut.main/r1-18": [
    "Why do we need sleep?",
    "During sleep, the brain stores what we learned.",
    "In short, sleep is important for learning."
  ],
  "en.h1.ut.main/r1-19": [
    "are를 is로 고친다."
  ],
  "en.h1.ut.main/r1-20": [
    "휴대폰이 잠 부족의 유일한 원인이라는 것"
  ],
  "en.h1.ut.main/r1-21": [
    "1,500명"
  ],
  "en.h1.ut.main/r1-22": [
    "한 번에 한 가지 일에 집중해야 한다."
  ],
  "en.h1.ut.main/r1-23": [
    "Whether multitasking is ever useful is still debated.",
    "What most experts agree on is that we work better when we focus on one task."
  ],
  "en.h1.ut.main/r1-24": [
    "6분"
  ],
  "en.h1.ut.main/r1-25": [
    [
      "Ari",
      "sleep"
    ],
    [
      "Bo",
      "multitasking"
    ],
    [
      "Cy",
      "plastic"
    ]
  ],
  "en.h1.ut.main/r2-01": [
    "결론을 내리다"
  ],
  "en.h1.ut.main/r2-02": [
    "증거"
  ],
  "en.h1.ut.main/r2-03": [
    "decrease"
  ],
  "en.h1.ut.main/r2-04": [
    "brain"
  ],
  "en.h1.ut.main/r2-05": [
    "effect"
  ],
  "en.h1.ut.main/r2-06": [
    "According to"
  ],
  "en.h1.ut.main/r2-07": [
    "that"
  ],
  "en.h1.ut.main/r2-08": [
    "average"
  ],
  "en.h1.ut.main/r2-09": [
    [
      "conclude",
      "conclusion"
    ],
    [
      "suggest",
      "suggestion"
    ],
    [
      "attend",
      "attention"
    ]
  ],
  "en.h1.ut.main/r2-10": [
    "It is",
    "important",
    "that we save water."
  ],
  "en.h1.ut.main/r2-11": [
    "There is evidence that music helps memory."
  ],
  "en.h1.ut.main/r2-12": [
    "Whether he passes depends on his effort."
  ],
  "en.h1.ut.main/r2-13": [
    "evidence"
  ],
  "en.h1.ut.main/r2-14": [
    "affect",
    "influence"
  ],
  "en.h1.ut.main/r2-15": [
    "I heard the news that he moved.",
    "We know the fact that the earth is round."
  ],
  "en.h1.ut.main/r2-16": [
    "늦게 잠드는데 학교가 일찍 시작해서"
  ],
  "en.h1.ut.main/r2-17": [
    "걷기는 몸과 마음 모두에 좋다."
  ],
  "en.h1.ut.main/r2-18": [
    "The river was very dirty.",
    "One solution was to stop factories from dumping waste.",
    "As a result, the river became clean."
  ],
  "en.h1.ut.main/r2-19": [
    "what을 that으로 고친다."
  ],
  "en.h1.ut.main/r2-20": [
    "한 가지 일에 집중할 때 더 잘한다."
  ],
  "en.h1.ut.main/r2-21": [
    "720명"
  ],
  "en.h1.ut.main/r2-22": [
    "비타민이 감기를 막는다는 생각"
  ],
  "en.h1.ut.main/r2-23": [
    "As a result, many teens cannot fall asleep before 11 p.m., even when they try."
  ],
  "en.h1.ut.main/r2-24": [
    "8시간 30분"
  ],
  "en.h1.ut.main/r2-25": [
    [
      "문장 1",
      "For example"
    ],
    [
      "문장 2",
      "However"
    ],
    [
      "문장 3",
      "As a result"
    ]
  ],
  "en.h1.ut.main/r3-01": [
    "습관"
  ],
  "en.h1.ut.main/r3-02": [
    "설문 조사"
  ],
  "en.h1.ut.main/r3-03": [
    "conclude"
  ],
  "en.h1.ut.main/r3-04": [
    "evidence",
    "proof"
  ],
  "en.h1.ut.main/r3-05": [
    "affect"
  ],
  "en.h1.ut.main/r3-06": [
    "As a result"
  ],
  "en.h1.ut.main/r3-07": [
    "What"
  ],
  "en.h1.ut.main/r3-08": [
    "found",
    "showed",
    "proved"
  ],
  "en.h1.ut.main/r3-09": [
    [
      "because",
      "원인·결과"
    ],
    [
      "however",
      "비교·대조"
    ],
    [
      "for example",
      "예시"
    ]
  ],
  "en.h1.ut.main/r3-10": [
    "The fact that he is honest",
    "is something",
    "everyone knows."
  ],
  "en.h1.ut.main/r3-11": [
    "Whether we win or lose is not important."
  ],
  "en.h1.ut.main/r3-12": [
    "It is amazing that she finished first."
  ],
  "en.h1.ut.main/r3-13": [
    "attention"
  ],
  "en.h1.ut.main/r3-14": [
    "solution",
    "answer"
  ],
  "en.h1.ut.main/r3-15": [
    "Eating breakfast helps students learn better, so they should not skip it."
  ],
  "en.h1.ut.main/r3-16": [
    "원인과 결과"
  ],
  "en.h1.ut.main/r3-17": [
    "먼저 제목과 첫 문장을 훑어 읽었다."
  ],
  "en.h1.ut.main/r3-18": [
    "글의 화제를 찾는다.",
    "요지를 한 문장으로 쓴다.",
    "숫자와 예는 뺀다."
  ],
  "en.h1.ut.main/r3-19": [
    "are를 is로 고친다."
  ],
  "en.h1.ut.main/r3-20": [
    "휴대폰이 유일한 원인인지 증명하지 못해서"
  ],
  "en.h1.ut.main/r3-21": [
    "4시간 40분"
  ],
  "en.h1.ut.main/r3-22": [
    "문어의 심장이 세 개라는 사실"
  ],
  "en.h1.ut.main/r3-23": [
    "It is clear that these seconds add up during the day."
  ],
  "en.h1.ut.main/r3-24": [
    "15장"
  ],
  "en.h1.ut.main/r3-25": [
    [
      "글 X",
      "Venn diagram"
    ],
    [
      "글 Y",
      "timeline"
    ],
    [
      "글 Z",
      "cause-effect arrows"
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

const nodeIds = ["en.h1.main.words", "en.h1.main.thefact", "en.h1.main.read", "en.h1.main.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.main");
if (!ut) throw new Error("en.h1.ut.main 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 2단원 Main Ideas (T279) 정답", () => {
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

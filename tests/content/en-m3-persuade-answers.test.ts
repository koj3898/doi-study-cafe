import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 7단원 Persuade Me (T240) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.persuade.words/c1": [
    "증거"
  ],
  "en.m3.persuade.words/c2": [
    "단점"
  ],
  "en.m3.persuade.words/c3": [
    "disagree"
  ],
  "en.m3.persuade.words/p1": [
    "The library opens at 9 a.m."
  ],
  "en.m3.persuade.words/p2": [
    [
      "Our school has 600 students.",
      "사실"
    ],
    [
      "Our school needs a bigger gym.",
      "의견"
    ],
    [
      "I believe school uniforms are useful.",
      "의견 (I believe)"
    ]
  ],
  "en.m3.persuade.words/r1": [
    "30명 중 24명"
  ],
  "en.m3.persuade.words/r2": [
    "One solution is to start school ten minutes earlier."
  ],
  "en.m3.persuade.words/r3": [
    "disagreed"
  ],
  "en.m3.persuade.words/a1": [
    "support"
  ],
  "en.m3.persuade.words/a2": [
    [
      "claim",
      "주장"
    ],
    [
      "benefit",
      "이로운 점"
    ],
    [
      "solution",
      "해결책"
    ]
  ],
  "en.m3.persuade.words/a3": [
    "그의 주장에는 증거가 없다."
  ],
  "en.m3.persuade.words/a4": [
    "opinion"
  ],
  "en.m3.persuade.words/a5": [
    "의견"
  ],
  "en.m3.persuade.words/d1": [
    "상대 말을 존중하며 반대한다."
  ],
  "en.m3.persuade.words/d2": [
    "부분적으로 찬성해."
  ],
  "en.m3.persuade.words/g1-1": [
    "disagree, oppose"
  ],
  "en.m3.persuade.words/g1-2": [
    "evidence"
  ],
  "en.m3.persuade.words/g1-3": [
    [
      "I see your point, but",
      "네 말도 알겠지만"
    ],
    [
      "That's a good point.",
      "좋은 지적이야."
    ],
    [
      "I partly agree.",
      "부분적으로 찬성해."
    ]
  ],
  "en.m3.persuade.words/g2-1": [
    "설문에서 학생 80%가 찬성했다."
  ],
  "en.m3.persuade.words/g2-2": [
    "Cats are the cutest pets.",
    "Everyone should adopt a pet."
  ],
  "en.m3.persuade.words/g2-3": [
    "I",
    "don't agree",
    "with your opinion."
  ],
  "en.m3.persuade.words/g3-1": [
    "A study found that fast food has a lot of salt and fat."
  ],
  "en.m3.persuade.words/g3-2": [
    "benefits",
    "advantages"
  ],
  "en.m3.persuade.words/g3-3": [
    "This",
    "is",
    "our solution."
  ],
  "en.m3.persuade.however/c1": [
    "However"
  ],
  "en.m3.persuade.however/c2": [
    "Therefore"
  ],
  "en.m3.persuade.however/c3": [
    "플라스틱은 값이 싸다. 하지만 환경을 해친다."
  ],
  "en.m3.persuade.however/p1": [
    "Although he was tired, he finished his homework."
  ],
  "en.m3.persuade.however/p2": [
    [
      "However,",
      "앞과 반대되는 문장을 이음"
    ],
    [
      "Therefore,",
      "결론이나 결과를 이음"
    ],
    [
      "Although ~,",
      "인정하면서 반대 내용을 이어 한 문장을 만듦"
    ]
  ],
  "en.m3.persuade.however/r1": [
    "선생님은 적당한 양의 숙제를 내야 한다."
  ],
  "en.m3.persuade.however/r2": [
    "Although it takes time, it builds good study habits."
  ],
  "en.m3.persuade.however/r3": [
    "However"
  ],
  "en.m3.persuade.however/a1": [
    "Even though it was late, she kept reading."
  ],
  "en.m3.persuade.however/a2": [
    [
      "The taxi was very fast.",
      "Therefore, I arrived on time."
    ],
    [
      "I left home early.",
      "However, I missed the bus."
    ],
    [
      "Although I ran fast,",
      "I missed the bus."
    ]
  ],
  "en.m3.persuade.however/a3": [
    "Despite"
  ],
  "en.m3.persuade.however/a4": [
    "Therefore",
    "So"
  ],
  "en.m3.persuade.however/a5": [
    "우리는 자전거를 더 타야 한다."
  ],
  "en.m3.persuade.however/d1": [
    "게다가"
  ],
  "en.m3.persuade.however/d2": [
    "In conclusion,"
  ],
  "en.m3.persuade.however/g1-1": [
    "Although it was expensive, I bought it."
  ],
  "en.m3.persuade.however/g1-2": [
    "However"
  ],
  "en.m3.persuade.however/g1-3": [
    "It was sunny. Therefore, we went to the beach.",
    "Even though she was sick, she came to school."
  ],
  "en.m3.persuade.however/g2-1": [
    "게임이 재미있다는 것"
  ],
  "en.m3.persuade.however/g2-2": [
    "Although",
    "it rained,",
    "we played soccer."
  ],
  "en.m3.persuade.however/g2-3": [
    "However를 Therefore로 고친다."
  ],
  "en.m3.persuade.however/g3-1": [
    "Therefore,",
    "we should",
    "reduce waste."
  ],
  "en.m3.persuade.however/g3-2": [
    "though"
  ],
  "en.m3.persuade.however/g3-3": [
    "숙제"
  ],
  "en.m3.persuade.essay/c1": [
    "I believe that ~"
  ],
  "en.m3.persuade.essay/c2": [
    "학교에서 매주 종이 50kg쯤을 버린다는 조사 결과"
  ],
  "en.m3.persuade.essay/c3": [
    "According"
  ],
  "en.m3.persuade.essay/p1": [
    [
      "In my opinion, we need more trees.",
      "주장"
    ],
    [
      "For example, trees give shade in summer.",
      "예"
    ],
    [
      "Some people say trees cost money.",
      "반론"
    ]
  ],
  "en.m3.persuade.essay/p2": [
    "쓰레기를 분류하는 데는 몇 초밖에 안 걸린다."
  ],
  "en.m3.persuade.essay/r1": [
    "학생들이 환경을 아끼는 법을 배운다."
  ],
  "en.m3.persuade.essay/r2": [
    "Therefore, we should start a recycling program right away."
  ],
  "en.m3.persuade.essay/r3": [
    "reduces"
  ],
  "en.m3.persuade.essay/a1": [
    "학교 급식에 채소를 더 넣어야 한다."
  ],
  "en.m3.persuade.essay/a2": [
    "2023년 보고서에 따르면 휴대폰이 수업에 방해가 된다."
  ],
  "en.m3.persuade.essay/a3": [
    "A 2023 report showed that phones distract students in class."
  ],
  "en.m3.persuade.essay/a4": [
    "Some people say",
    "that",
    "uniforms are uncomfortable."
  ],
  "en.m3.persuade.essay/a5": [
    "공원이 많은 도시는 사람들이 더 많이 걷는다."
  ],
  "en.m3.persuade.essay/d1": [
    "According to a 2024 survey, 70% of teens sleep less than 8 hours."
  ],
  "en.m3.persuade.essay/d2": [
    "전문가의 말"
  ],
  "en.m3.persuade.essay/g1-1": [
    "Some people say that ~"
  ],
  "en.m3.persuade.essay/g1-2": [
    "opinion"
  ],
  "en.m3.persuade.essay/g1-3": [
    [
      "I believe that pets make us happy.",
      "주장"
    ],
    [
      "A 2022 study found that pet owners feel less stress.",
      "증거"
    ],
    [
      "Therefore, families should consider having a pet.",
      "결론"
    ]
  ],
  "en.m3.persuade.essay/g2-1": [
    "자전거 도로를 만들면 안전해진다."
  ],
  "en.m3.persuade.essay/g2-2": [
    "First, recycling reduces the amount of trash.",
    "Second, it teaches students to care for the environment."
  ],
  "en.m3.persuade.essay/g2-3": [
    "I believe that ~",
    "First, ~",
    "Some people say ~. However, ~",
    "Therefore, ~"
  ],
  "en.m3.persuade.essay/g3-1": [
    "Longer breaks help students focus better in the next class."
  ],
  "en.m3.persuade.essay/g3-2": [
    "In conclusion,",
    "we should",
    "act together."
  ],
  "en.m3.persuade.essay/g3-3": [
    "First",
    "Firstly"
  ],
  "en.m3.persuade.essay/g4-1": [
    "16명"
  ],
  "en.m3.persuade.essay/g4-2": [
    "15번"
  ],
  "en.m3.persuade.essay/g4-3": [
    [
      "Hana",
      "claim"
    ],
    [
      "Joon",
      "rebuttal"
    ],
    [
      "Kai",
      "conclusion"
    ]
  ],
  "en.m3.persuade.theme/c1": [
    "10,000곳"
  ],
  "en.m3.persuade.theme/c2": [
    "endangered"
  ],
  "en.m3.persuade.theme/p1": [
    [
      "endangered",
      "멸종 위기의"
    ],
    [
      "wildlife",
      "야생 동물"
    ],
    [
      "nature reserve",
      "자연 보호 구역"
    ]
  ],
  "en.m3.persuade.theme/p2": [
    "하지만 동물원의 많은 동물은 야생의 보금자리보다 훨씬 좁은 곳에서 산다."
  ],
  "en.m3.persuade.theme/r1": [
    "동물원 대신 자연 보호 구역을 지원해야 한다."
  ],
  "en.m3.persuade.theme/r2": [
    "For example, zoos helped the number of pandas grow."
  ],
  "en.m3.ut.persuade/r1-01": [
    "의견"
  ],
  "en.m3.ut.persuade/r1-02": [
    "이로운 점"
  ],
  "en.m3.ut.persuade/r1-03": [
    "agree"
  ],
  "en.m3.ut.persuade/r1-04": [
    "solution"
  ],
  "en.m3.ut.persuade/r1-05": [
    "Therefore"
  ],
  "en.m3.ut.persuade/r1-06": [
    "사실"
  ],
  "en.m3.ut.persuade/r1-07": [
    "Although"
  ],
  "en.m3.ut.persuade/r1-08": [
    "However",
    "But"
  ],
  "en.m3.ut.persuade/r1-09": [
    [
      "claim",
      "주장"
    ],
    [
      "evidence",
      "증거"
    ],
    [
      "drawback",
      "단점"
    ]
  ],
  "en.m3.ut.persuade/r1-10": [
    "Although",
    "I was tired,",
    "I finished studying."
  ],
  "en.m3.ut.persuade/r1-11": [
    "Some people say that tests are stressful."
  ],
  "en.m3.ut.persuade/r1-12": [
    "Even though it snowed, the school opened."
  ],
  "en.m3.ut.persuade/r1-13": [
    "evidence"
  ],
  "en.m3.ut.persuade/r1-14": [
    "According"
  ],
  "en.m3.ut.persuade/r1-15": [
    "Seoul is the most exciting city.",
    "We should visit Seoul more often."
  ],
  "en.m3.ut.persuade/r1-16": [
    "학교에 재활용 활동이 있어야 한다."
  ],
  "en.m3.ut.persuade/r1-17": [
    "우리는 일찍 자야 한다."
  ],
  "en.m3.ut.persuade/r1-18": [
    "I believe that our town needs more parks.",
    "First, parks give us fresh air.",
    "Some people say parks cost a lot. However, they make people healthier.",
    "Therefore, we need more parks."
  ],
  "en.m3.ut.persuade/r1-19": [
    "but을 뺀다."
  ],
  "en.m3.ut.persuade/r1-20": [
    "숙제는 시간이 걸린다."
  ],
  "en.m3.ut.persuade/r1-21": [
    "90명"
  ],
  "en.m3.ut.persuade/r1-22": [
    "전기차는 연료비가 적게 든다."
  ],
  "en.m3.ut.persuade/r1-23": [
    "First, recycling reduces the amount of trash.",
    "Second, it teaches students to care for the environment.",
    "Some people say that recycling takes too much time. However, it only takes a few seconds to sort trash.",
    "Therefore, we should start a recycling program right away."
  ],
  "en.m3.ut.persuade/r1-24": [
    "14분 30초"
  ],
  "en.m3.ut.persuade/r1-25": [
    [
      "Ari",
      "trees"
    ],
    [
      "Bin",
      "bike lanes"
    ],
    [
      "Cho",
      "buses"
    ]
  ],
  "en.m3.ut.persuade/r2-01": [
    "주장"
  ],
  "en.m3.ut.persuade/r2-02": [
    "반대하다"
  ],
  "en.m3.ut.persuade/r2-03": [
    "reason"
  ],
  "en.m3.ut.persuade/r2-04": [
    "evidence"
  ],
  "en.m3.ut.persuade/r2-05": [
    "However"
  ],
  "en.m3.ut.persuade/r2-06": [
    "의견"
  ],
  "en.m3.ut.persuade/r2-07": [
    "Despite"
  ],
  "en.m3.ut.persuade/r2-08": [
    "Therefore",
    "So"
  ],
  "en.m3.ut.persuade/r2-09": [
    [
      "I studied every day.",
      "Therefore, I passed the test."
    ],
    [
      "I went to bed early.",
      "However, I felt tired."
    ],
    [
      "Although I slept well,",
      "I felt tired."
    ]
  ],
  "en.m3.ut.persuade/r2-10": [
    "In my opinion,",
    "we should",
    "save water."
  ],
  "en.m3.ut.persuade/r2-11": [
    "In conclusion, we should protect the ocean."
  ],
  "en.m3.ut.persuade/r2-12": [
    "The game was hard. However, we won."
  ],
  "en.m3.ut.persuade/r2-13": [
    "solution"
  ],
  "en.m3.ut.persuade/r2-14": [
    "say"
  ],
  "en.m3.ut.persuade/r2-15": [
    "A week has seven days.",
    "The Han River flows through Seoul."
  ],
  "en.m3.ut.persuade/r2-16": [
    "분류는 몇 초밖에 안 걸린다."
  ],
  "en.m3.ut.persuade/r2-17": [
    "조사에서 학생 70%가 아침을 거른다."
  ],
  "en.m3.ut.persuade/r2-18": [
    "Although",
    "it is difficult,",
    "it is worth trying."
  ],
  "en.m3.ut.persuade/r2-19": [
    "However를 Therefore로 고친다."
  ],
  "en.m3.ut.persuade/r2-20": [
    "Some students spend more than two hours on homework every night."
  ],
  "en.m3.ut.persuade/r2-21": [
    "25%"
  ],
  "en.m3.ut.persuade/r2-22": [
    "교복이 비싸다는 것"
  ],
  "en.m3.ut.persuade/r2-23": [
    "B: I disagree. A 2023 report showed that phones distract students in class.",
    "B: That's a good point. However, rules are hard to check."
  ],
  "en.m3.ut.persuade/r2-24": [
    "24가지"
  ],
  "en.m3.ut.persuade/r2-25": [
    [
      "Dan",
      "agree"
    ],
    [
      "Eun",
      "partly agree"
    ],
    [
      "Fin",
      "disagree"
    ]
  ],
  "en.m3.ut.persuade/r3-01": [
    "단점"
  ],
  "en.m3.ut.persuade/r3-02": [
    "뒷받침하다"
  ],
  "en.m3.ut.persuade/r3-03": [
    "fact"
  ],
  "en.m3.ut.persuade/r3-04": [
    "agree"
  ],
  "en.m3.ut.persuade/r3-05": [
    "Therefore"
  ],
  "en.m3.ut.persuade/r3-06": [
    "However"
  ],
  "en.m3.ut.persuade/r3-07": [
    "Even though"
  ],
  "en.m3.ut.persuade/r3-08": [
    "conclusion"
  ],
  "en.m3.ut.persuade/r3-09": [
    [
      "I believe that reading is important.",
      "주장"
    ],
    [
      "For example, reading helps us learn new words.",
      "예"
    ],
    [
      "Therefore, we should read every day.",
      "결론"
    ]
  ],
  "en.m3.ut.persuade/r3-10": [
    "Therefore,",
    "we should",
    "plant more trees."
  ],
  "en.m3.ut.persuade/r3-11": [
    "Although it was raining, the game continued."
  ],
  "en.m3.ut.persuade/r3-12": [
    "Despite the cold, we went swimming."
  ],
  "en.m3.ut.persuade/r3-13": [
    "benefit"
  ],
  "en.m3.ut.persuade/r3-14": [
    "example",
    "instance"
  ],
  "en.m3.ut.persuade/r3-15": [
    "Although he was sick, he went to work.",
    "Although I was full, I ate dessert."
  ],
  "en.m3.ut.persuade/r3-16": [
    "학교가 매주 종이 50kg쯤을 버린다는 조사"
  ],
  "en.m3.ut.persuade/r3-17": [
    "도서관을 주말에도 열어야 한다."
  ],
  "en.m3.ut.persuade/r3-18": [
    "Many people say homework is boring.",
    "However, homework helps us review.",
    "Therefore, teachers should give a reasonable amount."
  ],
  "en.m3.ut.persuade/r3-19": [
    "Despite를 Although로 고친다."
  ],
  "en.m3.ut.persuade/r3-20": [
    "Although phones can be a distraction, schools can set clear rules."
  ],
  "en.m3.ut.persuade/r3-21": [
    "40%"
  ],
  "en.m3.ut.persuade/r3-22": [
    "한 학교가 쉬는 시간을 늘리자 성적이 올랐다."
  ],
  "en.m3.ut.persuade/r3-23": [
    "However, homework helps us review what we learned in class.",
    "Although it takes time, it builds good study habits.",
    "Therefore, teachers should give a reasonable amount of homework."
  ],
  "en.m3.ut.persuade/r3-24": [
    "23명"
  ],
  "en.m3.ut.persuade/r3-25": [
    [
      "Gil",
      "survey"
    ],
    [
      "Hye",
      "example"
    ],
    [
      "Ian",
      "expert"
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

const nodeIds = ["en.m3.persuade.words", "en.m3.persuade.however", "en.m3.persuade.essay", "en.m3.persuade.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.persuade");
if (!ut) throw new Error("en.m3.ut.persuade 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 7단원 Persuade Me (T240) 정답", () => {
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

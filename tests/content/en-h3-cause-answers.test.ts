import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 4단원 Cause and Effect (T297) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.cause.words/c1": [
    "소비자"
  ],
  "en.h3.cause.words/c2": [
    "유행"
  ],
  "en.h3.cause.words/c3": [
    "factory"
  ],
  "en.h3.cause.words/p1": [
    "production"
  ],
  "en.h3.cause.words/p2": [
    [
      "consumption",
      "소비"
    ],
    [
      "producer",
      "생산자"
    ],
    [
      "wasteful",
      "낭비하는"
    ]
  ],
  "en.h3.cause.words/r1": [
    "5,000장"
  ],
  "en.h3.cause.words/r2": [
    "After the visit, I decided to buy fewer but better-quality clothes."
  ],
  "en.h3.cause.words/r3": [
    "landfills",
    "landfill",
    "a landfill",
    "the landfill"
  ],
  "en.h3.cause.words/a1": [
    "quality"
  ],
  "en.h3.cause.words/a2": [
    [
      "demand",
      "수요"
    ],
    [
      "cheap",
      "값싼"
    ],
    [
      "recycle",
      "재활용하다"
    ]
  ],
  "en.h3.cause.words/a3": [
    "값싼 옷은 품질이 낮은 경우가 많다."
  ],
  "en.h3.cause.words/a4": [
    "consumption",
    "use"
  ],
  "en.h3.cause.words/a5": [
    "새로운 유행 때문에"
  ],
  "en.h3.cause.words/d1": [
    "대량 생산"
  ],
  "en.h3.cause.words/d2": [
    "중고 옷"
  ],
  "en.h3.cause.words/g1-1": [
    "consumer, producer"
  ],
  "en.h3.cause.words/g1-2": [
    "wasteful"
  ],
  "en.h3.cause.words/g1-3": [
    [
      "landfill",
      "a place where trash is buried"
    ],
    [
      "trend",
      "a style that many people follow now"
    ],
    [
      "secondhand",
      "used by someone before"
    ]
  ],
  "en.h3.cause.words/g2-1": [
    "적게 사되 좋은 품질로 사기"
  ],
  "en.h3.cause.words/g2-2": [
    "The factory's production is high.",
    "Consumers want cheap products."
  ],
  "en.h3.cause.words/g2-3": [
    "When a trend",
    "ends,",
    "unsold clothes become waste."
  ],
  "en.h3.cause.words/g3-1": [
    "쓰레기 매립지"
  ],
  "en.h3.cause.words/g3-2": [
    "demand"
  ],
  "en.h3.cause.words/g3-3": [
    "The factory produces",
    "about 5,000 shirts",
    "a day."
  ],
  "en.h3.cause.result/c1": [
    "such"
  ],
  "en.h3.cause.result/c2": [
    "so"
  ],
  "en.h3.cause.result/c3": [
    "날씨가 너무 좋아서 우리는 소풍을 갔다."
  ],
  "en.h3.cause.result/p1": [
    "in"
  ],
  "en.h3.cause.result/p2": [
    [
      "Now that it has stopped raining, we can go out.",
      "비가 그쳤으니 이제 나갈 수 있다."
    ],
    [
      "The flood resulted from heavy rain.",
      "홍수는 폭우 때문에 일어났다."
    ],
    [
      "Lack of sleep can lead to mistakes.",
      "잠이 모자라면 실수로 이어질 수 있다."
    ]
  ],
  "en.h3.cause.result/r1": [
    "공장에서 천을 물들이는 일"
  ],
  "en.h3.cause.result/r2": [
    "Now that shopping online is easy, people buy clothes even more often."
  ],
  "en.h3.cause.result/r3": [
    "in"
  ],
  "en.h3.cause.result/a1": [
    "이제 버스가 있으니 학교에 더 일찍 간다"
  ],
  "en.h3.cause.result/a2": [
    "It was such a cold day that the lake froze."
  ],
  "en.h3.cause.result/a3": [
    "careless driving"
  ],
  "en.h3.cause.result/a4": [
    "lead",
    "contribute"
  ],
  "en.h3.cause.result/a5": [
    "The clothes are",
    "so cheap",
    "that people buy more than they need."
  ],
  "en.h3.cause.result/d1": [
    "Thanks to"
  ],
  "en.h3.cause.result/d2": [
    "due to"
  ],
  "en.h3.cause.result/g1-1": [
    "The flood resulted from heavy rain."
  ],
  "en.h3.cause.result/g1-2": [
    "such"
  ],
  "en.h3.cause.result/g1-3": [
    [
      "Now that summer vacation has started,",
      "I can sleep late."
    ],
    [
      "The music was so loud",
      "that I couldn't hear you."
    ],
    [
      "Too much screen time can lead",
      "to eye problems."
    ]
  ],
  "en.h3.cause.result/g2-1": [
    "지나치게 많이 사는 것이 섬유 쓰레기를 낳는다"
  ],
  "en.h3.cause.result/g2-2": [
    "The clothes are so cheap that many people buy more than they need.",
    "Now that shopping online is easy, people buy clothes even more often.",
    "This overbuying results in huge amounts of textile waste.",
    "In addition, much water pollution results from dyeing fabric in factories.",
    "Such a fast cycle of buying and throwing away leads to serious problems for the planet."
  ],
  "en.h3.cause.result/g2-3": [
    "Now that",
    "shopping online is easy,",
    "people buy clothes more often."
  ],
  "en.h3.cause.result/g3-1": [
    "새 스타일·값싼 옷 → 지나친 구매 → 섬유 쓰레기·물 오염 → 지구의 문제"
  ],
  "en.h3.cause.result/g3-2": [
    "now"
  ],
  "en.h3.cause.result/g3-3": [
    "Much water pollution",
    "results from",
    "dyeing fabric."
  ],
  "en.h3.cause.write/c1": [
    "수업 중 휴대폰 금지 규칙"
  ],
  "en.h3.cause.write/c2": [
    "앞 내용의 결과를 말한다"
  ],
  "en.h3.cause.write/c3": [
    "effects",
    "results",
    "consequences",
    "outcomes",
    "impacts"
  ],
  "en.h3.cause.write/p1": [
    [
      "First,",
      "첫 번째 결과를 꺼낸다"
    ],
    [
      "As a result,",
      "앞 일의 결과를 말한다"
    ],
    [
      "In conclusion,",
      "글을 정리한다"
    ]
  ],
  "en.h3.cause.write/p2": [
    "Because I practiced every day, my piano skills improved."
  ],
  "en.h3.cause.write/r1": [
    "약 10%"
  ],
  "en.h3.cause.write/r2": [
    "[5] In addition, students talked to each other more during breaks, which led to new friendships."
  ],
  "en.h3.cause.write/r3": [
    "attention"
  ],
  "en.h3.cause.write/a1": [
    "매일 걸어서 학교에 가서 더 건강해졌다"
  ],
  "en.h3.cause.write/a2": [
    "Last month, I started going to bed earlier.",
    "As a result, I felt less tired in class.",
    "In conclusion, the change was good for me."
  ],
  "en.h3.cause.write/a3": [
    "규칙이 처음엔 스트레스를 주었지만 결과는 대체로 긍정적이었다"
  ],
  "en.h3.cause.write/a4": [
    "positive",
    "good"
  ],
  "en.h3.cause.write/a5": [
    "더 집중하게 된 까닭을 밝힌다"
  ],
  "en.h3.cause.write/d1": [
    "더 집중한 것"
  ],
  "en.h3.cause.write/d2": [
    "성적이 떨어진다"
  ],
  "en.h3.cause.write/g1-1": [
    "사건 → 결과 1(집중) → 결과 2(점수) → 결과 3(우정) → 정리"
  ],
  "en.h3.cause.write/g1-2": [
    "semester",
    "term"
  ],
  "en.h3.cause.write/g1-3": [
    [
      "Our school started a no-phone rule.",
      "원인이 된 사건"
    ],
    [
      "Our test scores rose by about 10%.",
      "결과"
    ],
    [
      "Its effects were mostly positive.",
      "글쓴이의 정리"
    ]
  ],
  "en.h3.cause.write/g2-1": [
    "원인과 결과가 거꾸로 된 문장"
  ],
  "en.h3.cause.write/g2-2": [
    "[3] First, because we could not check our phones, we paid more attention in class.",
    "[4] As a result, our test scores rose by about 10% in one semester.",
    "[5] In addition, students talked to each other more during breaks, which led to new friendships."
  ],
  "en.h3.cause.write/g2-3": [
    "내가 겪은 사건을 정한다.",
    "결과 두세 개를 떠올린다.",
    "신호 말로 결과를 잇는다."
  ],
  "en.h3.cause.write/g3-1": [
    "쉬는 시간에 학생들이 서로 더 많이 이야기한 것"
  ],
  "en.h3.cause.write/g3-2": [
    "As a result,",
    "I felt less tired",
    "in class."
  ],
  "en.h3.cause.write/g3-3": [
    "conclusion",
    "short",
    "summary"
  ],
  "en.h3.cause.write/g4-1": [
    "77점"
  ],
  "en.h3.cause.write/g4-2": [
    "60분"
  ],
  "en.h3.cause.write/g4-3": [
    [
      "Ari",
      "First"
    ],
    [
      "Ben",
      "As a result"
    ],
    [
      "Cal",
      "In conclusion"
    ]
  ],
  "en.h3.cause.theme/c1": [
    "옷이 무척 싸기 때문에"
  ],
  "en.h3.cause.theme/c2": [
    "waste"
  ],
  "en.h3.cause.theme/p1": [
    [
      "trendy",
      "유행하는"
    ],
    [
      "take responsibility",
      "책임을 지다"
    ],
    [
      "government",
      "정부"
    ]
  ],
  "en.h3.cause.theme/p2": [
    "그들은 옷을 너무 많이 만들어서 엄청난 쓰레기로 이어진다."
  ],
  "en.h3.cause.theme/r1": [
    "덜 사고 중고 옷을 고르기"
  ],
  "en.h3.cause.theme/r2": [
    "They make so many clothes that it leads to huge waste."
  ],
  "en.h3.ut.cause/r1-01": [
    "공장"
  ],
  "en.h3.ut.cause/r1-02": [
    "소비하다"
  ],
  "en.h3.ut.cause/r1-03": [
    "quality"
  ],
  "en.h3.ut.cause/r1-04": [
    "landfill"
  ],
  "en.h3.ut.cause/r1-05": [
    "so"
  ],
  "en.h3.ut.cause/r1-06": [
    "results in"
  ],
  "en.h3.ut.cause/r1-07": [
    "consumption"
  ],
  "en.h3.ut.cause/r1-08": [
    "cheap",
    "inexpensive"
  ],
  "en.h3.ut.cause/r1-09": [
    [
      "product",
      "제품"
    ],
    [
      "demand",
      "수요"
    ],
    [
      "waste",
      "쓰레기"
    ]
  ],
  "en.h3.ut.cause/r1-10": [
    "Now that",
    "the exam is over,",
    "we can relax."
  ],
  "en.h3.ut.cause/r1-11": [
    "It was such a funny story that we laughed."
  ],
  "en.h3.ut.cause/r1-12": [
    "The traffic jam resulted from an accident."
  ],
  "en.h3.ut.cause/r1-13": [
    "recycle"
  ],
  "en.h3.ut.cause/r1-14": [
    "producer",
    "maker",
    "manufacturer"
  ],
  "en.h3.ut.cause/r1-15": [
    "It was such a hot day that we stayed inside.",
    "The room was so dark that I couldn't see."
  ],
  "en.h3.ut.cause/r1-16": [
    "새 유행 때문에 소비자 수요가 빨리 바뀐다"
  ],
  "en.h3.ut.cause/r1-17": [
    "밤늦게까지 휴대폰을 본 것"
  ],
  "en.h3.ut.cause/r1-18": [
    "Last spring, our class started a school garden.",
    "As a result, we ate more fresh vegetables at lunch.",
    "In conclusion, the garden made our school greener and happier."
  ],
  "en.h3.ut.cause/r1-19": [
    "so an easy question을 such an easy question으로 고친다."
  ],
  "en.h3.ut.cause/r1-20": [
    "온라인 쇼핑이 쉬워져서"
  ],
  "en.h3.ut.cause/r1-21": [
    "1,000장"
  ],
  "en.h3.ut.cause/r1-22": [
    "내 습관 하나의 결과 두 가지 쓰기"
  ],
  "en.h3.ut.cause/r1-23": [
    "When a trend ends, many unsold shirts become waste."
  ],
  "en.h3.ut.cause/r1-24": [
    "10,800L"
  ],
  "en.h3.ut.cause/r1-25": [
    [
      "Ana",
      "sell"
    ],
    [
      "Bo",
      "repair"
    ],
    [
      "Cy",
      "donate"
    ]
  ],
  "en.h3.ut.cause/r2-01": [
    "유행"
  ],
  "en.h3.ut.cause/r2-02": [
    "제품"
  ],
  "en.h3.ut.cause/r2-03": [
    "recycle"
  ],
  "en.h3.ut.cause/r2-04": [
    "consumer",
    "buyer",
    "customer"
  ],
  "en.h3.ut.cause/r2-05": [
    "such"
  ],
  "en.h3.ut.cause/r2-06": [
    "now that"
  ],
  "en.h3.ut.cause/r2-07": [
    "product"
  ],
  "en.h3.ut.cause/r2-08": [
    "to"
  ],
  "en.h3.ut.cause/r2-09": [
    [
      "trend",
      "유행"
    ],
    [
      "landfill",
      "쓰레기 매립지"
    ],
    [
      "consumer",
      "소비자"
    ]
  ],
  "en.h3.ut.cause/r2-10": [
    "The flood",
    "resulted from",
    "three days of rain."
  ],
  "en.h3.ut.cause/r2-11": [
    "The test was so hard that I couldn't finish."
  ],
  "en.h3.ut.cause/r2-12": [
    "bad grades"
  ],
  "en.h3.ut.cause/r2-13": [
    "landfill"
  ],
  "en.h3.ut.cause/r2-14": [
    "production",
    "output"
  ],
  "en.h3.ut.cause/r2-15": [
    "Smoking results in health problems.",
    "Hard work leads to success."
  ],
  "en.h3.ut.cause/r2-16": [
    "속상함, 스트레스"
  ],
  "en.h3.ut.cause/r2-17": [
    "용돈을 더 많이 모았다"
  ],
  "en.h3.ut.cause/r2-18": [
    "Toy prices dropped a lot.",
    "Families bought more toys than they needed.",
    "As a result, the pile of old toys got bigger."
  ],
  "en.h3.ut.cause/r2-19": [
    "resulted in을 resulted from으로 고친다."
  ],
  "en.h3.ut.cause/r2-20": [
    "재활용된다"
  ],
  "en.h3.ut.cause/r2-21": [
    "450벌"
  ],
  "en.h3.ut.cause/r2-22": [
    "소비자도 습관을 바꿔야 한다"
  ],
  "en.h3.ut.cause/r2-23": [
    "In addition, much water pollution results from dyeing fabric in factories."
  ],
  "en.h3.ut.cause/r2-24": [
    "4,500톤"
  ],
  "en.h3.ut.cause/r2-25": [
    [
      "Dan",
      "sleep"
    ],
    [
      "Eva",
      "phones"
    ],
    [
      "Finn",
      "exercise"
    ]
  ],
  "en.h3.ut.cause/r3-01": [
    "수요"
  ],
  "en.h3.ut.cause/r3-02": [
    "값싼"
  ],
  "en.h3.ut.cause/r3-03": [
    "produce"
  ],
  "en.h3.ut.cause/r3-04": [
    "quality"
  ],
  "en.h3.ut.cause/r3-05": [
    "in"
  ],
  "en.h3.ut.cause/r3-06": [
    "lead to"
  ],
  "en.h3.ut.cause/r3-07": [
    "wasteful"
  ],
  "en.h3.ut.cause/r3-08": [
    "recycle",
    "reuse"
  ],
  "en.h3.ut.cause/r3-09": [
    [
      "produce",
      "생산하다"
    ],
    [
      "quality",
      "품질"
    ],
    [
      "cheap",
      "값싼"
    ]
  ],
  "en.h3.ut.cause/r3-10": [
    "The movie was",
    "so sad",
    "that I cried."
  ],
  "en.h3.ut.cause/r3-11": [
    "The fire resulted from a cigarette."
  ],
  "en.h3.ut.cause/r3-12": [
    "네가 왔으니 이제 시작할 수 있다."
  ],
  "en.h3.ut.cause/r3-13": [
    "consumer"
  ],
  "en.h3.ut.cause/r3-14": [
    "resulted",
    "came",
    "results",
    "comes",
    "stems",
    "stemmed"
  ],
  "en.h3.ut.cause/r3-15": [
    "They are such kind people.",
    "It was such a beautiful sunset."
  ],
  "en.h3.ut.cause/r3-16": [
    "휴대폰을 볼 수 없어서"
  ],
  "en.h3.ut.cause/r3-17": [
    "글의 정리"
  ],
  "en.h3.ut.cause/r3-18": [
    "Mina joined a study group.",
    "She studied more regularly.",
    "Her grades went up."
  ],
  "en.h3.ut.cause/r3-19": [
    "such cold를 so cold로 고친다."
  ],
  "en.h3.ut.cause/r3-20": [
    "빨리 사고 버리는 순환"
  ],
  "en.h3.ut.cause/r3-21": [
    "10,000원"
  ],
  "en.h3.ut.cause/r3-22": [
    "옷을 고쳐 입으면 쓰레기를 줄일 수 있다"
  ],
  "en.h3.ut.cause/r3-23": [
    "[4] As a result, our test scores rose by about 10% in one semester."
  ],
  "en.h3.ut.cause/r3-24": [
    "15만 벌"
  ],
  "en.h3.ut.cause/r3-25": [
    [
      "Gia",
      "result in"
    ],
    [
      "Hal",
      "result from"
    ],
    [
      "Ivy",
      "lead to"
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

const nodeIds = ["en.h3.cause.words", "en.h3.cause.result", "en.h3.cause.write", "en.h3.cause.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.cause");
if (!ut) throw new Error("en.h3.ut.cause 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 4단원 Cause and Effect (T297) 정답", () => {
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

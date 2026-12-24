import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 8단원 Big Questions (T293) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.lecture.words/c1": [
    "배출"
  ],
  "en.h2.lecture.words/c2": [
    "정책"
  ],
  "en.h2.lecture.words/c3": [
    "price"
  ],
  "en.h2.lecture.words/p1": [
    "polluted"
  ],
  "en.h2.lecture.words/p2": [
    [
      "economist",
      "경제학자"
    ],
    [
      "economic",
      "경제의"
    ],
    [
      "polluter",
      "오염시키는 쪽"
    ]
  ],
  "en.h2.lecture.words/r1": [
    "경제학자"
  ],
  "en.h2.lecture.words/r2": [
    "Third, she compared different policies, such as taxes and rules."
  ],
  "en.h2.lecture.words/r3": [
    "outline"
  ],
  "en.h2.lecture.words/a1": [
    "carbon"
  ],
  "en.h2.lecture.words/a2": [
    [
      "impact",
      "영향"
    ],
    [
      "tax",
      "세금"
    ],
    [
      "cost",
      "비용"
    ]
  ],
  "en.h2.lecture.words/a3": [
    "대기 오염은 우리 건강에 큰 영향을 준다."
  ],
  "en.h2.lecture.words/a4": [
    "emits",
    "produces",
    "releases",
    "makes",
    "creates"
  ],
  "en.h2.lecture.words/a5": [
    "오염이 건강에 드는 비용"
  ],
  "en.h2.lecture.words/d1": [
    "수요"
  ],
  "en.h2.lecture.words/d2": [
    "오른다"
  ],
  "en.h2.lecture.words/g1-1": [
    "economist, polluter"
  ],
  "en.h2.lecture.words/g1-2": [
    "policy",
    "plan"
  ],
  "en.h2.lecture.words/g1-3": [
    [
      "pollution",
      "smoke from factories"
    ],
    [
      "tax",
      "money people pay to the government"
    ],
    [
      "lecture",
      "a talk to teach a group of people"
    ]
  ],
  "en.h2.lecture.words/g2-1": [
    "세금과 규칙 같은 정책 견주기"
  ],
  "en.h2.lecture.words/g2-2": [
    "Pollution is a serious problem.",
    "She is a famous economist."
  ],
  "en.h2.lecture.words/g2-3": [
    "Carbon emissions",
    "have a big impact",
    "on the climate."
  ],
  "en.h2.lecture.words/g3-1": [
    "오염이 사람들 건강에 드는 비용"
  ],
  "en.h2.lecture.words/g3-2": [
    "lecturer",
    "speaker"
  ],
  "en.h2.lecture.words/g3-3": [
    "After the lecture, we",
    "discussed the impact",
    "of the policies."
  ],
  "en.h2.lecture.without/c1": [
    "해가 없다면, 아무것도 자랄 수 없을 것이다."
  ],
  "en.h2.lecture.without/c2": [
    "would have gotten"
  ],
  "en.h2.lecture.without/c3": [
    "인터넷이 없다면 우리 생활은 매우 다를 것이다."
  ],
  "en.h2.lecture.without/p1": [
    "wouldn't be"
  ],
  "en.h2.lecture.without/p2": [
    [
      "If it should snow, the trip will be canceled.",
      "혹시라도 눈이 오면 여행은 취소될 것이다."
    ],
    [
      "If I had saved money, I could buy it now.",
      "돈을 모았더라면 지금 그것을 살 수 있을 텐데."
    ],
    [
      "But for the map, we would have gotten lost.",
      "지도가 없었다면 우리는 길을 잃었을 것이다."
    ]
  ],
  "en.h2.lecture.without/r1": [
    "전등"
  ],
  "en.h2.lecture.without/r2": [
    "If scientists had not studied electricity, we would still be using candles today."
  ],
  "en.h2.lecture.without/r3": [
    "were"
  ],
  "en.h2.lecture.without/a1": [
    "지도가 없었다면 길을 잃었을 것이다"
  ],
  "en.h2.lecture.without/a2": [
    "If I had taken the medicine, I would feel better now."
  ],
  "en.h2.lecture.without/a3": [
    "혹시라도 도움이 필요하면 언제든 전화해."
  ],
  "en.h2.lecture.without/a4": [
    "without"
  ],
  "en.h2.lecture.without/a5": [
    "If I had gone to bed",
    "early last night,",
    "I wouldn't be tired now."
  ],
  "en.h2.lecture.without/d1": [
    "비가 오지 않았다면, 우리는 캠핑을 갔을 것이다."
  ],
  "en.h2.lecture.without/d2": [
    "If it were not for music, life would be boring."
  ],
  "en.h2.lecture.without/g1-1": [
    "If I had studied, I wouldn't be worried now."
  ],
  "en.h2.lecture.without/g1-2": [
    "for"
  ],
  "en.h2.lecture.without/g1-3": [
    [
      "Without your advice last year,",
      "I would have made a big mistake."
    ],
    [
      "If it were not for trees,",
      "we could not breathe clean air."
    ],
    [
      "If I had saved more money last month,",
      "I could buy a new bike now."
    ]
  ],
  "en.h2.lecture.without/g2-1": [
    "과학자들이 전기를 연구하지 않았다면 지금도 양초를 쓰고 있을 것이다"
  ],
  "en.h2.lecture.without/g2-2": [
    "If it were not for electricity, we could not use computers or phones.",
    "If scientists had not studied electricity, we would still be using candles today.",
    "But for their work, modern cities would not exist."
  ],
  "en.h2.lecture.without/g2-3": [
    "If you should",
    "see Mina,",
    "please tell her to call me."
  ],
  "en.h2.lecture.without/g3-1": [
    "전기를 연구한 과학자들"
  ],
  "en.h2.lecture.without/g3-2": [
    "should"
  ],
  "en.h2.lecture.without/g3-3": [
    "Without",
    "your help,",
    "I would have failed."
  ],
  "en.h2.lecture.listen/c1": [
    "Lecturer: Today, I'd like to talk about why pollution happens."
  ],
  "en.h2.lecture.listen/c2": [
    "결론"
  ],
  "en.h2.lecture.listen/c3": [
    "solution",
    "answer",
    "way"
  ],
  "en.h2.lecture.listen/p1": [
    [
      "Today, I'd like to talk about why pollution happens.",
      "주제"
    ],
    [
      "One solution is a pollution tax.",
      "해결책"
    ],
    [
      "In conclusion, prices should show the real cost.",
      "결론"
    ]
  ],
  "en.h2.lecture.listen/p2": [
    "'shoes'처럼 예로 든 물건 이름"
  ],
  "en.h2.lecture.listen/r1": [
    "공기로 내보내는 연기"
  ],
  "en.h2.lecture.listen/r2": [
    "Lecturer: Economists call this a hidden cost, because people nearby pay for it with their health."
  ],
  "en.h2.lecture.listen/r3": [
    "conclusion",
    "short",
    "summary"
  ],
  "en.h2.lecture.listen/a1": [
    "세금을 매긴 뒤 배출량이 4분의 1 줄었다"
  ],
  "en.h2.lecture.listen/a2": [
    "A factory does not pay for its smoke.",
    "Some people pay for it with their health.",
    "A pollution tax can make polluters pay."
  ],
  "en.h2.lecture.listen/a3": [
    "물건 가격이 오염의 숨은 비용까지 보여 주어야 한다"
  ],
  "en.h2.lecture.listen/a4": [
    "hidden"
  ],
  "en.h2.lecture.listen/a5": [
    "Factories don't pay for pollution, which hurts health, so a pollution tax can help."
  ],
  "en.h2.lecture.listen/d1": [
    "세금을 매긴 뒤"
  ],
  "en.h2.lecture.listen/d2": [
    "80톤"
  ],
  "en.h2.lecture.listen/g1-1": [
    "주제 소개 → 예와 문제 → 까닭 → 해결책 → 결론"
  ],
  "en.h2.lecture.listen/g1-2": [
    "nearby"
  ],
  "en.h2.lecture.listen/g1-3": [
    [
      "Today, I'd like to talk about ~",
      "주제 소개"
    ],
    [
      "One solution is ~",
      "해결책"
    ],
    [
      "To sum up, ~",
      "결론"
    ]
  ],
  "en.h2.lecture.listen/g2-1": [
    "세금을 매긴 뒤 배출량이 20% 줄었다"
  ],
  "en.h2.lecture.listen/g2-2": [
    "Lecturer: Today, I'd like to talk about why pollution happens.",
    "Lecturer: In conclusion, the price of a product should show its real cost to everyone."
  ],
  "en.h2.lecture.listen/g2-3": [
    "개요 칸에 낱말만 적는다.",
    "칸마다 한 문장으로 다시 쓴다.",
    "자세한 예는 빼고 요지만 잇는다."
  ],
  "en.h2.lecture.listen/g3-1": [
    "숨은 비용이 무엇인지 쉬운 예로 보여 주려고"
  ],
  "en.h2.lecture.listen/g3-2": [
    "One",
    "solution",
    "is a pollution tax."
  ],
  "en.h2.lecture.listen/g3-3": [
    "happens",
    "occurs"
  ],
  "en.h2.lecture.listen/g4-1": [
    "10,000달러"
  ],
  "en.h2.lecture.listen/g4-2": [
    "8,000달러"
  ],
  "en.h2.lecture.listen/g4-3": [
    [
      "Kai",
      "topic"
    ],
    [
      "Lea",
      "reason"
    ],
    [
      "Max",
      "solution"
    ]
  ],
  "en.h2.lecture.theme/c1": [
    "탄소를 더 많이 내뿜는 회사"
  ],
  "en.h2.lecture.theme/c2": [
    "gas"
  ],
  "en.h2.lecture.theme/p1": [
    [
      "fuel",
      "연료"
    ],
    [
      "raise",
      "올리다"
    ],
    [
      "suffer",
      "고통받다"
    ]
  ],
  "en.h2.lecture.theme/p2": [
    "탄소세가 없다면, 회사들은 배출을 줄일 까닭이 거의 없을 것이다."
  ],
  "en.h2.lecture.theme/r1": [
    "결국 손님이 더 비싼 가격으로 낼 수 있다"
  ],
  "en.h2.lecture.theme/r2": [
    "If they had paid for pollution earlier, our air would be cleaner now."
  ],
  "en.h2.ut.lecture/r1-01": [
    "경제"
  ],
  "en.h2.ut.lecture/r1-02": [
    "오염"
  ],
  "en.h2.ut.lecture/r1-03": [
    "impact"
  ],
  "en.h2.ut.lecture/r1-04": [
    "tax",
    "taxes"
  ],
  "en.h2.ut.lecture/r1-05": [
    "would not have found"
  ],
  "en.h2.ut.lecture/r1-06": [
    "If it were not for"
  ],
  "en.h2.ut.lecture/r1-07": [
    "emission"
  ],
  "en.h2.ut.lecture/r1-08": [
    "price"
  ],
  "en.h2.ut.lecture/r1-09": [
    [
      "carbon",
      "탄소"
    ],
    [
      "outline",
      "개요"
    ],
    [
      "lecturer",
      "강연자"
    ]
  ],
  "en.h2.ut.lecture/r1-10": [
    "If I had brought",
    "an umbrella yesterday,",
    "I wouldn't be wet now."
  ],
  "en.h2.ut.lecture/r1-11": [
    "But for the doctor, he would have died."
  ],
  "en.h2.ut.lecture/r1-12": [
    "If I had listened to my mom, I wouldn't be sick now."
  ],
  "en.h2.ut.lecture/r1-13": [
    "policy"
  ],
  "en.h2.ut.lecture/r1-14": [
    "economist"
  ],
  "en.h2.ut.lecture/r1-15": [
    "Without air, we could not live.",
    "If it had not been for you, I would have given up."
  ],
  "en.h2.ut.lecture/r1-16": [
    "탄소 배출이 기후에 주는 영향"
  ],
  "en.h2.ut.lecture/r1-17": [
    "결론"
  ],
  "en.h2.ut.lecture/r1-18": [
    "Today, I'll talk about plastic in the ocean.",
    "For example, sea turtles often eat plastic bags.",
    "To sum up, we should all use less plastic."
  ],
  "en.h2.ut.lecture/r1-19": [
    "고칠 것이 없다."
  ],
  "en.h2.ut.lecture/r1-20": [
    "평소 우리가 얼마나 운이 좋은지"
  ],
  "en.h2.ut.lecture/r1-21": [
    "10분"
  ],
  "en.h2.ut.lecture/r1-22": [
    "개요를 보며 메모하기"
  ],
  "en.h2.ut.lecture/r1-23": [
    "After the lecture, we discussed the impact of these policies on our town."
  ],
  "en.h2.ut.lecture/r1-24": [
    "7,500달러"
  ],
  "en.h2.ut.lecture/r1-25": [
    [
      "Ava",
      "oceans"
    ],
    [
      "Ben",
      "cities"
    ],
    [
      "Cal",
      "forests"
    ]
  ],
  "en.h2.ut.lecture/r2-01": [
    "정책"
  ],
  "en.h2.ut.lecture/r2-02": [
    "비용"
  ],
  "en.h2.ut.lecture/r2-03": [
    "lecture"
  ],
  "en.h2.ut.lecture/r2-04": [
    "carbon"
  ],
  "en.h2.ut.lecture/r2-05": [
    "could"
  ],
  "en.h2.ut.lecture/r2-06": [
    "If you should see"
  ],
  "en.h2.ut.lecture/r2-07": [
    "polluted"
  ],
  "en.h2.ut.lecture/r2-08": [
    "impact",
    "effect",
    "influence"
  ],
  "en.h2.ut.lecture/r2-09": [
    [
      "emission",
      "배출"
    ],
    [
      "economy",
      "경제"
    ],
    [
      "policy",
      "정책"
    ]
  ],
  "en.h2.ut.lecture/r2-10": [
    "If it were not for",
    "our teachers,",
    "we could not learn much."
  ],
  "en.h2.ut.lecture/r2-11": [
    "Without the bus, I would have been late."
  ],
  "en.h2.ut.lecture/r2-12": [
    "혹시라도 기차가 늦으면, 택시를 타."
  ],
  "en.h2.ut.lecture/r2-13": [
    "emission"
  ],
  "en.h2.ut.lecture/r2-14": [
    "polluter",
    "polluters"
  ],
  "en.h2.ut.lecture/r2-15": [
    "If I had slept well, I would feel great now.",
    "If she had taken the job, she would live in Seoul now."
  ],
  "en.h2.ut.lecture/r2-16": [
    "오염세"
  ],
  "en.h2.ut.lecture/r2-17": [
    "주제 소개"
  ],
  "en.h2.ut.lecture/r2-18": [
    "Imagine life without phones.",
    "Alexander Graham Bell worked hard to send voices through wires.",
    "But for his work, we might not have phones today."
  ],
  "en.h2.ut.lecture/r2-19": [
    "would fail을 would have failed로 고친다."
  ],
  "en.h2.ut.lecture/r2-20": [
    "세 부분으로 된 개요"
  ],
  "en.h2.ut.lecture/r2-21": [
    "20개"
  ],
  "en.h2.ut.lecture/r2-22": [
    "세금을 매긴 뒤 배출량이 3분의 1 줄었다"
  ],
  "en.h2.ut.lecture/r2-23": [
    "Lecturer: But it does not pay for the smoke it sends into the air."
  ],
  "en.h2.ut.lecture/r2-24": [
    "180억 원"
  ],
  "en.h2.ut.lecture/r2-25": [
    [
      "Dr. Park",
      "first"
    ],
    [
      "Dr. Lim",
      "second"
    ],
    [
      "Dr. Choi",
      "last"
    ]
  ],
  "en.h2.ut.lecture/r3-01": [
    "영향"
  ],
  "en.h2.ut.lecture/r3-02": [
    "개요"
  ],
  "en.h2.ut.lecture/r3-03": [
    "economist"
  ],
  "en.h2.ut.lecture/r3-04": [
    "pollution"
  ],
  "en.h2.ut.lecture/r3-05": [
    "were"
  ],
  "en.h2.ut.lecture/r3-06": [
    "would have been"
  ],
  "en.h2.ut.lecture/r3-07": [
    "economic"
  ],
  "en.h2.ut.lecture/r3-08": [
    "lecturer",
    "speaker"
  ],
  "en.h2.ut.lecture/r3-09": [
    [
      "price",
      "가격"
    ],
    [
      "pollution",
      "오염"
    ],
    [
      "impact",
      "영향"
    ]
  ],
  "en.h2.ut.lecture/r3-10": [
    "If you should",
    "be late,",
    "please text me."
  ],
  "en.h2.ut.lecture/r3-11": [
    "If he had trained harder, he would be on the team now."
  ],
  "en.h2.ut.lecture/r3-12": [
    "If it had not been for your advice, I would have made a mistake."
  ],
  "en.h2.ut.lecture/r3-13": [
    "economy"
  ],
  "en.h2.ut.lecture/r3-14": [
    "emit",
    "release",
    "produce",
    "send"
  ],
  "en.h2.ut.lecture/r3-15": [
    "Without the guide, we would have gotten lost yesterday.",
    "Without her help, I would have missed the bus last week."
  ],
  "en.h2.ut.lecture/r3-16": [
    "일하는 사람과 재료"
  ],
  "en.h2.ut.lecture/r3-17": [
    "바다거북이 비닐봉지를 먹는 것"
  ],
  "en.h2.ut.lecture/r3-18": [
    "Restaurants throw away a lot of food every day.",
    "This wastes money and creates more greenhouse gas.",
    "Sharing extra food with food banks can be one solution."
  ],
  "en.h2.ut.lecture/r3-19": [
    "was를 were로 고친다."
  ],
  "en.h2.ut.lecture/r3-20": [
    "아직도 양초를 쓰고 있을 것이다"
  ],
  "en.h2.ut.lecture/r3-21": [
    "30분"
  ],
  "en.h2.ut.lecture/r3-22": [
    "우리 모두 집에서부터 에너지를 아껴야 한다"
  ],
  "en.h2.ut.lecture/r3-23": [
    "But for their work, modern cities would not exist."
  ],
  "en.h2.ut.lecture/r3-24": [
    "810톤"
  ],
  "en.h2.ut.lecture/r3-25": [
    [
      "Eun",
      "chart"
    ],
    [
      "Fin",
      "questions"
    ],
    [
      "Gus",
      "summary"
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

const nodeIds = ["en.h2.lecture.words", "en.h2.lecture.without", "en.h2.lecture.listen", "en.h2.lecture.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.lecture");
if (!ut) throw new Error("en.h2.ut.lecture 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 8단원 Big Questions (T293) 정답", () => {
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

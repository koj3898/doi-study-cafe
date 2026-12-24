import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 6단원 Let's Work It Out (T283) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.together.words/c1": [
    "타협"
  ],
  "en.h1.together.words/c2": [
    "우선순위"
  ],
  "en.h1.together.words/c3": [
    "budget"
  ],
  "en.h1.together.words/p1": [
    "agreement"
  ],
  "en.h1.together.words/p2": [
    [
      "propose",
      "proposal"
    ],
    [
      "decide",
      "decision"
    ],
    [
      "agree",
      "agreement"
    ]
  ],
  "en.h1.together.words/r1": [
    "돈이 모든 것을 하기에 부족해서"
  ],
  "en.h1.together.words/r2": [
    "In the end, we made a compromise: half for snacks and half for games."
  ],
  "en.h1.together.words/r3": [
    "proposal",
    "plan"
  ],
  "en.h1.together.words/a1": [
    "afford"
  ],
  "en.h1.together.words/a2": [
    [
      "expense",
      "비용, 지출"
    ],
    [
      "option",
      "선택지"
    ],
    [
      "consider",
      "고려하다"
    ]
  ],
  "en.h1.together.words/a3": [
    "그 값은 적당하다."
  ],
  "en.h1.together.words/a4": [
    "decision",
    "choice"
  ],
  "en.h1.together.words/a5": [
    "돈을 반씩 나누어 쓰기"
  ],
  "en.h1.together.words/d1": [
    "투표로 정하자는 말"
  ],
  "en.h1.together.words/d2": [
    "Does anyone have a different idea?"
  ],
  "en.h1.together.words/g1-1": [
    "budget, expense"
  ],
  "en.h1.together.words/g1-2": [
    "afford"
  ],
  "en.h1.together.words/g1-3": [
    [
      "의견 내기",
      "I'd like to propose a bake sale."
    ],
    [
      "양보하기",
      "Let's meet halfway."
    ],
    [
      "정하기",
      "Let's take a vote."
    ]
  ],
  "en.h1.together.words/g2-1": [
    "쓸 수 있는 돈이 얼마인지 확인하기"
  ],
  "en.h1.together.words/g2-2": [
    "We reached an agreement.",
    "Her proposal was great."
  ],
  "en.h1.together.words/g2-3": [
    "We need to",
    "set priorities",
    "first."
  ],
  "en.h1.together.words/g3-1": [
    "간식과 게임을 원하는 학생으로 생각이 나뉘어서"
  ],
  "en.h1.together.words/g3-2": [
    "passed"
  ],
  "en.h1.together.words/g3-3": [
    "We made a compromise",
    "with each other",
    "and reached an agreement."
  ],
  "en.h1.together.suggest/c1": [
    "join"
  ],
  "en.h1.together.suggest/c2": [
    "코치는 우리가 매일 연습하라고 권했다."
  ],
  "en.h1.together.suggest/c3": [
    "나는 우리가 오늘 일찍 끝내자고 제안해."
  ],
  "en.h1.together.suggest/p1": [
    "The teacher told us not to touch the paint."
  ],
  "en.h1.together.suggest/p2": [
    [
      "\"Please wait,\" she said to me.",
      "She asked me to wait."
    ],
    [
      "\"Are you ready?\" he asked me.",
      "He asked if I was ready."
    ],
    [
      "\"I'm hungry,\" Tom said to me.",
      "Tom told me that he was hungry."
    ]
  ],
  "en.h1.together.suggest/r1": [
    "영수증 없이 돈을 쓰지 말 것"
  ],
  "en.h1.together.suggest/r2": [
    "Tom asked whether we could invite a local band."
  ],
  "en.h1.together.suggest/r3": [
    "sell"
  ],
  "en.h1.together.suggest/a1": [
    "우유를 사 오라고"
  ],
  "en.h1.together.suggest/a2": [
    "drink"
  ],
  "en.h1.together.suggest/a3": [
    "Mina asked if she could borrow my pen."
  ],
  "en.h1.together.suggest/a4": [
    "not"
  ],
  "en.h1.together.suggest/a5": [
    "The teacher",
    "asked us",
    "to be quiet."
  ],
  "en.h1.together.suggest/d1": [
    "follow"
  ],
  "en.h1.together.suggest/d2": [
    "그녀는 병원에 가 볼 필요가 있다."
  ],
  "en.h1.together.suggest/g1-1": [
    "wear"
  ],
  "en.h1.together.suggest/g1-2": [
    "if",
    "whether"
  ],
  "en.h1.together.suggest/g1-3": [
    [
      "He told me to call him.",
      "그에게 전화하라고 했다."
    ],
    [
      "He told me not to call him.",
      "그에게 전화하지 말라고 했다."
    ],
    [
      "He told me that he had called.",
      "전화했다고 말했다."
    ]
  ],
  "en.h1.together.suggest/g2-1": [
    "내일 공책을 가져와 달라고 부탁했다"
  ],
  "en.h1.together.suggest/g2-2": [
    "At yesterday's meeting, the class president asked us to share our ideas for the festival.",
    "She also asked Jisu not to spend money without a receipt."
  ],
  "en.h1.together.suggest/g2-3": [
    "I suggest that we",
    "walk instead of",
    "taking the bus."
  ],
  "en.h1.together.suggest/g3-1": [
    "정해진 예산을 넘지 않게 하려고"
  ],
  "en.h1.together.suggest/g3-2": [
    "read"
  ],
  "en.h1.together.suggest/g3-3": [
    "The teacher told us",
    "that the plan had to",
    "be ready by Friday."
  ],
  "en.h1.together.talk/c1": [
    "I see your point, but ~"
  ],
  "en.h1.together.talk/c2": [
    "돈을 무대에 쓸지 음식 부스에 쓸지"
  ],
  "en.h1.together.talk/c3": [
    "splitting",
    "sharing",
    "dividing"
  ],
  "en.h1.together.talk/p1": [
    [
      "I suggest that we buy a speaker.",
      "의견 내기"
    ],
    [
      "That makes sense, but it's expensive.",
      "인정하고 다른 생각 말하기"
    ],
    [
      "So, we agree on the cheaper one.",
      "합의 확인하기"
    ]
  ],
  "en.h1.together.talk/p2": [
    "ask"
  ],
  "en.h1.together.talk/r1": [
    "150,000원"
  ],
  "en.h1.together.talk/r2": [
    "Mia: Great. So it's 300,000 for the stage, 150,000 for food, and 50,000 for decorations. Let's ask the class to vote."
  ],
  "en.h1.together.talk/r3": [
    "reasonable",
    "fair",
    "sensible"
  ],
  "en.h1.together.talk/a1": [
    "토요일 오전에 만나기"
  ],
  "en.h1.together.talk/a2": [
    "A: I think we should rent a photo booth.",
    "B: That makes sense, but games are cheaper. How about doing both?",
    "A: Good idea. Let's go with both."
  ],
  "en.h1.together.talk/a3": [
    "That sounds fun, but what if we save some for games?"
  ],
  "en.h1.together.talk/a4": [
    "with"
  ],
  "en.h1.together.talk/a5": [
    "음식 예산에서 5만 원을 장식에 돌렸다"
  ],
  "en.h1.together.talk/d1": [
    "둘 다 만족할 방법을 찾자는 말"
  ],
  "en.h1.together.talk/d2": [
    "Why is that important to you?"
  ],
  "en.h1.together.talk/g1-1": [
    "That makes sense, but could we try another way?"
  ],
  "en.h1.together.talk/g1-2": [
    "if"
  ],
  "en.h1.together.talk/g1-3": [
    [
      "Why don't we take a break?",
      "잠깐 쉬는 게 어때?"
    ],
    [
      "Could we meet halfway?",
      "서로 조금씩 양보할 수 있을까?"
    ],
    [
      "Let's go with plan B.",
      "두 번째 계획으로 하자."
    ]
  ],
  "en.h1.together.talk/g2-1": [
    "영화를 보고 나서 저녁을 먹기"
  ],
  "en.h1.together.talk/g2-2": [
    "Mia: I see your point, but food booths are more popular. How about splitting the money?",
    "Jun: That's reasonable. What if we use 300,000 won for the stage and the rest for food?",
    "Mia: Hmm, could we also save some money for decorations?"
  ],
  "en.h1.together.talk/g2-3": [
    "의견을 낸다.",
    "상대 의견을 인정하고 다른 방법을 내놓는다.",
    "합의를 확인한다."
  ],
  "en.h1.together.talk/g3-1": [
    "정한 내용을 둘이 똑같이 알고 있는지 확인하려고"
  ],
  "en.h1.together.talk/g3-2": [
    "I see your point,",
    "but how about",
    "splitting it in half?"
  ],
  "en.h1.together.talk/g3-3": [
    "vote"
  ],
  "en.h1.together.talk/g4-1": [
    "50,000원"
  ],
  "en.h1.together.talk/g4-2": [
    "60%"
  ],
  "en.h1.together.talk/g4-3": [
    [
      "Ari",
      "budget"
    ],
    [
      "Bo",
      "food"
    ],
    [
      "Cy",
      "decorations"
    ]
  ],
  "en.h1.together.theme/c1": [
    "500,000원"
  ],
  "en.h1.together.theme/c2": [
    "donate",
    "give"
  ],
  "en.h1.together.theme/p1": [
    [
      "donate",
      "기부하다"
    ],
    [
      "shelter",
      "보호소, 쉼터"
    ],
    [
      "in need",
      "어려움에 처한"
    ]
  ],
  "en.h1.together.theme/p2": [
    "suggest that 뒤라서 동사원형을 써서"
  ],
  "en.h1.together.theme/r1": [
    "그래도 축제를 즐길 수 있다"
  ],
  "en.h1.together.theme/r2": [
    "I suggest that we donate 100,000 won."
  ],
  "en.h1.ut.together/r1-01": [
    "예산"
  ],
  "en.h1.ut.together/r1-02": [
    "~할 여유가 있다"
  ],
  "en.h1.ut.together/r1-03": [
    "vote"
  ],
  "en.h1.ut.together/r1-04": [
    "compromise"
  ],
  "en.h1.ut.together/r1-05": [
    "bring"
  ],
  "en.h1.ut.together/r1-06": [
    "asked me to"
  ],
  "en.h1.ut.together/r1-07": [
    "making"
  ],
  "en.h1.ut.together/r1-08": [
    "to"
  ],
  "en.h1.ut.together/r1-09": [
    [
      "priority",
      "우선순위"
    ],
    [
      "proposal",
      "제안"
    ],
    [
      "reasonable",
      "합리적인, 적당한"
    ]
  ],
  "en.h1.ut.together/r1-10": [
    "The teacher",
    "recommended",
    "that we come early."
  ],
  "en.h1.ut.together/r1-11": [
    "He asked whether we could stay longer."
  ],
  "en.h1.ut.together/r1-12": [
    "She asked me to open the window."
  ],
  "en.h1.ut.together/r1-13": [
    "expense"
  ],
  "en.h1.ut.together/r1-14": [
    "decision",
    "choice"
  ],
  "en.h1.ut.together/r1-15": [
    "I suggest that he take a rest.",
    "She told me not to worry."
  ],
  "en.h1.ut.together/r1-16": [
    "간식과 게임에 반씩 쓰기"
  ],
  "en.h1.ut.together/r1-17": [
    "내일 비가 온다는 것"
  ],
  "en.h1.ut.together/r1-18": [
    "A: I think we should have a dance contest.",
    "B: That's fun, but some people are shy. What if we also have a quiz?",
    "C: Then let's take a vote."
  ],
  "en.h1.ut.together/r1-19": [
    "reads를 read로 고친다."
  ],
  "en.h1.ut.together/r1-20": [
    "지역 밴드를 부를 수 있는지"
  ],
  "en.h1.ut.together/r1-21": [
    "5개"
  ],
  "en.h1.ut.together/r1-22": [
    "남은 음식을 근처 쉼터에 기부하기"
  ],
  "en.h1.ut.together/r1-23": [
    "Jun: That's reasonable. What if we use 300,000 won for the stage and the rest for food?",
    "Jun: Okay, let's take 50,000 won from the food budget for decorations."
  ],
  "en.h1.ut.together/r1-24": [
    "16표"
  ],
  "en.h1.ut.together/r1-25": [
    [
      "Dana",
      "donate"
    ],
    [
      "Eli",
      "games"
    ],
    [
      "Finn",
      "stage"
    ]
  ],
  "en.h1.ut.together/r2-01": [
    "우선순위"
  ],
  "en.h1.ut.together/r2-02": [
    "비용, 지출"
  ],
  "en.h1.ut.together/r2-03": [
    "propose"
  ],
  "en.h1.ut.together/r2-04": [
    "agreement",
    "consensus"
  ],
  "en.h1.ut.together/r2-05": [
    "be"
  ],
  "en.h1.ut.together/r2-06": [
    "what if we"
  ],
  "en.h1.ut.together/r2-07": [
    "take"
  ],
  "en.h1.ut.together/r2-08": [
    "to"
  ],
  "en.h1.ut.together/r2-09": [
    [
      "option",
      "선택지"
    ],
    [
      "consider",
      "고려하다"
    ],
    [
      "vote",
      "투표하다"
    ]
  ],
  "en.h1.ut.together/r2-10": [
    "He asked",
    "if I could come",
    "to the party."
  ],
  "en.h1.ut.together/r2-11": [
    "I see your point, but it's too expensive."
  ],
  "en.h1.ut.together/r2-12": [
    "He asked if I liked pizza."
  ],
  "en.h1.ut.together/r2-13": [
    "compromise"
  ],
  "en.h1.ut.together/r2-14": [
    "afford"
  ],
  "en.h1.ut.together/r2-15": [
    "How about meeting at noon?",
    "What if we take the subway?"
  ],
  "en.h1.ut.together/r2-16": [
    "300,000원"
  ],
  "en.h1.ut.together/r2-17": [
    "복도에서 뛰지 말라고 했다"
  ],
  "en.h1.ut.together/r2-18": [
    "I think we should go to the museum.",
    "That makes sense, but the weather is nice. How about the park?",
    "So, we agree on the park."
  ],
  "en.h1.ut.together/r2-19": [
    "that을 if로 고친다."
  ],
  "en.h1.ut.together/r2-20": [
    "할 수 있는 것을 모두 적었다"
  ],
  "en.h1.ut.together/r2-21": [
    "25장"
  ],
  "en.h1.ut.together/r2-22": [
    "포스터는 A가, 전단지는 B가 만들기"
  ],
  "en.h1.ut.together/r2-23": [
    "Minji suggested that we sell homemade cookies."
  ],
  "en.h1.ut.together/r2-24": [
    "33개"
  ],
  "en.h1.ut.together/r2-25": [
    [
      "Class 1",
      "food"
    ],
    [
      "Class 2",
      "photo booth"
    ],
    [
      "Class 3",
      "game booth"
    ]
  ],
  "en.h1.ut.together/r3-01": [
    "합리적인, 적당한"
  ],
  "en.h1.ut.together/r3-02": [
    "선택지"
  ],
  "en.h1.ut.together/r3-03": [
    "consider"
  ],
  "en.h1.ut.together/r3-04": [
    "proposal",
    "suggestion"
  ],
  "en.h1.ut.together/r3-05": [
    "change"
  ],
  "en.h1.ut.together/r3-06": [
    "told us not to"
  ],
  "en.h1.ut.together/r3-07": [
    "save"
  ],
  "en.h1.ut.together/r3-08": [
    "if",
    "whether"
  ],
  "en.h1.ut.together/r3-09": [
    [
      "budget",
      "예산"
    ],
    [
      "afford",
      "~할 여유가 있다"
    ],
    [
      "compromise",
      "타협"
    ]
  ],
  "en.h1.ut.together/r3-10": [
    "My mom",
    "told me",
    "to clean my room."
  ],
  "en.h1.ut.together/r3-11": [
    "Let's go with the cheaper option."
  ],
  "en.h1.ut.together/r3-12": [
    "He suggested that we leave at six."
  ],
  "en.h1.ut.together/r3-13": [
    "proposal"
  ],
  "en.h1.ut.together/r3-14": [
    "wait"
  ],
  "en.h1.ut.together/r3-15": [
    "That makes sense.",
    "I see your point."
  ],
  "en.h1.ut.together/r3-16": [
    "50만 원 아래로 맞출 것"
  ],
  "en.h1.ut.together/r3-17": [
    "회의를 다음 주로 미루기"
  ],
  "en.h1.ut.together/r3-18": [
    "A: The big tent costs too much.",
    "A: What if we rent two small ones instead?",
    "B: That works. Let's go with that."
  ],
  "en.h1.ut.together/r3-19": [
    "going을 go로 고친다."
  ],
  "en.h1.ut.together/r3-20": [
    "돈을 나누어 쓰기"
  ],
  "en.h1.ut.together/r3-21": [
    "18명"
  ],
  "en.h1.ut.together/r3-22": [
    "반장이 의자를 정리해 달라고 부탁했다"
  ],
  "en.h1.ut.together/r3-23": [
    "The teacher told us that we had to keep the budget under 500,000 won."
  ],
  "en.h1.ut.together/r3-24": [
    "20,000원"
  ],
  "en.h1.ut.together/r3-25": [
    [
      "Gina",
      "asked if"
    ],
    [
      "Hugo",
      "told us that"
    ],
    [
      "Ivy",
      "suggested that"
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

const nodeIds = ["en.h1.together.words", "en.h1.together.suggest", "en.h1.together.talk", "en.h1.together.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.together");
if (!ut) throw new Error("en.h1.ut.together 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 6단원 Let's Work It Out (T283) 정답", () => {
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

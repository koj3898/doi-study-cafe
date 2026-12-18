import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 6단원 Shopping Smart 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T223
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.shop.words/c1": [
    "receipt"
  ],
  "en.m1.shop.words/c2": [
    "비싼"
  ],
  "en.m1.shop.words/c3": [
    "are"
  ],
  "en.m1.shop.words/p1": [
    [
      "$15",
      "fifteen dollars"
    ],
    [
      "$50",
      "fifty dollars"
    ],
    [
      "$5.50",
      "five dollars and fifty cents"
    ]
  ],
  "en.m1.shop.words/p2": [
    "$13"
  ],
  "en.m1.shop.words/r1": [
    "40달러"
  ],
  "en.m1.shop.words/r2": [
    "Jisu: Card, please. Can I have a receipt?"
  ],
  "en.m1.shop.words/r3": [
    "receipt",
    "a receipt"
  ],
  "en.m1.shop.words/a1": [
    "a refund"
  ],
  "en.m1.shop.words/a2": [
    [
      "cheap",
      "싼"
    ],
    [
      "discount",
      "할인"
    ],
    [
      "price",
      "값"
    ]
  ],
  "en.m1.shop.words/a3": [
    "It's 8 dollars."
  ],
  "en.m1.shop.words/a4": [
    "twenty"
  ],
  "en.m1.shop.words/a5": [
    "하나 사면 하나 더 공짜"
  ],
  "en.m1.shop.words/d1": [
    "change"
  ],
  "en.m1.shop.words/d2": [
    "내가 쓸 수 있는 돈은 20달러야."
  ],
  "en.m1.shop.words/g1-1": [
    "이 재킷은 할인 중이다."
  ],
  "en.m1.shop.words/g1-2": [
    "seventy"
  ],
  "en.m1.shop.words/g1-3": [
    [
      "sold out",
      "다 팔림"
    ],
    [
      "on sale",
      "할인 중"
    ],
    [
      "free",
      "공짜"
    ]
  ],
  "en.m1.shop.words/g2-1": [
    "$16"
  ],
  "en.m1.shop.words/g2-2": [
    "How much are these gloves?",
    "How much are the socks?"
  ],
  "en.m1.shop.words/g2-3": [
    "Hello. Can I help you?",
    "How much is this hat?",
    "It's 12 dollars."
  ],
  "en.m1.shop.words/g3-1": [
    "$8"
  ],
  "en.m1.shop.words/g3-2": [
    "are"
  ],
  "en.m1.shop.words/g3-3": [
    "Can I",
    "get",
    "a refund?"
  ],
  "en.m1.shop.est/c1": [
    "more expensive"
  ],
  "en.m1.shop.est/c2": [
    "the"
  ],
  "en.m1.shop.est/c3": [
    "better"
  ],
  "en.m1.shop.est/p1": [
    "money, water, time"
  ],
  "en.m1.shop.est/p2": [
    "many"
  ],
  "en.m1.shop.est/r1": [
    "Case C"
  ],
  "en.m1.shop.est/r2": [
    "I don't have much money, so I will buy Case B."
  ],
  "en.m1.shop.est/r3": [
    "8"
  ],
  "en.m1.shop.est/a1": [
    "These shoes are",
    "the most popular",
    "in the store."
  ],
  "en.m1.shop.est/a2": [
    "the pencil"
  ],
  "en.m1.shop.est/a3": [
    "My bike is better than yours."
  ],
  "en.m1.shop.est/a4": [
    "much"
  ],
  "en.m1.shop.est/a5": [
    "best"
  ],
  "en.m1.shop.est/d1": [
    "빨간 컵은 파란 컵만큼 크다."
  ],
  "en.m1.shop.est/d2": [
    "This pencil is as cheap as that one."
  ],
  "en.m1.shop.est/g1-1": [
    "the heaviest"
  ],
  "en.m1.shop.est/g1-2": [
    "the worst"
  ],
  "en.m1.shop.est/g1-3": [
    "This watch is more expensive than that one.",
    "It is the biggest box."
  ],
  "en.m1.shop.est/g2-1": [
    "the white ones"
  ],
  "en.m1.shop.est/g2-2": [
    "This park is",
    "the biggest",
    "in our city."
  ],
  "en.m1.shop.est/g2-3": [
    "much"
  ],
  "en.m1.shop.est/g3-1": [
    "Orange juice"
  ],
  "en.m1.shop.est/g3-2": [
    "more"
  ],
  "en.m1.shop.est/g3-3": [
    "I have",
    "more books",
    "than you."
  ],
  "en.m1.shop.read/c1": [
    "This bottle holds 500 ml of water."
  ],
  "en.m1.shop.read/c2": [
    "의견"
  ],
  "en.m1.shop.read/c3": [
    "fact"
  ],
  "en.m1.shop.read/p1": [
    [
      "50% off",
      "$10"
    ],
    [
      "10% off",
      "$18"
    ],
    [
      "25% off",
      "$15"
    ]
  ],
  "en.m1.shop.read/p2": [
    "몇몇 물건은 50%까지 할인된다."
  ],
  "en.m1.shop.read/r1": [
    "Bottle B"
  ],
  "en.m1.shop.read/r2": [
    "The ad for Bottle A says, \"The best bottle in the world!\""
  ],
  "en.m1.shop.read/r3": [
    "6"
  ],
  "en.m1.shop.read/a1": [
    "광고하는 사람의 의견이다."
  ],
  "en.m1.shop.read/a2": [
    "$30"
  ],
  "en.m1.shop.read/a3": [
    "Think about what I need.",
    "Compare prices and information.",
    "Decide and buy."
  ],
  "en.m1.shop.read/a4": [
    "8"
  ],
  "en.m1.shop.read/a5": [
    "B"
  ],
  "en.m1.shop.read/d1": [
    "기간 한정 할인!"
  ],
  "en.m1.shop.read/d2": [
    "사람들이 서둘러 사게 하려고"
  ],
  "en.m1.shop.read/g1-1": [
    "무게가 400 g이다."
  ],
  "en.m1.shop.read/g1-2": [
    "40"
  ],
  "en.m1.shop.read/g1-3": [
    "It's the cutest toy ever!",
    "Kids will love it!"
  ],
  "en.m1.shop.read/g2-1": [
    "the blue one"
  ],
  "en.m1.shop.read/g2-2": [
    "Only $5!",
    "Made in Korea"
  ],
  "en.m1.shop.read/g2-3": [
    "모든 물건이 70% 할인은 아닐 수 있어."
  ],
  "en.m1.shop.read/g3-1": [
    "가게 B, $3"
  ],
  "en.m1.shop.read/g3-2": [
    "fact",
    "a fact"
  ],
  "en.m1.shop.read/g3-3": [
    "Compare",
    "prices",
    "before you buy."
  ],
  "en.m1.shop.read/g4-1": [
    "Store C"
  ],
  "en.m1.shop.read/g4-2": [
    "Pen Y is more expensive than Pen X.",
    "\"The smartest pen\" is an opinion."
  ],
  "en.m1.shop.read/g4-3": [
    [
      "Ari",
      "watch"
    ],
    [
      "Bea",
      "bag"
    ],
    [
      "Cole",
      "cap"
    ]
  ],
  "en.m1.shop.theme/c1": [
    "세 번"
  ],
  "en.m1.shop.theme/c2": [
    "more"
  ],
  "en.m1.shop.theme/p1": [
    [
      "waste",
      "낭비하다"
    ],
    [
      "last",
      "오래가다"
    ],
    [
      "good deal",
      "좋은 거래"
    ]
  ],
  "en.m1.shop.theme/p2": [
    "좋은 재킷 하나가 싼 재킷 셋보다 낫다."
  ],
  "en.m1.shop.theme/r1": [
    "싼 물건을 사는 것이 현명하다."
  ],
  "en.m1.shop.theme/r2": [
    "Good things last longer."
  ],
  "en.m1.ut.shop/r1-01": [
    "discount"
  ],
  "en.m1.ut.shop/r1-02": [
    "싼"
  ],
  "en.m1.ut.shop/r1-03": [
    "cheaper"
  ],
  "en.m1.ut.shop/r1-04": [
    "much"
  ],
  "en.m1.ut.shop/r1-05": [
    "환불"
  ],
  "en.m1.ut.shop/r1-06": [
    "$40"
  ],
  "en.m1.ut.shop/r1-07": [
    "much"
  ],
  "en.m1.ut.shop/r1-08": [
    "the biggest"
  ],
  "en.m1.ut.shop/r1-09": [
    [
      "good",
      "better"
    ],
    [
      "bad",
      "worse"
    ],
    [
      "popular",
      "more popular"
    ]
  ],
  "en.m1.ut.shop/r1-10": [
    "This bag is",
    "more expensive",
    "than that one."
  ],
  "en.m1.ut.shop/r1-11": [
    "the watch"
  ],
  "en.m1.ut.shop/r1-12": [
    "How many cookies did you eat?"
  ],
  "en.m1.ut.shop/r1-13": [
    "$27"
  ],
  "en.m1.ut.shop/r1-14": [
    "They're",
    "They are"
  ],
  "en.m1.ut.shop/r1-15": [
    "It's the most beautiful dress!",
    "You'll look great in it!"
  ],
  "en.m1.ut.shop/r1-16": [
    "Phone B"
  ],
  "en.m1.ut.shop/r1-17": [
    "How much is this cap?",
    "It's 12 dollars.",
    "Okay, I'll take it."
  ],
  "en.m1.ut.shop/r1-18": [
    "This is the most cheap pen in the shop."
  ],
  "en.m1.ut.shop/r1-19": [
    "cheaper"
  ],
  "en.m1.ut.shop/r1-20": [
    "Book B is longer than Book A."
  ],
  "en.m1.ut.shop/r1-21": [
    "$9"
  ],
  "en.m1.ut.shop/r1-22": [
    "The two phones cost the same."
  ],
  "en.m1.ut.shop/r1-23": [
    "I have more friends than you.",
    "We don't have much time."
  ],
  "en.m1.ut.shop/r1-24": [
    "$3"
  ],
  "en.m1.ut.shop/r1-25": [
    [
      "Dee",
      "$15"
    ],
    [
      "Eli",
      "$25"
    ],
    [
      "Fox",
      "$5"
    ]
  ],
  "en.m1.ut.shop/r2-01": [
    "price"
  ],
  "en.m1.ut.shop/r2-02": [
    "영수증"
  ],
  "en.m1.ut.shop/r2-03": [
    "most expensive"
  ],
  "en.m1.ut.shop/r2-04": [
    "many"
  ],
  "en.m1.ut.shop/r2-05": [
    "다 팔림"
  ],
  "en.m1.ut.shop/r2-06": [
    "$16"
  ],
  "en.m1.ut.shop/r2-07": [
    "than"
  ],
  "en.m1.ut.shop/r2-08": [
    "worse"
  ],
  "en.m1.ut.shop/r2-09": [
    "bananas, cars, friends"
  ],
  "en.m1.ut.shop/r2-10": [
    "This is",
    "the best",
    "gift."
  ],
  "en.m1.ut.shop/r2-11": [
    "the socks"
  ],
  "en.m1.ut.shop/r2-12": [
    "She doesn't drink much milk."
  ],
  "en.m1.ut.shop/r2-13": [
    "$40"
  ],
  "en.m1.ut.shop/r2-14": [
    "It's",
    "It is"
  ],
  "en.m1.ut.shop/r2-15": [
    "It weighs 200 g.",
    "It comes in three colors."
  ],
  "en.m1.ut.shop/r2-16": [
    "the brown one"
  ],
  "en.m1.ut.shop/r2-17": [
    "Hi. Can I help you?",
    "I'm looking for sneakers.",
    "How much are they?"
  ],
  "en.m1.ut.shop/r2-18": [
    "This movie is gooder than the book."
  ],
  "en.m1.ut.shop/r2-19": [
    "heavier"
  ],
  "en.m1.ut.shop/r2-20": [
    "B is cheaper."
  ],
  "en.m1.ut.shop/r2-21": [
    "$5"
  ],
  "en.m1.ut.shop/r2-22": [
    "Some things are 30% off."
  ],
  "en.m1.ut.shop/r2-23": [
    "This is the most popular game.",
    "My room is bigger than yours."
  ],
  "en.m1.ut.shop/r2-24": [
    "$4"
  ],
  "en.m1.ut.shop/r2-25": [
    [
      "pen",
      "$2"
    ],
    [
      "bag",
      "$8"
    ],
    [
      "book",
      "$12"
    ]
  ],
  "en.m1.ut.shop/r3-01": [
    "expensive"
  ],
  "en.m1.ut.shop/r3-02": [
    "할인"
  ],
  "en.m1.ut.shop/r3-03": [
    "smaller"
  ],
  "en.m1.ut.shop/r3-04": [
    "much"
  ],
  "en.m1.ut.shop/r3-05": [
    "할인 중"
  ],
  "en.m1.ut.shop/r3-06": [
    "$90"
  ],
  "en.m1.ut.shop/r3-07": [
    "the"
  ],
  "en.m1.ut.shop/r3-08": [
    "the best"
  ],
  "en.m1.ut.shop/r3-09": [
    [
      "cheap",
      "the cheapest"
    ],
    [
      "expensive",
      "the most expensive"
    ],
    [
      "bad",
      "the worst"
    ]
  ],
  "en.m1.ut.shop/r3-10": [
    "I have",
    "more money",
    "than you."
  ],
  "en.m1.ut.shop/r3-11": [
    "the TV"
  ],
  "en.m1.ut.shop/r3-12": [
    "There are many people in the store."
  ],
  "en.m1.ut.shop/r3-13": [
    "$15"
  ],
  "en.m1.ut.shop/r3-14": [
    "is"
  ],
  "en.m1.ut.shop/r3-15": [
    "This is the tastiest snack ever!",
    "You will want more!"
  ],
  "en.m1.ut.shop/r3-16": [
    "the cheese cake"
  ],
  "en.m1.ut.shop/r3-17": [
    "How much is this jacket?",
    "It's 50 dollars.",
    "Is it on sale?"
  ],
  "en.m1.ut.shop/r3-18": [
    "I want to buy many bread."
  ],
  "en.m1.ut.shop/r3-19": [
    "more"
  ],
  "en.m1.ut.shop/r3-20": [
    "B costs more, but it has more colors."
  ],
  "en.m1.ut.shop/r3-21": [
    "$14"
  ],
  "en.m1.ut.shop/r3-22": [
    "This cap is more expensive than that one."
  ],
  "en.m1.ut.shop/r3-23": [
    "It's the worst weather.",
    "How much water do you need?"
  ],
  "en.m1.ut.shop/r3-24": [
    "Chips and Candy"
  ],
  "en.m1.ut.shop/r3-25": [
    [
      "Gus",
      "$10"
    ],
    [
      "Hope",
      "$20"
    ],
    [
      "Ian",
      "$30"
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

const nodeIds = ["en.m1.shop.words", "en.m1.shop.est", "en.m1.shop.read", "en.m1.shop.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.shop");
if (!ut) throw new Error("en.m1.ut.shop 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 6단원 Shopping Smart 정답", () => {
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

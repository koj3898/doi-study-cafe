import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 5단원 Smart Money (T238) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.money.words/c1": [
    "예산"
  ],
  "en.m3.money.words/c2": [
    "spend"
  ],
  "en.m3.money.words/c3": [
    "allowance"
  ],
  "en.m3.money.words/p1": [
    "on"
  ],
  "en.m3.money.words/p2": [
    [
      "save money for a trip",
      "여행을 위해 돈을 모으다"
    ],
    [
      "get a discount",
      "할인을 받다"
    ],
    [
      "be on a budget",
      "예산을 아껴 쓰다"
    ]
  ],
  "en.m3.money.words/r1": [
    "간식과 교통비"
  ],
  "en.m3.money.words/r2": [
    "Only 30 percent of them save part of their allowance in a bank account."
  ],
  "en.m3.money.words/r3": [
    "budget"
  ],
  "en.m3.money.words/a1": [
    "interest"
  ],
  "en.m3.money.words/a2": [
    [
      "income",
      "소득"
    ],
    [
      "expense",
      "지출"
    ],
    [
      "discount",
      "할인"
    ]
  ],
  "en.m3.money.words/a3": [
    "나는 이번 달 용돈의 절반을 저축했어."
  ],
  "en.m3.money.words/a4": [
    "earn"
  ],
  "en.m3.money.words/a5": [
    "새 자전거를 사려고"
  ],
  "en.m3.money.words/d1": [
    "지난해 판매가 20% 줄었다."
  ],
  "en.m3.money.words/d2": [
    "학생의 4분의 1"
  ],
  "en.m3.money.words/g1-1": [
    "spend, expense, pay"
  ],
  "en.m3.money.words/g1-2": [
    "bank account"
  ],
  "en.m3.money.words/g1-3": [
    [
      "students surveyed",
      "500"
    ],
    [
      "average monthly allowance",
      "40,000 won"
    ],
    [
      "students who save",
      "30%"
    ]
  ],
  "en.m3.money.words/g2-1": [
    "모든 책을 30% 할인한다."
  ],
  "en.m3.money.words/g2-2": [
    "I compare prices before I buy.",
    "I make a budget each month."
  ],
  "en.m3.money.words/g2-3": [
    "I",
    "save",
    "part of my allowance."
  ],
  "en.m3.money.words/g3-1": [
    "11,000원"
  ],
  "en.m3.money.words/g3-2": [
    "on"
  ],
  "en.m3.money.words/g3-3": [
    "Making a budget",
    "can help you",
    "spend wisely."
  ],
  "en.m3.money.hadpp/c1": [
    "had"
  ],
  "en.m3.money.hadpp/c2": [
    "그녀가 돈을 다 썼다."
  ],
  "en.m3.money.hadpp/c3": [
    "나는 그 가게를 찾기 전에 가격을 견주어 보았었다."
  ],
  "en.m3.money.hadpp/p1": [
    "Hearing"
  ],
  "en.m3.money.hadpp/p2": [
    "Wanting",
    "to save money,",
    "I brought my lunch."
  ],
  "en.m3.money.hadpp/r1": [
    "할인이 이미 끝났었다."
  ],
  "en.m3.money.hadpp/r2": [
    "Feeling disappointed, she decided to wait for the next sale."
  ],
  "en.m3.money.hadpp/r3": [
    "had"
  ],
  "en.m3.money.hadpp/a1": [
    "The movie had already started when we arrived."
  ],
  "en.m3.money.hadpp/a2": [
    [
      "When I opened the box, I found a note.",
      "Opening the box, I found a note."
    ],
    [
      "Because he felt tired, he went to bed.",
      "Feeling tired, he went to bed."
    ],
    [
      "While she walked home, she saw a rainbow.",
      "Walking home, she saw a rainbow."
    ]
  ],
  "en.m3.money.hadpp/a3": [
    "I had lost my wallet, so I couldn't pay."
  ],
  "en.m3.money.hadpp/a4": [
    "Seeing"
  ],
  "en.m3.money.hadpp/a5": [
    "남자아이가 돈을 다 썼다."
  ],
  "en.m3.money.hadpp/d1": [
    "길을 몰라서 우리는 지도를 썼다."
  ],
  "en.m3.money.hadpp/d2": [
    "Not having time, I skipped breakfast."
  ],
  "en.m3.money.hadpp/g1-1": [
    "had saved"
  ],
  "en.m3.money.hadpp/g1-2": [
    "Opening"
  ],
  "en.m3.money.hadpp/g1-3": [
    "She had finished her homework before dinner.",
    "We had already eaten when they came."
  ],
  "en.m3.money.hadpp/g2-1": [
    "할인 상품이 이미 다 팔렸었다."
  ],
  "en.m3.money.hadpp/g2-2": [
    "Feeling",
    "disappointed,",
    "she decided to wait for the next sale."
  ],
  "en.m3.money.hadpp/g2-3": [
    "has를 had로 고친다."
  ],
  "en.m3.money.hadpp/g3-1": [
    "Checking",
    "the prices online,",
    "she found a discount."
  ],
  "en.m3.money.hadpp/g3-2": [
    "studied"
  ],
  "en.m3.money.hadpp/g3-3": [
    "용돈 모으기 → 온라인 가격 확인 → 할인 끝남 → 다음 할인에 구입"
  ],
  "en.m3.money.read/c1": [
    "persuade (설득하기)"
  ],
  "en.m3.money.read/c2": [
    "청소년에게 지출 일기를 써 보라고 권하려고"
  ],
  "en.m3.money.read/c3": [
    "diary"
  ],
  "en.m3.money.read/p1": [
    "A drink costs 1,500 won.",
    "There are 30 days in this month."
  ],
  "en.m3.money.read/p2": [
    "의견을 뒷받침하는 사실 근거"
  ],
  "en.m3.money.read/r1": [
    "지출을 기록하지 않아서"
  ],
  "en.m3.money.read/r2": [
    "So try it this week. Start a spending diary, and you will be surprised how much you can save."
  ],
  "en.m3.money.read/r3": [
    "habit"
  ],
  "en.m3.money.read/a1": [
    "할인 행사에 오라고 설득하려고"
  ],
  "en.m3.money.read/a2": [
    "*Sale items cannot be returned."
  ],
  "en.m3.money.read/a3": [
    "8,000원"
  ],
  "en.m3.money.read/a4": [
    "서둘러 사게 하려고"
  ],
  "en.m3.money.read/a5": [
    "가짜 할인 문자를 조심하라고 경고하려고"
  ],
  "en.m3.money.read/d1": [
    "조사한 사람이나 기관"
  ],
  "en.m3.money.read/d2": [
    "조사한 사람이 너무 적어 믿기 어렵다."
  ],
  "en.m3.money.read/g1-1": [
    "작은 돈도 모이면 큰 차이를 만든다."
  ],
  "en.m3.money.read/g1-2": [
    "persuade"
  ],
  "en.m3.money.read/g1-3": [
    "You will be surprised.",
    "So try it this week."
  ],
  "en.m3.money.read/g2-1": [
    "올해 버스 요금이 200원 올랐다."
  ],
  "en.m3.money.read/g2-2": [
    "작은 결제가 쌓일 수 있다고 경고하려고"
  ],
  "en.m3.money.read/g2-3": [
    [
      "Prices rose 3% last year.",
      "inform"
    ],
    [
      "You should compare prices.",
      "persuade"
    ],
    [
      "Watch out for fake sales!",
      "warn"
    ]
  ],
  "en.m3.money.read/g3-1": [
    "45,000원"
  ],
  "en.m3.money.read/g3-2": [
    "The writer",
    "wants",
    "readers to save money."
  ],
  "en.m3.money.read/g3-3": [
    "Because they have no record"
  ],
  "en.m3.money.read/g4-1": [
    "7,200원"
  ],
  "en.m3.money.read/g4-2": [
    "106,000원"
  ],
  "en.m3.money.read/g4-3": [
    [
      "Ari",
      "books"
    ],
    [
      "Bin",
      "games"
    ],
    [
      "Cora",
      "snacks"
    ]
  ],
  "en.m3.money.theme/c1": [
    "빠르고 쉽다."
  ],
  "en.m3.money.theme/c2": [
    "cash"
  ],
  "en.m3.money.theme/p1": [
    [
      "payment",
      "결제"
    ],
    [
      "accept",
      "받다"
    ],
    [
      "have trouble",
      "어려움을 겪다"
    ]
  ],
  "en.m3.money.theme/p2": [
    "모두가 물건을 살 수 있도록"
  ],
  "en.m3.money.theme/r1": [
    "할머니가 시장에서 아직 현금으로 낸다."
  ],
  "en.m3.money.theme/r2": [
    "Because paying with a phone is quick and safe."
  ],
  "en.m3.ut.money/r1-01": [
    "지출"
  ],
  "en.m3.ut.money/r1-02": [
    "저축하다"
  ],
  "en.m3.ut.money/r1-03": [
    "discount"
  ],
  "en.m3.ut.money/r1-04": [
    "spend"
  ],
  "en.m3.ut.money/r1-05": [
    "had"
  ],
  "en.m3.ut.money/r1-06": [
    "새 운동화를 사려고"
  ],
  "en.m3.ut.money/r1-07": [
    "Seeing"
  ],
  "en.m3.ut.money/r1-08": [
    "on"
  ],
  "en.m3.ut.money/r1-09": [
    [
      "earn",
      "벌다"
    ],
    [
      "interest",
      "이자"
    ],
    [
      "budget",
      "예산"
    ]
  ],
  "en.m3.ut.money/r1-10": [
    "When I arrived,",
    "the sale",
    "had already ended."
  ],
  "en.m3.ut.money/r1-11": [
    "Feeling hungry, I bought a sandwich."
  ],
  "en.m3.ut.money/r1-12": [
    "She had finished the work before noon."
  ],
  "en.m3.ut.money/r1-13": [
    "allowance"
  ],
  "en.m3.ut.money/r1-14": [
    "persuade"
  ],
  "en.m3.ut.money/r1-15": [
    "The shirt costs 20,000 won.",
    "The store opens at 10 a.m."
  ],
  "en.m3.ut.money/r1-16": [
    "작은 지출"
  ],
  "en.m3.ut.money/r1-17": [
    "가짜 할인 사이트를 조심하라고 경고하려고"
  ],
  "en.m3.ut.money/r1-18": [
    "She saved her allowance.",
    "She checked prices online.",
    "The discount had ended.",
    "She bought the phone two weeks later."
  ],
  "en.m3.ut.money/r1-19": [
    "has를 had로 고친다."
  ],
  "en.m3.ut.money/r1-20": [
    "60,000원"
  ],
  "en.m3.ut.money/r1-21": [
    "12,000원"
  ],
  "en.m3.ut.money/r1-22": [
    "남자아이가 지갑을 잃어버렸다."
  ],
  "en.m3.ut.money/r1-23": [
    "Many teens don't notice these small expenses. Having no record, they often wonder where their money went.",
    "Writing down every expense for just one week can change this. Seeing the numbers, most students find at least one habit they can cut."
  ],
  "en.m3.ut.money/r1-24": [
    "20,000원"
  ],
  "en.m3.ut.money/r1-25": [
    [
      "Dan",
      "30,000 won"
    ],
    [
      "Eun",
      "20,000 won"
    ],
    [
      "Fay",
      "10,000 won"
    ]
  ],
  "en.m3.ut.money/r2-01": [
    "소득"
  ],
  "en.m3.ut.money/r2-02": [
    "earn"
  ],
  "en.m3.ut.money/r2-03": [
    "budget"
  ],
  "en.m3.ut.money/r2-04": [
    "interest"
  ],
  "en.m3.ut.money/r2-05": [
    "had"
  ],
  "en.m3.ut.money/r2-06": [
    "모든 신발 반값"
  ],
  "en.m3.ut.money/r2-07": [
    "Feeling"
  ],
  "en.m3.ut.money/r2-08": [
    "for"
  ],
  "en.m3.ut.money/r2-09": [
    [
      "The bus fare rose by 100 won.",
      "inform"
    ],
    [
      "Try a spending diary!",
      "persuade"
    ],
    [
      "Be careful of fake sales.",
      "warn"
    ]
  ],
  "en.m3.ut.money/r2-10": [
    "Checking",
    "the price,",
    "I bought a cheaper one."
  ],
  "en.m3.ut.money/r2-11": [
    "I had spent all my money before the trip."
  ],
  "en.m3.ut.money/r2-12": [
    "Not knowing the price, I asked the clerk."
  ],
  "en.m3.ut.money/r2-13": [
    "discount"
  ],
  "en.m3.ut.money/r2-14": [
    "warn"
  ],
  "en.m3.ut.money/r2-15": [
    "You should start saving now.",
    "Saving money is a great habit."
  ],
  "en.m3.ut.money/r2-16": [
    "일주일 동안 모든 지출을 적어 보기"
  ],
  "en.m3.ut.money/r2-17": [
    "물가가 지난해보다 4% 올랐다."
  ],
  "en.m3.ut.money/r2-18": [
    "Small drinks cost a lot over a month.",
    "Many teens don't notice small expenses.",
    "Writing down expenses helps.",
    "So start a spending diary."
  ],
  "en.m3.ut.money/r2-19": [
    "Saw를 Seeing으로 고친다."
  ],
  "en.m3.ut.money/r2-20": [
    "할인이 이미 끝나서"
  ],
  "en.m3.ut.money/r2-21": [
    "22,500원"
  ],
  "en.m3.ut.money/r2-22": [
    "버스비를 아끼고 싶어서"
  ],
  "en.m3.ut.money/r2-23": [
    "She had saved her allowance for six months.",
    "When she got to the store, however, the discount had already ended."
  ],
  "en.m3.ut.money/r2-24": [
    "4,000원"
  ],
  "en.m3.ut.money/r2-25": [
    [
      "Gia",
      "a book"
    ],
    [
      "Hal",
      "a cap"
    ],
    [
      "Ivy",
      "shoes"
    ]
  ],
  "en.m3.ut.money/r3-01": [
    "용돈"
  ],
  "en.m3.ut.money/r3-02": [
    "소득"
  ],
  "en.m3.ut.money/r3-03": [
    "earn"
  ],
  "en.m3.ut.money/r3-04": [
    "budget"
  ],
  "en.m3.ut.money/r3-05": [
    "had"
  ],
  "en.m3.ut.money/r3-06": [
    "교통비"
  ],
  "en.m3.ut.money/r3-07": [
    "Opening"
  ],
  "en.m3.ut.money/r3-08": [
    "average"
  ],
  "en.m3.ut.money/r3-09": [
    [
      "When she saw the price, she smiled.",
      "Seeing the price, she smiled."
    ],
    [
      "Because I felt cold, I wore a coat.",
      "Feeling cold, I wore a coat."
    ],
    [
      "While he walked home, he met Ben.",
      "Walking home, he met Ben."
    ]
  ],
  "en.m3.ut.money/r3-10": [
    "I had saved",
    "money",
    "before I bought the shirt."
  ],
  "en.m3.ut.money/r3-11": [
    "Not having cash, I paid with my phone."
  ],
  "en.m3.ut.money/r3-12": [
    "They had left before the rain started."
  ],
  "en.m3.ut.money/r3-13": [
    "budget"
  ],
  "en.m3.ut.money/r3-14": [
    "inform",
    "tell"
  ],
  "en.m3.ut.money/r3-15": [
    "I paid 3,000 won for lunch.",
    "I spent 5,000 won on a book."
  ],
  "en.m3.ut.money/r3-16": [
    "줄일 수 있는 습관을 적어도 하나 찾는다."
  ],
  "en.m3.ut.money/r3-17": [
    "할인 상품은 반품할 수 없다."
  ],
  "en.m3.ut.money/r3-18": [
    "Seeing",
    "the sale,",
    "I went in."
  ],
  "en.m3.ut.money/r3-19": [
    "buy를 bought로 고친다."
  ],
  "en.m3.ut.money/r3-20": [
    "온라인으로"
  ],
  "en.m3.ut.money/r3-21": [
    "4,500원"
  ],
  "en.m3.ut.money/r3-22": [
    "새 버스 요금을 알리려고"
  ],
  "en.m3.ut.money/r3-23": [
    "Do you buy a drink from a vending machine every day? It may cost only 1,500 won, but that adds up to more than 40,000 won a month."
  ],
  "en.m3.ut.money/r3-24": [
    "3,000원"
  ],
  "en.m3.ut.money/r3-25": [
    [
      "Jae",
      "cash"
    ],
    [
      "Kim",
      "phone"
    ],
    [
      "Lou",
      "card"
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

const nodeIds = ["en.m3.money.words", "en.m3.money.hadpp", "en.m3.money.read", "en.m3.money.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.money");
if (!ut) throw new Error("en.m3.ut.money 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 5단원 Smart Money (T238) 정답", () => {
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

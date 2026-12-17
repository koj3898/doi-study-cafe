import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 5단원 How Much Is It? (T206) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 안내문 계산·거스름돈·묶음 고르기 문제는 안내문의 값과 Sale 조건으로, 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.price.numbers/c1": [
    "700"
  ],
  "en.e5.price.numbers/c2": [
    "공책"
  ],
  "en.e5.price.numbers/c3": [
    "thousand"
  ],
  "en.e5.price.numbers/p1": [
    [
      "1,500",
      "one thousand five hundred"
    ],
    [
      "5,000",
      "five thousand"
    ]
  ],
  "en.e5.price.numbers/p2": [
    "three thousand won"
  ],
  "en.e5.price.numbers/r1": [
    "1,200원"
  ],
  "en.e5.price.numbers/r2": [
    "I like my cap the most!"
  ],
  "en.e5.price.numbers/r3": [
    "10000",
    "10,000"
  ],
  "en.e5.price.numbers/a1": [
    "2,500원"
  ],
  "en.e5.price.numbers/a2": [
    [
      "✏️",
      "pencil"
    ],
    [
      "📏",
      "ruler"
    ],
    [
      "🧢",
      "cap"
    ]
  ],
  "en.e5.price.numbers/a3": [
    "eraser"
  ],
  "en.e5.price.numbers/a4": [
    "hundred"
  ],
  "en.e5.price.numbers/a5": [
    "50"
  ],
  "en.e5.price.numbers/d1": [
    "three dollars"
  ],
  "en.e5.price.numbers/d2": [
    "100 cents"
  ],
  "en.e5.price.numbers/g1-1": [
    "four thousand eight hundred"
  ],
  "en.e5.price.numbers/g1-2": [
    "ruler"
  ],
  "en.e5.price.numbers/g1-3": [
    [
      "six thousand",
      "6,000"
    ],
    [
      "six hundred",
      "600"
    ],
    [
      "sixty",
      "60"
    ]
  ],
  "en.e5.price.numbers/g2-1": [
    "1,050원"
  ],
  "en.e5.price.numbers/g2-2": [
    "2,000 – two thousand",
    "1,700 – one thousand seven hundred"
  ],
  "en.e5.price.numbers/g2-3": [
    "five hundred won",
    "one thousand won",
    "ten thousand won"
  ],
  "en.e5.price.numbers/g3-1": [
    "one thousand five hundred won"
  ],
  "en.e5.price.numbers/g3-2": [
    "seven thousand"
  ],
  "en.e5.price.numbers/g3-3": [
    "The bag",
    "is",
    "twenty",
    "thousand won."
  ],
  "en.e5.price.howmuch/c1": [
    "is"
  ],
  "en.e5.price.howmuch/c2": [
    "They're twenty thousand won."
  ],
  "en.e5.price.howmuch/c3": [
    "much"
  ],
  "en.e5.price.howmuch/p1": [
    [
      "How much is this bag?",
      "It's fifteen thousand won."
    ],
    [
      "How much are these socks?",
      "They're two thousand won."
    ],
    [
      "How many pencils do you have?",
      "I have three."
    ]
  ],
  "en.e5.price.howmuch/p2": [
    "How much is the ruler?"
  ],
  "en.e5.price.howmuch/r1": [
    "8,000원"
  ],
  "en.e5.price.howmuch/r2": [
    "Clerk: They're two thousand won."
  ],
  "en.e5.price.howmuch/r3": [
    "10000",
    "10,000"
  ],
  "en.e5.price.howmuch/a1": [
    "How much",
    "is",
    "this",
    "notebook?"
  ],
  "en.e5.price.howmuch/a2": [
    "They're five thousand won."
  ],
  "en.e5.price.howmuch/a3": [
    "How much are the gloves?"
  ],
  "en.e5.price.howmuch/a4": [
    "thousand"
  ],
  "en.e5.price.howmuch/a5": [
    "공책"
  ],
  "en.e5.price.howmuch/d1": [
    "너무 비싸요."
  ],
  "en.e5.price.howmuch/d2": [
    "cheap"
  ],
  "en.e5.price.howmuch/g1-1": [
    "How much are these socks?"
  ],
  "en.e5.price.howmuch/g1-2": [
    "are"
  ],
  "en.e5.price.howmuch/g1-3": [
    [
      "점원이 손님을 맞을 때",
      "Can I help you?"
    ],
    [
      "물건을 사기로 할 때",
      "I'll take it."
    ],
    [
      "값을 물을 때",
      "How much is it?"
    ]
  ],
  "en.e5.price.howmuch/g2-1": [
    "How much is this eraser?",
    "How much are these gloves?"
  ],
  "en.e5.price.howmuch/g2-2": [
    "They're",
    "six",
    "thousand",
    "won."
  ],
  "en.e5.price.howmuch/g2-3": [
    "4,500원"
  ],
  "en.e5.price.howmuch/g3-1": [
    "one thousand won"
  ],
  "en.e5.price.howmuch/g3-2": [
    "It's fifteen thousand won.",
    "It is fifteen thousand won."
  ],
  "en.e5.price.howmuch/g3-3": [
    "They're four thousand won."
  ],
  "en.e5.price.read/c1": [
    "1,500원"
  ],
  "en.e5.price.read/c2": [
    "일요일"
  ],
  "en.e5.price.read/c3": [
    "free"
  ],
  "en.e5.price.read/p1": [
    "공책 두 권을 사면 연필 한 자루를 받는다."
  ],
  "en.e5.price.read/p2": [
    [
      "eraser",
      "700 won"
    ],
    [
      "ruler",
      "1,200 won"
    ],
    [
      "crayons",
      "3,000 won"
    ]
  ],
  "en.e5.price.read/r1": [
    "공책을 두 권 사서"
  ],
  "en.e5.price.read/r2": [
    "Mina: Oh, look! I can get a free pencil, too!"
  ],
  "en.e5.price.read/r3": [
    "3700",
    "3,700"
  ],
  "en.e5.price.read/a1": [
    "It's seven hundred won."
  ],
  "en.e5.price.read/a2": [
    "오전 9시"
  ],
  "en.e5.price.read/a3": [
    "bag",
    "a bag",
    "the bag"
  ],
  "en.e5.price.read/a4": [
    "pencil",
    "eraser",
    "ruler",
    "notebook"
  ],
  "en.e5.price.read/a5": [
    "1,700원"
  ],
  "en.e5.price.read/d1": [
    "모자를 반값에 판다."
  ],
  "en.e5.price.read/d2": [
    "7,500원"
  ],
  "en.e5.price.read/g1-1": [
    "3,700원"
  ],
  "en.e5.price.read/g1-2": [
    "No, it isn't.",
    "No, it is not.",
    "No, it's not.",
    "No"
  ],
  "en.e5.price.read/g1-3": [
    [
      "Open",
      "여는 시간"
    ],
    [
      "Closed",
      "닫는 날"
    ],
    [
      "free",
      "공짜"
    ]
  ],
  "en.e5.price.read/g2-1": [
    "The ruler is two thousand won."
  ],
  "en.e5.price.read/g2-2": [
    "2자루"
  ],
  "en.e5.price.read/g2-3": [
    "The shop opens at 9 a.m.",
    "Crayons are three thousand won."
  ],
  "en.e5.price.read/g3-1": [
    "bag"
  ],
  "en.e5.price.read/g3-2": [
    "cheaper"
  ],
  "en.e5.price.read/g3-3": [
    "Decide what to look for.",
    "Find the word 'eraser'.",
    "Read the price next to it."
  ],
  "en.e5.price.read/g4-1": [
    "4개"
  ],
  "en.e5.price.read/g4-2": [
    "4000",
    "4,000"
  ],
  "en.e5.price.read/g4-3": [
    "a ruler, an eraser and two pencils",
    "crayons and an eraser and a ruler"
  ],
  "en.e5.price.theme/c1": [
    "10,000원"
  ],
  "en.e5.price.theme/c2": [
    "bank"
  ],
  "en.e5.price.theme/p1": [
    [
      "save money",
      "돈을 모으다"
    ],
    [
      "spend money",
      "돈을 쓰다"
    ],
    [
      "pocket money",
      "용돈"
    ]
  ],
  "en.e5.price.theme/p2": [
    "매주"
  ],
  "en.e5.price.theme/r1": [
    "용돈을 지금 써도 된다."
  ],
  "en.e5.price.theme/r2": [
    "Then we can buy something special later."
  ],
  "en.e5.ut.price/r1-01": [
    "900"
  ],
  "en.e5.ut.price/r1-02": [
    "자"
  ],
  "en.e5.ut.price/r1-03": [
    "two thousand"
  ],
  "en.e5.ut.price/r1-04": [
    "pencil"
  ],
  "en.e5.ut.price/r1-05": [
    "How much is it?"
  ],
  "en.e5.ut.price/r1-06": [
    "4,000원"
  ],
  "en.e5.ut.price/r1-07": [
    "are"
  ],
  "en.e5.ut.price/r1-08": [
    "hundred"
  ],
  "en.e5.ut.price/r1-09": [
    [
      "300",
      "three hundred"
    ],
    [
      "3,000",
      "three thousand"
    ],
    [
      "30",
      "thirty"
    ]
  ],
  "en.e5.ut.price/r1-10": [
    "How much",
    "is",
    "this",
    "bag?"
  ],
  "en.e5.ut.price/r1-11": [
    "It's eight hundred won."
  ],
  "en.e5.ut.price/r1-12": [
    "They're five thousand won."
  ],
  "en.e5.ut.price/r1-13": [
    "12,000원"
  ],
  "en.e5.ut.price/r1-14": [
    "much"
  ],
  "en.e5.ut.price/r1-15": [
    "It's two thousand won.",
    "They're six hundred won."
  ],
  "en.e5.ut.price/r1-16": [
    "one thousand two hundred won"
  ],
  "en.e5.ut.price/r1-17": [
    "They're three thousand won."
  ],
  "en.e5.ut.price/r1-18": [
    "A: How much is this cap?",
    "B: It's three thousand won.",
    "A: Okay. I'll take it."
  ],
  "en.e5.ut.price/r1-19": [
    "It's four thousand won."
  ],
  "en.e5.ut.price/r1-20": [
    "1000",
    "1,000"
  ],
  "en.e5.ut.price/r1-21": [
    "6개"
  ],
  "en.e5.ut.price/r1-22": [
    "2,200원"
  ],
  "en.e5.ut.price/r1-23": [
    "The bag is fifteen thousand won.",
    "The ruler is cheaper than the notebook."
  ],
  "en.e5.ut.price/r1-24": [
    "9,000원, 연필 3자루"
  ],
  "en.e5.ut.price/r1-25": [
    [
      "pen",
      "1,000 won"
    ],
    [
      "cap",
      "5,000 won"
    ],
    [
      "bag",
      "20,000 won"
    ]
  ],
  "en.e5.ut.price/r2-01": [
    "600"
  ],
  "en.e5.ut.price/r2-02": [
    "지우개"
  ],
  "en.e5.ut.price/r2-03": [
    "five hundred"
  ],
  "en.e5.ut.price/r2-04": [
    "notebook"
  ],
  "en.e5.ut.price/r2-05": [
    "It's nine thousand won."
  ],
  "en.e5.ut.price/r2-06": [
    "1,500원"
  ],
  "en.e5.ut.price/r2-07": [
    "is"
  ],
  "en.e5.ut.price/r2-08": [
    "thousand"
  ],
  "en.e5.ut.price/r2-09": [
    [
      "🎒",
      "bag"
    ],
    [
      "🧦",
      "socks"
    ],
    [
      "👕",
      "T-shirt"
    ]
  ],
  "en.e5.ut.price/r2-10": [
    "They're",
    "seven",
    "thousand",
    "won."
  ],
  "en.e5.ut.price/r2-11": [
    "They're ten thousand won."
  ],
  "en.e5.ut.price/r2-12": [
    "How much is the pencil?"
  ],
  "en.e5.ut.price/r2-13": [
    "모자"
  ],
  "en.e5.ut.price/r2-14": [
    "take"
  ],
  "en.e5.ut.price/r2-15": [
    "How much is this ruler?",
    "How much are the crayons?"
  ],
  "en.e5.ut.price/r2-16": [
    "seven hundred won"
  ],
  "en.e5.ut.price/r2-17": [
    "It's fifteen thousand won."
  ],
  "en.e5.ut.price/r2-18": [
    "B: Hello. Can I help you?",
    "A: How much are these socks?",
    "B: They're two thousand won."
  ],
  "en.e5.ut.price/r2-19": [
    "It's one thousands won."
  ],
  "en.e5.ut.price/r2-20": [
    "4500",
    "4,500"
  ],
  "en.e5.ut.price/r2-21": [
    "1,400원"
  ],
  "en.e5.ut.price/r2-22": [
    "11,000원"
  ],
  "en.e5.ut.price/r2-23": [
    "hundred"
  ],
  "en.e5.ut.price/r2-24": [
    "a notebook and a ruler",
    "two notebooks and a pencil",
    "a ruler, an eraser and a pencil"
  ],
  "en.e5.ut.price/r2-25": [
    [
      "Amy",
      "eraser"
    ],
    [
      "Ben",
      "notebook"
    ],
    [
      "Cal",
      "ruler"
    ]
  ],
  "en.e5.ut.price/r3-01": [
    "3,000"
  ],
  "en.e5.ut.price/r3-02": [
    "가방"
  ],
  "en.e5.ut.price/r3-03": [
    "eight hundred"
  ],
  "en.e5.ut.price/r3-04": [
    "eraser"
  ],
  "en.e5.ut.price/r3-05": [
    "They're six thousand won."
  ],
  "en.e5.ut.price/r3-06": [
    "700원"
  ],
  "en.e5.ut.price/r3-07": [
    "much"
  ],
  "en.e5.ut.price/r3-08": [
    "thousand"
  ],
  "en.e5.ut.price/r3-09": [
    [
      "1,200",
      "one thousand two hundred"
    ],
    [
      "2,100",
      "two thousand one hundred"
    ],
    [
      "1,500",
      "one thousand five hundred"
    ]
  ],
  "en.e5.ut.price/r3-10": [
    "How much",
    "are",
    "these",
    "socks?"
  ],
  "en.e5.ut.price/r3-11": [
    "It's one thousand five hundred won."
  ],
  "en.e5.ut.price/r3-12": [
    "How much are the crayons?"
  ],
  "en.e5.ut.price/r3-13": [
    "양말"
  ],
  "en.e5.ut.price/r3-14": [
    "help"
  ],
  "en.e5.ut.price/r3-15": [
    "How much are the shoes?",
    "How much are these gloves?"
  ],
  "en.e5.ut.price/r3-16": [
    "three thousand won"
  ],
  "en.e5.ut.price/r3-17": [
    "It's five hundred won."
  ],
  "en.e5.ut.price/r3-18": [
    "A: How much is this pen?",
    "B: It's one thousand won.",
    "A: Okay. I'll take two."
  ],
  "en.e5.ut.price/r3-19": [
    "How much is these shoes?"
  ],
  "en.e5.ut.price/r3-20": [
    "1400",
    "1,400"
  ],
  "en.e5.ut.price/r3-21": [
    "4,000원"
  ],
  "en.e5.ut.price/r3-22": [
    "3,700원"
  ],
  "en.e5.ut.price/r3-23": [
    "The eraser is cheaper than the ruler.",
    "The crayons are three thousand won."
  ],
  "en.e5.ut.price/r3-24": [
    "물건 4개, 800원"
  ],
  "en.e5.ut.price/r3-25": [
    [
      "Kim",
      "700 won"
    ],
    [
      "Mia",
      "1,000 won"
    ],
    [
      "Leo",
      "1,500 won"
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

const nodeIds = ["en.e5.price.numbers", "en.e5.price.howmuch", "en.e5.price.read", "en.e5.price.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.price");
if (!ut) throw new Error("en.e5.ut.price 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 5단원 How Much Is It? (T206) 정답", () => {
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

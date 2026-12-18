import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 5단원 Health Choices 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T230
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.health.words/c1": [
    "healthy"
  ],
  "en.m2.health.words/c2": [
    "피하다"
  ],
  "en.m2.health.words/c3": [
    "skip"
  ],
  "en.m2.health.words/p1": [
    [
      "get",
      "enough sleep"
    ],
    [
      "brush",
      "your teeth"
    ],
    [
      "wash",
      "your hands"
    ]
  ],
  "en.m2.health.words/p2": [
    "unhealthy"
  ],
  "en.m2.health.words/r1": [
    "grilled fish"
  ],
  "en.m2.health.words/r2": [
    "Tip 2: Drink water, not soda."
  ],
  "en.m2.health.words/r3": [
    "stop"
  ],
  "en.m2.health.words/a1": [
    "soda"
  ],
  "en.m2.health.words/a2": [
    [
      "habit",
      "습관"
    ],
    [
      "energy",
      "기운"
    ],
    [
      "junk food",
      "몸에 좋지 않은 음식"
    ]
  ],
  "en.m2.health.words/a3": [
    "rice, fish, vegetables, and fruit"
  ],
  "en.m2.health.words/a4": [
    "exercise"
  ],
  "en.m2.health.words/a5": [
    "He skipped breakfast."
  ],
  "en.m2.health.words/d1": [
    "fish and beans"
  ],
  "en.m2.health.words/d2": [
    "milk"
  ],
  "en.m2.health.words/g1-1": [
    "drink water – get enough sleep"
  ],
  "en.m2.health.words/g1-2": [
    "unhealthy"
  ],
  "en.m2.health.words/g1-3": [
    [
      "milk",
      "calcium"
    ],
    [
      "orange",
      "vitamin"
    ],
    [
      "chicken",
      "protein"
    ]
  ],
  "en.m2.health.words/g2-1": [
    "He walks to school."
  ],
  "en.m2.health.words/g2-2": [
    "chips",
    "soda"
  ],
  "en.m2.health.words/g2-3": [
    "I",
    "eat",
    "a balanced diet."
  ],
  "en.m2.health.words/g3-1": [
    "점심을 거르고 사탕만 먹어서"
  ],
  "en.m2.health.words/g3-2": [
    "habit"
  ],
  "en.m2.health.words/g3-3": [
    "I try to",
    "avoid",
    "sweet food."
  ],
  "en.m2.health.to/c1": [
    "to"
  ],
  "en.m2.health.to/c2": [
    "to see"
  ],
  "en.m2.health.to/c3": [
    "drink"
  ],
  "en.m2.health.to/p1": [
    "~하려고 (목적)"
  ],
  "en.m2.health.to/p2": [
    "It is good to walk every day."
  ],
  "en.m2.health.to/r1": [
    "오전에 쓸 기운을 얻으려고"
  ],
  "en.m2.health.to/r2": [
    "Third, it is a good idea to take a short walk during lunch break."
  ],
  "en.m2.health.to/r3": [
    "eleven",
    "11"
  ],
  "en.m2.health.to/a1": [
    "It is",
    "important",
    "to drink enough water."
  ],
  "en.m2.health.to/a2": [
    "to walk her dog"
  ],
  "en.m2.health.to/a3": [
    "eat"
  ],
  "en.m2.health.to/a4": [
    "to wake",
    "to get"
  ],
  "en.m2.health.to/a5": [
    "She studies hard to pass the test."
  ],
  "en.m2.health.to/d1": [
    "for"
  ],
  "en.m2.health.to/d2": [
    "그에게는 요리가 쉽다."
  ],
  "en.m2.health.to/g1-1": [
    "You should ___ water."
  ],
  "en.m2.health.to/g1-2": [
    "It is important to wash your hands.",
    "It's important to wash your hands."
  ],
  "en.m2.health.to/g1-3": [
    "I went to the store to buy apples.",
    "It is fun to play soccer."
  ],
  "en.m2.health.to/g2-1": [
    "to run before school"
  ],
  "en.m2.health.to/g2-2": [
    [
      "I saved money to buy a bike.",
      "~하려고"
    ],
    [
      "I'm sorry to hear that.",
      "~해서"
    ],
    [
      "I need a pen to write with.",
      "~할"
    ]
  ],
  "en.m2.health.to/g2-3": [
    "To change a habit is not easy."
  ],
  "en.m2.health.to/g3-1": [
    "You should to sleep more."
  ],
  "en.m2.health.to/g3-2": [
    "to hear"
  ],
  "en.m2.health.to/g3-3": [
    "I walk",
    "every day",
    "to stay healthy."
  ],
  "en.m2.health.write/c1": [
    "You should drink more water."
  ],
  "en.m2.health.write/c2": [
    "because"
  ],
  "en.m2.health.write/c3": [
    "hope"
  ],
  "en.m2.health.write/p1": [
    [
      "You should sleep more",
      "because your body needs rest."
    ],
    [
      "You should drink water",
      "because you lose water when you sweat."
    ],
    [
      "You should eat fruit",
      "because it has vitamins."
    ]
  ],
  "en.m2.health.write/p2": [
    "because walking is good exercise."
  ],
  "en.m2.health.write/r1": [
    "게임을 오래 하면 머리가 아프다"
  ],
  "en.m2.health.write/r2": [
    "First, you should take a break every thirty minutes because your eyes need rest."
  ],
  "en.m2.health.write/r3": [
    "thirty",
    "30"
  ],
  "en.m2.health.write/a1": [
    "He can't sleep well."
  ],
  "en.m2.health.write/a2": [
    "Why don't you turn off your phone an hour before bed?"
  ],
  "en.m2.health.write/a3": [
    "I hope you feel better soon."
  ],
  "en.m2.health.write/a4": [
    "Why don't",
    "you",
    "drink more water?"
  ],
  "en.m2.health.write/a5": [
    "Vegetables have a lot of vitamins."
  ],
  "en.m2.health.write/d1": [
    "You could try yoga."
  ],
  "en.m2.health.write/d2": [
    "헬멧을 꼭 써야 한다."
  ],
  "en.m2.health.write/g1-1": [
    "Why don't you eat breakfast?"
  ],
  "en.m2.health.write/g1-2": [
    "way"
  ],
  "en.m2.health.write/g1-3": [
    [
      "고민 짚기",
      "You said you feel stressed."
    ],
    [
      "조언과 까닭",
      "You should talk to someone because it helps."
    ],
    [
      "응원",
      "Cheer up! You can do it."
    ]
  ],
  "en.m2.health.write/g2-1": [
    "take the stairs"
  ],
  "en.m2.health.write/g2-2": [
    "because your body needs rest.",
    "because you will have more energy."
  ],
  "en.m2.health.write/g2-3": [
    "고민 짚기 → 조언과 까닭 → 응원"
  ],
  "en.m2.health.write/g3-1": [
    "because – That way"
  ],
  "en.m2.health.write/g3-2": [
    "to take"
  ],
  "en.m2.health.write/g3-3": [
    "You should",
    "take a break",
    "because your eyes need rest."
  ],
  "en.m2.health.write/g4-1": [
    "15"
  ],
  "en.m2.health.write/g4-2": [
    "150 minutes"
  ],
  "en.m2.health.write/g4-3": [
    [
      "Ana",
      "Talk to someone you trust."
    ],
    [
      "Ben",
      "Eat a balanced diet."
    ],
    [
      "Cho",
      "Go to bed earlier."
    ]
  ],
  "en.m2.health.theme/c1": [
    "더 비싸게"
  ],
  "en.m2.health.theme/c2": [
    "teeth"
  ],
  "en.m2.health.theme/p1": [
    [
      "expensive",
      "비싼"
    ],
    [
      "unfair",
      "불공평한"
    ],
    [
      "support",
      "지지하다"
    ]
  ],
  "en.m2.health.theme/p2": [
    "사람들에게 건강한 음식에 대해 가르치는 것이 더 낫다."
  ],
  "en.m2.health.theme/r1": [
    "세금보다 교육이 낫고, 선택은 사람들이 해야 한다."
  ],
  "en.m2.health.theme/r2": [
    "If sweet drinks cost more, people will buy fewer of them."
  ],
  "en.m2.ut.health/r1-01": [
    "habit"
  ],
  "en.m2.ut.health/r1-02": [
    "균형 잡힌 식사"
  ],
  "en.m2.ut.health/r1-03": [
    "to check"
  ],
  "en.m2.ut.health/r1-04": [
    "to"
  ],
  "en.m2.ut.health/r1-05": [
    "Why don't you take a rest?"
  ],
  "en.m2.ut.health/r1-06": [
    "junk food"
  ],
  "en.m2.ut.health/r1-07": [
    "go"
  ],
  "en.m2.ut.health/r1-08": [
    "avoid"
  ],
  "en.m2.ut.health/r1-09": [
    [
      "I came here to help you.",
      "~하려고"
    ],
    [
      "I'm glad to meet you.",
      "~해서"
    ],
    [
      "I have nothing to wear.",
      "~할"
    ]
  ],
  "en.m2.ut.health/r1-10": [
    "It is",
    "important",
    "to wash your hands often."
  ],
  "en.m2.ut.health/r1-11": [
    "to return a book"
  ],
  "en.m2.ut.health/r1-12": [
    "It is hard to get up early."
  ],
  "en.m2.ut.health/r1-13": [
    "because"
  ],
  "en.m2.ut.health/r1-14": [
    "You should drink more milk."
  ],
  "en.m2.ut.health/r1-15": [
    "get enough sleep",
    "eat vegetables"
  ],
  "en.m2.ut.health/r1-16": [
    "His teeth hurt."
  ],
  "en.m2.ut.health/r1-17": [
    "You said you have a cold.",
    "You should drink warm tea because it helps your throat.",
    "I hope you feel better soon."
  ],
  "en.m2.ut.health/r1-18": [
    "He wants something to eats."
  ],
  "en.m2.ut.health/r1-19": [
    "to say"
  ],
  "en.m2.ut.health/r1-20": [
    "밖에서 더 놀면"
  ],
  "en.m2.ut.health/r1-21": [
    "You should drink water during practice."
  ],
  "en.m2.ut.health/r1-22": [
    "나에게는 파스타 요리가 쉽다."
  ],
  "en.m2.ut.health/r1-23": [
    "You should exercise more.",
    "I saved money to buy shoes."
  ],
  "en.m2.ut.health/r1-24": [
    "490 g"
  ],
  "en.m2.ut.health/r1-25": [
    [
      "Ella",
      "yoga"
    ],
    [
      "Finn",
      "swimming"
    ],
    [
      "Gus",
      "running"
    ]
  ],
  "en.m2.ut.health/r2-01": [
    "energy"
  ],
  "en.m2.ut.health/r2-02": [
    "(끼니를) 거르다"
  ],
  "en.m2.ut.health/r2-03": [
    "to"
  ],
  "en.m2.ut.health/r2-04": [
    "sit"
  ],
  "en.m2.ut.health/r2-05": [
    "Cheer up! You'll be fine."
  ],
  "en.m2.ut.health/r2-06": [
    "get enough sleep"
  ],
  "en.m2.ut.health/r2-07": [
    "unhealthy"
  ],
  "en.m2.ut.health/r2-08": [
    "exercise"
  ],
  "en.m2.ut.health/r2-09": [
    [
      "Wear a helmet",
      "to protect your head."
    ],
    [
      "Brush your teeth",
      "to keep them clean."
    ],
    [
      "Wear sunscreen",
      "to protect your skin from the sun."
    ]
  ],
  "en.m2.ut.health/r2-10": [
    "I",
    "ran",
    "to catch the bus."
  ],
  "en.m2.ut.health/r2-11": [
    "eat fruit instead of candy"
  ],
  "en.m2.ut.health/r2-12": [
    "I'm happy to help you."
  ],
  "en.m2.ut.health/r2-13": [
    "That way"
  ],
  "en.m2.ut.health/r2-14": [
    "It is good to stretch every morning.",
    "It's good to stretch every morning."
  ],
  "en.m2.ut.health/r2-15": [
    "Try to sleep more.",
    "It is a good idea to walk."
  ],
  "en.m2.ut.health/r2-16": [
    "She eats breakfast every day."
  ],
  "en.m2.ut.health/r2-17": [
    "You said you feel nervous before tests.",
    "Why don't you take deep breaths? That way, you can calm down.",
    "Good luck!"
  ],
  "en.m2.ut.health/r2-18": [
    "You should to eat well too."
  ],
  "en.m2.ut.health/r2-19": [
    "to buy"
  ],
  "en.m2.ut.health/r2-20": [
    "단백질이 많아서"
  ],
  "en.m2.ut.health/r2-21": [
    "after school on Wednesday"
  ],
  "en.m2.ut.health/r2-22": [
    "She can't swim well."
  ],
  "en.m2.ut.health/r2-23": [
    "Eat vegetables because they have vitamins.",
    "Drink water because your body needs it."
  ],
  "en.m2.ut.health/r2-24": [
    "6,000"
  ],
  "en.m2.ut.health/r2-25": [
    [
      "Hana",
      "nuts"
    ],
    [
      "Ian",
      "yogurt"
    ],
    [
      "Jay",
      "apple"
    ]
  ],
  "en.m2.ut.health/r3-01": [
    "avoid"
  ],
  "en.m2.ut.health/r3-02": [
    "chips and candy"
  ],
  "en.m2.ut.health/r3-03": [
    "to hear"
  ],
  "en.m2.ut.health/r3-04": [
    "to"
  ],
  "en.m2.ut.health/r3-05": [
    "You said you have headaches."
  ],
  "en.m2.ut.health/r3-06": [
    "a lot of water"
  ],
  "en.m2.ut.health/r3-07": [
    "should"
  ],
  "en.m2.ut.health/r3-08": [
    "habit"
  ],
  "en.m2.ut.health/r3-09": [
    [
      "I always feel sleepy.",
      "Go to bed earlier."
    ],
    [
      "I have a toothache.",
      "See a dentist."
    ],
    [
      "I'm always thirsty.",
      "Drink more water."
    ]
  ],
  "en.m2.ut.health/r3-10": [
    "I'm",
    "glad",
    "to see you again."
  ],
  "en.m2.ut.health/r3-11": [
    "to get up early for the trip"
  ],
  "en.m2.ut.health/r3-12": [
    "It is a good idea to eat fruit."
  ],
  "en.m2.ut.health/r3-13": [
    "because"
  ],
  "en.m2.ut.health/r3-14": [
    "She went to the store to buy milk."
  ],
  "en.m2.ut.health/r3-15": [
    "I ran to catch the bus.",
    "She saved money to buy a bike."
  ],
  "en.m2.ut.health/r3-16": [
    "She uses her phone less."
  ],
  "en.m2.ut.health/r3-17": [
    "You said you can't sleep at night.",
    "It is a good idea to read a book before bed because it helps you relax.",
    "I hope you sleep well tonight!"
  ],
  "en.m2.ut.health/r3-18": [
    "Is fun to cook with my dad."
  ],
  "en.m2.ut.health/r3-19": [
    "to see"
  ],
  "en.m2.ut.health/r3-20": [
    "계단을 이용하라"
  ],
  "en.m2.ut.health/r3-21": [
    "You should eat more slowly."
  ],
  "en.m2.ut.health/r3-22": [
    "could는 부드럽게 권하고, must는 꼭 하라는 뜻이다."
  ],
  "en.m2.ut.health/r3-23": [
    "It is important to rest.",
    "I need something to drink."
  ],
  "en.m2.ut.health/r3-24": [
    "200"
  ],
  "en.m2.ut.health/r3-25": [
    [
      "Kai",
      "water"
    ],
    [
      "Lia",
      "juice"
    ],
    [
      "Max",
      "milk"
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

const nodeIds = ["en.m2.health.words", "en.m2.health.to", "en.m2.health.write", "en.m2.health.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.health");
if (!ut) throw new Error("en.m2.ut.health 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 5단원 Health Choices 정답", () => {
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

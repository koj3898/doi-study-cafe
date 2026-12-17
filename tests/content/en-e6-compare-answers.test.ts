import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 2단원 Bigger and Faster (T211) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.compare.adj/c1": [
    "느린"
  ],
  "en.e6.compare.adj/c2": [
    "light"
  ],
  "en.e6.compare.adj/c3": [
    "taller"
  ],
  "en.e6.compare.adj/p1": [
    [
      "big",
      "bigger"
    ],
    [
      "heavy",
      "heavier"
    ]
  ],
  "en.e6.compare.adj/p2": [
    "hotter"
  ],
  "en.e6.compare.adj/r1": [
    "크고 더 빠른 개"
  ],
  "en.e6.compare.adj/r2": [
    "Coco is faster than Max."
  ],
  "en.e6.compare.adj/r3": [
    "small"
  ],
  "en.e6.compare.adj/a1": [
    "faster"
  ],
  "en.e6.compare.adj/a2": [
    [
      "big",
      "small"
    ],
    [
      "fast",
      "slow"
    ],
    [
      "heavy",
      "light"
    ]
  ],
  "en.e6.compare.adj/a3": [
    "Turtle"
  ],
  "en.e6.compare.adj/a4": [
    "bigger"
  ],
  "en.e6.compare.adj/a5": [
    "더 무거운"
  ],
  "en.e6.compare.adj/d1": [
    "more beautiful"
  ],
  "en.e6.compare.adj/d2": [
    "better"
  ],
  "en.e6.compare.adj/g1-1": [
    "easier"
  ],
  "en.e6.compare.adj/g1-2": [
    "longer"
  ],
  "en.e6.compare.adj/g1-3": [
    [
      "large",
      "larger"
    ],
    [
      "thin",
      "thinner"
    ],
    [
      "busy",
      "busier"
    ]
  ],
  "en.e6.compare.adj/g2-1": [
    "Rabbit"
  ],
  "en.e6.compare.adj/g2-2": [
    "taller",
    "heavier"
  ],
  "en.e6.compare.adj/g2-3": [
    "Turtle",
    "Rabbit",
    "Dog",
    "Horse"
  ],
  "en.e6.compare.adj/g3-1": [
    "The elephant is heavier."
  ],
  "en.e6.compare.adj/g3-2": [
    "big",
    "large"
  ],
  "en.e6.compare.adj/g3-3": [
    "The horse",
    "is",
    "very fast."
  ],
  "en.e6.compare.er/c1": [
    "The elephant is bigger than the dog."
  ],
  "en.e6.compare.er/c2": [
    "치타"
  ],
  "en.e6.compare.er/c3": [
    "than"
  ],
  "en.e6.compare.er/p1": [
    "The tree is taller than the house."
  ],
  "en.e6.compare.er/p2": [
    [
      "Which is bigger, a cat or a bear?",
      "A bear is bigger."
    ],
    [
      "Which is faster, a snail or a dog?",
      "A dog is faster."
    ]
  ],
  "en.e6.compare.er/r1": [
    "기린"
  ],
  "en.e6.compare.er/r2": [
    "더 무겁다"
  ],
  "en.e6.compare.er/r3": [
    "Ana: Which is faster, the zebra or the lion?"
  ],
  "en.e6.compare.er/a1": [
    "하마"
  ],
  "en.e6.compare.er/a2": [
    "Which"
  ],
  "en.e6.compare.er/a3": [
    "The dog is longer than the rabbit."
  ],
  "en.e6.compare.er/a4": [
    "My bag",
    "is",
    "heavier than",
    "your bag."
  ],
  "en.e6.compare.er/a5": [
    "A whale is bigger."
  ],
  "en.e6.compare.er/d1": [
    "the fastest"
  ],
  "en.e6.compare.er/d2": [
    "고래는 가장 큰 동물이야."
  ],
  "en.e6.compare.er/g1-1": [
    "A bus is longer."
  ],
  "en.e6.compare.er/g1-2": [
    "hotter"
  ],
  "en.e6.compare.er/g1-3": [
    [
      "A is taller than B.",
      "B is shorter than A."
    ],
    [
      "A is faster than B.",
      "B is slower than A."
    ],
    [
      "A is heavier than B.",
      "B is lighter than A."
    ]
  ],
  "en.e6.compare.er/g2-1": [
    "Ben → Amy → Cal"
  ],
  "en.e6.compare.er/g2-2": [
    "My cat is smaller than my dog.",
    "A train is faster than a bike."
  ],
  "en.e6.compare.er/g2-3": [
    "A: Which is faster, the cheetah or the horse?",
    "B: The cheetah is faster.",
    "A: Wow! How fast is it?",
    "B: It can run very fast, like a car!"
  ],
  "en.e6.compare.er/g3-1": [
    "Mina is taller than Jun."
  ],
  "en.e6.compare.er/g3-2": [
    "slower"
  ],
  "en.e6.compare.er/g3-3": [
    "Which",
    "is",
    "longer,",
    "a pencil or a ruler?"
  ],
  "en.e6.compare.read/c1": [
    "북극곰"
  ],
  "en.e6.compare.read/c2": [
    "than"
  ],
  "en.e6.compare.read/c3": [
    "mountains"
  ],
  "en.e6.compare.read/p1": [
    "Polar bears live in the cold Arctic. Brown bears live in forests and mountains.",
    "Polar bears are bigger than brown bears.",
    "Polar bears have white fur, but brown bears have brown fur.",
    "Brown bears are faster runners than polar bears.",
    "But polar bears are better swimmers."
  ],
  "en.e6.compare.read/p2": [
    "불곰이 북극곰보다 더 빨리 달린다."
  ],
  "en.e6.compare.read/r1": [
    "사자"
  ],
  "en.e6.compare.read/r2": [
    "Cheetahs and lions are big cats.",
    "Both animals hunt other animals for food."
  ],
  "en.e6.compare.read/r3": [
    "alone"
  ],
  "en.e6.compare.read/a1": [
    "타조"
  ],
  "en.e6.compare.read/a2": [
    [
      "lions",
      "in groups"
    ],
    [
      "cheetahs",
      "alone"
    ]
  ],
  "en.e6.compare.read/a3": [
    "치타"
  ],
  "en.e6.compare.read/a4": [
    "Polar bears and brown bears are both big bears.",
    "Polar bears are bigger than brown bears.",
    "But polar bears are better swimmers."
  ],
  "en.e6.compare.read/a5": [
    "흰색"
  ],
  "en.e6.compare.read/d1": [
    "두 배 더 큰"
  ],
  "en.e6.compare.read/d2": [
    "약"
  ],
  "en.e6.compare.read/g1-1": [
    "추운 북극"
  ],
  "en.e6.compare.read/g1-2": [
    "groups"
  ],
  "en.e6.compare.read/g1-3": [
    [
      "bigger",
      "polar bears"
    ],
    [
      "faster runners",
      "brown bears"
    ]
  ],
  "en.e6.compare.read/g2-1": [
    "말이 코끼리보다 더 무겁다."
  ],
  "en.e6.compare.read/g2-2": [
    "Lions are faster than cheetahs.",
    "Cheetahs live in groups."
  ],
  "en.e6.compare.read/g2-3": [
    "Horse",
    "Dog",
    "Rabbit",
    "Turtle"
  ],
  "en.e6.compare.read/g3-1": [
    "두 곰이 먹는 음식"
  ],
  "en.e6.compare.read/g3-2": [
    "swimmers"
  ],
  "en.e6.compare.read/g3-3": [
    "Lions",
    "are",
    "heavier than",
    "cheetahs."
  ],
  "en.e6.compare.read/g4-1": [
    "두 동물 모두 견주는 동물보다 더 크거나 무겁다."
  ],
  "en.e6.compare.read/g4-2": [
    "The dog is longer than the rabbit.",
    "The horse is longer than the dog."
  ],
  "en.e6.compare.read/g4-3": [
    [
      "bear",
      "300 kg"
    ],
    [
      "dog",
      "20 kg"
    ],
    [
      "cat",
      "4 kg"
    ]
  ],
  "en.e6.compare.theme/c1": [
    "아프리카코끼리"
  ],
  "en.e6.compare.theme/c2": [
    "fly"
  ],
  "en.e6.compare.theme/p1": [
    [
      "on land",
      "땅 위에서"
    ],
    [
      "the tallest",
      "가장 키가 큰"
    ],
    [
      "amazing",
      "놀라운"
    ]
  ],
  "en.e6.compare.theme/p2": [
    "코끼리 스무 마리보다 더 무거운"
  ],
  "en.e6.compare.theme/r1": [
    "긴 목으로 높은 나무의 잎을 먹을 수 있어서"
  ],
  "en.e6.compare.theme/r2": [
    "It is bigger than any animal on Earth!"
  ],
  "en.e6.ut.compare/r1-01": [
    "빠른"
  ],
  "en.e6.ut.compare/r1-02": [
    "tall"
  ],
  "en.e6.ut.compare/r1-03": [
    "bigger"
  ],
  "en.e6.ut.compare/r1-04": [
    "faster"
  ],
  "en.e6.ut.compare/r1-05": [
    "than"
  ],
  "en.e6.ut.compare/r1-06": [
    "곰"
  ],
  "en.e6.ut.compare/r1-07": [
    "A car is faster."
  ],
  "en.e6.ut.compare/r1-08": [
    "slow"
  ],
  "en.e6.ut.compare/r1-09": [
    [
      "tall",
      "short"
    ],
    [
      "heavy",
      "light"
    ],
    [
      "fast",
      "slow"
    ]
  ],
  "en.e6.ut.compare/r1-10": [
    "The horse",
    "is",
    "faster than",
    "the dog."
  ],
  "en.e6.ut.compare/r1-11": [
    "수박"
  ],
  "en.e6.ut.compare/r1-12": [
    "My bag is heavier than yours."
  ],
  "en.e6.ut.compare/r1-13": [
    "taller"
  ],
  "en.e6.ut.compare/r1-14": [
    "heavier"
  ],
  "en.e6.ut.compare/r1-15": [
    "bigger",
    "slower"
  ],
  "en.e6.ut.compare/r1-16": [
    "Horse"
  ],
  "en.e6.ut.compare/r1-17": [
    "맞다"
  ],
  "en.e6.ut.compare/r1-18": [
    "A: Which is faster, the lion or the bear?",
    "B: The lion is faster.",
    "A: Really? Wow!"
  ],
  "en.e6.ut.compare/r1-19": [
    "A cat is big than an ant."
  ],
  "en.e6.ut.compare/r1-20": [
    "불곰"
  ],
  "en.e6.ut.compare/r1-21": [
    "125 cm"
  ],
  "en.e6.ut.compare/r1-22": [
    "말 → 개 → 거북"
  ],
  "en.e6.ut.compare/r1-23": [
    "Cheetahs are faster than lions.",
    "Lions live in groups."
  ],
  "en.e6.ut.compare/r1-24": [
    "Cal"
  ],
  "en.e6.ut.compare/r1-25": [
    [
      "Box A",
      "9 kg"
    ],
    [
      "Box B",
      "5 kg"
    ],
    [
      "Box C",
      "1 kg"
    ]
  ],
  "en.e6.ut.compare/r2-01": [
    "무거운"
  ],
  "en.e6.ut.compare/r2-02": [
    "small"
  ],
  "en.e6.ut.compare/r2-03": [
    "slower"
  ],
  "en.e6.ut.compare/r2-04": [
    "short"
  ],
  "en.e6.ut.compare/r2-05": [
    "than"
  ],
  "en.e6.ut.compare/r2-06": [
    "기차"
  ],
  "en.e6.ut.compare/r2-07": [
    "A stone is heavier."
  ],
  "en.e6.ut.compare/r2-08": [
    "light"
  ],
  "en.e6.ut.compare/r2-09": [
    [
      "hot",
      "hotter"
    ],
    [
      "easy",
      "easier"
    ],
    [
      "long",
      "longer"
    ]
  ],
  "en.e6.ut.compare/r2-10": [
    "Which",
    "is",
    "bigger,",
    "a cat or a dog?"
  ],
  "en.e6.ut.compare/r2-11": [
    "달팽이"
  ],
  "en.e6.ut.compare/r2-12": [
    "The tree is taller than me."
  ],
  "en.e6.ut.compare/r2-13": [
    "heavier"
  ],
  "en.e6.ut.compare/r2-14": [
    "Which"
  ],
  "en.e6.ut.compare/r2-15": [
    "A whale is bigger than a fish.",
    "A plane is faster than a car."
  ],
  "en.e6.ut.compare/r2-16": [
    "30 cm"
  ],
  "en.e6.ut.compare/r2-17": [
    "틀리다"
  ],
  "en.e6.ut.compare/r2-18": [
    "Dogs and cats are popular pets.",
    "Dogs are bigger than cats.",
    "But cats are better climbers."
  ],
  "en.e6.ut.compare/r2-19": [
    "A ruler is more longer."
  ],
  "en.e6.ut.compare/r2-20": [
    "다른 동물을 사냥해 먹는다."
  ],
  "en.e6.ut.compare/r2-21": [
    "100 cm"
  ],
  "en.e6.ut.compare/r2-22": [
    "미나가 가장 키가 크다."
  ],
  "en.e6.ut.compare/r2-23": [
    "Brown bears have white fur.",
    "Brown bears are bigger than polar bears."
  ],
  "en.e6.ut.compare/r2-24": [
    "snail"
  ],
  "en.e6.ut.compare/r2-25": [
    [
      "red",
      "16 cm"
    ],
    [
      "green",
      "12 cm"
    ],
    [
      "blue",
      "8 cm"
    ]
  ],
  "en.e6.ut.compare/r3-01": [
    "긴"
  ],
  "en.e6.ut.compare/r3-02": [
    "slow"
  ],
  "en.e6.ut.compare/r3-03": [
    "heavier"
  ],
  "en.e6.ut.compare/r3-04": [
    "smaller"
  ],
  "en.e6.ut.compare/r3-05": [
    "A bike is slower than a car."
  ],
  "en.e6.ut.compare/r3-06": [
    "아빠"
  ],
  "en.e6.ut.compare/r3-07": [
    "A bee is smaller."
  ],
  "en.e6.ut.compare/r3-08": [
    "long"
  ],
  "en.e6.ut.compare/r3-09": [
    [
      "A is bigger than B.",
      "B is smaller than A."
    ],
    [
      "A is longer than B.",
      "B is shorter than A."
    ],
    [
      "A is faster than B.",
      "B is slower than A."
    ]
  ],
  "en.e6.ut.compare/r3-10": [
    "Summer",
    "is",
    "hotter than",
    "winter."
  ],
  "en.e6.ut.compare/r3-11": [
    "깃털"
  ],
  "en.e6.ut.compare/r3-12": [
    "The river is longer than the stream."
  ],
  "en.e6.ut.compare/r3-13": [
    "bigger"
  ],
  "en.e6.ut.compare/r3-14": [
    "colder"
  ],
  "en.e6.ut.compare/r3-15": [
    "The car is fast than the bike.",
    "My sister is more taller than me."
  ],
  "en.e6.ut.compare/r3-16": [
    "Horse"
  ],
  "en.e6.ut.compare/r3-17": [
    "맞다"
  ],
  "en.e6.ut.compare/r3-18": [
    "A: Which is taller, the tower or the tree?",
    "B: The tower is taller.",
    "A: Let's go up the tower!"
  ],
  "en.e6.ut.compare/r3-19": [
    "A bike is heavier."
  ],
  "en.e6.ut.compare/r3-20": [
    "헤엄치기"
  ],
  "en.e6.ut.compare/r3-21": [
    "5 kg"
  ],
  "en.e6.ut.compare/r3-22": [
    "코끼리가 가장 무겁다."
  ],
  "en.e6.ut.compare/r3-23": [
    "Lions are faster than cheetahs.",
    "Lions don't hunt."
  ],
  "en.e6.ut.compare/r3-24": [
    "River C"
  ],
  "en.e6.ut.compare/r3-25": [
    [
      "Tom",
      "13"
    ],
    [
      "Ann",
      "11"
    ],
    [
      "Kim",
      "9"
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

const nodeIds = ["en.e6.compare.adj", "en.e6.compare.er", "en.e6.compare.read", "en.e6.compare.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.compare");
if (!ut) throw new Error("en.e6.ut.compare 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 2단원 Bigger and Faster (T211) 정답", () => {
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

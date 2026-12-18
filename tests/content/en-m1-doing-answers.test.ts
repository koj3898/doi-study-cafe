import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 2단원 What Are You Doing? 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T219. 현재진행형·현재형 문제는 때를 나타내는 말(now, usually 등)로 답이 하나만 되게 했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.doing.sounds/c1": [
    "cooking"
  ],
  "en.m1.doing.sounds/c2": [
    "They're"
  ],
  "en.m1.doing.sounds/c3": [
    "reading"
  ],
  "en.m1.doing.sounds/p1": [
    [
      "make",
      "making"
    ],
    [
      "run",
      "running"
    ],
    [
      "lie",
      "lying"
    ]
  ],
  "en.m1.doing.sounds/p2": [
    "swimming"
  ],
  "en.m1.doing.sounds/r1": [
    "카드를 만들고 있다."
  ],
  "en.m1.doing.sounds/r2": [
    "Mina: I'm making a card for my mom.",
    "Jake: Cool! My sister is writing a letter, too.",
    "Jake: No, she's writing to her pen pal in Australia."
  ],
  "en.m1.doing.sounds/r3": [
    "writing"
  ],
  "en.m1.doing.sounds/a1": [
    "She's running."
  ],
  "en.m1.doing.sounds/a2": [
    [
      "I'm",
      "I am"
    ],
    [
      "He's",
      "He is"
    ],
    [
      "We're",
      "We are"
    ]
  ],
  "en.m1.doing.sounds/a3": [
    "sitting"
  ],
  "en.m1.doing.sounds/a4": [
    "dancing"
  ],
  "en.m1.doing.sounds/a5": [
    "We're"
  ],
  "en.m1.doing.sounds/d1": [
    "They're"
  ],
  "en.m1.doing.sounds/d2": [
    "their"
  ],
  "en.m1.doing.sounds/g1-1": [
    "writting"
  ],
  "en.m1.doing.sounds/g1-2": [
    "dying"
  ],
  "en.m1.doing.sounds/g1-3": [
    [
      "It's",
      "It is"
    ],
    [
      "You're",
      "You are"
    ],
    [
      "She's",
      "She is"
    ]
  ],
  "en.m1.doing.sounds/g2-1": [
    "He's swimming."
  ],
  "en.m1.doing.sounds/g2-2": [
    "coming",
    "shopping"
  ],
  "en.m1.doing.sounds/g2-3": [
    "Dad is cooking.",
    "Mom is reading.",
    "I'm drawing."
  ],
  "en.m1.doing.sounds/g3-1": [
    "그들의 – 거기에"
  ],
  "en.m1.doing.sounds/g3-2": [
    "beginning"
  ],
  "en.m1.doing.sounds/g3-3": [
    "We're",
    "running",
    "in",
    "the park."
  ],
  "en.m1.doing.ing/c1": [
    "are"
  ],
  "en.m1.doing.ing/c2": [
    "She is reading a comic book."
  ],
  "en.m1.doing.ing/c3": [
    "am"
  ],
  "en.m1.doing.ing/p1": [
    [
      "Is she cooking?",
      "Yes, she is."
    ],
    [
      "Are they sleeping?",
      "No, they aren't."
    ],
    [
      "What are you doing?",
      "I'm drawing."
    ]
  ],
  "en.m1.doing.ing/p2": [
    "is sleeping"
  ],
  "en.m1.doing.ing/r1": [
    "세차를 하고 있다."
  ],
  "en.m1.doing.ing/r2": [
    "Dad isn't cooking tonight."
  ],
  "en.m1.doing.ing/r3": [
    "are"
  ],
  "en.m1.doing.ing/a1": [
    "What",
    "are",
    "you",
    "doing",
    "now?"
  ],
  "en.m1.doing.ing/a2": [
    "No, he isn't. He's sleeping."
  ],
  "en.m1.doing.ing/a3": [
    "I like this song very much."
  ],
  "en.m1.doing.ing/a4": [
    "is"
  ],
  "en.m1.doing.ing/a5": [
    "eat"
  ],
  "en.m1.doing.ing/d1": [
    "우리는 이번 일요일에 할머니 댁에 가기로 했어."
  ],
  "en.m1.doing.ing/d2": [
    "I'm going to the dentist tomorrow."
  ],
  "en.m1.doing.ing/g1-1": [
    "is playing"
  ],
  "en.m1.doing.ing/g1-2": [
    "He isn't swimming.",
    "He is not swimming.",
    "He's not swimming."
  ],
  "en.m1.doing.ing/g1-3": [
    "My cat is sleeping.",
    "We aren't running."
  ],
  "en.m1.doing.ing/g2-1": [
    "plays tennis"
  ],
  "en.m1.doing.ing/g2-2": [
    "Are",
    "your parents",
    "working",
    "now?"
  ],
  "en.m1.doing.ing/g2-3": [
    "What are you doing?"
  ],
  "en.m1.doing.ing/g3-1": [
    "나무 아래 앉은 소년이 사과를 먹고 있다."
  ],
  "en.m1.doing.ing/g3-2": [
    "Tom is playing the guitar.",
    "Tom's playing the guitar."
  ],
  "en.m1.doing.ing/g3-3": [
    "They",
    "aren't",
    "playing",
    "soccer",
    "now."
  ],
  "en.m1.doing.listen/c1": [
    "Mina"
  ],
  "en.m1.doing.listen/c2": [
    "I'm at the bus stop."
  ],
  "en.m1.doing.listen/c3": [
    "speak",
    "talk"
  ],
  "en.m1.doing.listen/p1": [
    [
      "누가",
      "이름·he·she를 듣는다"
    ],
    [
      "어디서",
      "at·in 뒤 장소를 듣는다"
    ],
    [
      "지금 하는 일",
      "-ing 동사를 듣는다"
    ]
  ],
  "en.m1.doing.listen/p2": [
    "in the yard"
  ],
  "en.m1.doing.listen/r1": [
    "쇼핑몰"
  ],
  "en.m1.doing.listen/r2": [
    "Minho: He's buying new shoes, and I'm looking at books."
  ],
  "en.m1.doing.listen/r3": [
    "science"
  ],
  "en.m1.doing.listen/a1": [
    "She's baking cookies."
  ],
  "en.m1.doing.listen/a2": [
    "at the swimming pool"
  ],
  "en.m1.doing.listen/a3": [
    "A: Hello, Ben. What are you doing?",
    "B: I'm watching a movie. Why?",
    "A: Let's play badminton later."
  ],
  "en.m1.doing.listen/a4": [
    "Where"
  ],
  "en.m1.doing.listen/a5": [
    "She's driving."
  ],
  "en.m1.doing.listen/d1": [
    "Talk to you later."
  ],
  "en.m1.doing.listen/g1-1": [
    "the park"
  ],
  "en.m1.doing.listen/g1-2": [
    "is"
  ],
  "en.m1.doing.listen/g1-3": [
    [
      "This is Mina.",
      "내가 누구인지 밝히기"
    ],
    [
      "Can I speak to Jun?",
      "바꿔 달라고 하기"
    ],
    [
      "Talk to you later.",
      "끊기 전 인사"
    ]
  ],
  "en.m1.doing.listen/g2-1": [
    "Dad"
  ],
  "en.m1.doing.listen/g2-2": [
    "I'm washing my hair now.",
    "My sister is calling her friend."
  ],
  "en.m1.doing.listen/g2-3": [
    "at school",
    "at the hospital",
    "at the airport"
  ],
  "en.m1.doing.listen/g3-1": [
    "He was taking a shower."
  ],
  "en.m1.doing.listen/g3-2": [
    "in the garage",
    "the garage",
    "garage"
  ],
  "en.m1.doing.listen/g3-3": [
    "Can",
    "I",
    "speak",
    "to",
    "Jun",
    "now?"
  ],
  "en.m1.doing.listen/g4-1": [
    "Lucy"
  ],
  "en.m1.doing.listen/g4-2": [
    [
      "Amy",
      "dancing"
    ],
    [
      "Bob",
      "reading"
    ],
    [
      "Cal",
      "singing"
    ]
  ],
  "en.m1.doing.listen/g4-3": [
    "My parents is swimming.",
    "My sister building a sandcastle."
  ],
  "en.m1.doing.theme/c1": [
    "지루하고 불안했다."
  ],
  "en.m1.doing.theme/c2": [
    "board games",
    "board game"
  ],
  "en.m1.doing.theme/p1": [
    [
      "without",
      "~없이"
    ],
    [
      "notice",
      "알아차리다"
    ],
    [
      "useful",
      "쓸모 있는"
    ]
  ],
  "en.m1.doing.theme/p2": [
    "그들은 친구들과 더 많이 이야기하고 있었다."
  ],
  "en.m1.doing.theme/r1": [
    "스마트폰 없는 날에 반대한다."
  ],
  "en.m1.doing.theme/r2": [
    "We can talk face to face and rest our eyes."
  ],
  "en.m1.ut.doing/r1-01": [
    "playing"
  ],
  "en.m1.ut.doing/r1-02": [
    "making"
  ],
  "en.m1.ut.doing/r1-03": [
    "is"
  ],
  "en.m1.ut.doing/r1-04": [
    "He's"
  ],
  "en.m1.ut.doing/r1-05": [
    "No, I'm not."
  ],
  "en.m1.ut.doing/r1-06": [
    "washing the dishes"
  ],
  "en.m1.ut.doing/r1-07": [
    "I'm in the library."
  ],
  "en.m1.ut.doing/r1-08": [
    "running"
  ],
  "en.m1.ut.doing/r1-09": [
    [
      "write",
      "writing"
    ],
    [
      "stop",
      "stopping"
    ],
    [
      "tie",
      "tying"
    ]
  ],
  "en.m1.ut.doing/r1-10": [
    "She",
    "isn't",
    "watching",
    "TV now."
  ],
  "en.m1.ut.doing/r1-11": [
    "I'm drawing a picture."
  ],
  "en.m1.ut.doing/r1-12": [
    "We are having lunch now."
  ],
  "en.m1.ut.doing/r1-13": [
    "plays"
  ],
  "en.m1.ut.doing/r1-14": [
    "What"
  ],
  "en.m1.ut.doing/r1-15": [
    "They are dancing.",
    "He's riding a bike."
  ],
  "en.m1.ut.doing/r1-16": [
    "She's knitting."
  ],
  "en.m1.ut.doing/r1-17": [
    "A: Hello, Sam? This is Amy. What are you doing?",
    "B: Hi, Amy. I'm doing my homework.",
    "A: Oh, I'll call you later."
  ],
  "en.m1.ut.doing/r1-18": [
    "She shopping at the mall."
  ],
  "en.m1.ut.doing/r1-19": [
    "They are swimming in the sea.",
    "They're swimming in the sea."
  ],
  "en.m1.ut.doing/r1-20": [
    "is coming"
  ],
  "en.m1.ut.doing/r1-21": [
    "goes hiking"
  ],
  "en.m1.ut.doing/r1-22": [
    "I'm meeting Mina tomorrow."
  ],
  "en.m1.ut.doing/r1-23": [
    "Are they playing tennis?",
    "She's lying on the sofa."
  ],
  "en.m1.ut.doing/r1-24": [
    "Mia"
  ],
  "en.m1.ut.doing/r1-25": [
    [
      "Dan",
      "gym"
    ],
    [
      "Eve",
      "park"
    ],
    [
      "Fay",
      "library"
    ]
  ],
  "en.m1.ut.doing/r2-01": [
    "swimming"
  ],
  "en.m1.ut.doing/r2-02": [
    "coming"
  ],
  "en.m1.ut.doing/r2-03": [
    "are"
  ],
  "en.m1.ut.doing/r2-04": [
    "We're"
  ],
  "en.m1.ut.doing/r2-05": [
    "Yes, he is."
  ],
  "en.m1.ut.doing/r2-06": [
    "taking a picture"
  ],
  "en.m1.ut.doing/r2-07": [
    "I'm cleaning my room."
  ],
  "en.m1.ut.doing/r2-08": [
    "sitting"
  ],
  "en.m1.ut.doing/r2-09": [
    [
      "They're",
      "They are"
    ],
    [
      "It's",
      "It is"
    ],
    [
      "I'm",
      "I am"
    ]
  ],
  "en.m1.ut.doing/r2-10": [
    "Is",
    "your dad",
    "working?"
  ],
  "en.m1.ut.doing/r2-11": [
    "I'm at the bakery."
  ],
  "en.m1.ut.doing/r2-12": [
    "He is writing an email."
  ],
  "en.m1.ut.doing/r2-13": [
    "brush"
  ],
  "en.m1.ut.doing/r2-14": [
    "aren't",
    "are not"
  ],
  "en.m1.ut.doing/r2-15": [
    "hopping",
    "cutting"
  ],
  "en.m1.ut.doing/r2-16": [
    "at the bus stop"
  ],
  "en.m1.ut.doing/r2-17": [
    "A: Can I speak to Ken?",
    "B: Sorry, he's taking a shower.",
    "A: Okay. Please tell him to call me."
  ],
  "en.m1.ut.doing/r2-18": [
    "What do you doing?"
  ],
  "en.m1.ut.doing/r2-19": [
    "She isn't eating.",
    "She is not eating.",
    "She's not eating."
  ],
  "en.m1.ut.doing/r2-20": [
    "are singing"
  ],
  "en.m1.ut.doing/r2-21": [
    "She's practicing the violin."
  ],
  "en.m1.ut.doing/r2-22": [
    "___ you listening?"
  ],
  "en.m1.ut.doing/r2-23": [
    "The baby is crying.",
    "We aren't working today."
  ],
  "en.m1.ut.doing/r2-24": [
    "Ray"
  ],
  "en.m1.ut.doing/r2-25": [
    [
      "Gus",
      "salad"
    ],
    [
      "Hana",
      "soup"
    ],
    [
      "Ian",
      "pizza"
    ]
  ],
  "en.m1.ut.doing/r3-01": [
    "reading"
  ],
  "en.m1.ut.doing/r3-02": [
    "getting"
  ],
  "en.m1.ut.doing/r3-03": [
    "am"
  ],
  "en.m1.ut.doing/r3-04": [
    "She's"
  ],
  "en.m1.ut.doing/r3-05": [
    "Yes, they are."
  ],
  "en.m1.ut.doing/r3-06": [
    "feeding my cat"
  ],
  "en.m1.ut.doing/r3-07": [
    "전화로 Mina를 바꿔 달라고 할 때"
  ],
  "en.m1.ut.doing/r3-08": [
    "smiling"
  ],
  "en.m1.ut.doing/r3-09": [
    [
      "Where are you?",
      "I'm at the gym."
    ],
    [
      "What are you doing?",
      "I'm exercising."
    ],
    [
      "Are you busy?",
      "Yes, I am."
    ]
  ],
  "en.m1.ut.doing/r3-10": [
    "We're",
    "waiting",
    "for",
    "the bus."
  ],
  "en.m1.ut.doing/r3-11": [
    "No, she isn't. She's at work."
  ],
  "en.m1.ut.doing/r3-12": [
    "They are lying on the grass."
  ],
  "en.m1.ut.doing/r3-13": [
    "drinks"
  ],
  "en.m1.ut.doing/r3-14": [
    "isn't",
    "is not"
  ],
  "en.m1.ut.doing/r3-15": [
    "I'm brushing my teeth.",
    "Mom is calling Grandma."
  ],
  "en.m1.ut.doing/r3-16": [
    "He's painting the fence."
  ],
  "en.m1.ut.doing/r3-17": [
    "A: Hi, Liz. Where are you?",
    "B: I'm at the bookstore. Why?",
    "A: Can you buy a notebook for me?"
  ],
  "en.m1.ut.doing/r3-18": [
    "I'm wanting some bread."
  ],
  "en.m1.ut.doing/r3-19": [
    "He is getting on the bus.",
    "He's getting on the bus."
  ],
  "en.m1.ut.doing/r3-20": [
    "is sleeping"
  ],
  "en.m1.ut.doing/r3-21": [
    "She was riding her bike."
  ],
  "en.m1.ut.doing/r3-22": [
    "We're having a party tonight."
  ],
  "en.m1.ut.doing/r3-23": [
    "Is she making a cake?",
    "I'm planning a trip."
  ],
  "en.m1.ut.doing/r3-24": [
    "Pam"
  ],
  "en.m1.ut.doing/r3-25": [
    [
      "Kim",
      "skating"
    ],
    [
      "Lee",
      "swimming"
    ],
    [
      "Moe",
      "jogging"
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

const nodeIds = ["en.m1.doing.sounds", "en.m1.doing.ing", "en.m1.doing.listen", "en.m1.doing.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.doing");
if (!ut) throw new Error("en.m1.ut.doing 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 2단원 What Are You Doing? 정답", () => {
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

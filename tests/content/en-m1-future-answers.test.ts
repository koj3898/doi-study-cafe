import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 5단원 Future Dreams 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T222
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.future.words/c1": [
    "astronaut"
  ],
  "en.m1.future.words/c2": [
    "행성"
  ],
  "en.m1.future.words/c3": [
    "I'll"
  ],
  "en.m1.future.words/p1": [
    [
      "won't",
      "will not"
    ],
    [
      "We'll",
      "We will"
    ],
    [
      "It'll",
      "It will"
    ]
  ],
  "en.m1.future.words/p2": [
    "나는 늦지 않을 거야."
  ],
  "en.m1.future.words/r1": [
    "로봇 설계자"
  ],
  "en.m1.future.words/r2": [
    "A space scientist will talk about life on other planets."
  ],
  "en.m1.future.words/r3": [
    "It will"
  ],
  "en.m1.future.words/a1": [
    "an inventor"
  ],
  "en.m1.future.words/a2": [
    [
      "scientist",
      "과학자"
    ],
    [
      "rocket",
      "로켓"
    ],
    [
      "space",
      "우주"
    ]
  ],
  "en.m1.future.words/a3": [
    "우리는 이번 주말에 집에 있지 않을 거야."
  ],
  "en.m1.future.words/a4": [
    "won't"
  ],
  "en.m1.future.words/a5": [
    "machine"
  ],
  "en.m1.future.words/d1": [
    "satellite"
  ],
  "en.m1.future.words/d2": [
    "중력"
  ],
  "en.m1.future.words/g1-1": [
    "화성"
  ],
  "en.m1.future.words/g1-2": [
    "They'll"
  ],
  "en.m1.future.words/g1-3": [
    [
      "astronaut",
      "travels into space"
    ],
    [
      "inventor",
      "makes new things"
    ],
    [
      "pilot",
      "flies planes"
    ]
  ],
  "en.m1.future.words/g2-1": [
    "play soccer"
  ],
  "en.m1.future.words/g2-2": [
    "I won't forget you.",
    "She won't eat carrots."
  ],
  "en.m1.future.words/g2-3": [
    "Robots",
    "will",
    "help",
    "us."
  ],
  "en.m1.future.words/g3-1": [
    "우주에는 공기가 없어서"
  ],
  "en.m1.future.words/g3-2": [
    "She won't come.",
    "She won't come"
  ],
  "en.m1.future.words/g3-3": [
    "I'll",
    "go to Mars",
    "someday."
  ],
  "en.m1.future.will/c1": [
    "be"
  ],
  "en.m1.future.will/c2": [
    "are"
  ],
  "en.m1.future.will/c3": [
    "am"
  ],
  "en.m1.future.will/p1": [
    [
      "I want to be a pilot.",
      "나는 조종사가 되고 싶다."
    ],
    [
      "My dream is to be a pilot.",
      "내 꿈은 조종사가 되는 것이다."
    ],
    [
      "I will be a pilot.",
      "나는 조종사가 될 것이다."
    ]
  ],
  "en.m1.future.will/p2": [
    "I hope to see you again."
  ],
  "en.m1.future.will/r1": [
    "런던에 한식당을 여는 것"
  ],
  "en.m1.future.will/r2": [
    "My dream is to open a Korean restaurant in London."
  ],
  "en.m1.future.will/r3": [
    "cooking"
  ],
  "en.m1.future.will/a1": [
    "He",
    "is going to",
    "play soccer",
    "tomorrow."
  ],
  "en.m1.future.will/a2": [
    "go camping"
  ],
  "en.m1.future.will/a3": [
    "My brother will join the club."
  ],
  "en.m1.future.will/a4": [
    "to"
  ],
  "en.m1.future.will/a5": [
    "내 계획은 올해 책 20권을 읽는 것이다."
  ],
  "en.m1.future.will/d1": [
    "Yes, I am."
  ],
  "en.m1.future.will/d2": [
    "그녀는 새 휴대폰을 사지 않을 것이다."
  ],
  "en.m1.future.will/g1-1": [
    "is"
  ],
  "en.m1.future.will/g1-2": [
    "I want to be a pilot."
  ],
  "en.m1.future.will/g1-3": [
    "He will visit Paris.",
    "We are going to swim."
  ],
  "en.m1.future.will/g2-1": [
    "to make robots"
  ],
  "en.m1.future.will/g2-2": [
    "We",
    "plan to",
    "move",
    "next month."
  ],
  "en.m1.future.will/g2-3": [
    "수의사"
  ],
  "en.m1.future.will/g3-1": [
    "She wants help sick people."
  ],
  "en.m1.future.will/g3-2": [
    "I am going to visit my uncle.",
    "I'm going to visit my uncle."
  ],
  "en.m1.future.will/g3-3": [
    "My dream",
    "is",
    "to",
    "travel the world."
  ],
  "en.m1.future.talk/c1": [
    "Yes, I will."
  ],
  "en.m1.future.talk/c2": [
    "next week"
  ],
  "en.m1.future.talk/c3": [
    "do"
  ],
  "en.m1.future.talk/p1": [
    [
      "Will you help me?",
      "Sure, I will."
    ],
    [
      "Are you going to swim?",
      "No, I'm not."
    ],
    [
      "What will you buy?",
      "I'll buy a cap."
    ]
  ],
  "en.m1.future.talk/p2": [
    "No, I'm not."
  ],
  "en.m1.future.talk/r1": [
    "우주 센터"
  ],
  "en.m1.future.talk/r2": [
    "Jake: We'll see a real rocket. I think it will be amazing."
  ],
  "en.m1.future.talk/r3": [
    "Monday",
    "on Monday"
  ],
  "en.m1.future.talk/a1": [
    "I'm going to visit my aunt."
  ],
  "en.m1.future.talk/a2": [
    "What",
    "will you",
    "do",
    "tomorrow?"
  ],
  "en.m1.future.talk/a3": [
    "won't"
  ],
  "en.m1.future.talk/a4": [
    "will"
  ],
  "en.m1.future.talk/a5": [
    "I'm going to visit Busan next month."
  ],
  "en.m1.future.talk/d1": [
    "내일은 아마 눈이 올 것이다."
  ],
  "en.m1.future.talk/d2": [
    "maybe"
  ],
  "en.m1.future.talk/g1-1": [
    "I'm not"
  ],
  "en.m1.future.talk/g1-2": [
    "'ll"
  ],
  "en.m1.future.talk/g1-3": [
    "We'll meet at noon.",
    "She is going to bake a cake."
  ],
  "en.m1.future.talk/g2-1": [
    "rainy in the morning, sunny in the afternoon"
  ],
  "en.m1.future.talk/g2-2": [
    "What are you going to do on Sunday?",
    "I'm going to visit my grandma. How about you?",
    "I'm going to stay home and read."
  ],
  "en.m1.future.talk/g2-3": [
    "do well"
  ],
  "en.m1.future.talk/g3-1": [
    "She's going to play the piano."
  ],
  "en.m1.future.talk/g3-2": [
    "won't"
  ],
  "en.m1.future.talk/g3-3": [
    "I think",
    "our team",
    "will win."
  ],
  "en.m1.future.talk/g4-1": [
    "Ann and Bo"
  ],
  "en.m1.future.talk/g4-2": [
    "Emma will go to the beach on Sunday.",
    "Emma is going to visit her cousin on Saturday."
  ],
  "en.m1.future.talk/g4-3": [
    [
      "Dan",
      "astronaut"
    ],
    [
      "Eva",
      "chef"
    ],
    [
      "Fin",
      "pilot"
    ]
  ],
  "en.m1.future.theme/c1": [
    "흙에 녹이 많아서"
  ],
  "en.m1.future.theme/c2": [
    "thin"
  ],
  "en.m1.future.theme/p1": [
    [
      "explore",
      "탐험하다"
    ],
    [
      "dangerous",
      "위험한"
    ],
    [
      "breathe",
      "숨 쉬다"
    ]
  ],
  "en.m1.future.theme/p2": [
    "그곳에서 사는 것은 쉽지 않을 것이다."
  ],
  "en.m1.future.theme/r1": [
    "화성에 가기보다 지구를 지켜야 한다."
  ],
  "en.m1.future.theme/r2": [
    "Science is growing fast, and it's exciting to explore new places."
  ],
  "en.m1.ut.future/r1-01": [
    "rocket"
  ],
  "en.m1.ut.future/r1-02": [
    "과학자"
  ],
  "en.m1.ut.future/r1-03": [
    "do"
  ],
  "en.m1.ut.future/r1-04": [
    "is"
  ],
  "en.m1.ut.future/r1-05": [
    "will not"
  ],
  "en.m1.ut.future/r1-06": [
    "a singer"
  ],
  "en.m1.ut.future/r1-07": [
    "tomorrow"
  ],
  "en.m1.ut.future/r1-08": [
    "We'll"
  ],
  "en.m1.ut.future/r1-09": [
    [
      "Will you call me?",
      "Yes, I will."
    ],
    [
      "Are you going to cook?",
      "Yes, I am."
    ],
    [
      "What will you eat?",
      "I'll eat pizza."
    ]
  ],
  "en.m1.ut.future/r1-10": [
    "We",
    "are going to",
    "meet",
    "in the park."
  ],
  "en.m1.ut.future/r1-11": [
    "I'm going to play games."
  ],
  "en.m1.ut.future/r1-12": [
    "I want to learn Chinese."
  ],
  "en.m1.ut.future/r1-13": [
    "won't"
  ],
  "en.m1.ut.future/r1-14": [
    "I'll help you.",
    "I'll help you"
  ],
  "en.m1.ut.future/r1-15": [
    "My dream is to be a vet.",
    "I hope to win."
  ],
  "en.m1.ut.future/r1-16": [
    "go to the beach"
  ],
  "en.m1.ut.future/r1-17": [
    "What are you going to do tomorrow?",
    "I'm going to ride my bike.",
    "That sounds fun!"
  ],
  "en.m1.ut.future/r1-18": [
    "My dad will cooks dinner tonight."
  ],
  "en.m1.ut.future/r1-19": [
    "I will clean my room.",
    "I'll clean my room."
  ],
  "en.m1.ut.future/r1-20": [
    "로봇 강아지"
  ],
  "en.m1.ut.future/r1-21": [
    "windy and cold"
  ],
  "en.m1.ut.future/r1-22": [
    "I'm going to save money for a new bike."
  ],
  "en.m1.ut.future/r1-23": [
    "They will win the game.",
    "We hope to see you."
  ],
  "en.m1.ut.future/r1-24": [
    "Robot club and Art club"
  ],
  "en.m1.ut.future/r1-25": [
    [
      "Gina",
      "read"
    ],
    [
      "Hal",
      "hike"
    ],
    [
      "Ivy",
      "swim"
    ]
  ],
  "en.m1.ut.future/r2-01": [
    "planet"
  ],
  "en.m1.ut.future/r2-02": [
    "발명가"
  ],
  "en.m1.ut.future/r2-03": [
    "be"
  ],
  "en.m1.ut.future/r2-04": [
    "are"
  ],
  "en.m1.ut.future/r2-05": [
    "I will"
  ],
  "en.m1.ut.future/r2-06": [
    "watch a movie"
  ],
  "en.m1.ut.future/r2-07": [
    "next Sunday"
  ],
  "en.m1.ut.future/r2-08": [
    "won't"
  ],
  "en.m1.ut.future/r2-09": [
    [
      "I hope to win.",
      "이기기를 바란다."
    ],
    [
      "I plan to win.",
      "이길 계획이다."
    ],
    [
      "I won't win.",
      "이기지 못할 것이다."
    ]
  ],
  "en.m1.ut.future/r2-10": [
    "She",
    "wants",
    "to be",
    "a doctor."
  ],
  "en.m1.ut.future/r2-11": [
    "Yes, I will."
  ],
  "en.m1.ut.future/r2-12": [
    "They are going to travel to Spain."
  ],
  "en.m1.ut.future/r2-13": [
    "'m not"
  ],
  "en.m1.ut.future/r2-14": [
    "She won't cry.",
    "She won't cry"
  ],
  "en.m1.ut.future/r2-15": [
    "It'll be hot tomorrow.",
    "We're going to win."
  ],
  "en.m1.ut.future/r2-16": [
    "make video games"
  ],
  "en.m1.ut.future/r2-17": [
    "My dream is to be a scientist.",
    "I love finding out how things work.",
    "So I'm going to read many science books."
  ],
  "en.m1.ut.future/r2-18": [
    "I want be a firefighter."
  ],
  "en.m1.ut.future/r2-19": [
    "I am going to visit my aunt.",
    "I'm going to visit my aunt."
  ],
  "en.m1.ut.future/r2-20": [
    "로봇이 일을 많이 해도 사람은 여전히 중요하다."
  ],
  "en.m1.ut.future/r2-21": [
    "at four"
  ],
  "en.m1.ut.future/r2-22": [
    "I won't be late again."
  ],
  "en.m1.ut.future/r2-23": [
    "I plan to study harder.",
    "It is going to snow."
  ],
  "en.m1.ut.future/r2-24": [
    "Day 1 and Day 3"
  ],
  "en.m1.ut.future/r2-25": [
    [
      "Jay",
      "coding"
    ],
    [
      "Kay",
      "judo"
    ],
    [
      "Lou",
      "piano"
    ]
  ],
  "en.m1.ut.future/r3-01": [
    "future"
  ],
  "en.m1.ut.future/r3-02": [
    "우주 비행사"
  ],
  "en.m1.ut.future/r3-03": [
    "meet"
  ],
  "en.m1.ut.future/r3-04": [
    "am"
  ],
  "en.m1.ut.future/r3-05": [
    "He will"
  ],
  "en.m1.ut.future/r3-06": [
    "the zoo"
  ],
  "en.m1.ut.future/r3-07": [
    "in the future"
  ],
  "en.m1.ut.future/r3-08": [
    "You'll"
  ],
  "en.m1.ut.future/r3-09": [
    [
      "Will it rain?",
      "No, it won't."
    ],
    [
      "Is he going to come?",
      "Yes, he is."
    ],
    [
      "What are you going to buy?",
      "I'm going to buy shoes."
    ]
  ],
  "en.m1.ut.future/r3-10": [
    "I",
    "plan",
    "to",
    "learn the piano."
  ],
  "en.m1.ut.future/r3-11": [
    "No, I'm not."
  ],
  "en.m1.ut.future/r3-12": [
    "She decided to study abroad."
  ],
  "en.m1.ut.future/r3-13": [
    "will"
  ],
  "en.m1.ut.future/r3-14": [
    "It'll be fun.",
    "It'll be fun"
  ],
  "en.m1.ut.future/r3-15": [
    "He will call you.",
    "We will be fine."
  ],
  "en.m1.ut.future/r3-16": [
    "have a party"
  ],
  "en.m1.ut.future/r3-17": [
    "Will you go to the festival?",
    "Yes, I will. I want to see the fireworks.",
    "What about you?"
  ],
  "en.m1.ut.future/r3-18": [
    "My friends going to visit me."
  ],
  "en.m1.ut.future/r3-19": [
    "I want to be a scientist."
  ],
  "en.m1.ut.future/r3-20": [
    "집 없는 동물을 위한 집 짓기"
  ],
  "en.m1.ut.future/r3-21": [
    "play basketball"
  ],
  "en.m1.ut.future/r3-22": [
    "We are going to plant trees in the park."
  ],
  "en.m1.ut.future/r3-23": [
    "I won't forget it.",
    "Are you going to come?"
  ],
  "en.m1.ut.future/r3-24": [
    "Swim and Piano"
  ],
  "en.m1.ut.future/r3-25": [
    [
      "Max",
      "Egypt"
    ],
    [
      "Nia",
      "Canada"
    ],
    [
      "Oli",
      "Japan"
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

const nodeIds = ["en.m1.future.words", "en.m1.future.will", "en.m1.future.talk", "en.m1.future.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.future");
if (!ut) throw new Error("en.m1.ut.future 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 5단원 Future Dreams 정답", () => {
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

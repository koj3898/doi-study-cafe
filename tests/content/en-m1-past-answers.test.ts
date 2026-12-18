import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 3단원 Past Adventures 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T220. 과거형·과거진행형 문제는 때 말과 when·while 문장 구조로 답이 하나만 되게 했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.past.verbs/c1": [
    "took"
  ],
  "en.m1.past.verbs/c2": [
    "saw"
  ],
  "en.m1.past.verbs/c3": [
    "ate"
  ],
  "en.m1.past.verbs/p1": [
    [
      "buy",
      "bought"
    ],
    [
      "swim",
      "swam"
    ],
    [
      "leave",
      "left"
    ]
  ],
  "en.m1.past.verbs/p2": [
    "thought"
  ],
  "en.m1.past.verbs/r1": [
    "친절한 여자"
  ],
  "en.m1.past.verbs/r2": [
    "I felt very worried.",
    "I went back and looked everywhere.",
    "She found my wallet and gave it to me!"
  ],
  "en.m1.past.verbs/r3": [
    "found"
  ],
  "en.m1.past.verbs/a1": [
    "I bought a new bag."
  ],
  "en.m1.past.verbs/a2": [
    [
      "taught",
      "teach"
    ],
    [
      "ran",
      "run"
    ],
    [
      "put",
      "put"
    ]
  ],
  "en.m1.past.verbs/a3": [
    "We swam in the river yesterday."
  ],
  "en.m1.past.verbs/a4": [
    "lost"
  ],
  "en.m1.past.verbs/a5": [
    "thought"
  ],
  "en.m1.past.verbs/d1": [
    "레드"
  ],
  "en.m1.past.verbs/d2": [
    "put, cut, hit"
  ],
  "en.m1.past.verbs/g1-1": [
    "brought"
  ],
  "en.m1.past.verbs/g1-2": [
    "drank"
  ],
  "en.m1.past.verbs/g1-3": [
    [
      "felt",
      "끝이 -t로"
    ],
    [
      "sang",
      "가운데 모음이 바뀜"
    ],
    [
      "caught",
      "-ought / -aught"
    ]
  ],
  "en.m1.past.verbs/g2-1": [
    "played soccer"
  ],
  "en.m1.past.verbs/g2-2": [
    "She taught us math.",
    "They left early."
  ],
  "en.m1.past.verbs/g2-3": [
    "woke up",
    "ate breakfast",
    "ran to school"
  ],
  "en.m1.past.verbs/g3-1": [
    "Mia went to the park, met a friend, and bought ice cream."
  ],
  "en.m1.past.verbs/g3-2": [
    "Tom wrote a letter.",
    "Tom wrote a letter yesterday."
  ],
  "en.m1.past.verbs/g3-3": [
    "I",
    "had",
    "a scary dream",
    "last night."
  ],
  "en.m1.past.pastprog/c1": [
    "were"
  ],
  "en.m1.past.pastprog/c2": [
    "나는 자정에 자고 있었다."
  ],
  "en.m1.past.pastprog/c3": [
    "was"
  ],
  "en.m1.past.pastprog/p1": [
    [
      "Were you studying?",
      "Yes, I was."
    ],
    [
      "Was he running?",
      "No, he wasn't."
    ],
    [
      "What were they doing?",
      "They were dancing."
    ]
  ],
  "en.m1.past.pastprog/p2": [
    "was watching – came"
  ],
  "en.m1.past.pastprog/r1": [
    "저녁을 요리하고 있었다."
  ],
  "en.m1.past.pastprog/r2": [
    "My dad was cooking dinner.",
    "I was playing a game on the computer."
  ],
  "en.m1.past.pastprog/r3": [
    "candles",
    "candle"
  ],
  "en.m1.past.pastprog/a1": [
    "We",
    "were",
    "walking",
    "in the park",
    "then."
  ],
  "en.m1.past.pastprog/a2": [
    "I was reading a comic book."
  ],
  "en.m1.past.pastprog/a3": [
    "It was raining when we left."
  ],
  "en.m1.past.pastprog/a4": [
    "weren't",
    "were not"
  ],
  "en.m1.past.pastprog/a5": [
    "did"
  ],
  "en.m1.past.pastprog/d1": [
    "While"
  ],
  "en.m1.past.pastprog/d2": [
    "우리가 먹는 동안 고양이가 식탁에 뛰어올랐다."
  ],
  "en.m1.past.pastprog/g1-1": [
    "were watching"
  ],
  "en.m1.past.pastprog/g1-2": [
    "He wasn't playing the piano.",
    "He was not playing the piano."
  ],
  "en.m1.past.pastprog/g1-3": [
    "We were laughing.",
    "I was writing a letter."
  ],
  "en.m1.past.pastprog/g2-1": [
    "washing the dishes"
  ],
  "en.m1.past.pastprog/g2-2": [
    "What",
    "were you",
    "doing",
    "at noon?"
  ],
  "en.m1.past.pastprog/g2-3": [
    "I was walking to school when I met Jisu."
  ],
  "en.m1.past.pastprog/g3-1": [
    "Amy"
  ],
  "en.m1.past.pastprog/g3-2": [
    "They were dancing."
  ],
  "en.m1.past.pastprog/g3-3": [
    "When",
    "I arrived,",
    "they",
    "were",
    "singing."
  ],
  "en.m1.past.diary/c1": [
    "Finally"
  ],
  "en.m1.past.diary/c2": [
    "It was a wonderful day."
  ],
  "en.m1.past.diary/c3": [
    "felt",
    "was"
  ],
  "en.m1.past.diary/p1": [
    [
      "first",
      "먼저"
    ],
    [
      "after that",
      "그 뒤에"
    ],
    [
      "finally",
      "마지막으로"
    ]
  ],
  "en.m1.past.diary/p2": [
    "I felt proud because I helped my grandma."
  ],
  "en.m1.past.diary/r1": [
    "사과를 땄다."
  ],
  "en.m1.past.diary/r2": [
    "I felt tired but happy because I learned a lot."
  ],
  "en.m1.past.diary/r3": [
    "paper bag",
    "my paper bag",
    "a paper bag"
  ],
  "en.m1.past.diary/a1": [
    "Sunday, June 2. Sunny.",
    "First, my family rode bikes.",
    "Then, we had lunch by the river.",
    "I felt happy because the weather was nice."
  ],
  "en.m1.past.diary/a2": [
    "She lost her umbrella."
  ],
  "en.m1.past.diary/a3": [
    "Yesterday I visited my uncle."
  ],
  "en.m1.past.diary/a4": [
    "After"
  ],
  "en.m1.past.diary/a5": [
    "because I had a speech in class."
  ],
  "en.m1.past.diary/d1": [
    "relieved"
  ],
  "en.m1.past.diary/d2": [
    "모두 앞에서 넘어져서 창피했다."
  ],
  "en.m1.past.diary/g1-1": [
    "Then"
  ],
  "en.m1.past.diary/g1-2": [
    "I felt excited.",
    "I was excited."
  ],
  "en.m1.past.diary/g1-3": [
    [
      "Monday, March 3. Rainy.",
      "날짜와 날씨"
    ],
    [
      "Then, I met my new teacher.",
      "있었던 일"
    ],
    [
      "I felt nervous but excited.",
      "느낌"
    ]
  ],
  "en.m1.past.diary/g2-1": [
    "공원에 갔다 → 비가 왔다 → 집에 뛰어갔다"
  ],
  "en.m1.past.diary/g2-2": [
    "Today I go to the zoo.",
    "It eat a big banana."
  ],
  "en.m1.past.diary/g2-3": [
    "I felt proud",
    "because",
    "I finished the race."
  ],
  "en.m1.past.diary/g3-1": [
    "disappointed"
  ],
  "en.m1.past.diary/g3-2": [
    "My dog ran to me and jumped."
  ],
  "en.m1.past.diary/g3-3": [
    "After that,",
    "we",
    "ate",
    "dinner",
    "together."
  ],
  "en.m1.past.diary/g4-1": [
    "After school, I was very hungry.",
    "So I made a sandwich first.",
    "After that, I watched a long movie.",
    "Finally, I fell asleep on the sofa."
  ],
  "en.m1.past.diary/g4-2": [
    "The dinosaur bones were amazing.",
    "I think it was the best trip ever."
  ],
  "en.m1.past.diary/g4-3": [
    [
      "Ann",
      "hiking"
    ],
    [
      "Ben",
      "swimming"
    ],
    [
      "Cal",
      "camping"
    ]
  ],
  "en.m1.past.theme/c1": [
    "셔우드 숲"
  ],
  "en.m1.past.theme/c2": [
    "poor"
  ],
  "en.m1.past.theme/p1": [
    [
      "steal",
      "훔치다"
    ],
    [
      "fair",
      "공정한"
    ],
    [
      "hero",
      "영웅"
    ]
  ],
  "en.m1.past.theme/p2": [
    "그는 부유한 여행자들에게서 돈을 빼앗았다."
  ],
  "en.m1.past.theme/r1": [
    "남의 돈을 빼앗는 것은 도둑질이니 옳지 않다."
  ],
  "en.m1.past.theme/r2": [
    "The poor people needed food, and the rich people had too much."
  ],
  "en.m1.ut.past/r1-01": [
    "went"
  ],
  "en.m1.ut.past/r1-02": [
    "bought"
  ],
  "en.m1.ut.past/r1-03": [
    "was"
  ],
  "en.m1.ut.past/r1-04": [
    "slept"
  ],
  "en.m1.ut.past/r1-05": [
    "No, I wasn't."
  ],
  "en.m1.ut.past/r1-06": [
    "visited a museum"
  ],
  "en.m1.ut.past/r1-07": [
    "First"
  ],
  "en.m1.ut.past/r1-08": [
    "taught"
  ],
  "en.m1.ut.past/r1-09": [
    [
      "sing",
      "sang"
    ],
    [
      "catch",
      "caught"
    ],
    [
      "cut",
      "cut"
    ]
  ],
  "en.m1.ut.past/r1-10": [
    "She",
    "was",
    "playing",
    "the piano",
    "then."
  ],
  "en.m1.ut.past/r1-11": [
    "I was eating lunch."
  ],
  "en.m1.ut.past/r1-12": [
    "We ate pizza last night."
  ],
  "en.m1.ut.past/r1-13": [
    "was cooking – called"
  ],
  "en.m1.ut.past/r1-14": [
    "because"
  ],
  "en.m1.ut.past/r1-15": [
    "left",
    "thought"
  ],
  "en.m1.ut.past/r1-16": [
    "taking a shower"
  ],
  "en.m1.ut.past/r1-17": [
    "First, we set up the tent.",
    "Then, we cooked dinner.",
    "Finally, we sang songs around the fire."
  ],
  "en.m1.ut.past/r1-18": [
    "I were cleaning my room."
  ],
  "en.m1.ut.past/r1-19": [
    "He drank milk."
  ],
  "en.m1.ut.past/r1-20": [
    "I felt proud."
  ],
  "en.m1.ut.past/r1-21": [
    "on the bus"
  ],
  "en.m1.ut.past/r1-22": [
    "While"
  ],
  "en.m1.ut.past/r1-23": [
    "They were dancing.",
    "I was taking a nap."
  ],
  "en.m1.ut.past/r1-24": [
    "Eli"
  ],
  "en.m1.ut.past/r1-25": [
    [
      "Dan",
      "pen"
    ],
    [
      "Eve",
      "book"
    ],
    [
      "Fay",
      "cap"
    ]
  ],
  "en.m1.ut.past/r2-01": [
    "saw"
  ],
  "en.m1.ut.past/r2-02": [
    "felt"
  ],
  "en.m1.ut.past/r2-03": [
    "were"
  ],
  "en.m1.ut.past/r2-04": [
    "left"
  ],
  "en.m1.ut.past/r2-05": [
    "Yes, she was."
  ],
  "en.m1.ut.past/r2-06": [
    "made cookies"
  ],
  "en.m1.ut.past/r2-07": [
    "Finally"
  ],
  "en.m1.ut.past/r2-08": [
    "thought"
  ],
  "en.m1.ut.past/r2-09": [
    [
      "drink",
      "drank"
    ],
    [
      "bring",
      "brought"
    ],
    [
      "lose",
      "lost"
    ]
  ],
  "en.m1.ut.past/r2-10": [
    "What",
    "were you",
    "doing",
    "then?"
  ],
  "en.m1.ut.past/r2-11": [
    "No, I wasn't. I was reading."
  ],
  "en.m1.ut.past/r2-12": [
    "He ran to the station."
  ],
  "en.m1.ut.past/r2-13": [
    "were playing – started"
  ],
  "en.m1.ut.past/r2-14": [
    "Then",
    "Next",
    "After that"
  ],
  "en.m1.ut.past/r2-15": [
    "I was singing.",
    "They were laughing."
  ],
  "en.m1.ut.past/r2-16": [
    "drawing a picture"
  ],
  "en.m1.ut.past/r2-17": [
    "Wednesday, April 9. Cloudy.",
    "This morning, my cat ran away.",
    "I felt relieved because we found him."
  ],
  "en.m1.ut.past/r2-18": [
    "Yesterday I goed to the zoo."
  ],
  "en.m1.ut.past/r2-19": [
    "She wrote a poem."
  ],
  "en.m1.ut.past/r2-20": [
    "I felt embarrassed."
  ],
  "en.m1.ut.past/r2-21": [
    "The bus didn't come."
  ],
  "en.m1.ut.past/r2-22": [
    "My parents ___ working."
  ],
  "en.m1.ut.past/r2-23": [
    "I taught my sister math.",
    "She caught a cold."
  ],
  "en.m1.ut.past/r2-24": [
    "Kai"
  ],
  "en.m1.ut.past/r2-25": [
    [
      "Gus",
      "Gangneung"
    ],
    [
      "Hana",
      "Jeju"
    ],
    [
      "Ian",
      "Busan"
    ]
  ],
  "en.m1.ut.past/r3-01": [
    "ate"
  ],
  "en.m1.ut.past/r3-02": [
    "swam"
  ],
  "en.m1.ut.past/r3-03": [
    "was"
  ],
  "en.m1.ut.past/r3-04": [
    "caught"
  ],
  "en.m1.ut.past/r3-05": [
    "Yes, they were."
  ],
  "en.m1.ut.past/r3-06": [
    "cleaned the house"
  ],
  "en.m1.ut.past/r3-07": [
    "After that"
  ],
  "en.m1.ut.past/r3-08": [
    "brought"
  ],
  "en.m1.ut.past/r3-09": [
    [
      "run",
      "ran"
    ],
    [
      "put",
      "put"
    ],
    [
      "think",
      "thought"
    ]
  ],
  "en.m1.ut.past/r3-10": [
    "We",
    "were",
    "laughing",
    "then."
  ],
  "en.m1.ut.past/r3-11": [
    "I was taking a walk."
  ],
  "en.m1.ut.past/r3-12": [
    "She bought a new phone."
  ],
  "en.m1.ut.past/r3-13": [
    "was sleeping – rang"
  ],
  "en.m1.ut.past/r3-14": [
    "because"
  ],
  "en.m1.ut.past/r3-15": [
    "swam",
    "taught"
  ],
  "en.m1.ut.past/r3-16": [
    "reading the newspaper"
  ],
  "en.m1.ut.past/r3-17": [
    "First, we took a train to Gyeongju.",
    "After that, we visited the castle.",
    "Finally, we came home late at night."
  ],
  "en.m1.ut.past/r3-18": [
    "Yes, he were."
  ],
  "en.m1.ut.past/r3-19": [
    "They sang a song."
  ],
  "en.m1.ut.past/r3-20": [
    "I felt relieved."
  ],
  "en.m1.ut.past/r3-21": [
    "a squirrel"
  ],
  "en.m1.ut.past/r3-22": [
    "내가 숙제하는 동안 여동생은 TV를 보고 있었다."
  ],
  "en.m1.ut.past/r3-23": [
    "I brought my lunch.",
    "We were singing."
  ],
  "en.m1.ut.past/r3-24": [
    "Sam"
  ],
  "en.m1.ut.past/r3-25": [
    [
      "Kim",
      "koala"
    ],
    [
      "Lee",
      "panda"
    ],
    [
      "Moe",
      "tiger"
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

const nodeIds = ["en.m1.past.verbs", "en.m1.past.pastprog", "en.m1.past.diary", "en.m1.past.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.past");
if (!ut) throw new Error("en.m1.ut.past 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 3단원 Past Adventures 정답", () => {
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

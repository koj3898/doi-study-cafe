import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 6단원 Stories We Love 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T231
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.story.words/c1": [
    "jealous"
  ],
  "en.m2.story.words/c2": [
    "고마워하는"
  ],
  "en.m2.story.words/c3": [
    "lonely"
  ],
  "en.m2.story.words/p1": [
    [
      "greedy",
      "generous"
    ],
    [
      "lazy",
      "hardworking"
    ],
    [
      "scared",
      "brave"
    ]
  ],
  "en.m2.story.words/p2": [
    "for"
  ],
  "en.m2.story.words/r1": [
    "gold"
  ],
  "en.m2.story.words/r2": [
    "The king cried. He was ashamed of his wish."
  ],
  "en.m2.story.words/r3": [
    "daughter"
  ],
  "en.m2.story.words/a1": [
    "proud"
  ],
  "en.m2.story.words/a2": [
    [
      "ashamed",
      "부끄러운"
    ],
    [
      "generous",
      "너그러운"
    ],
    [
      "moved",
      "감동한"
    ]
  ],
  "en.m2.story.words/a3": [
    "jealous"
  ],
  "en.m2.story.words/a4": [
    "proud"
  ],
  "en.m2.story.words/a5": [
    "generous"
  ],
  "en.m2.story.words/d1": [
    "그 말을 한 것을 후회해."
  ],
  "en.m2.story.words/d2": [
    "frustrated"
  ],
  "en.m2.story.words/g1-1": [
    "친구 물건을 몰래 망가뜨렸다 – ashamed"
  ],
  "en.m2.story.words/g1-2": [
    "generous"
  ],
  "en.m2.story.words/g1-3": [
    [
      "grateful",
      "Thank you so much!"
    ],
    [
      "jealous",
      "I wish I had that, too."
    ],
    [
      "scared",
      "Don't turn off the light!"
    ]
  ],
  "en.m2.story.words/g2-1": [
    "relieved"
  ],
  "en.m2.story.words/g2-2": [
    "generous",
    "kind"
  ],
  "en.m2.story.words/g2-3": [
    "I'm",
    "grateful",
    "for your help."
  ],
  "en.m2.story.words/g3-1": [
    "ashamed"
  ],
  "en.m2.story.words/g3-2": [
    "moved"
  ],
  "en.m2.story.words/g3-3": [
    "He was",
    "ashamed",
    "of his wish."
  ],
  "en.m2.story.gerund/c1": [
    "reading"
  ],
  "en.m2.story.gerund/c2": [
    "to write"
  ],
  "en.m2.story.gerund/c3": [
    "doing"
  ],
  "en.m2.story.gerund/p1": [
    [
      "I want",
      "to visit London."
    ],
    [
      "I gave up",
      "eating sweets."
    ],
    [
      "I saw a cat",
      "jump over the wall."
    ]
  ],
  "en.m2.story.gerund/p2": [
    "I heard someone knock on the door."
  ],
  "en.m2.story.gerund/r1": [
    "그림책 작가"
  ],
  "en.m2.story.gerund/r2": [
    "One night, her mom heard her crying in her room. Lily's story didn't win the contest."
  ],
  "en.m2.story.gerund/r3": [
    "practicing"
  ],
  "en.m2.story.gerund/a1": [
    "I heard",
    "him",
    "play the piano."
  ],
  "en.m2.story.gerund/a2": [
    "learning Chinese"
  ],
  "en.m2.story.gerund/a3": [
    "to see"
  ],
  "en.m2.story.gerund/a4": [
    "opening"
  ],
  "en.m2.story.gerund/a5": [
    "I watched the birds fly away."
  ],
  "en.m2.story.gerund/d1": [
    "문 잠그는 것을 잊지 마."
  ],
  "en.m2.story.gerund/d2": [
    "파티에서 그녀를 만난 것을 기억한다."
  ],
  "en.m2.story.gerund/g1-1": [
    "I plan ___ (travel) next year."
  ],
  "en.m2.story.gerund/g1-2": [
    "I saw him run in the park.",
    "I saw him running in the park."
  ],
  "en.m2.story.gerund/g1-3": [
    "She kept smiling.",
    "He promised to help me."
  ],
  "en.m2.story.gerund/g2-1": [
    "a dog barking"
  ],
  "en.m2.story.gerund/g2-2": [
    [
      "enjoy",
      "-ing만"
    ],
    [
      "decide",
      "to + 동사원형만"
    ],
    [
      "like",
      "둘 다 괜찮음"
    ]
  ],
  "en.m2.story.gerund/g2-3": [
    "He stopped playing the violin for good."
  ],
  "en.m2.story.gerund/g3-1": [
    "I decided joining the club."
  ],
  "en.m2.story.gerund/g3-2": [
    "shake",
    "shaking"
  ],
  "en.m2.story.gerund/g3-3": [
    "She",
    "kept",
    "smiling."
  ],
  "en.m2.story.read/c1": [
    "angry"
  ],
  "en.m2.story.read/c2": [
    "embarrassed"
  ],
  "en.m2.story.read/c3": [
    "shaking"
  ],
  "en.m2.story.read/p1": [
    [
      "She jumped up and down.",
      "excited"
    ],
    [
      "He looked at the floor and said sorry.",
      "ashamed"
    ],
    [
      "She hid under the blanket.",
      "scared"
    ]
  ],
  "en.m2.story.read/p2": [
    "속상하다"
  ],
  "en.m2.story.read/r1": [
    "희망을 잃었다"
  ],
  "en.m2.story.read/r2": [
    "In the morning, one leaf was still on the wall. Johnsy smiled for the first time in weeks."
  ],
  "en.m2.story.read/r3": [
    "wall"
  ],
  "en.m2.story.read/a1": [
    "disappointed"
  ],
  "en.m2.story.read/a2": [
    "impatient"
  ],
  "en.m2.story.read/a3": [
    "generous"
  ],
  "en.m2.story.read/a4": [
    "Johnsy lost hope.",
    "The painter painted a leaf.",
    "Johnsy smiled again."
  ],
  "en.m2.story.read/a5": [
    "scared"
  ],
  "en.m2.story.read/d1": [
    "친구의 소중함"
  ],
  "en.m2.story.read/d2": [
    "남을 위한 희생과 사랑"
  ],
  "en.m2.story.read/g1-1": [
    "nervous"
  ],
  "en.m2.story.read/g1-2": [
    "잘했다는 말이 아니라 실망했다"
  ],
  "en.m2.story.read/g1-3": [
    [
      "He yawned again and again.",
      "sleepy"
    ],
    [
      "She hugged her friend tightly.",
      "glad"
    ],
    [
      "He kicked the can hard.",
      "angry"
    ]
  ],
  "en.m2.story.read/g2-1": [
    "a sorry from her friend"
  ],
  "en.m2.story.read/g2-2": [
    "Her hands were shaking.",
    "She kept biting her nails."
  ],
  "en.m2.story.read/g2-3": [
    "kind"
  ],
  "en.m2.story.read/g3-1": [
    "먹지 말라는 불만"
  ],
  "en.m2.story.read/g3-2": [
    "impatient"
  ],
  "en.m2.story.read/g3-3": [
    "Her face",
    "turned",
    "red."
  ],
  "en.m2.story.read/g4-1": [
    [
      "Amy",
      "proud"
    ],
    [
      "Bo",
      "angry"
    ],
    [
      "Cal",
      "scared"
    ]
  ],
  "en.m2.story.read/g4-2": [
    "그림 대회 탈락 → 계속 연습 → 다음 해 1등"
  ],
  "en.m2.story.read/g4-3": [
    "Monday (the next week)"
  ],
  "en.m2.story.theme/c1": [
    "부자지만 욕심 많은 사람"
  ],
  "en.m2.story.theme/c2": [
    "future"
  ],
  "en.m2.story.theme/p1": [
    [
      "refuse to",
      "~하기를 거절하다"
    ],
    [
      "warn",
      "경고하다"
    ],
    [
      "feel sorry for",
      "~을 안쓰럽게 여기다"
    ]
  ],
  "en.m2.story.theme/p2": [
    "그는 가난한 사람들에게 돈 주기를 거절했다."
  ],
  "en.m2.story.theme/r1": [
    "타이니 팀과 가난한 가족이 안쓰러워서"
  ],
  "en.m2.story.theme/r2": [
    "Scrooge changed because he was scared of his lonely future."
  ],
  "en.m2.ut.story/r1-01": [
    "lonely"
  ],
  "en.m2.ut.story/r1-02": [
    "너그러운"
  ],
  "en.m2.ut.story/r1-03": [
    "washing"
  ],
  "en.m2.ut.story/r1-04": [
    "to be",
    "to become"
  ],
  "en.m2.ut.story/r1-05": [
    "sad"
  ],
  "en.m2.ut.story/r1-06": [
    "proud of you"
  ],
  "en.m2.ut.story/r1-07": [
    "get on"
  ],
  "en.m2.ut.story/r1-08": [
    "grateful",
    "thankful"
  ],
  "en.m2.ut.story/r1-09": [
    [
      "We plan",
      "to visit Busan."
    ],
    [
      "Keep",
      "trying!"
    ],
    [
      "I watched him",
      "dance on the stage."
    ]
  ],
  "en.m2.ut.story/r1-10": [
    "I",
    "enjoy",
    "swimming."
  ],
  "en.m2.ut.story/r1-11": [
    "upset"
  ],
  "en.m2.ut.story/r1-12": [
    "He promised to call me."
  ],
  "en.m2.ut.story/r1-13": [
    "happy"
  ],
  "en.m2.ut.story/r1-14": [
    "She gave up eating sweets."
  ],
  "en.m2.ut.story/r1-15": [
    "greedy",
    "selfish"
  ],
  "en.m2.ut.story/r1-16": [
    "He forgot his friend's birthday."
  ],
  "en.m2.ut.story/r1-17": [
    "The king made a wish for gold.",
    "His daughter turned into gold.",
    "The king learned his lesson."
  ],
  "en.m2.ut.story/r1-18": [
    "I heard him to sing."
  ],
  "en.m2.ut.story/r1-19": [
    "closing"
  ],
  "en.m2.ut.story/r1-20": [
    "짜증이 났다"
  ],
  "en.m2.ut.story/r1-21": [
    "relieved"
  ],
  "en.m2.ut.story/r1-22": [
    "Remember to bring your book."
  ],
  "en.m2.ut.story/r1-23": [
    "I decided to study harder.",
    "I felt the house shake."
  ],
  "en.m2.ut.story/r1-24": [
    "30"
  ],
  "en.m2.ut.story/r1-25": [
    [
      "Dora",
      "brave"
    ],
    [
      "Eli",
      "greedy"
    ],
    [
      "Fay",
      "shy"
    ]
  ],
  "en.m2.ut.story/r2-01": [
    "grateful"
  ],
  "en.m2.ut.story/r2-02": [
    "부끄러운"
  ],
  "en.m2.ut.story/r2-03": [
    "to have"
  ],
  "en.m2.ut.story/r2-04": [
    "going"
  ],
  "en.m2.ut.story/r2-05": [
    "scared"
  ],
  "en.m2.ut.story/r2-06": [
    "enjoy reading"
  ],
  "en.m2.ut.story/r2-07": [
    "rise"
  ],
  "en.m2.ut.story/r2-08": [
    "greedy"
  ],
  "en.m2.ut.story/r2-09": [
    [
      "He yawned and closed his eyes.",
      "sleepy"
    ],
    [
      "She smiled and waved at me.",
      "glad"
    ],
    [
      "He stamped his feet.",
      "angry"
    ]
  ],
  "en.m2.ut.story/r2-10": [
    "I heard",
    "her",
    "laugh."
  ],
  "en.m2.ut.story/r2-11": [
    "eating late at night"
  ],
  "en.m2.ut.story/r2-12": [
    "We hope to win the game."
  ],
  "en.m2.ut.story/r2-13": [
    "impatient"
  ],
  "en.m2.ut.story/r2-14": [
    "I want to go to the beach."
  ],
  "en.m2.ut.story/r2-15": [
    "enjoy",
    "finish"
  ],
  "en.m2.ut.story/r2-16": [
    "Her class made her a card."
  ],
  "en.m2.ut.story/r2-17": [
    "Lily decided to become a writer.",
    "Lily's story didn't win the contest.",
    "Lily won first prize."
  ],
  "en.m2.ut.story/r2-18": [
    "I finished to read the book."
  ],
  "en.m2.ut.story/r2-19": [
    "cross",
    "crossing"
  ],
  "en.m2.ut.story/r2-20": [
    "기꺼이 자리를 내준다"
  ],
  "en.m2.ut.story/r2-21": [
    "Sharing makes people happy."
  ],
  "en.m2.ut.story/r2-22": [
    "파리에 갔던 것을 기억한다."
  ],
  "en.m2.ut.story/r2-23": [
    "He kept running.",
    "We watched them play soccer."
  ],
  "en.m2.ut.story/r2-24": [
    "5:15"
  ],
  "en.m2.ut.story/r2-25": [
    [
      "Gia",
      "comics"
    ],
    [
      "Hal",
      "mysteries"
    ],
    [
      "Ivy",
      "fairy tales"
    ]
  ],
  "en.m2.ut.story/r3-01": [
    "amazed"
  ],
  "en.m2.ut.story/r3-02": [
    "질투하는"
  ],
  "en.m2.ut.story/r3-03": [
    "to call"
  ],
  "en.m2.ut.story/r3-04": [
    "singing"
  ],
  "en.m2.ut.story/r3-05": [
    "embarrassed"
  ],
  "en.m2.ut.story/r3-06": [
    "gave up"
  ],
  "en.m2.ut.story/r3-07": [
    "touch"
  ],
  "en.m2.ut.story/r3-08": [
    "lonely"
  ],
  "en.m2.ut.story/r3-09": [
    [
      "relieved",
      "I found my lost puppy."
    ],
    [
      "jealous",
      "My friend got the bike I wanted."
    ],
    [
      "ashamed",
      "I lied to my teacher."
    ]
  ],
  "en.m2.ut.story/r3-10": [
    "He",
    "decided",
    "not to give up."
  ],
  "en.m2.ut.story/r3-11": [
    "He is annoyed."
  ],
  "en.m2.ut.story/r3-12": [
    "She finished cleaning her room."
  ],
  "en.m2.ut.story/r3-13": [
    "generous"
  ],
  "en.m2.ut.story/r3-14": [
    "We watched the boats sail away.",
    "We watched the boats sailing away."
  ],
  "en.m2.ut.story/r3-15": [
    "decide",
    "hope"
  ],
  "en.m2.ut.story/r3-16": [
    "She finished a long race."
  ],
  "en.m2.ut.story/r3-17": [
    "Johnsy was sick and lost hope.",
    "During a storm, the painter painted a leaf.",
    "Johnsy got better and smiled."
  ],
  "en.m2.ut.story/r3-18": [
    "She wants traveling to Spain."
  ],
  "en.m2.ut.story/r3-19": [
    "to win"
  ],
  "en.m2.ut.story/r3-20": [
    "피곤하다"
  ],
  "en.m2.ut.story/r3-21": [
    "nervous → proud"
  ],
  "en.m2.ut.story/r3-22": [
    "고양이 밥 주는 것을 잊지 마."
  ],
  "en.m2.ut.story/r3-23": [
    "I gave up playing games.",
    "I heard the baby cry."
  ],
  "en.m2.ut.story/r3-24": [
    "400"
  ],
  "en.m2.ut.story/r3-25": [
    [
      "Jo",
      "toy"
    ],
    [
      "Kim",
      "scarf"
    ],
    [
      "Lee",
      "book"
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

const nodeIds = ["en.m2.story.words", "en.m2.story.gerund", "en.m2.story.read", "en.m2.story.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.story");
if (!ut) throw new Error("en.m2.ut.story 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 6단원 Stories We Love 정답", () => {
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

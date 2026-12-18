import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 1단원 New School, New Me 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T218. 3인칭 단수 -s·be동사·Do/Does 문제는 주어에 맞는 꼴 하나만 정답이 되게 했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.school.words/c1": [
    "history"
  ],
  "en.m1.school.words/c2": [
    "외향적인"
  ],
  "en.m1.school.words/c3": [
    "P.E.",
    "PE"
  ],
  "en.m1.school.words/p1": [
    [
      "shy",
      "outgoing"
    ],
    [
      "calm",
      "active"
    ],
    [
      "kind",
      "rude"
    ]
  ],
  "en.m1.school.words/p2": [
    "outgoing"
  ],
  "en.m1.school.words/r1": [
    "Daniel"
  ],
  "en.m1.school.words/r2": [
    "Yuna: I'm Yuna. I'm calm. I like reading in the library."
  ],
  "en.m1.school.words/r3": [
    "active"
  ],
  "en.m1.school.words/a1": [
    "art"
  ],
  "en.m1.school.words/a2": [
    [
      "math",
      "숫자와 도형"
    ],
    [
      "history",
      "옛날 일"
    ],
    [
      "music",
      "노래와 악기"
    ]
  ],
  "en.m1.school.words/a3": [
    "kind"
  ],
  "en.m1.school.words/a4": [
    "subject"
  ],
  "en.m1.school.words/a5": [
    "curious"
  ],
  "en.m1.school.words/d1": [
    "다정하지 않은"
  ],
  "en.m1.school.words/d2": [
    "행복하지 않은"
  ],
  "en.m1.school.words/g1-1": [
    "outgoing"
  ],
  "en.m1.school.words/g1-2": [
    "curious"
  ],
  "en.m1.school.words/g1-3": [
    [
      "calm",
      "He doesn't get angry easily."
    ],
    [
      "funny",
      "She makes everyone laugh."
    ],
    [
      "active",
      "He runs and plays all day."
    ]
  ],
  "en.m1.school.words/g2-1": [
    "calm"
  ],
  "en.m1.school.words/g2-2": [
    "history",
    "science"
  ],
  "en.m1.school.words/g2-3": [
    "Nice to meet you.",
    "I'm Jiho.",
    "I like science.",
    "Because I'm curious."
  ],
  "en.m1.school.words/g3-1": [
    "Mina is shy, but she sings very well."
  ],
  "en.m1.school.words/g3-2": [
    "rude"
  ],
  "en.m1.school.words/g3-3": [
    "My",
    "favorite",
    "subject",
    "is",
    "music."
  ],
  "en.m1.school.third/c1": [
    "likes"
  ],
  "en.m1.school.third/c2": [
    "is"
  ],
  "en.m1.school.third/c3": [
    "like"
  ],
  "en.m1.school.third/p1": [
    [
      "watch",
      "watches"
    ],
    [
      "study",
      "studies"
    ],
    [
      "have",
      "has"
    ]
  ],
  "en.m1.school.third/p2": [
    "She studies English every day."
  ],
  "en.m1.school.third/r1": [
    "math"
  ],
  "en.m1.school.third/r2": [
    "She lives near my house.",
    "Every morning, she walks to school with me.",
    "She draws pictures in her notebook."
  ],
  "en.m1.school.third/r3": [
    "draws"
  ],
  "en.m1.school.third/a1": [
    "He",
    "doesn't",
    "play",
    "soccer."
  ],
  "en.m1.school.third/a2": [
    "Yes, she does."
  ],
  "en.m1.school.third/a3": [
    "My brother goes to bed at ten."
  ],
  "en.m1.school.third/a4": [
    "has"
  ],
  "en.m1.school.third/a5": [
    "Does he like history?"
  ],
  "en.m1.school.third/d1": [
    "He usually eats lunch at school."
  ],
  "en.m1.school.third/d2": [
    "그녀는 커피를 전혀 마시지 않아."
  ],
  "en.m1.school.third/g1-1": [
    "sleeps"
  ],
  "en.m1.school.third/g1-2": [
    "flies"
  ],
  "en.m1.school.third/g1-3": [
    "She plays the piano.",
    "Tom has a dog."
  ],
  "en.m1.school.third/g2-1": [
    "He plays the guitar."
  ],
  "en.m1.school.third/g2-2": [
    "Does",
    "your sister",
    "like",
    "science?"
  ],
  "en.m1.school.third/g2-3": [
    "live"
  ],
  "en.m1.school.third/g3-1": [
    "She doesn't like P.E."
  ],
  "en.m1.school.third/g3-2": [
    "He does his homework after dinner."
  ],
  "en.m1.school.third/g3-3": [
    [
      "I",
      "am"
    ],
    [
      "My friends",
      "are"
    ],
    [
      "Our teacher",
      "is"
    ]
  ],
  "en.m1.school.intro/c1": [
    "Nice to meet you, too."
  ],
  "en.m1.school.intro/c2": [
    "That sounds fun!"
  ],
  "en.m1.school.intro/c3": [
    "She"
  ],
  "en.m1.school.intro/p1": [
    [
      "How about you?",
      "되묻기"
    ],
    [
      "Me too!",
      "같다고 맞장구"
    ],
    [
      "That sounds interesting.",
      "부드럽게 반응하기"
    ]
  ],
  "en.m1.school.intro/p2": [
    "Does"
  ],
  "en.m1.school.intro/r1": [
    "music"
  ],
  "en.m1.school.intro/r2": [
    "Ella: I like music. I play the violin. How about you?"
  ],
  "en.m1.school.intro/r3": [
    "violin",
    "the violin"
  ],
  "en.m1.school.intro/a1": [
    "He is good at math."
  ],
  "en.m1.school.intro/a2": [
    "Does",
    "your brother",
    "play",
    "basketball?"
  ],
  "en.m1.school.intro/a3": [
    "Don't worry. We can practice together."
  ],
  "en.m1.school.intro/a4": [
    "How",
    "What"
  ],
  "en.m1.school.intro/a5": [
    "Yes, I do."
  ],
  "en.m1.school.intro/d1": [
    "I like history, too."
  ],
  "en.m1.school.intro/g1-1": [
    "It's history. I love old stories."
  ],
  "en.m1.school.intro/g1-2": [
    "his"
  ],
  "en.m1.school.intro/g1-3": [
    [
      "Nice to meet you.",
      "Nice to meet you, too."
    ],
    [
      "Do you like math?",
      "No, I don't."
    ],
    [
      "Does she play tennis?",
      "Yes, she does."
    ]
  ],
  "en.m1.school.intro/g2-1": [
    "play badminton"
  ],
  "en.m1.school.intro/g2-2": [
    "A: Hi, I'm Sora. What do you like?",
    "B: I like music. How about you?",
    "A: Me too! Let's join the music club."
  ],
  "en.m1.school.intro/g2-3": [
    "That sounds interesting.",
    "Don't worry. You can do it."
  ],
  "en.m1.school.intro/g3-1": [
    "He – His"
  ],
  "en.m1.school.intro/g3-2": [
    "Does your brother like art?"
  ],
  "en.m1.school.intro/g3-3": [
    "She",
    "sings",
    "well,",
    "and",
    "she's",
    "really",
    "kind."
  ],
  "en.m1.school.intro/g4-1": [
    "Noah"
  ],
  "en.m1.school.intro/g4-2": [
    [
      "Amy",
      "science"
    ],
    [
      "Ben",
      "math"
    ],
    [
      "Cara",
      "art"
    ]
  ],
  "en.m1.school.intro/g4-3": [
    "My brother have a dog.",
    "He walk the dog every day."
  ],
  "en.m1.school.theme/c1": [
    "Japan"
  ],
  "en.m1.school.theme/c2": [
    "seven"
  ],
  "en.m1.school.theme/p1": [
    [
      "responsibility",
      "책임감"
    ],
    [
      "take care of",
      "아끼다"
    ],
    [
      "I don't think so.",
      "그렇게 생각하지 않아."
    ]
  ],
  "en.m1.school.theme/p2": [
    "학생들은 자기 교실을 직접 청소해야 한다."
  ],
  "en.m1.school.theme/r1": [
    "학생이 교실을 청소하는 데 반대한다."
  ],
  "en.m1.school.theme/r2": [
    "If we clean our classroom, we take care of it more."
  ],
  "en.m1.ut.school/r1-01": [
    "science"
  ],
  "en.m1.ut.school/r1-02": [
    "차분한"
  ],
  "en.m1.ut.school/r1-03": [
    "lives"
  ],
  "en.m1.ut.school/r1-04": [
    "is"
  ],
  "en.m1.ut.school/r1-05": [
    "No, I don't."
  ],
  "en.m1.ut.school/r1-06": [
    "funny"
  ],
  "en.m1.ut.school/r1-07": [
    "watches"
  ],
  "en.m1.ut.school/r1-08": [
    "history"
  ],
  "en.m1.ut.school/r1-09": [
    [
      "go",
      "goes"
    ],
    [
      "cry",
      "cries"
    ],
    [
      "eat",
      "eats"
    ]
  ],
  "en.m1.ut.school/r1-10": [
    "She",
    "doesn't",
    "like",
    "math."
  ],
  "en.m1.ut.school/r1-11": [
    "Yes, he does."
  ],
  "en.m1.ut.school/r1-12": [
    "My mom has a red car."
  ],
  "en.m1.ut.school/r1-13": [
    "Oh no! You can use my pencil."
  ],
  "en.m1.ut.school/r1-14": [
    "He"
  ],
  "en.m1.ut.school/r1-15": [
    "outgoing",
    "kind"
  ],
  "en.m1.ut.school/r1-16": [
    "She is good at swimming."
  ],
  "en.m1.ut.school/r1-17": [
    "A: What's your favorite subject?",
    "B: I like P.E. What about you?",
    "A: I like P.E., too!"
  ],
  "en.m1.ut.school/r1-18": [
    "Yes, she likes."
  ],
  "en.m1.ut.school/r1-19": [
    "She has two brothers."
  ],
  "en.m1.ut.school/r1-20": [
    "calm"
  ],
  "en.m1.ut.school/r1-21": [
    "science"
  ],
  "en.m1.ut.school/r1-22": [
    "She does her homework at night."
  ],
  "en.m1.ut.school/r1-23": [
    "Kate and Ann are classmates.",
    "The baby cries at night."
  ],
  "en.m1.ut.school/r1-24": [
    "Eric"
  ],
  "en.m1.ut.school/r1-25": [
    [
      "Dan",
      "funny"
    ],
    [
      "Eve",
      "calm"
    ],
    [
      "Fin",
      "shy"
    ]
  ],
  "en.m1.ut.school/r2-01": [
    "music"
  ],
  "en.m1.ut.school/r2-02": [
    "호기심 많은"
  ],
  "en.m1.ut.school/r2-03": [
    "runs"
  ],
  "en.m1.ut.school/r2-04": [
    "are"
  ],
  "en.m1.ut.school/r2-05": [
    "No, he doesn't."
  ],
  "en.m1.ut.school/r2-06": [
    "shy"
  ],
  "en.m1.ut.school/r2-07": [
    "studies"
  ],
  "en.m1.ut.school/r2-08": [
    "science"
  ],
  "en.m1.ut.school/r2-09": [
    [
      "rude",
      "무례한"
    ],
    [
      "active",
      "활발한"
    ],
    [
      "friendly",
      "다정한"
    ]
  ],
  "en.m1.ut.school/r2-10": [
    "Does",
    "he",
    "study",
    "English?"
  ],
  "en.m1.ut.school/r2-11": [
    "Nice to meet you, too."
  ],
  "en.m1.ut.school/r2-12": [
    "He washes his face every morning."
  ],
  "en.m1.ut.school/r2-13": [
    "Wow, it looks delicious!"
  ],
  "en.m1.ut.school/r2-14": [
    "her"
  ],
  "en.m1.ut.school/r2-15": [
    "art",
    "math"
  ],
  "en.m1.ut.school/r2-16": [
    "He cooks dinner."
  ],
  "en.m1.ut.school/r2-17": [
    "A: Does your sister play the piano?",
    "B: Yes, she does. She plays very well.",
    "A: Wow, that's cool!"
  ],
  "en.m1.ut.school/r2-18": [
    "Do he like games?"
  ],
  "en.m1.ut.school/r2-19": [
    "He goes to school by bus."
  ],
  "en.m1.ut.school/r2-20": [
    "outgoing"
  ],
  "en.m1.ut.school/r2-21": [
    "art"
  ],
  "en.m1.ut.school/r2-22": [
    "My friends ___ funny."
  ],
  "en.m1.ut.school/r2-23": [
    "Does your mom drive?",
    "My uncle fixes cars."
  ],
  "en.m1.ut.school/r2-24": [
    "Zoe"
  ],
  "en.m1.ut.school/r2-25": [
    [
      "Gus",
      "science"
    ],
    [
      "Hana",
      "music"
    ],
    [
      "Ian",
      "art"
    ]
  ],
  "en.m1.ut.school/r3-01": [
    "math"
  ],
  "en.m1.ut.school/r3-02": [
    "수줍은"
  ],
  "en.m1.ut.school/r3-03": [
    "plays"
  ],
  "en.m1.ut.school/r3-04": [
    "am"
  ],
  "en.m1.ut.school/r3-05": [
    "Yes, they do."
  ],
  "en.m1.ut.school/r3-06": [
    "active"
  ],
  "en.m1.ut.school/r3-07": [
    "fixes"
  ],
  "en.m1.ut.school/r3-08": [
    "music"
  ],
  "en.m1.ut.school/r3-09": [
    [
      "outgoing",
      "shy"
    ],
    [
      "active",
      "calm"
    ],
    [
      "rude",
      "kind"
    ]
  ],
  "en.m1.ut.school/r3-10": [
    "His brother",
    "doesn't",
    "eat",
    "breakfast."
  ],
  "en.m1.ut.school/r3-11": [
    "I like history."
  ],
  "en.m1.ut.school/r3-12": [
    "The bird flies high."
  ],
  "en.m1.ut.school/r3-13": [
    "Don't worry. You studied hard."
  ],
  "en.m1.ut.school/r3-14": [
    "She"
  ],
  "en.m1.ut.school/r3-15": [
    "go → goes",
    "play → plays"
  ],
  "en.m1.ut.school/r3-16": [
    "He reads the newspaper."
  ],
  "en.m1.ut.school/r3-17": [
    "A: Hi, I'm Sue. Nice to meet you.",
    "B: Nice to meet you, too. I'm Ryan.",
    "A: Welcome to our class, Ryan!"
  ],
  "en.m1.ut.school/r3-18": [
    "She have a cat."
  ],
  "en.m1.ut.school/r3-19": [
    "She watches TV after dinner."
  ],
  "en.m1.ut.school/r3-20": [
    "curious"
  ],
  "en.m1.ut.school/r3-21": [
    "He plays basketball."
  ],
  "en.m1.ut.school/r3-22": [
    "___ you like cats?"
  ],
  "en.m1.ut.school/r3-23": [
    "My parents work in a bank.",
    "He goes to bed early."
  ],
  "en.m1.ut.school/r3-24": [
    "Ann"
  ],
  "en.m1.ut.school/r3-25": [
    [
      "Kim",
      "swimming"
    ],
    [
      "Lee",
      "tennis"
    ],
    [
      "Moe",
      "soccer"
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

const nodeIds = ["en.m1.school.words", "en.m1.school.third", "en.m1.school.intro", "en.m1.school.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.school");
if (!ut) throw new Error("en.m1.ut.school 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 1단원 New School, New Me 정답", () => {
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

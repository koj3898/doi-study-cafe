import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 5단원 Let's Go Together (T214) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.together.events/c1": [
    "목요일"
  ],
  "en.e6.together.events/c2": [
    "축제"
  ],
  "en.e6.together.events/c3": [
    "third"
  ],
  "en.e6.together.events/p1": [
    [
      "2nd",
      "second"
    ],
    [
      "5th",
      "fifth"
    ]
  ],
  "en.e6.together.events/p2": [
    "May third"
  ],
  "en.e6.together.events/r1": [
    "수요일"
  ],
  "en.e6.together.events/r2": [
    "On Saturday, my family will go on a picnic."
  ],
  "en.e6.together.events/r3": [
    "picnic"
  ],
  "en.e6.together.events/a1": [
    "5월 10일"
  ],
  "en.e6.together.events/a2": [
    [
      "🎵",
      "concert"
    ],
    [
      "🎈",
      "party"
    ],
    [
      "🧺",
      "picnic"
    ]
  ],
  "en.e6.together.events/a3": [
    "Saturday"
  ],
  "en.e6.together.events/a4": [
    "Wednesday"
  ],
  "en.e6.together.events/a5": [
    "June 2nd"
  ],
  "en.e6.together.events/d1": [
    "on"
  ],
  "en.e6.together.events/d2": [
    "at"
  ],
  "en.e6.together.events/g1-1": [
    "12th – twelfth"
  ],
  "en.e6.together.events/g1-2": [
    "Friday"
  ],
  "en.e6.together.events/g1-3": [
    [
      "1st",
      "first"
    ],
    [
      "3rd",
      "third"
    ],
    [
      "20th",
      "twentieth"
    ]
  ],
  "en.e6.together.events/g2-1": [
    "picnic"
  ],
  "en.e6.together.events/g2-2": [
    "art show",
    "music concert",
    "picnic in the park"
  ],
  "en.e6.together.events/g2-3": [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Friday"
  ],
  "en.e6.together.events/g3-1": [
    "May 5th, Monday"
  ],
  "en.e6.together.events/g3-2": [
    "fifth"
  ],
  "en.e6.together.events/g3-3": [
    "The festival",
    "is",
    "on Friday."
  ],
  "en.e6.together.lets/c1": [
    "Sounds good!"
  ],
  "en.e6.together.lets/c2": [
    "영화 보러 가기"
  ],
  "en.e6.together.lets/c3": [
    "about"
  ],
  "en.e6.together.lets/p1": [
    "Let's go camping."
  ],
  "en.e6.together.lets/p2": [
    [
      "Let's go swimming.",
      "Sounds good! I love swimming."
    ],
    [
      "How about Monday?",
      "Sorry, I can't. I have a lesson on Monday."
    ]
  ],
  "en.e6.together.lets/r1": [
    "피아노 수업이 있어서"
  ],
  "en.e6.together.lets/r2": [
    "11시"
  ],
  "en.e6.together.lets/r3": [
    "Ella: Sounds good! What time?"
  ],
  "en.e6.together.lets/a1": [
    "거절했다. 숙제가 있어서."
  ],
  "en.e6.together.lets/a2": [
    "good",
    "great"
  ],
  "en.e6.together.lets/a3": [
    "May 3rd"
  ],
  "en.e6.together.lets/a4": [
    "Let's",
    "meet",
    "at the park gate."
  ],
  "en.e6.together.lets/a5": [
    "Okay. How about two o'clock?"
  ],
  "en.e6.together.lets/d1": [
    "체스 하는 게 어때?"
  ],
  "en.e6.together.lets/d2": [
    "Sure!"
  ],
  "en.e6.together.lets/g1-1": [
    "Sorry, I can't. I have to visit my uncle."
  ],
  "en.e6.together.lets/g1-2": [
    "going"
  ],
  "en.e6.together.lets/g1-3": [
    [
      "Let's watch a movie.",
      "Sounds good! Which movie?"
    ],
    [
      "How about three o'clock?",
      "Okay. See you at three."
    ],
    [
      "Let's meet on Monday.",
      "Sorry, I can't. I'm busy on Monday."
    ]
  ],
  "en.e6.together.lets/g2-1": [
    "금요일 4시, 도서관"
  ],
  "en.e6.together.lets/g2-2": [
    "Let's play tennis.",
    "How about Saturday?"
  ],
  "en.e6.together.lets/g2-3": [
    "A: Let's go to the festival.",
    "B: Sounds good! What time?",
    "A: How about ten o'clock?",
    "B: Okay. See you then!"
  ],
  "en.e6.together.lets/g3-1": [
    "It's raining. How about playing board games inside?"
  ],
  "en.e6.together.lets/g3-2": [
    "Let's",
    "Let us"
  ],
  "en.e6.together.lets/g3-3": [
    "Sorry,",
    "I can't.",
    "I have a class."
  ],
  "en.e6.together.listen/c1": [
    "둘 다 마지막에 좋다고 한 것"
  ],
  "en.e6.together.listen/c2": [
    "5시 30분"
  ],
  "en.e6.together.listen/c3": [
    "pizza"
  ],
  "en.e6.together.listen/p1": [
    "Leo: Sorry, I can't. I have a soccer game until 5."
  ],
  "en.e6.together.listen/p2": [
    "음악회가 시작하는 시각"
  ],
  "en.e6.together.listen/r1": [
    "도서관 앞"
  ],
  "en.e6.together.listen/r2": [
    "Mina: Let's go to the music concert on May 10th."
  ],
  "en.e6.together.listen/r3": [
    "until"
  ],
  "en.e6.together.listen/a1": [
    "일요일"
  ],
  "en.e6.together.listen/a2": [
    "2시 30분"
  ],
  "en.e6.together.listen/a3": [
    "5월 18일 오전 11시, 공원"
  ],
  "en.e6.together.listen/a4": [
    "meet at 5:30",
    "watch the concert",
    "eat pizza"
  ],
  "en.e6.together.listen/a5": [
    [
      "What",
      "music concert"
    ],
    [
      "When",
      "May 10th"
    ],
    [
      "Where",
      "library"
    ]
  ],
  "en.e6.together.listen/d1": [
    "내 일정을 확인해 볼게."
  ],
  "en.e6.together.listen/d2": [
    "See you on Friday!"
  ],
  "en.e6.together.listen/g1-1": [
    "5시까지 축구 경기가 있어서"
  ],
  "en.e6.together.listen/g1-2": [
    "library"
  ],
  "en.e6.together.listen/g1-3": [
    [
      "Let's go to the park.",
      "제안"
    ],
    [
      "Sorry, I can't.",
      "거절"
    ],
    [
      "Okay!",
      "받아들임"
    ]
  ],
  "en.e6.together.listen/g2-1": [
    "토요일 1시, 수영장"
  ],
  "en.e6.together.listen/g2-2": [
    "B: Sorry, I can't. I'm busy.",
    "B: Sorry, I can't. I have a lesson."
  ],
  "en.e6.together.listen/g2-3": [
    "A: Let's go shopping on Saturday.",
    "B: Sorry, I can't. How about Sunday?",
    "A: Okay. Let's meet at noon.",
    "B: Great!"
  ],
  "en.e6.together.listen/g3-1": [
    "30분"
  ],
  "en.e6.together.listen/g3-2": [
    "Then"
  ],
  "en.e6.together.listen/g3-3": [
    "After",
    "the concert,",
    "let's eat pizza."
  ],
  "en.e6.together.listen/g4-1": [
    "Saturday"
  ],
  "en.e6.together.listen/g4-2": [
    "Time: 4 p.m.",
    "Where: park"
  ],
  "en.e6.together.listen/g4-3": [
    [
      "Ann",
      "noon"
    ],
    [
      "Bob",
      "3 p.m."
    ],
    [
      "Cid",
      "10 a.m."
    ]
  ],
  "en.e6.together.theme/c1": [
    "송편"
  ],
  "en.e6.together.theme/c2": [
    "water"
  ],
  "en.e6.together.theme/p1": [
    [
      "celebrate",
      "기념하다, 축하하다"
    ],
    [
      "get together",
      "모이다"
    ],
    [
      "each other",
      "서로"
    ]
  ],
  "en.e6.together.theme/p2": [
    "디왈리"
  ],
  "en.e6.together.theme/r1": [
    "디왈리, 밤에 작은 등불이 아름다워 보여서"
  ],
  "en.e6.together.theme/r2": [
    "Throwing water looks so fun."
  ],
  "en.e6.ut.together/r1-01": [
    "금요일"
  ],
  "en.e6.ut.together/r1-02": [
    "음악회"
  ],
  "en.e6.ut.together/r1-03": [
    "second"
  ],
  "en.e6.ut.together/r1-04": [
    "Saturday"
  ],
  "en.e6.ut.together/r1-05": [
    "Let's go to the park."
  ],
  "en.e6.ut.together/r1-06": [
    "Sounds good!"
  ],
  "en.e6.ut.together/r1-07": [
    "watch"
  ],
  "en.e6.ut.together/r1-08": [
    "about"
  ],
  "en.e6.ut.together/r1-09": [
    [
      "1st",
      "first"
    ],
    [
      "4th",
      "fourth"
    ],
    [
      "10th",
      "tenth"
    ]
  ],
  "en.e6.ut.together/r1-10": [
    "Let's",
    "go on a picnic",
    "on Sunday."
  ],
  "en.e6.ut.together/r1-11": [
    "거절했다"
  ],
  "en.e6.ut.together/r1-12": [
    "How about going to the zoo?"
  ],
  "en.e6.ut.together/r1-13": [
    "5월 3일"
  ],
  "en.e6.ut.together/r1-14": [
    "festival"
  ],
  "en.e6.ut.together/r1-15": [
    "Sorry, I can't.",
    "I'm sorry, but I'm busy."
  ],
  "en.e6.ut.together/r1-16": [
    "1 p.m."
  ],
  "en.e6.ut.together/r1-17": [
    "art show"
  ],
  "en.e6.ut.together/r1-18": [
    "A: Let's go to the library.",
    "B: Sounds good! What time?",
    "A: At two o'clock."
  ],
  "en.e6.ut.together/r1-19": [
    "Let's going to the beach."
  ],
  "en.e6.ut.together/r1-20": [
    "피자 먹기"
  ],
  "en.e6.ut.together/r1-21": [
    "May 10th"
  ],
  "en.e6.ut.together/r1-22": [
    "월요일 4시"
  ],
  "en.e6.ut.together/r1-23": [
    "Children's Day party",
    "music concert"
  ],
  "en.e6.ut.together/r1-24": [
    "60분"
  ],
  "en.e6.ut.together/r1-25": [
    [
      "Ava",
      "concert"
    ],
    [
      "Ben",
      "picnic"
    ],
    [
      "Cal",
      "art show"
    ]
  ],
  "en.e6.ut.together/r2-01": [
    "화요일"
  ],
  "en.e6.ut.together/r2-02": [
    "소풍"
  ],
  "en.e6.ut.together/r2-03": [
    "fifth"
  ],
  "en.e6.ut.together/r2-04": [
    "Monday"
  ],
  "en.e6.ut.together/r2-05": [
    "Sounds good!"
  ],
  "en.e6.ut.together/r2-06": [
    "Sorry, I can't. I'm busy."
  ],
  "en.e6.ut.together/r2-07": [
    "playing"
  ],
  "en.e6.ut.together/r2-08": [
    "Let's"
  ],
  "en.e6.ut.together/r2-09": [
    [
      "🎪",
      "festival"
    ],
    [
      "🎬",
      "movie"
    ],
    [
      "🎨",
      "art show"
    ]
  ],
  "en.e6.ut.together/r2-10": [
    "How",
    "about",
    "three o'clock?"
  ],
  "en.e6.ut.together/r2-11": [
    "토요일"
  ],
  "en.e6.ut.together/r2-12": [
    "Sorry, I can't. I have a cold."
  ],
  "en.e6.ut.together/r2-13": [
    "6월 21일"
  ],
  "en.e6.ut.together/r2-14": [
    "concert"
  ],
  "en.e6.ut.together/r2-15": [
    "Let's eat lunch.",
    "How about Monday?"
  ],
  "en.e6.ut.together/r2-16": [
    "picnic in the park"
  ],
  "en.e6.ut.together/r2-17": [
    "concert"
  ],
  "en.e6.ut.together/r2-18": [
    "A: Let's play soccer on Thursday.",
    "B: Sorry, I can't. How about Friday?",
    "A: Okay. See you on Friday!"
  ],
  "en.e6.ut.together/r2-19": [
    "How about go to the museum?"
  ],
  "en.e6.ut.together/r2-20": [
    "5시"
  ],
  "en.e6.ut.together/r2-21": [
    "1시 35분"
  ],
  "en.e6.ut.together/r2-22": [
    "토요일 11시, 공원 입구"
  ],
  "en.e6.ut.together/r2-23": [
    "Mina: It starts at 6 p.m. Let's meet at 5 o'clock.",
    "Leo: Sorry, I can't. I have a soccer game until 5.",
    "Mina: Then how about 5:30 in front of the library?"
  ],
  "en.e6.ut.together/r2-24": [
    "art show와 music concert"
  ],
  "en.e6.ut.together/r2-25": [
    [
      "Dan",
      "Monday"
    ],
    [
      "Eve",
      "Friday"
    ],
    [
      "Fay",
      "Wednesday"
    ]
  ],
  "en.e6.ut.together/r3-01": [
    "일요일"
  ],
  "en.e6.ut.together/r3-02": [
    "파티"
  ],
  "en.e6.ut.together/r3-03": [
    "third"
  ],
  "en.e6.ut.together/r3-04": [
    "Thursday"
  ],
  "en.e6.ut.together/r3-05": [
    "Sorry, I can't."
  ],
  "en.e6.ut.together/r3-06": [
    "Sounds good! What time?"
  ],
  "en.e6.ut.together/r3-07": [
    "meet"
  ],
  "en.e6.ut.together/r3-08": [
    "Sounds"
  ],
  "en.e6.ut.together/r3-09": [
    [
      "Let's play chess.",
      "Sure! I like chess."
    ],
    [
      "How about 5 o'clock?",
      "Okay. See you at five."
    ],
    [
      "Let's go out.",
      "Sorry, I can't. It's raining."
    ]
  ],
  "en.e6.ut.together/r3-10": [
    "Let's",
    "play soccer",
    "after school."
  ],
  "en.e6.ut.together/r3-11": [
    "할머니 댁에 가야 해서"
  ],
  "en.e6.ut.together/r3-12": [
    "Let's meet on Friday."
  ],
  "en.e6.ut.together/r3-13": [
    "12월 25일"
  ],
  "en.e6.ut.together/r3-14": [
    "picnic"
  ],
  "en.e6.ut.together/r3-15": [
    "Let's playing games.",
    "How about read books?"
  ],
  "en.e6.ut.together/r3-16": [
    "May 10th"
  ],
  "en.e6.ut.together/r3-17": [
    "picnic"
  ],
  "en.e6.ut.together/r3-18": [
    "A: Where should we meet?",
    "B: How about at the cafe?",
    "A: Okay. See you there!"
  ],
  "en.e6.ut.together/r3-19": [
    "Sorry, I can't. Sounds good!"
  ],
  "en.e6.ut.together/r3-20": [
    "도서관 앞"
  ],
  "en.e6.ut.together/r3-21": [
    "May 20th"
  ],
  "en.e6.ut.together/r3-22": [
    "영화관 앞"
  ],
  "en.e6.ut.together/r3-23": [
    "Mina: Let's go to the music concert on May 10th.",
    "Mina: It starts at 6 p.m. Let's meet at 5 o'clock.",
    "Mina: Then how about 5:30 in front of the library?",
    "Leo: Okay! After the concert, let's eat pizza."
  ],
  "en.e6.ut.together/r3-24": [
    "art show"
  ],
  "en.e6.ut.together/r3-25": [
    [
      "Gus",
      "library"
    ],
    [
      "Hana",
      "cafe"
    ],
    [
      "Ivy",
      "park"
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

const nodeIds = ["en.e6.together.events", "en.e6.together.lets", "en.e6.together.listen", "en.e6.together.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.together");
if (!ut) throw new Error("en.e6.ut.together 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 5단원 Let's Go Together (T214) 정답", () => {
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

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 1단원 Have You Ever...? 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T226
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.ever.pp/c1": [
    "eaten"
  ],
  "en.m2.ever.pp/c2": [
    "seen"
  ],
  "en.m2.ever.pp/c3": [
    "written"
  ],
  "en.m2.ever.pp/p1": [
    [
      "watched",
      "/t/"
    ],
    [
      "played",
      "/d/"
    ],
    [
      "visited",
      "/ɪd/"
    ]
  ],
  "en.m2.ever.pp/p2": [
    "wanted"
  ],
  "en.m2.ever.pp/r1": [
    "쌀국수 먹기"
  ],
  "en.m2.ever.pp/r2": [
    "No one has flown in a helicopter."
  ],
  "en.m2.ever.pp/r3": [
    "3"
  ],
  "en.m2.ever.pp/a1": [
    "washed"
  ],
  "en.m2.ever.pp/a2": [
    [
      "go",
      "gone"
    ],
    [
      "do",
      "done"
    ],
    [
      "fly",
      "flown"
    ]
  ],
  "en.m2.ever.pp/a3": [
    "seen"
  ],
  "en.m2.ever.pp/a4": [
    "ridden"
  ],
  "en.m2.ever.pp/a5": [
    "meet"
  ],
  "en.m2.ever.pp/d1": [
    "sung"
  ],
  "en.m2.ever.pp/d2": [
    "drunk"
  ],
  "en.m2.ever.pp/g1-1": [
    "take – taked"
  ],
  "en.m2.ever.pp/g1-2": [
    "swum"
  ],
  "en.m2.ever.pp/g1-3": [
    [
      "helped",
      "kissed"
    ],
    [
      "ended",
      "started"
    ],
    [
      "opened",
      "moved"
    ]
  ],
  "en.m2.ever.pp/g2-1": [
    "He has ridden a horse."
  ],
  "en.m2.ever.pp/g2-2": [
    "I have broken my arm.",
    "We have done our homework."
  ],
  "en.m2.ever.pp/g2-3": [
    "I have read",
    "the book",
    "twice."
  ],
  "en.m2.ever.pp/g3-1": [
    "독수리"
  ],
  "en.m2.ever.pp/g3-2": [
    "lost"
  ],
  "en.m2.ever.pp/g3-3": [
    "She",
    "has visited",
    "many countries."
  ],
  "en.m2.ever.perfect/c1": [
    "has"
  ],
  "en.m2.ever.perfect/c2": [
    "for"
  ],
  "en.m2.ever.perfect/c3": [
    "since"
  ],
  "en.m2.ever.perfect/p1": [
    [
      "I have been to Paris.",
      "나는 파리에 가 본 적이 있다."
    ],
    [
      "I have lived here for a year.",
      "나는 1년째 여기 살고 있다."
    ],
    [
      "I went to Paris last year.",
      "나는 작년에 파리에 갔다."
    ]
  ],
  "en.m2.ever.perfect/p2": [
    "I watched the movie two days ago."
  ],
  "en.m2.ever.perfect/r1": [
    "40년"
  ],
  "en.m2.ever.perfect/r2": [
    "He has made bread every morning since 1985."
  ],
  "en.m2.ever.perfect/r3": [
    "closed"
  ],
  "en.m2.ever.perfect/a1": [
    "She",
    "has never",
    "seen snow."
  ],
  "en.m2.ever.perfect/a2": [
    "six years"
  ],
  "en.m2.ever.perfect/a3": [
    "have lived"
  ],
  "en.m2.ever.perfect/a4": [
    "lost"
  ],
  "en.m2.ever.perfect/a5": [
    "since"
  ],
  "en.m2.ever.perfect/d1": [
    "엄마는 시장에 가서 지금 여기 없다."
  ],
  "en.m2.ever.perfect/d2": [
    "I have been to London."
  ],
  "en.m2.ever.perfect/g1-1": [
    "for – since"
  ],
  "en.m2.ever.perfect/g1-2": [
    "He has visited Rome twice."
  ],
  "en.m2.ever.perfect/g1-3": [
    "We have been friends since 2021.",
    "She has never tried sushi."
  ],
  "en.m2.ever.perfect/g2-1": [
    "in March"
  ],
  "en.m2.ever.perfect/g2-2": [
    [
      "I have climbed Mt. Halla twice.",
      "경험"
    ],
    [
      "I have lived here for ten years.",
      "계속"
    ],
    [
      "I climbed it last month.",
      "과거"
    ]
  ],
  "en.m2.ever.perfect/g2-3": [
    "Jisu got a cat five years ago, and she still has it."
  ],
  "en.m2.ever.perfect/g3-1": [
    "I have studied Chinese since two years."
  ],
  "en.m2.ever.perfect/g3-2": [
    "has"
  ],
  "en.m2.ever.perfect/g3-3": [
    "We",
    "have been friends",
    "since elementary school."
  ],
  "en.m2.ever.talk/c1": [
    "Yes, I have."
  ],
  "en.m2.ever.talk/c2": [
    "No, I haven't."
  ],
  "en.m2.ever.talk/c3": [
    "has"
  ],
  "en.m2.ever.talk/p1": [
    "Have you ever seen a whale?",
    "Yes, I have.",
    "When did you see it?",
    "Last year, in Ulsan. It was amazing!"
  ],
  "en.m2.ever.talk/p2": [
    "When did you go there?"
  ],
  "en.m2.ever.talk/r1": [
    "뉴질랜드"
  ],
  "en.m2.ever.talk/r2": [
    "Jimin: Wow! When did you do it?"
  ],
  "en.m2.ever.talk/r3": [
    "zip line"
  ],
  "en.m2.ever.talk/a1": [
    "a musical"
  ],
  "en.m2.ever.talk/a2": [
    "How was it?"
  ],
  "en.m2.ever.talk/a3": [
    "haven't"
  ],
  "en.m2.ever.talk/a4": [
    "last summer"
  ],
  "en.m2.ever.talk/a5": [
    "You should try it!"
  ],
  "en.m2.ever.talk/d1": [
    "Since I was eight."
  ],
  "en.m2.ever.talk/d2": [
    "Three times."
  ],
  "en.m2.ever.talk/g1-1": [
    "Yes, I have."
  ],
  "en.m2.ever.talk/g1-2": [
    "Where"
  ],
  "en.m2.ever.talk/g1-3": [
    [
      "Have you ever been to Japan?",
      "No, I haven't."
    ],
    [
      "When did you go to Japan?",
      "Last winter."
    ],
    [
      "How was the trip?",
      "It was great."
    ]
  ],
  "en.m2.ever.talk/g2-1": [
    "go to a jazz concert"
  ],
  "en.m2.ever.talk/g2-2": [
    "B: Yes, I did.",
    "A: When have you gone there?"
  ],
  "en.m2.ever.talk/g2-3": [
    "설악산은 세 번 올랐다."
  ],
  "en.m2.ever.talk/g3-1": [
    "When did you make it?"
  ],
  "en.m2.ever.talk/g3-2": [
    "many"
  ],
  "en.m2.ever.talk/g3-3": [
    "Have you",
    "ever",
    "made a foreign friend?"
  ],
  "en.m2.ever.talk/g4-1": [
    "2"
  ],
  "en.m2.ever.talk/g4-2": [
    "5 years"
  ],
  "en.m2.ever.talk/g4-3": [
    [
      "Eli",
      "swim in the sea"
    ],
    [
      "Fay",
      "ride a horse"
    ],
    [
      "Gus",
      "fly in a plane"
    ]
  ],
  "en.m2.ever.theme/c1": [
    "몇 달 동안 해변을 닫았다"
  ],
  "en.m2.ever.theme/c2": [
    "footprints"
  ],
  "en.m2.ever.theme/p1": [
    [
      "trash",
      "쓰레기"
    ],
    [
      "tourist",
      "관광객"
    ],
    [
      "responsible",
      "책임이 있는"
    ]
  ],
  "en.m2.ever.theme/p2": [
    "그들이 쓰레기를 만들었으니 집으로 가져가야 한다."
  ],
  "en.m2.ever.theme/r1": [
    "마을이 더 많은 일을 해야 한다."
  ],
  "en.m2.ever.theme/r2": [
    "They made the trash."
  ],
  "en.m2.ut.ever/r1-01": [
    "written"
  ],
  "en.m2.ut.ever/r1-02": [
    "gone"
  ],
  "en.m2.ut.ever/r1-03": [
    "has"
  ],
  "en.m2.ut.ever/r1-04": [
    "for"
  ],
  "en.m2.ut.ever/r1-05": [
    "Yes, I have."
  ],
  "en.m2.ut.ever/r1-06": [
    "needed"
  ],
  "en.m2.ut.ever/r1-07": [
    "yesterday"
  ],
  "en.m2.ut.ever/r1-08": [
    "seen"
  ],
  "en.m2.ut.ever/r1-09": [
    [
      "take",
      "taken"
    ],
    [
      "break",
      "broken"
    ],
    [
      "know",
      "known"
    ]
  ],
  "en.m2.ut.ever/r1-10": [
    "I",
    "have lived in this city",
    "since 2020."
  ],
  "en.m2.ut.ever/r1-11": [
    "skiing"
  ],
  "en.m2.ut.ever/r1-12": [
    "He visited Jeju last month."
  ],
  "en.m2.ut.ever/r1-13": [
    "Where did you see it?"
  ],
  "en.m2.ut.ever/r1-14": [
    "They have finished their work."
  ],
  "en.m2.ut.ever/r1-15": [
    "I have known him for years.",
    "We have been here since noon."
  ],
  "en.m2.ut.ever/r1-16": [
    "two years"
  ],
  "en.m2.ut.ever/r1-17": [
    "Have you ever been to a K-pop concert?",
    "Yes, I have.",
    "When did you go?"
  ],
  "en.m2.ut.ever/r1-18": [
    "I have had this bag since five years."
  ],
  "en.m2.ut.ever/r1-19": [
    "hasn't"
  ],
  "en.m2.ut.ever/r1-20": [
    "미나는 지금 도서관에 가 있다."
  ],
  "en.m2.ut.ever/r1-21": [
    "She has lived in Canada for three years."
  ],
  "en.m2.ut.ever/r1-22": [
    "I lost my umbrella, and I still don't have it."
  ],
  "en.m2.ut.ever/r1-23": [
    "A: Have you ever ridden a camel?",
    "A: When did you ride it?"
  ],
  "en.m2.ut.ever/r1-24": [
    "Cy, 6 years"
  ],
  "en.m2.ut.ever/r1-25": [
    [
      "Hu",
      "Egypt"
    ],
    [
      "Ivy",
      "Peru"
    ],
    [
      "Jay",
      "Italy"
    ]
  ],
  "en.m2.ut.ever/r2-01": [
    "flown"
  ],
  "en.m2.ut.ever/r2-02": [
    "done"
  ],
  "en.m2.ut.ever/r2-03": [
    "have"
  ],
  "en.m2.ut.ever/r2-04": [
    "since"
  ],
  "en.m2.ut.ever/r2-05": [
    "No, she hasn't."
  ],
  "en.m2.ut.ever/r2-06": [
    "called"
  ],
  "en.m2.ut.ever/r2-07": [
    "never"
  ],
  "en.m2.ut.ever/r2-08": [
    "written"
  ],
  "en.m2.ut.ever/r2-09": [
    [
      "She has tried skydiving once.",
      "경험"
    ],
    [
      "She has taught here since 2015.",
      "계속"
    ],
    [
      "She tried skydiving in 2015.",
      "과거"
    ]
  ],
  "en.m2.ut.ever/r2-10": [
    "He",
    "has never",
    "eaten Chinese food."
  ],
  "en.m2.ut.ever/r2-11": [
    "three times"
  ],
  "en.m2.ut.ever/r2-12": [
    "I met her in 2020."
  ],
  "en.m2.ut.ever/r2-13": [
    "How was it?"
  ],
  "en.m2.ut.ever/r2-14": [
    "She has never seen the sea."
  ],
  "en.m2.ut.ever/r2-15": [
    "I've been here ___ an hour.",
    "We've known her ___ ten years."
  ],
  "en.m2.ut.ever/r2-16": [
    "since she was ten"
  ],
  "en.m2.ut.ever/r2-17": [
    "Have you ever eaten tteokbokki?",
    "Yes, I have. Last week.",
    "How was it?",
    "It was delicious!"
  ],
  "en.m2.ut.ever/r2-18": [
    "I have seen one yesterday."
  ],
  "en.m2.ut.ever/r2-19": [
    "long"
  ],
  "en.m2.ut.ever/r2-20": [
    "아빠는 인도에 두 번 가 본 적이 있다."
  ],
  "en.m2.ut.ever/r2-21": [
    "Neither of them has tried scuba diving."
  ],
  "en.m2.ut.ever/r2-22": [
    "We became friends ten years ago, and we are still friends."
  ],
  "en.m2.ut.ever/r2-23": [
    "Have you ever drunk coconut water?",
    "How many times have you been there?"
  ],
  "en.m2.ut.ever/r2-24": [
    "Book A, 5 days"
  ],
  "en.m2.ut.ever/r2-25": [
    [
      "Kim",
      "flute"
    ],
    [
      "Lee",
      "drums"
    ],
    [
      "Max",
      "violin"
    ]
  ],
  "en.m2.ut.ever/r3-01": [
    "ridden"
  ],
  "en.m2.ut.ever/r3-02": [
    "met"
  ],
  "en.m2.ut.ever/r3-03": [
    "have"
  ],
  "en.m2.ut.ever/r3-04": [
    "for"
  ],
  "en.m2.ut.ever/r3-05": [
    "Yes, they have."
  ],
  "en.m2.ut.ever/r3-06": [
    "laughed"
  ],
  "en.m2.ut.ever/r3-07": [
    "since"
  ],
  "en.m2.ut.ever/r3-08": [
    "done"
  ],
  "en.m2.ut.ever/r3-09": [
    [
      "swim",
      "swum"
    ],
    [
      "sing",
      "sung"
    ],
    [
      "drink",
      "drunk"
    ]
  ],
  "en.m2.ut.ever/r3-10": [
    "Have you",
    "ever",
    "written a diary in English?"
  ],
  "en.m2.ut.ever/r3-11": [
    "one year"
  ],
  "en.m2.ut.ever/r3-12": [
    "When did you arrive?"
  ],
  "en.m2.ut.ever/r3-13": [
    "How many times have you played them?"
  ],
  "en.m2.ut.ever/r3-14": [
    "I have gone to the museum.",
    "I have been to the museum."
  ],
  "en.m2.ut.ever/r3-15": [
    "I've lived here ___ 2018.",
    "We've waited ___ 9 a.m."
  ],
  "en.m2.ut.ever/r3-16": [
    "four years"
  ],
  "en.m2.ut.ever/r3-17": [
    "Have you ever seen a shooting star?",
    "Yes, I have.",
    "Where did you see it?"
  ],
  "en.m2.ut.ever/r3-18": [
    "She have visited France once."
  ],
  "en.m2.ut.ever/r3-19": [
    "haven't"
  ],
  "en.m2.ut.ever/r3-20": [
    "아프리카에는 가 본 적이 없다."
  ],
  "en.m2.ut.ever/r3-21": [
    "He made pizza."
  ],
  "en.m2.ut.ever/r3-22": [
    "I last saw Tom on Monday."
  ],
  "en.m2.ut.ever/r3-23": [
    "A: Has your brother ever been to Japan?",
    "B: Yes, he has."
  ],
  "en.m2.ut.ever/r3-24": [
    "7 days"
  ],
  "en.m2.ut.ever/r3-25": [
    [
      "Ned",
      "curry"
    ],
    [
      "Ola",
      "sushi"
    ],
    [
      "Pia",
      "tacos"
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

const nodeIds = ["en.m2.ever.pp", "en.m2.ever.perfect", "en.m2.ever.talk", "en.m2.ever.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.ever");
if (!ut) throw new Error("en.m2.ut.ever 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 1단원 Have You Ever...? 정답", () => {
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

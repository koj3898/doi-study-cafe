import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 2단원 My Day (T203) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(일과 낱말, 시각 읽기, -teen·-ty 강세, What time do you ~?, at + 시각)는 2022 개정 성취기준 6영01-01·6영01-04·6영02-07로 검토했다. 시각 셈은 직접 계산해 확인했다. 지문은 모두 공부를 위해 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.day.time/c1": [
    "get up"
  ],
  "en.e5.day.time/c2": [
    "seven thirty"
  ],
  "en.e5.day.time/c3": [
    "bed"
  ],
  "en.e5.day.time/p1": [
    [
      "13",
      "thirteen"
    ],
    [
      "30",
      "thirty"
    ],
    [
      "15",
      "fifteen"
    ]
  ],
  "en.e5.day.time/p2": [
    "6:30"
  ],
  "en.e5.day.time/r1": [
    "6:30"
  ],
  "en.e5.day.time/r2": [
    "After school, I play soccer at four."
  ],
  "en.e5.day.time/r3": [
    "ten",
    "ten o'clock"
  ],
  "en.e5.day.time/a1": [
    "8:40"
  ],
  "en.e5.day.time/a2": [
    [
      "have lunch",
      "점심을 먹다"
    ],
    [
      "go home",
      "집에 가다"
    ],
    [
      "do my homework",
      "숙제를 하다"
    ]
  ],
  "en.e5.day.time/a3": [
    "go to bed"
  ],
  "en.e5.day.time/a4": [
    "fifteen"
  ],
  "en.e5.day.time/a5": [
    "eleven o'clock"
  ],
  "en.e5.day.time/d1": [
    "7 p.m."
  ],
  "en.e5.day.time/d2": [
    "나는 오전 6시에 일어나."
  ],
  "en.e5.day.time/g1-1": [
    "7:15"
  ],
  "en.e5.day.time/g1-2": [
    "fifty"
  ],
  "en.e5.day.time/g1-3": [
    [
      "10:00",
      "ten o'clock"
    ],
    [
      "10:30",
      "ten thirty"
    ],
    [
      "10:45",
      "ten forty-five"
    ]
  ],
  "en.e5.day.time/g2-1": [
    "4:14"
  ],
  "en.e5.day.time/g2-2": [
    "2:30 two thirty",
    "5:00 five o'clock"
  ],
  "en.e5.day.time/g2-3": [
    "I get up at seven.",
    "I have lunch at twelve.",
    "I go home at three.",
    "I go to bed at nine."
  ],
  "en.e5.day.time/g3-1": [
    "eight o'clock"
  ],
  "en.e5.day.time/g3-2": [
    "twenty"
  ],
  "en.e5.day.time/g3-3": [
    "I",
    "go",
    "to",
    "bed",
    "at",
    "nine."
  ],
  "en.e5.day.present/c1": [
    "at"
  ],
  "en.e5.day.present/c2": [
    "What time do you get up?"
  ],
  "en.e5.day.present/c3": [
    "do"
  ],
  "en.e5.day.present/p1": [
    [
      "What time do you get up?",
      "I get up at 7."
    ],
    [
      "What time do you go home?",
      "I go home at 3."
    ],
    [
      "What time do you go to bed?",
      "I go to bed at 10."
    ]
  ],
  "en.e5.day.present/p2": [
    "I go to bed at nine."
  ],
  "en.e5.day.present/r1": [
    "6:40"
  ],
  "en.e5.day.present/r2": [
    "What time do you go to school?"
  ],
  "en.e5.day.present/r3": [
    "at"
  ],
  "en.e5.day.present/a1": [
    "What",
    "time",
    "do",
    "you",
    "have",
    "lunch?"
  ],
  "en.e5.day.present/a2": [
    "I go home at four."
  ],
  "en.e5.day.present/a3": [
    "I eat breakfast at 7."
  ],
  "en.e5.day.present/a4": [
    "do"
  ],
  "en.e5.day.present/a5": [
    "What time do you go to bed?"
  ],
  "en.e5.day.present/d1": [
    "gets"
  ],
  "en.e5.day.present/d2": [
    "goes"
  ],
  "en.e5.day.present/g1-1": [
    "What time do you have lunch?"
  ],
  "en.e5.day.present/g1-2": [
    "at"
  ],
  "en.e5.day.present/g1-3": [
    [
      "What time",
      "시각을 묻는다"
    ],
    [
      "do",
      "묻는 말을 돕는다"
    ],
    [
      "at",
      "시각 앞에 쓴다"
    ]
  ],
  "en.e5.day.present/g2-1": [
    "What time do you get up?",
    "I go to bed at 10."
  ],
  "en.e5.day.present/g2-2": [
    "I",
    "play",
    "soccer",
    "at",
    "four."
  ],
  "en.e5.day.present/g2-3": [
    "말하는 사람은 7시 15분에 아침을 먹는다."
  ],
  "en.e5.day.present/g3-1": [
    "I go to school at eight thirty."
  ],
  "en.e5.day.present/g3-2": [
    "What time do you get up?"
  ],
  "en.e5.day.present/g3-3": [
    "two hours"
  ],
  "en.e5.day.listen/c1": [
    "5:00"
  ],
  "en.e5.day.listen/c2": [
    "저녁"
  ],
  "en.e5.day.listen/c3": [
    "seven"
  ],
  "en.e5.day.listen/p1": [
    "6:00"
  ],
  "en.e5.day.listen/p2": [
    [
      "in the morning",
      "아침에"
    ],
    [
      "in the afternoon",
      "오후에"
    ],
    [
      "in the evening",
      "저녁에"
    ]
  ],
  "en.e5.day.listen/r1": [
    "4:30"
  ],
  "en.e5.day.listen/r2": [
    "6:30"
  ],
  "en.e5.day.listen/r3": [
    "Mina: I eat dinner at seven."
  ],
  "en.e5.day.listen/a1": [
    "12:30"
  ],
  "en.e5.day.listen/a2": [
    "아빠는 아침 6시에 일어나신다."
  ],
  "en.e5.day.listen/a3": [
    "8:20"
  ],
  "en.e5.day.listen/a4": [
    "thirty"
  ],
  "en.e5.day.listen/a5": [
    "go to taekwondo",
    "come home",
    "read a book"
  ],
  "en.e5.day.listen/d1": [
    "9:50"
  ],
  "en.e5.day.listen/d2": [
    "Science"
  ],
  "en.e5.day.listen/g1-1": [
    "7:15"
  ],
  "en.e5.day.listen/g1-2": [
    "토요일 아침"
  ],
  "en.e5.day.listen/g1-3": [
    [
      "7 a.m.",
      "in the morning"
    ],
    [
      "3 p.m.",
      "in the afternoon"
    ],
    [
      "7 p.m.",
      "in the evening"
    ]
  ],
  "en.e5.day.listen/g2-1": [
    "6:30"
  ],
  "en.e5.day.listen/g2-2": [
    "get up",
    "brush my teeth",
    "eat breakfast",
    "go to school"
  ],
  "en.e5.day.listen/g2-3": [
    "케이트는 9시에 잔다."
  ],
  "en.e5.day.listen/g3-1": [
    "7:40"
  ],
  "en.e5.day.listen/g3-2": [
    "Monday and Wednesday"
  ],
  "en.e5.day.listen/g3-3": [
    "six fifty"
  ],
  "en.e5.day.listen/g4-1": [
    "Sam"
  ],
  "en.e5.day.listen/g4-2": [
    "I get up at 6:15. (six fifteen)",
    "I go to school at 8:30. (eight thirty)"
  ],
  "en.e5.day.listen/g4-3": [
    "eight o'clock",
    "eight"
  ],
  "en.e5.day.theme/c1": [
    "8:30"
  ],
  "en.e5.day.theme/c2": [
    "sleep"
  ],
  "en.e5.day.theme/p1": [
    [
      "tired",
      "피곤한"
    ],
    [
      "start later",
      "더 늦게 시작하다"
    ],
    [
      "less time",
      "더 적은 시간"
    ]
  ],
  "en.e5.day.theme/p2": [
    "나는 동의하지 않아."
  ],
  "en.e5.day.theme/r1": [
    "학교를 더 늦게 시작해야 한다."
  ],
  "en.e5.day.theme/r2": [
    "If school starts later, it ends later too."
  ],
  "en.e5.ut.day/r1-01": [
    "go home"
  ],
  "en.e5.ut.day/r1-02": [
    "아침을 먹다"
  ],
  "en.e5.ut.day/r1-03": [
    "eight thirty"
  ],
  "en.e5.ut.day/r1-04": [
    "at"
  ],
  "en.e5.ut.day/r1-05": [
    "fourteen"
  ],
  "en.e5.ut.day/r1-06": [
    "3:40"
  ],
  "en.e5.ut.day/r1-07": [
    "I have lunch at twelve."
  ],
  "en.e5.ut.day/r1-08": [
    "homework"
  ],
  "en.e5.ut.day/r1-09": [
    [
      "1:15",
      "one fifteen"
    ],
    [
      "1:50",
      "one fifty"
    ],
    [
      "5:10",
      "five ten"
    ]
  ],
  "en.e5.ut.day/r1-10": [
    "What",
    "time",
    "do",
    "you",
    "go",
    "home?"
  ],
  "en.e5.ut.day/r1-11": [
    "I go to bed at ten."
  ],
  "en.e5.ut.day/r1-12": [
    "I go to school at 8:40."
  ],
  "en.e5.ut.day/r1-13": [
    "오후"
  ],
  "en.e5.ut.day/r1-14": [
    "do"
  ],
  "en.e5.ut.day/r1-15": [
    "4:00 four o'clock",
    "9:45 nine forty-five"
  ],
  "en.e5.ut.day/r1-16": [
    "12:40"
  ],
  "en.e5.ut.day/r1-17": [
    "I eat breakfast at seven.",
    "I go home at three.",
    "I do my homework at five.",
    "I go to bed at nine thirty."
  ],
  "en.e5.ut.day/r1-18": [
    "I get up on six thirty."
  ],
  "en.e5.ut.day/r1-19": [
    "eight fifteen"
  ],
  "en.e5.ut.day/r1-20": [
    "eight o'clock"
  ],
  "en.e5.ut.day/r1-21": [
    "5:30"
  ],
  "en.e5.ut.day/r1-22": [
    "When do you eat dinner?"
  ],
  "en.e5.ut.day/r1-23": [
    "What time do you go home?",
    "She gets up at six."
  ],
  "en.e5.ut.day/r1-24": [
    "Kate"
  ],
  "en.e5.ut.day/r1-25": [
    "seven thirty"
  ],
  "en.e5.ut.day/r2-01": [
    "have lunch"
  ],
  "en.e5.ut.day/r2-02": [
    "자러 가다"
  ],
  "en.e5.ut.day/r2-03": [
    "ten o'clock"
  ],
  "en.e5.ut.day/r2-04": [
    "do"
  ],
  "en.e5.ut.day/r2-05": [
    "forty"
  ],
  "en.e5.ut.day/r2-06": [
    "5:15"
  ],
  "en.e5.ut.day/r2-07": [
    "I go to school at eight."
  ],
  "en.e5.ut.day/r2-08": [
    "up"
  ],
  "en.e5.ut.day/r2-09": [
    [
      "in the morning",
      "아침에"
    ],
    [
      "in the evening",
      "저녁에"
    ],
    [
      "after school",
      "방과 후에"
    ]
  ],
  "en.e5.ut.day/r2-10": [
    "I",
    "eat",
    "dinner",
    "at",
    "six."
  ],
  "en.e5.ut.day/r2-11": [
    "I get up at six thirty."
  ],
  "en.e5.ut.day/r2-12": [
    "What time do you go home?"
  ],
  "en.e5.ut.day/r2-13": [
    "저녁"
  ],
  "en.e5.ut.day/r2-14": [
    "at"
  ],
  "en.e5.ut.day/r2-15": [
    "I get up at seven.",
    "I eat breakfast at seven thirty."
  ],
  "en.e5.ut.day/r2-16": [
    "4:50"
  ],
  "en.e5.ut.day/r2-17": [
    "A: What time do you get up?",
    "B: I get up at six. And you?",
    "A: I get up at seven."
  ],
  "en.e5.ut.day/r2-18": [
    "What time you go to bed?"
  ],
  "en.e5.ut.day/r2-19": [
    "twelve forty"
  ],
  "en.e5.ut.day/r2-20": [
    "ten hours"
  ],
  "en.e5.ut.day/r2-21": [
    "10:20"
  ],
  "en.e5.ut.day/r2-22": [
    "7:45"
  ],
  "en.e5.ut.day/r2-23": [
    "I go to school at eight."
  ],
  "en.e5.ut.day/r2-24": [
    [
      "Ann",
      "6:00"
    ],
    [
      "Ben",
      "6:30"
    ],
    [
      "Cal",
      "7:00"
    ]
  ],
  "en.e5.ut.day/r2-25": [
    "12:10"
  ],
  "en.e5.ut.day/r3-01": [
    "eat breakfast"
  ],
  "en.e5.ut.day/r3-02": [
    "학교에 가다"
  ],
  "en.e5.ut.day/r3-03": [
    "six forty-five"
  ],
  "en.e5.ut.day/r3-04": [
    "at"
  ],
  "en.e5.ut.day/r3-05": [
    "fifteen"
  ],
  "en.e5.ut.day/r3-06": [
    "9:30"
  ],
  "en.e5.ut.day/r3-07": [
    "I eat dinner at six thirty."
  ],
  "en.e5.ut.day/r3-08": [
    "home"
  ],
  "en.e5.ut.day/r3-09": [
    [
      "16",
      "sixteen"
    ],
    [
      "60",
      "sixty"
    ],
    [
      "19",
      "nineteen"
    ]
  ],
  "en.e5.ut.day/r3-10": [
    "What",
    "time",
    "do",
    "you",
    "get",
    "up?"
  ],
  "en.e5.ut.day/r3-11": [
    "I eat breakfast at seven."
  ],
  "en.e5.ut.day/r3-12": [
    "I have lunch at twelve."
  ],
  "en.e5.ut.day/r3-13": [
    "아침"
  ],
  "en.e5.ut.day/r3-14": [
    "time"
  ],
  "en.e5.ut.day/r3-15": [
    "I eat dinner at seven.",
    "I go to bed at ten."
  ],
  "en.e5.ut.day/r3-16": [
    "6:00"
  ],
  "en.e5.ut.day/r3-17": [
    "A: What time do you go to school?",
    "B: I go to school at seven fifty.",
    "A: Wow, that's early!"
  ],
  "en.e5.ut.day/r3-18": [
    "I am eat dinner at seven."
  ],
  "en.e5.ut.day/r3-19": [
    "three fifty"
  ],
  "en.e5.ut.day/r3-20": [
    "nine hours"
  ],
  "en.e5.ut.day/r3-21": [
    "4:15"
  ],
  "en.e5.ut.day/r3-22": [
    "6:30"
  ],
  "en.e5.ut.day/r3-23": [
    "She gets up at 7.",
    "She gets up at seven."
  ],
  "en.e5.ut.day/r3-24": [
    [
      "Dan",
      "8:20"
    ],
    [
      "Eve",
      "8:10"
    ],
    [
      "Fay",
      "8:00"
    ]
  ],
  "en.e5.ut.day/r3-25": [
    "fifty minutes"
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

const nodeIds = ["en.e5.day.time", "en.e5.day.present", "en.e5.day.listen", "en.e5.day.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.day");
if (!ut) throw new Error("en.e5.ut.day 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 2단원 My Day (T203) 정답", () => {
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

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 8단원 My Plan (T209) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.plan.words/c1": [
    "낚시하러 가기"
  ],
  "en.e5.plan.words/c2": [
    "사진을 찍다"
  ],
  "en.e5.plan.words/c3": [
    "camping"
  ],
  "en.e5.plan.words/p1": [
    [
      "go skiing",
      "⛷️"
    ],
    [
      "go swimming",
      "🏊"
    ]
  ],
  "en.e5.plan.words/p2": [
    "go fishing"
  ],
  "en.e5.plan.words/r1": [
    "토요일"
  ],
  "en.e5.plan.words/r2": [
    "On Sunday, I'm going to ride a bike with my sister."
  ],
  "en.e5.plan.words/r3": [
    "ride"
  ],
  "en.e5.plan.words/a1": [
    "여행 가기"
  ],
  "en.e5.plan.words/a2": [
    [
      "🚲",
      "ride a bike"
    ],
    [
      "📚",
      "read books"
    ],
    [
      "🏕️",
      "go camping"
    ]
  ],
  "en.e5.plan.words/a3": [
    "전주의 할머니 댁 방문"
  ],
  "en.e5.plan.words/a4": [
    "skiing"
  ],
  "en.e5.plan.words/a5": [
    "next week"
  ],
  "en.e5.plan.words/d1": [
    "피아노를 연습하다"
  ],
  "en.e5.plan.words/d2": [
    "go to the beach"
  ],
  "en.e5.plan.words/g1-1": [
    "go reading"
  ],
  "en.e5.plan.words/g1-2": [
    "next week"
  ],
  "en.e5.plan.words/g1-3": [
    [
      "visit my grandparents",
      "조부모님을 찾아뵙다"
    ],
    [
      "learn to swim",
      "수영을 배우다"
    ],
    [
      "take pictures",
      "사진을 찍다"
    ]
  ],
  "en.e5.plan.words/g2-1": [
    "Week 3"
  ],
  "en.e5.plan.words/g2-2": [
    "I'm going to go camping tomorrow.",
    "We will visit Busan next week."
  ],
  "en.e5.plan.words/g2-3": [
    "learn to swim",
    "visit Grandma",
    "read five books",
    "go camping with Dad"
  ],
  "en.e5.plan.words/g3-1": [
    "go swimming"
  ],
  "en.e5.plan.words/g3-2": [
    "take"
  ],
  "en.e5.plan.words/g3-3": [
    "We're going to",
    "go camping",
    "this weekend."
  ],
  "en.e5.plan.going/c1": [
    "I'm going to play soccer."
  ],
  "en.e5.plan.going/c2": [
    "Yes, I am."
  ],
  "en.e5.plan.going/c3": [
    "read"
  ],
  "en.e5.plan.going/p1": [
    "I'm going to visit my aunt."
  ],
  "en.e5.plan.going/p2": [
    [
      "Are you going to swim?",
      "No, I'm not."
    ],
    [
      "What are you going to do?",
      "I'm going to swim."
    ]
  ],
  "en.e5.plan.going/r1": [
    "수영"
  ],
  "en.e5.plan.going/r2": [
    "Yes, I am."
  ],
  "en.e5.plan.going/r3": [
    "Emma: I'm going to read many books. And I will help my mom at home."
  ],
  "en.e5.plan.going/a1": [
    "할머니 댁 방문"
  ],
  "en.e5.plan.going/a2": [
    "will"
  ],
  "en.e5.plan.going/a3": [
    "I'm going to go camping with Dad."
  ],
  "en.e5.plan.going/a4": [
    "What",
    "are you",
    "going to do",
    "this weekend?"
  ],
  "en.e5.plan.going/a5": [
    "No, I'm not. I'm going to stay home."
  ],
  "en.e5.plan.going/d1": [
    "She's going to play the piano."
  ],
  "en.e5.plan.going/d2": [
    "They're going to go camping."
  ],
  "en.e5.plan.going/g1-1": [
    "No, I'm not."
  ],
  "en.e5.plan.going/g1-2": [
    "get"
  ],
  "en.e5.plan.going/g1-3": [
    [
      "What are you going to do?",
      "I'm going to bake bread."
    ],
    [
      "Are you going to swim?",
      "Yes, I am."
    ],
    [
      "Will you help me?",
      "Sure, I will."
    ]
  ],
  "en.e5.plan.going/g2-1": [
    "축구"
  ],
  "en.e5.plan.going/g2-2": [
    "I will call you tomorrow.",
    "We're going to go fishing."
  ],
  "en.e5.plan.going/g2-3": [
    "A: What are you going to do this weekend?",
    "B: I'm going to visit my uncle.",
    "A: Are you going to stay there?",
    "B: Yes, I am. For two days."
  ],
  "en.e5.plan.going/g3-1": [
    "I will build a sandcastle."
  ],
  "en.e5.plan.going/g3-2": [
    "do"
  ],
  "en.e5.plan.going/g3-3": [
    "I will",
    "study English",
    "harder",
    "next week."
  ],
  "en.e5.plan.write/c1": [
    "계획의 차례"
  ],
  "en.e5.plan.write/c2": [
    "I'm going to go hiking."
  ],
  "en.e5.plan.write/c3": [
    "Third"
  ],
  "en.e5.plan.write/p1": [
    "Second, I visited my aunt.",
    "i will take many pictures."
  ],
  "en.e5.plan.write/p2": [
    "First → Second"
  ],
  "en.e5.plan.write/r1": [
    "전주의 할머니 댁 방문"
  ],
  "en.e5.plan.write/r2": [
    "I think it will be a great vacation!"
  ],
  "en.e5.plan.write/r3": [
    "three"
  ],
  "en.e5.plan.write/a1": [
    "I have two plans for this weekend.",
    "First, I'm going to clean my room.",
    "Second, I will make a robot.",
    "It will be fun!"
  ],
  "en.e5.plan.write/a2": [
    "Second, I'm going to visit my uncle."
  ],
  "en.e5.plan.write/a3": [
    "First, I'm going to go fishing."
  ],
  "en.e5.plan.write/a4": [
    "I think it will be a happy vacation!"
  ],
  "en.e5.plan.write/a5": [
    [
      "제목",
      "My Weekend Plan"
    ],
    [
      "첫 문장",
      "I have two plans."
    ],
    [
      "마무리",
      "It will be fun!"
    ]
  ],
  "en.e5.plan.write/d1": [
    "I'm going to visit Jeju because I want to see the sea."
  ],
  "en.e5.plan.write/d2": [
    "so"
  ],
  "en.e5.plan.write/g1-1": [
    "Third, I will learn to cook."
  ],
  "en.e5.plan.write/g1-2": [
    "Second"
  ],
  "en.e5.plan.write/g1-3": [
    [
      "First",
      "첫째"
    ],
    [
      "Second",
      "둘째"
    ],
    [
      "Third",
      "셋째"
    ]
  ],
  "en.e5.plan.write/g2-1": [
    "계획은 두 개, 둘째 계획은 피아노 연습"
  ],
  "en.e5.plan.write/g2-2": [
    "Last winter, I made a snowman."
  ],
  "en.e5.plan.write/g2-3": [
    "I have",
    "two plans",
    "this weekend."
  ],
  "en.e5.plan.write/g3-1": [
    "Third로 시작하는 계획 하나"
  ],
  "en.e5.plan.write/g3-2": [
    "will"
  ],
  "en.e5.plan.write/g3-3": [
    "First,",
    "I'm going to",
    "jump rope",
    "every day."
  ],
  "en.e5.plan.write/g4-1": [
    "아빠와 캠핑 가기"
  ],
  "en.e5.plan.write/g4-2": [
    "First, I'm going to skiing.",
    "Third, I will read comics."
  ],
  "en.e5.plan.write/g4-3": [
    [
      "Ria",
      "go on a trip"
    ],
    [
      "Ken",
      "learn to swim"
    ],
    [
      "Lou",
      "read books"
    ]
  ],
  "en.e5.plan.theme/c1": [
    "바다거북과 물고기"
  ],
  "en.e5.plan.theme/c2": [
    "bottles"
  ],
  "en.e5.plan.theme/p1": [
    [
      "throw away",
      "버리다"
    ],
    [
      "only once",
      "딱 한 번만"
    ],
    [
      "bring",
      "가져오다"
    ]
  ],
  "en.e5.plan.theme/p2": [
    "플라스틱 컵 쓰는 것을 멈추다"
  ],
  "en.e5.plan.theme/r1": [
    "개인 물병을 잊는 학생이 있어서 어렵다. 먼저 종이컵을 쓰자."
  ],
  "en.e5.plan.theme/r2": [
    "It's good for sea animals."
  ],
  "en.e5.ut.plan/r1-01": [
    "캠핑 가기"
  ],
  "en.e5.ut.plan/r1-02": [
    "방학"
  ],
  "en.e5.ut.plan/r1-03": [
    "learn to swim"
  ],
  "en.e5.ut.plan/r1-04": [
    "tomorrow"
  ],
  "en.e5.ut.plan/r1-05": [
    "I'm going to read books."
  ],
  "en.e5.ut.plan/r1-06": [
    "No, I'm not."
  ],
  "en.e5.ut.plan/r1-07": [
    "visit"
  ],
  "en.e5.ut.plan/r1-08": [
    "fishing"
  ],
  "en.e5.ut.plan/r1-09": [
    [
      "📷",
      "take pictures"
    ],
    [
      "✈️",
      "go on a trip"
    ],
    [
      "🎣",
      "go fishing"
    ]
  ],
  "en.e5.ut.plan/r1-10": [
    "I'm going to",
    "go swimming",
    "tomorrow."
  ],
  "en.e5.ut.plan/r1-11": [
    "사진 찍기"
  ],
  "en.e5.ut.plan/r1-12": [
    "She will help me."
  ],
  "en.e5.ut.plan/r1-13": [
    "I will clean my room."
  ],
  "en.e5.ut.plan/r1-14": [
    "will"
  ],
  "en.e5.ut.plan/r1-15": [
    "I'm going to visit Jeju.",
    "We will go camping."
  ],
  "en.e5.ut.plan/r1-16": [
    "수영 배우기"
  ],
  "en.e5.ut.plan/r1-17": [
    "Week 4"
  ],
  "en.e5.ut.plan/r1-18": [
    "I have two plans.",
    "First, I'm going to go shopping.",
    "Second, I will make cookies."
  ],
  "en.e5.ut.plan/r1-19": [
    "I'm going to swimming."
  ],
  "en.e5.ut.plan/r1-20": [
    "책 다섯 권 읽기"
  ],
  "en.e5.ut.plan/r1-21": [
    "8권"
  ],
  "en.e5.ut.plan/r1-22": [
    "할머니 댁 → 수영 → 책"
  ],
  "en.e5.ut.plan/r1-23": [
    "First, i'm going to bake bread.",
    "Second, I washed the car."
  ],
  "en.e5.ut.plan/r1-24": [
    "Third 문장"
  ],
  "en.e5.ut.plan/r1-25": [
    [
      "Max",
      "take pictures"
    ],
    [
      "Eve",
      "ride a bike"
    ],
    [
      "Ian",
      "go fishing"
    ]
  ],
  "en.e5.ut.plan/r2-01": [
    "자전거 타기"
  ],
  "en.e5.ut.plan/r2-02": [
    "다음 주"
  ],
  "en.e5.ut.plan/r2-03": [
    "go on a trip"
  ],
  "en.e5.ut.plan/r2-04": [
    "vacation"
  ],
  "en.e5.ut.plan/r2-05": [
    "Yes, I am."
  ],
  "en.e5.ut.plan/r2-06": [
    "I'm going to go hiking."
  ],
  "en.e5.ut.plan/r2-07": [
    "will"
  ],
  "en.e5.ut.plan/r2-08": [
    "pictures"
  ],
  "en.e5.ut.plan/r2-09": [
    [
      "go camping",
      "캠핑 가다"
    ],
    [
      "read books",
      "책을 읽다"
    ],
    [
      "ride a bike",
      "자전거를 타다"
    ]
  ],
  "en.e5.ut.plan/r2-10": [
    "Are you",
    "going to",
    "go on a trip",
    "this vacation?"
  ],
  "en.e5.ut.plan/r2-11": [
    "캠핑"
  ],
  "en.e5.ut.plan/r2-12": [
    "I'm going to learn to swim."
  ],
  "en.e5.ut.plan/r2-13": [
    "next week"
  ],
  "en.e5.ut.plan/r2-14": [
    "hiking"
  ],
  "en.e5.ut.plan/r2-15": [
    "I'm going to play soccer.",
    "He's going to cook."
  ],
  "en.e5.ut.plan/r2-16": [
    "책 다섯 권 읽기"
  ],
  "en.e5.ut.plan/r2-17": [
    "Week 2"
  ],
  "en.e5.ut.plan/r2-18": [
    "A: What are you going to do this weekend?",
    "B: I'm going to go camping.",
    "A: Are you going to go camping?",
    "B: Yes, I am. With my family."
  ],
  "en.e5.ut.plan/r2-19": [
    "Yes, I do."
  ],
  "en.e5.ut.plan/r2-20": [
    "세 개"
  ],
  "en.e5.ut.plan/r2-21": [
    "3주"
  ],
  "en.e5.ut.plan/r2-22": [
    "계획은 두 개, 첫째는 줄넘기"
  ],
  "en.e5.ut.plan/r2-23": [
    "Second, I will plant flowers.",
    "First, I'm going to visit the museum."
  ],
  "en.e5.ut.plan/r2-24": [
    "1개"
  ],
  "en.e5.ut.plan/r2-25": [
    [
      "Sue",
      "the aquarium"
    ],
    [
      "Tim",
      "the library"
    ],
    [
      "Uma",
      "the mountain"
    ]
  ],
  "en.e5.ut.plan/r3-01": [
    "책 읽기"
  ],
  "en.e5.ut.plan/r3-02": [
    "주말"
  ],
  "en.e5.ut.plan/r3-03": [
    "visit my grandparents"
  ],
  "en.e5.ut.plan/r3-04": [
    "weekend"
  ],
  "en.e5.ut.plan/r3-05": [
    "Sure, I will."
  ],
  "en.e5.ut.plan/r3-06": [
    "Yes, I am. I'm going to visit Gyeongju."
  ],
  "en.e5.ut.plan/r3-07": [
    "do"
  ],
  "en.e5.ut.plan/r3-08": [
    "go"
  ],
  "en.e5.ut.plan/r3-09": [
    [
      "Are you going to swim?",
      "Yes, I am."
    ],
    [
      "Will you come?",
      "Yes, I will."
    ],
    [
      "What are you going to do?",
      "I'm going to swim."
    ]
  ],
  "en.e5.ut.plan/r3-10": [
    "I",
    "will",
    "help",
    "my mom."
  ],
  "en.e5.ut.plan/r3-11": [
    "피아노 연습"
  ],
  "en.e5.ut.plan/r3-12": [
    "They're going to go fishing."
  ],
  "en.e5.ut.plan/r3-13": [
    "앞으로의 일"
  ],
  "en.e5.ut.plan/r3-14": [
    "Third"
  ],
  "en.e5.ut.plan/r3-15": [
    "I will goes to the park.",
    "We're going to swimming."
  ],
  "en.e5.ut.plan/r3-16": [
    "전주"
  ],
  "en.e5.ut.plan/r3-17": [
    "Week 3"
  ],
  "en.e5.ut.plan/r3-18": [
    "I have one plan for Sunday.",
    "First, I'm going to wash my dog.",
    "It will be a fun weekend!"
  ],
  "en.e5.ut.plan/r3-19": [
    "I went to the library."
  ],
  "en.e5.ut.plan/r3-20": [
    "I think it will be a great vacation!"
  ],
  "en.e5.ut.plan/r3-21": [
    "4시간"
  ],
  "en.e5.ut.plan/r3-22": [
    "다음 주에 박물관에 가서 사진을 찍을 것이다."
  ],
  "en.e5.ut.plan/r3-23": [
    "My sister likes cats."
  ],
  "en.e5.ut.plan/r3-24": [
    "2개"
  ],
  "en.e5.ut.plan/r3-25": [
    [
      "Dan",
      "swimming"
    ],
    [
      "Fay",
      "cooking"
    ],
    [
      "Gus",
      "the piano"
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

const nodeIds = ["en.e5.plan.words", "en.e5.plan.going", "en.e5.plan.write", "en.e5.plan.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.plan");
if (!ut) throw new Error("en.e5.ut.plan 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 8단원 My Plan (T209) 정답", () => {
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

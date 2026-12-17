import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 4단원 Can You Swim? (T205) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 그림표 문제의 정답은 그림표의 ✅·⬜로, 자리 추리 문제는 단서로 직접 확인했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.can.actions/c1": [
    "skate"
  ],
  "en.e5.can.actions/c2": [
    "자전거를 타다"
  ],
  "en.e5.can.actions/c3": [
    "swim"
  ],
  "en.e5.can.actions/p1": [
    "나는 스케이트를 못 타."
  ],
  "en.e5.can.actions/p2": [
    [
      "the piano",
      "play"
    ],
    [
      "a bike",
      "ride"
    ]
  ],
  "en.e5.can.actions/r1": [
    "스케이트 타기"
  ],
  "en.e5.can.actions/r2": [
    "My brother can skate, but he can't swim."
  ],
  "en.e5.can.actions/r3": [
    "ride"
  ],
  "en.e5.can.actions/a1": [
    "나는 피아노를 칠 수 있어."
  ],
  "en.e5.can.actions/a2": [
    [
      "🍳",
      "cook"
    ],
    [
      "💃",
      "dance"
    ],
    [
      "⚽",
      "play soccer"
    ]
  ],
  "en.e5.can.actions/a3": [
    "play"
  ],
  "en.e5.can.actions/a4": [
    "rope"
  ],
  "en.e5.can.actions/a5": [
    "요리하기"
  ],
  "en.e5.can.actions/d1": [
    "나는 춤을 잘 춰."
  ],
  "en.e5.can.actions/d2": [
    "I can't sing well."
  ],
  "en.e5.can.actions/g1-1": [
    "나는 바이올린을 못 켜."
  ],
  "en.e5.can.actions/g1-2": [
    "dance"
  ],
  "en.e5.can.actions/g1-3": [
    [
      "play",
      "the guitar"
    ],
    [
      "ride",
      "a horse"
    ],
    [
      "jump",
      "rope"
    ]
  ],
  "en.e5.can.actions/g2-1": [
    "헤엄치기, 요리하기"
  ],
  "en.e5.can.actions/g2-2": [
    "Minho can swim.",
    "Sora can play the piano."
  ],
  "en.e5.can.actions/g2-3": [
    "I",
    "can",
    "swim."
  ],
  "en.e5.can.actions/g3-1": [
    "I can ride a bike, but I can't skate."
  ],
  "en.e5.can.actions/g3-2": [
    "can"
  ],
  "en.e5.can.actions/g3-3": [
    "I",
    "can't",
    "play",
    "the piano."
  ],
  "en.e5.can.can/c1": [
    "She can swim."
  ],
  "en.e5.can.can/c2": [
    "Yes, I can."
  ],
  "en.e5.can.can/c3": [
    "can't",
    "cannot"
  ],
  "en.e5.can.can/p1": [
    [
      "Can you dance?",
      "No, I can't."
    ],
    [
      "Can I use your pen?",
      "Sure. Here you are."
    ],
    [
      "Can he cook?",
      "Yes, he can."
    ]
  ],
  "en.e5.can.can/p2": [
    "I can't skate."
  ],
  "en.e5.can.can/r1": [
    "공원에 가기"
  ],
  "en.e5.can.can/r2": [
    "Mom: Sure. Can you ride your bike there?"
  ],
  "en.e5.can.can/r3": [
    "five"
  ],
  "en.e5.can.can/a1": [
    "Can",
    "you",
    "jump",
    "rope?"
  ],
  "en.e5.can.can/a2": [
    "Sure. Here you are."
  ],
  "en.e5.can.can/a3": [
    "My dad can cook well."
  ],
  "en.e5.can.can/a4": [
    "Can"
  ],
  "en.e5.can.can/a5": [
    "No, I can't."
  ],
  "en.e5.can.can/d1": [
    "들어가도 될까요?"
  ],
  "en.e5.can.can/d2": [
    "May I borrow your pencil?"
  ],
  "en.e5.can.can/g1-1": [
    "Can you skate?"
  ],
  "en.e5.can.can/g1-2": [
    "swim"
  ],
  "en.e5.can.can/g1-3": [
    [
      "친구 지우개를 빌리고 싶을 때",
      "Can I use your eraser?"
    ],
    [
      "친구가 헤엄칠 줄 아는지 궁금할 때",
      "Can you swim?"
    ],
    [
      "부탁을 들어줄 때",
      "Sure."
    ]
  ],
  "en.e5.can.can/g2-1": [
    "Can you ride a bike?",
    "My cat can't fly."
  ],
  "en.e5.can.can/g2-2": [
    "My little brother",
    "can't",
    "read",
    "yet."
  ],
  "en.e5.can.can/g2-3": [
    "남자아이는 기타를 칠 수 있다."
  ],
  "en.e5.can.can/g3-1": [
    "Can I borrow your book?"
  ],
  "en.e5.can.can/g3-2": [
    "Yes, she can.",
    "Yes, she can"
  ],
  "en.e5.can.can/g3-3": [
    "I cannot swim."
  ],
  "en.e5.can.ask/c1": [
    "Yes, he can."
  ],
  "en.e5.can.ask/c2": [
    "Yes, she can."
  ],
  "en.e5.can.ask/c3": [
    "she"
  ],
  "en.e5.can.ask/p1": [
    "No, it can't."
  ],
  "en.e5.can.ask/p2": [
    [
      "Minho",
      "he"
    ],
    [
      "Sora",
      "she"
    ],
    [
      "Max (dog)",
      "it"
    ]
  ],
  "en.e5.can.ask/r1": [
    "Sora"
  ],
  "en.e5.can.ask/r2": [
    "Minho: No, I can't. But I can swim and ride a bike."
  ],
  "en.e5.can.ask/r3": [
    "Who"
  ],
  "en.e5.can.ask/a1": [
    "Yes, it can."
  ],
  "en.e5.can.ask/a2": [
    "Can Minho skate?"
  ],
  "en.e5.can.ask/a3": [
    "can"
  ],
  "en.e5.can.ask/a4": [
    "Can",
    "Sora",
    "play",
    "the piano?"
  ],
  "en.e5.can.ask/a5": [
    "없어"
  ],
  "en.e5.can.ask/d1": [
    "I can make cookies."
  ],
  "en.e5.can.ask/d2": [
    "She can skate and play the piano."
  ],
  "en.e5.can.ask/g1-1": [
    "ride a bike"
  ],
  "en.e5.can.ask/g1-2": [
    "No, it can't.",
    "No, it cannot.",
    "No, it can't"
  ],
  "en.e5.can.ask/g1-3": [
    "Minho can play the piano."
  ],
  "en.e5.can.ask/g2-1": [
    "Sora"
  ],
  "en.e5.can.ask/g2-2": [
    "A: Can your brother swim?",
    "B: Yes, he can. He can swim very well.",
    "A: Wow! Can he teach me?"
  ],
  "en.e5.can.ask/g2-3": [
    "Max"
  ],
  "en.e5.can.ask/g3-1": [
    "Sora"
  ],
  "en.e5.can.ask/g3-2": [
    "Minho and Max"
  ],
  "en.e5.can.ask/g3-3": [
    "Max can't ride a bike.",
    "Sora can't swim."
  ],
  "en.e5.can.ask/g4-1": [
    "Sora"
  ],
  "en.e5.can.ask/g4-2": [
    "Sora"
  ],
  "en.e5.can.ask/g4-3": [
    [
      "Ann",
      "play the piano"
    ],
    [
      "Ben",
      "skate"
    ],
    [
      "Cal",
      "swim"
    ]
  ],
  "en.e5.can.theme/c1": [
    "기쁘거나 슬픈 마음 느끼기"
  ],
  "en.e5.can.theme/c2": [
    "stairs"
  ],
  "en.e5.can.theme/p1": [
    [
      "carry heavy boxes",
      "무거운 상자를 나르다"
    ],
    [
      "clean the floor",
      "바닥을 청소하다"
    ],
    [
      "do the housework",
      "집안일을 하다"
    ]
  ],
  "en.e5.can.theme/p2": [
    "하루 종일"
  ],
  "en.e5.can.theme/r1": [
    "사람도 집안일을 조금은 해야 한다."
  ],
  "en.e5.can.theme/r2": [
    "People can rest and play more."
  ],
  "en.e5.ut.can/r1-01": [
    "swim"
  ],
  "en.e5.ut.can/r1-02": [
    "피아노를 치다"
  ],
  "en.e5.ut.can/r1-03": [
    "나는 춤을 못 춰."
  ],
  "en.e5.ut.can/r1-04": [
    "cook"
  ],
  "en.e5.ut.can/r1-05": [
    "Yes, I can."
  ],
  "en.e5.ut.can/r1-06": [
    "나는 자전거를 못 타."
  ],
  "en.e5.ut.can/r1-07": [
    "play"
  ],
  "en.e5.ut.can/r1-08": [
    "can"
  ],
  "en.e5.ut.can/r1-09": [
    [
      "swim",
      "헤엄치다"
    ],
    [
      "dance",
      "춤추다"
    ],
    [
      "cook",
      "요리하다"
    ]
  ],
  "en.e5.ut.can/r1-10": [
    "He",
    "can",
    "play",
    "soccer."
  ],
  "en.e5.ut.can/r1-11": [
    "Sure. Go ahead."
  ],
  "en.e5.ut.can/r1-12": [
    "She can ride a bike."
  ],
  "en.e5.ut.can/r1-13": [
    "노래하기"
  ],
  "en.e5.ut.can/r1-14": [
    "can't",
    "cannot"
  ],
  "en.e5.ut.can/r1-15": [
    "Can I sit here?",
    "Can I use your pen?"
  ],
  "en.e5.ut.can/r1-16": [
    "Yes, she can."
  ],
  "en.e5.ut.can/r1-17": [
    "No, he can't."
  ],
  "en.e5.ut.can/r1-18": [
    "A: Can you swim?",
    "B: Yes, I can.",
    "A: Great! Let's swim together."
  ],
  "en.e5.ut.can/r1-19": [
    "Yes, he can cooks well."
  ],
  "en.e5.ut.can/r1-20": [
    "swim"
  ],
  "en.e5.ut.can/r1-21": [
    "헤엄치기"
  ],
  "en.e5.ut.can/r1-22": [
    "기타 치기"
  ],
  "en.e5.ut.can/r1-23": [
    "Minho can ride a bike.",
    "Max can't play the piano."
  ],
  "en.e5.ut.can/r1-24": [
    "swim"
  ],
  "en.e5.ut.can/r1-25": [
    [
      "Mia",
      "dance"
    ],
    [
      "Leo",
      "sing"
    ],
    [
      "Kai",
      "cook"
    ]
  ],
  "en.e5.ut.can/r2-01": [
    "dance"
  ],
  "en.e5.ut.can/r2-02": [
    "줄넘기하다"
  ],
  "en.e5.ut.can/r2-03": [
    "그녀는 스케이트를 탈 수 있어."
  ],
  "en.e5.ut.can/r2-04": [
    "swim"
  ],
  "en.e5.ut.can/r2-05": [
    "Sure."
  ],
  "en.e5.ut.can/r2-06": [
    "나는 요리를 할 수 있어."
  ],
  "en.e5.ut.can/r2-07": [
    "ride"
  ],
  "en.e5.ut.can/r2-08": [
    "can't",
    "cannot"
  ],
  "en.e5.ut.can/r2-09": [
    [
      "🏊",
      "swim"
    ],
    [
      "⛸️",
      "skate"
    ],
    [
      "🚲",
      "ride a bike"
    ]
  ],
  "en.e5.ut.can/r2-10": [
    "Can",
    "I",
    "close",
    "the window?"
  ],
  "en.e5.ut.can/r2-11": [
    "No, I can't."
  ],
  "en.e5.ut.can/r2-12": [
    "I can't swim."
  ],
  "en.e5.ut.can/r2-13": [
    "스케이트 타기"
  ],
  "en.e5.ut.can/r2-14": [
    "well"
  ],
  "en.e5.ut.can/r2-15": [
    "Can you dance?",
    "Can she skate?"
  ],
  "en.e5.ut.can/r2-16": [
    "No, it can't."
  ],
  "en.e5.ut.can/r2-17": [
    "No, she can't."
  ],
  "en.e5.ut.can/r2-18": [
    "A: Can I use your scissors?",
    "B: Sure. Here you are.",
    "A: Thank you."
  ],
  "en.e5.ut.can/r2-19": [
    "No, I don't."
  ],
  "en.e5.ut.can/r2-20": [
    "swim"
  ],
  "en.e5.ut.can/r2-21": [
    "Ben은 스케이트를 탈 수 있다."
  ],
  "en.e5.ut.can/r2-22": [
    "TV 보기"
  ],
  "en.e5.ut.can/r2-23": [
    "bike"
  ],
  "en.e5.ut.can/r2-24": [
    "Two of them can swim.",
    "Only Sora can skate."
  ],
  "en.e5.ut.can/r2-25": [
    [
      "fish",
      "swim"
    ],
    [
      "bird",
      "fly"
    ],
    [
      "horse",
      "run"
    ]
  ],
  "en.e5.ut.can/r3-01": [
    "cook"
  ],
  "en.e5.ut.can/r3-02": [
    "스케이트를 타다"
  ],
  "en.e5.ut.can/r3-03": [
    "그는 헤엄을 못 쳐."
  ],
  "en.e5.ut.can/r3-04": [
    "dance"
  ],
  "en.e5.ut.can/r3-05": [
    "Yes, she can."
  ],
  "en.e5.ut.can/r3-06": [
    "나는 피아노를 칠 수 있어."
  ],
  "en.e5.ut.can/r3-07": [
    "rope"
  ],
  "en.e5.ut.can/r3-08": [
    "Can",
    "May"
  ],
  "en.e5.ut.can/r3-09": [
    [
      "Can you sing?",
      "Yes, I can."
    ],
    [
      "Can I go out?",
      "Sorry, you can't."
    ],
    [
      "Can he swim?",
      "No, he can't."
    ]
  ],
  "en.e5.ut.can/r3-10": [
    "My grandma",
    "can",
    "cook",
    "well."
  ],
  "en.e5.ut.can/r3-11": [
    "Sure. Here you are."
  ],
  "en.e5.ut.can/r3-12": [
    "Can you ride a bike?"
  ],
  "en.e5.ut.can/r3-13": [
    "자전거 타기"
  ],
  "en.e5.ut.can/r3-14": [
    "he"
  ],
  "en.e5.ut.can/r3-15": [
    "I can't swim.",
    "My dog can't climb trees."
  ],
  "en.e5.ut.can/r3-16": [
    "Yes, he can."
  ],
  "en.e5.ut.can/r3-17": [
    "No, it can't."
  ],
  "en.e5.ut.can/r3-18": [
    "A: Can you skate?",
    "B: No, I can't. Can you teach me?",
    "A: Sure! Let's go."
  ],
  "en.e5.ut.can/r3-19": [
    "No, she don't can."
  ],
  "en.e5.ut.can/r3-20": [
    "skate",
    "play the piano"
  ],
  "en.e5.ut.can/r3-21": [
    "Zoe"
  ],
  "en.e5.ut.can/r3-22": [
    "물 마시러 나가기"
  ],
  "en.e5.ut.can/r3-23": [
    "skate, play the piano"
  ],
  "en.e5.ut.can/r3-24": [
    "Max"
  ],
  "en.e5.ut.can/r3-25": [
    [
      "Ian",
      "the violin"
    ],
    [
      "Eve",
      "the piano"
    ],
    [
      "Ray",
      "the drum"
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

const nodeIds = ["en.e5.can.actions", "en.e5.can.can", "en.e5.can.ask", "en.e5.can.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.can");
if (!ut) throw new Error("en.e5.ut.can 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 4단원 Can You Swim? (T205) 정답", () => {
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

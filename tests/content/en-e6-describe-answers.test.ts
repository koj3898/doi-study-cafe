import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 6단원 Tell Me About It (T215) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.describe.looks/c1": [
    "곱슬머리"
  ],
  "en.e6.describe.looks/c2": [
    "네모난"
  ],
  "en.e6.describe.looks/c3": [
    "round"
  ],
  "en.e6.describe.looks/p1": [
    [
      "👓",
      "glasses"
    ],
    [
      "🟢",
      "round"
    ]
  ],
  "en.e6.describe.looks/p2": [
    "long curly hair"
  ],
  "en.e6.describe.looks/r1": [
    "길고 곧은 생머리"
  ],
  "en.e6.describe.looks/r2": [
    "She has big brown eyes."
  ],
  "en.e6.describe.looks/r3": [
    "green"
  ],
  "en.e6.describe.looks/a1": [
    "둥근 얼굴"
  ],
  "en.e6.describe.looks/a2": [
    [
      "long",
      "short"
    ],
    [
      "curly",
      "straight"
    ],
    [
      "big",
      "small"
    ]
  ],
  "en.e6.describe.looks/a3": [
    "Ben"
  ],
  "en.e6.describe.looks/a4": [
    "curly"
  ],
  "en.e6.describe.looks/a5": [
    "short black hair"
  ],
  "en.e6.describe.looks/d1": [
    "줄무늬의"
  ],
  "en.e6.describe.looks/d2": [
    "a dotted dress"
  ],
  "en.e6.describe.looks/g1-1": [
    "big blue eyes"
  ],
  "en.e6.describe.looks/g1-2": [
    "square"
  ],
  "en.e6.describe.looks/g1-3": [
    [
      "straight",
      "곧은"
    ],
    [
      "glasses",
      "안경"
    ],
    [
      "pretty",
      "예쁜"
    ]
  ],
  "en.e6.describe.looks/g2-1": [
    "Cora"
  ],
  "en.e6.describe.looks/g2-2": [
    "a round face",
    "big brown eyes"
  ],
  "en.e6.describe.looks/g2-3": [
    "This is my best friend, Sue.",
    "She has long straight hair.",
    "She has big brown eyes."
  ],
  "en.e6.describe.looks/g3-1": [
    "Ben과 Cora"
  ],
  "en.e6.describe.looks/g3-2": [
    "glasses"
  ],
  "en.e6.describe.looks/g3-3": [
    "big",
    "round",
    "eyes"
  ],
  "en.e6.describe.has/c1": [
    "He has short black hair."
  ],
  "en.e6.describe.has/c2": [
    "케이크가 맛있어 보여."
  ],
  "en.e6.describe.has/c3": [
    "has"
  ],
  "en.e6.describe.has/p1": [
    "He has curly hair."
  ],
  "en.e6.describe.has/p2": [
    [
      "She ___ long hair.",
      "has"
    ],
    [
      "The bag ___ heavy.",
      "looks"
    ]
  ],
  "en.e6.describe.has/r1": [
    "짧은 곱슬머리"
  ],
  "en.e6.describe.has/r2": [
    "슬퍼 보인다."
  ],
  "en.e6.describe.has/r3": [
    "Boy: She has short curly hair. She is wearing a yellow raincoat."
  ],
  "en.e6.describe.has/a1": [
    "작고 흰 강아지, 빨간 목줄"
  ],
  "en.e6.describe.has/a2": [
    "like"
  ],
  "en.e6.describe.has/a3": [
    "She has long curly hair."
  ],
  "en.e6.describe.has/a4": [
    "The box",
    "looks",
    "heavy."
  ],
  "en.e6.describe.has/a5": [
    "She is tall and has glasses."
  ],
  "en.e6.describe.has/d1": [
    "바위가 거북처럼 생겼어."
  ],
  "en.e6.describe.has/d2": [
    "new"
  ],
  "en.e6.describe.has/g1-1": [
    "My grandma has white hair."
  ],
  "en.e6.describe.has/g1-2": [
    "looks"
  ],
  "en.e6.describe.has/g1-3": [
    [
      "What does he look like?",
      "He has a round face."
    ],
    [
      "How does she feel?",
      "She looks happy."
    ],
    [
      "Who is he?",
      "He is my cousin."
    ]
  ],
  "en.e6.describe.has/g2-1": [
    "Ben"
  ],
  "en.e6.describe.has/g2-2": [
    "She has blue eyes.",
    "It looks soft."
  ],
  "en.e6.describe.has/g2-3": [
    "A: I'm looking for my mom.",
    "B: What does she look like?",
    "A: She has long straight hair.",
    "B: Is that her by the door?"
  ],
  "en.e6.describe.has/g3-1": [
    "You look happy!"
  ],
  "en.e6.describe.has/g3-2": [
    "like"
  ],
  "en.e6.describe.has/g3-3": [
    "He is tall",
    "and has",
    "short hair."
  ],
  "en.e6.describe.write/c1": [
    "This is my toy robot, Bolt."
  ],
  "en.e6.describe.write/c2": [
    "둥글고 파란색, 불이 켜진다."
  ],
  "en.e6.describe.write/c3": [
    "friendly"
  ],
  "en.e6.describe.write/p1": [
    "He has a round red body.",
    "He has short arms."
  ],
  "en.e6.describe.write/p2": [
    "소개 → 크기 → 몸 → 눈 → 팔 → 느낌"
  ],
  "en.e6.describe.write/r1": [
    "작아서"
  ],
  "en.e6.describe.write/r2": [
    "He has a square silver body."
  ],
  "en.e6.describe.write/r3": [
    "move"
  ],
  "en.e6.describe.write/a1": [
    "This is my friend, Amy.",
    "She has long curly hair.",
    "She is wearing a red dress.",
    "She looks happy."
  ],
  "en.e6.describe.write/a2": [
    "She has short straight hair and a round face."
  ],
  "en.e6.describe.write/a3": [
    "It has a long tail."
  ],
  "en.e6.describe.write/a4": [
    "It looks cute. I like it a lot!"
  ],
  "en.e6.describe.write/a5": [
    [
      "소개",
      "This is my bag."
    ],
    [
      "부분",
      "It has two big pockets."
    ],
    [
      "느낌",
      "It looks cool."
    ]
  ],
  "en.e6.describe.write/d1": [
    "그는 머리에 모자를 썼어."
  ],
  "en.e6.describe.write/d2": [
    "She has a book in her hand."
  ],
  "en.e6.describe.write/g1-1": [
    "He has two round blue eyes."
  ],
  "en.e6.describe.write/g1-2": [
    "This"
  ],
  "en.e6.describe.write/g1-3": [
    [
      "small",
      "He is small."
    ],
    [
      "square, silver",
      "He has a square silver body."
    ],
    [
      "looks friendly",
      "Bolt looks friendly."
    ]
  ],
  "en.e6.describe.write/g2-1": [
    "몸이 크고 회색이며 귀가 크고 코가 긴 동물 (코끼리)"
  ],
  "en.e6.describe.write/g2-2": [
    "I like pizza."
  ],
  "en.e6.describe.write/g2-3": [
    "It",
    "has",
    "two big pockets."
  ],
  "en.e6.describe.write/g3-1": [
    "기린"
  ],
  "en.e6.describe.write/g3-2": [
    "looks"
  ],
  "en.e6.describe.write/g3-3": [
    "My cat",
    "has white fur",
    "and green eyes."
  ],
  "en.e6.describe.write/g4-1": [
    "6번째"
  ],
  "en.e6.describe.write/g4-2": [
    "He have black fur.",
    "He has ears long."
  ],
  "en.e6.describe.write/g4-3": [
    [
      "Noah",
      "blue"
    ],
    [
      "Mia",
      "green"
    ],
    [
      "Owen",
      "red"
    ]
  ],
  "en.e6.describe.theme/c1": [
    "길고 짙은 색이다."
  ],
  "en.e6.describe.theme/c2": [
    "mountains"
  ],
  "en.e6.describe.theme/p1": [
    [
      "famous",
      "유명한"
    ],
    [
      "mysterious",
      "신비로운"
    ],
    [
      "behind",
      "~ 뒤에"
    ]
  ],
  "en.e6.describe.theme/p2": [
    "그녀의 미소는 신비로워 보여."
  ],
  "en.e6.describe.theme/r1": [
    "고흐의 「해바라기」, 노란 꽃이 밝고 따뜻해 보여서"
  ],
  "en.e6.describe.theme/r2": [
    "Her smile looks mysterious."
  ],
  "en.e6.ut.describe/r1-01": [
    "긴 머리"
  ],
  "en.e6.ut.describe/r1-02": [
    "둥근"
  ],
  "en.e6.ut.describe/r1-03": [
    "glasses"
  ],
  "en.e6.ut.describe/r1-04": [
    "short"
  ],
  "en.e6.ut.describe/r1-05": [
    "What does she look like?"
  ],
  "en.e6.ut.describe/r1-06": [
    "He has short black hair."
  ],
  "en.e6.ut.describe/r1-07": [
    "has"
  ],
  "en.e6.ut.describe/r1-08": [
    "looks"
  ],
  "en.e6.ut.describe/r1-09": [
    [
      "curly",
      "straight"
    ],
    [
      "long",
      "short"
    ],
    [
      "big",
      "small"
    ]
  ],
  "en.e6.ut.describe/r1-10": [
    "He",
    "has",
    "a round face."
  ],
  "en.e6.ut.describe/r1-11": [
    "작고 하얀 고양이, 파란 눈"
  ],
  "en.e6.ut.describe/r1-12": [
    "a big red ball"
  ],
  "en.e6.ut.describe/r1-13": [
    "그녀는 피곤해 보여."
  ],
  "en.e6.ut.describe/r1-14": [
    "straight"
  ],
  "en.e6.ut.describe/r1-15": [
    "He has glasses.",
    "It has a long tail."
  ],
  "en.e6.ut.describe/r1-16": [
    "Amy"
  ],
  "en.e6.ut.describe/r1-17": [
    "Cora"
  ],
  "en.e6.ut.describe/r1-18": [
    "This is my rabbit, Toto.",
    "It has long ears.",
    "It looks cute."
  ],
  "en.e6.ut.describe/r1-19": [
    "He is short curly hair."
  ],
  "en.e6.ut.describe/r1-20": [
    "은색"
  ],
  "en.e6.ut.describe/r1-21": [
    "12개"
  ],
  "en.e6.ut.describe/r1-22": [
    "파랗고 네모난 가방, 주머니 두 개"
  ],
  "en.e6.ut.describe/r1-23": [
    "Amy has long curly hair.",
    "Cora has a round face."
  ],
  "en.e6.ut.describe/r1-24": [
    "1명"
  ],
  "en.e6.ut.describe/r1-25": [
    [
      "cat",
      "white"
    ],
    [
      "dog",
      "brown"
    ],
    [
      "rabbit",
      "black"
    ]
  ],
  "en.e6.ut.describe/r2-01": [
    "네모난"
  ],
  "en.e6.ut.describe/r2-02": [
    "곱슬곱슬한"
  ],
  "en.e6.ut.describe/r2-03": [
    "a round face"
  ],
  "en.e6.ut.describe/r2-04": [
    "long"
  ],
  "en.e6.ut.describe/r2-05": [
    "It has brown fur and short legs."
  ],
  "en.e6.ut.describe/r2-06": [
    "She has long brown hair."
  ],
  "en.e6.ut.describe/r2-07": [
    "looks"
  ],
  "en.e6.ut.describe/r2-08": [
    "has"
  ],
  "en.e6.ut.describe/r2-09": [
    [
      "👓",
      "glasses"
    ],
    [
      "⬜",
      "square"
    ],
    [
      "⚪",
      "round"
    ]
  ],
  "en.e6.ut.describe/r2-10": [
    "What",
    "does she",
    "look like?"
  ],
  "en.e6.ut.describe/r2-11": [
    "키가 크고 짧은 곱슬머리인 형"
  ],
  "en.e6.ut.describe/r2-12": [
    "The flower looks beautiful."
  ],
  "en.e6.ut.describe/r2-13": [
    "big brown eyes"
  ],
  "en.e6.ut.describe/r2-14": [
    "friendly"
  ],
  "en.e6.ut.describe/r2-15": [
    "hair long",
    "eyes blue"
  ],
  "en.e6.ut.describe/r2-16": [
    "Ben"
  ],
  "en.e6.ut.describe/r2-17": [
    "Amy"
  ],
  "en.e6.ut.describe/r2-18": [
    "A: I lost my friend.",
    "B: What does she look like?",
    "A: She has a red bag.",
    "B: Is that her?"
  ],
  "en.e6.ut.describe/r2-19": [
    "It looks deliciously."
  ],
  "en.e6.ut.describe/r2-20": [
    "7번째"
  ],
  "en.e6.ut.describe/r2-21": [
    "2명"
  ],
  "en.e6.ut.describe/r2-22": [
    "검고 흰 줄무늬가 있는 말처럼 생긴 동물 (얼룩말)"
  ],
  "en.e6.ut.describe/r2-23": [
    "He has a square silver body.",
    "He has two round blue eyes, and they light up."
  ],
  "en.e6.ut.describe/r2-24": [
    "Cora"
  ],
  "en.e6.ut.describe/r2-25": [
    [
      "Kai",
      "green"
    ],
    [
      "Lia",
      "red"
    ],
    [
      "Moe",
      "yellow"
    ]
  ],
  "en.e6.ut.describe/r3-01": [
    "생머리"
  ],
  "en.e6.ut.describe/r3-02": [
    "친근한"
  ],
  "en.e6.ut.describe/r3-03": [
    "curly hair"
  ],
  "en.e6.ut.describe/r3-04": [
    "big"
  ],
  "en.e6.ut.describe/r3-05": [
    "It looks delicious."
  ],
  "en.e6.ut.describe/r3-06": [
    "She has glasses and short hair."
  ],
  "en.e6.ut.describe/r3-07": [
    "is"
  ],
  "en.e6.ut.describe/r3-08": [
    "has"
  ],
  "en.e6.ut.describe/r3-09": [
    [
      "He ___ tall. (그는 키가 커.)",
      "is"
    ],
    [
      "He ___ a big nose. (그는 코가 커.)",
      "has"
    ],
    [
      "He ___ angry. (그는 화나 보여.)",
      "looks"
    ]
  ],
  "en.e6.ut.describe/r3-10": [
    "The flower",
    "looks",
    "pretty."
  ],
  "en.e6.ut.describe/r3-11": [
    "둥글고 노란 시계"
  ],
  "en.e6.ut.describe/r3-12": [
    "She has short brown hair."
  ],
  "en.e6.ut.describe/r3-13": [
    "그것은 무거워 보여."
  ],
  "en.e6.ut.describe/r3-14": [
    "round"
  ],
  "en.e6.ut.describe/r3-15": [
    "It looks soft.",
    "He is tall."
  ],
  "en.e6.ut.describe/r3-16": [
    "Cora"
  ],
  "en.e6.ut.describe/r3-17": [
    "Amy"
  ],
  "en.e6.ut.describe/r3-18": [
    "This is my bike.",
    "It is blue and has a small basket.",
    "It looks fast."
  ],
  "en.e6.ut.describe/r3-19": [
    "She have long hair."
  ],
  "en.e6.ut.describe/r3-20": [
    "작다"
  ],
  "en.e6.ut.describe/r3-21": [
    "2명"
  ],
  "en.e6.ut.describe/r3-22": [
    "하얗고 둥글며 눈과 당근 코가 있는 것 (눈사람)"
  ],
  "en.e6.ut.describe/r3-23": [
    "He is big.",
    "He looks scary."
  ],
  "en.e6.ut.describe/r3-24": [
    "Ben"
  ],
  "en.e6.ut.describe/r3-25": [
    [
      "Ola",
      "curly"
    ],
    [
      "Nia",
      "long straight"
    ],
    [
      "Pam",
      "short"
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

const nodeIds = ["en.e6.describe.looks", "en.e6.describe.has", "en.e6.describe.write", "en.e6.describe.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.describe");
if (!ut) throw new Error("en.e6.ut.describe 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 6단원 Tell Me About It (T215) 정답", () => {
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

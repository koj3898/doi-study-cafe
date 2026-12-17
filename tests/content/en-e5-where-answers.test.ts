import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 3단원 Where Is It? (T204) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 지도·길 안내 문제의 정답은 표의 칸과 ⭐ 기준 방향으로 직접 확인했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.where.places/c1": [
    "library"
  ],
  "en.e5.where.places/c2": [
    "탁자 아래"
  ],
  "en.e5.where.places/c3": [
    "behind"
  ],
  "en.e5.where.places/p1": [
    [
      "in front of",
      "behind"
    ],
    [
      "on",
      "under"
    ]
  ],
  "en.e5.where.places/p2": [
    "between the bank and the library"
  ],
  "en.e5.where.places/r1": [
    "park"
  ],
  "en.e5.where.places/r2": [
    "The hospital is across from the bank."
  ],
  "en.e5.where.places/r3": [
    "between"
  ],
  "en.e5.where.places/a1": [
    "상자 위"
  ],
  "en.e5.where.places/a2": [
    [
      "post office",
      "우체국"
    ],
    [
      "bus stop",
      "버스 정류장"
    ],
    [
      "hospital",
      "병원"
    ]
  ],
  "en.e5.where.places/a3": [
    "자전거는 집 앞에 있어."
  ],
  "en.e5.where.places/a4": [
    "hospital"
  ],
  "en.e5.where.places/a5": [
    "hospital"
  ],
  "en.e5.where.places/d1": [
    "역은 우리 학교 가까이에 있어."
  ],
  "en.e5.where.places/d2": [
    "far from"
  ],
  "en.e5.where.places/g1-1": [
    "필통 안"
  ],
  "en.e5.where.places/g1-2": [
    "office"
  ],
  "en.e5.where.places/g1-3": [
    [
      "next to",
      "바로 옆에"
    ],
    [
      "across from",
      "길 건너편에"
    ],
    [
      "between",
      "두 곳 사이에"
    ]
  ],
  "en.e5.where.places/g2-1": [
    "의자와 탁자 사이"
  ],
  "en.e5.where.places/g2-2": [
    "The park is across from the bakery.",
    "The school is next to the park."
  ],
  "en.e5.where.places/g2-3": [
    "bank",
    "bakery",
    "library"
  ],
  "en.e5.where.places/g3-1": [
    "Ben"
  ],
  "en.e5.where.places/g3-2": [
    "between"
  ],
  "en.e5.where.places/g3-3": [
    "The park",
    "is",
    "next",
    "to",
    "the school."
  ],
  "en.e5.where.prep/c1": [
    "It's next to the bakery."
  ],
  "en.e5.where.prep/c2": [
    "It's next to the park."
  ],
  "en.e5.where.prep/c3": [
    "Where"
  ],
  "en.e5.where.prep/p1": [
    [
      "Where is the school?",
      "It's next to the park."
    ],
    [
      "Where is the bakery?",
      "It's between the bank and the library."
    ],
    [
      "Where is the hospital?",
      "It's across from the bank."
    ]
  ],
  "en.e5.where.prep/p2": [
    "It's"
  ],
  "en.e5.where.prep/r1": [
    "학교 건너편"
  ],
  "en.e5.where.prep/r2": [
    "It's in front of the bakery."
  ],
  "en.e5.where.prep/r3": [
    "me"
  ],
  "en.e5.where.prep/a1": [
    "Where",
    "is",
    "the",
    "hospital?"
  ],
  "en.e5.where.prep/a2": [
    "It's behind the school."
  ],
  "en.e5.where.prep/a3": [
    "It's in front of the bank."
  ],
  "en.e5.where.prep/a4": [
    "to"
  ],
  "en.e5.where.prep/a5": [
    "It's across from the school."
  ],
  "en.e5.where.prep/d1": [
    "are"
  ],
  "en.e5.where.prep/d2": [
    "They're on the desk."
  ],
  "en.e5.where.prep/g1-1": [
    "Where is the bakery?"
  ],
  "en.e5.where.prep/g1-2": [
    "of"
  ],
  "en.e5.where.prep/g1-3": [
    [
      "It's",
      "It is"
    ],
    [
      "Where's",
      "Where is"
    ],
    [
      "They're",
      "They are"
    ]
  ],
  "en.e5.where.prep/g2-1": [
    "Where is the zoo?",
    "It's across from the park."
  ],
  "en.e5.where.prep/g2-2": [
    "It's",
    "between",
    "the bank",
    "and",
    "the post office."
  ],
  "en.e5.where.prep/g2-3": [
    "꽃집은 빵집 건너편에 있다."
  ],
  "en.e5.where.prep/g3-1": [
    "park"
  ],
  "en.e5.where.prep/g3-2": [
    "It's behind the school.",
    "It is behind the school."
  ],
  "en.e5.where.prep/g3-3": [
    "The hospital is across from the bank."
  ],
  "en.e5.where.route/c1": [
    "왼쪽으로 돌아."
  ],
  "en.e5.where.route/c2": [
    "네 오른쪽에 있어."
  ],
  "en.e5.where.route/c3": [
    "straight"
  ],
  "en.e5.where.route/p1": [
    "bank"
  ],
  "en.e5.where.route/p2": [
    [
      "Go straight.",
      "곧장 가."
    ],
    [
      "Turn right.",
      "오른쪽으로 돌아."
    ],
    [
      "It's on your left.",
      "네 왼쪽에 있어."
    ]
  ],
  "en.e5.where.route/r1": [
    "post office"
  ],
  "en.e5.where.route/r2": [
    "두 블록"
  ],
  "en.e5.where.route/r3": [
    "Man: It's on your right."
  ],
  "en.e5.where.route/a1": [
    "hospital"
  ],
  "en.e5.where.route/a2": [
    "ice cream shop"
  ],
  "en.e5.where.route/a3": [
    "It's on your right. It's right here!"
  ],
  "en.e5.where.route/a4": [
    "left"
  ],
  "en.e5.where.route/a5": [
    "Start at the star.",
    "Walk two blocks.",
    "Look to the right."
  ],
  "en.e5.where.route/d1": [
    "모퉁이에서 오른쪽으로 돌아."
  ],
  "en.e5.where.route/d2": [
    "corner"
  ],
  "en.e5.where.route/g1-1": [
    "post office"
  ],
  "en.e5.where.route/g1-2": [
    "Turn left.",
    "Turn left"
  ],
  "en.e5.where.route/g1-3": [
    [
      "toy store",
      "It's on your left."
    ],
    [
      "bank",
      "Go straight one block. It's on your right."
    ],
    [
      "hospital",
      "Go straight two blocks. It's on your left."
    ]
  ],
  "en.e5.where.route/g2-1": [
    "오른쪽"
  ],
  "en.e5.where.route/g2-2": [
    "ice cream shop"
  ],
  "en.e5.where.route/g2-3": [
    "Start at the star and face north.",
    "Go straight one block.",
    "It's on your right."
  ],
  "en.e5.where.route/g3-1": [
    "Go straight. Pass the ice cream shop. It's the next place on your left."
  ],
  "en.e5.where.route/g3-2": [
    "one"
  ],
  "en.e5.where.route/g3-3": [
    "두 블록 곧장 가기"
  ],
  "en.e5.where.route/g4-1": [
    "hospital"
  ],
  "en.e5.where.route/g4-2": [
    "The bank: Go straight one block. It's on your right.",
    "The post office: Go straight two blocks. It's on your right."
  ],
  "en.e5.where.route/g4-3": [
    "ice cream shop",
    "the ice cream shop"
  ],
  "en.e5.where.theme/c1": [
    "30"
  ],
  "en.e5.where.theme/c2": [
    "see"
  ],
  "en.e5.where.theme/p1": [
    [
      "drive slowly",
      "천천히 운전하다"
    ],
    [
      "school zone",
      "어린이 보호 구역"
    ],
    [
      "can't park",
      "주차할 수 없다"
    ]
  ],
  "en.e5.where.theme/p2": [
    "언제든지"
  ],
  "en.e5.where.theme/r1": [
    "밤에는 차가 조금 더 빨리 달려도 된다."
  ],
  "en.e5.where.theme/r2": [
    "Children can be on the road at any time."
  ],
  "en.e5.ut.where/r1-01": [
    "bakery"
  ],
  "en.e5.ut.where/r1-02": [
    "~ 옆에"
  ],
  "en.e5.ut.where/r1-03": [
    "책상 위"
  ],
  "en.e5.ut.where/r1-04": [
    "Where"
  ],
  "en.e5.ut.where/r1-05": [
    "오른쪽으로 돌아."
  ],
  "en.e5.ut.where/r1-06": [
    "behind"
  ],
  "en.e5.ut.where/r1-07": [
    "It's next to the school."
  ],
  "en.e5.ut.where/r1-08": [
    "library"
  ],
  "en.e5.ut.where/r1-09": [
    [
      "under",
      "~ 아래에"
    ],
    [
      "in",
      "~ 안에"
    ],
    [
      "behind",
      "~ 뒤에"
    ]
  ],
  "en.e5.ut.where/r1-10": [
    "Where",
    "is",
    "the",
    "bank?"
  ],
  "en.e5.ut.where/r1-11": [
    "It's across from the park."
  ],
  "en.e5.ut.where/r1-12": [
    "It's next to the bank."
  ],
  "en.e5.ut.where/r1-13": [
    "의자 아래"
  ],
  "en.e5.ut.where/r1-14": [
    "of"
  ],
  "en.e5.ut.where/r1-15": [
    "Go straight.",
    "Turn left."
  ],
  "en.e5.ut.where/r1-16": [
    "It's next to the park."
  ],
  "en.e5.ut.where/r1-17": [
    "bank"
  ],
  "en.e5.ut.where/r1-18": [
    "A: Excuse me. Where is the bank?",
    "B: It's next to the post office.",
    "A: Thank you!"
  ],
  "en.e5.ut.where/r1-19": [
    "Its across from the bank."
  ],
  "en.e5.ut.where/r1-20": [
    "and"
  ],
  "en.e5.ut.where/r1-21": [
    "B"
  ],
  "en.e5.ut.where/r1-22": [
    "오른쪽"
  ],
  "en.e5.ut.where/r1-23": [
    "The bank is across from the hospital.",
    "The park is between the hospital and the school."
  ],
  "en.e5.ut.where/r1-24": [
    "post office"
  ],
  "en.e5.ut.where/r1-25": [
    [
      "cafe",
      "오른쪽 끝"
    ],
    [
      "bakery",
      "가운데"
    ],
    [
      "flower shop",
      "왼쪽 끝"
    ]
  ],
  "en.e5.ut.where/r2-01": [
    "hospital"
  ],
  "en.e5.ut.where/r2-02": [
    "~ 뒤에"
  ],
  "en.e5.ut.where/r2-03": [
    "상자 안"
  ],
  "en.e5.ut.where/r2-04": [
    "It's",
    "It is"
  ],
  "en.e5.ut.where/r2-05": [
    "곧장 가."
  ],
  "en.e5.ut.where/r2-06": [
    "Turn right."
  ],
  "en.e5.ut.where/r2-07": [
    "It's behind the school."
  ],
  "en.e5.ut.where/r2-08": [
    "hospital"
  ],
  "en.e5.ut.where/r2-09": [
    [
      "library",
      "책을 빌린다"
    ],
    [
      "bakery",
      "빵을 산다"
    ],
    [
      "bank",
      "돈을 맡긴다"
    ]
  ],
  "en.e5.ut.where/r2-10": [
    "It's",
    "on",
    "your",
    "left."
  ],
  "en.e5.ut.where/r2-11": [
    "It's in front of the hospital."
  ],
  "en.e5.ut.where/r2-12": [
    "The car is in front of the house."
  ],
  "en.e5.ut.where/r2-13": [
    "침대 옆"
  ],
  "en.e5.ut.where/r2-14": [
    "straight"
  ],
  "en.e5.ut.where/r2-15": [
    "Where is the bank?",
    "Where is the toy store?"
  ],
  "en.e5.ut.where/r2-16": [
    "It's across from the bank."
  ],
  "en.e5.ut.where/r2-17": [
    "post office"
  ],
  "en.e5.ut.where/r2-18": [
    "A: Excuse me. Where is the ice cream shop?",
    "B: Go straight one block. It's on your left.",
    "A: One block, on my left. Thanks!"
  ],
  "en.e5.ut.where/r2-19": [
    "It's next the bank."
  ],
  "en.e5.ut.where/r2-20": [
    "across"
  ],
  "en.e5.ut.where/r2-21": [
    "Ken"
  ],
  "en.e5.ut.where/r2-22": [
    "오른쪽으로 돌기"
  ],
  "en.e5.ut.where/r2-23": [
    "bank"
  ],
  "en.e5.ut.where/r2-24": [
    "The hospital: Go straight two blocks. It's on your left.",
    "The toy store: It's on your left, right here."
  ],
  "en.e5.ut.where/r2-25": [
    [
      "Ava",
      "왼쪽 끝"
    ],
    [
      "Sam",
      "가운데"
    ],
    [
      "Leo",
      "오른쪽 끝"
    ]
  ],
  "en.e5.ut.where/r3-01": [
    "post office"
  ],
  "en.e5.ut.where/r3-02": [
    "~ 사이에"
  ],
  "en.e5.ut.where/r3-03": [
    "침대 아래"
  ],
  "en.e5.ut.where/r3-04": [
    "left"
  ],
  "en.e5.ut.where/r3-05": [
    "네 왼쪽에 있어."
  ],
  "en.e5.ut.where/r3-06": [
    "across from"
  ],
  "en.e5.ut.where/r3-07": [
    "It's far from my house."
  ],
  "en.e5.ut.where/r3-08": [
    "bank"
  ],
  "en.e5.ut.where/r3-09": [
    [
      "Turn left.",
      "왼쪽으로 돌아."
    ],
    [
      "Go straight.",
      "곧장 가."
    ],
    [
      "It's on your right.",
      "네 오른쪽에 있어."
    ]
  ],
  "en.e5.ut.where/r3-10": [
    "It's",
    "behind",
    "the",
    "school."
  ],
  "en.e5.ut.where/r3-11": [
    "It's next to the bank."
  ],
  "en.e5.ut.where/r3-12": [
    "Where is the post office?"
  ],
  "en.e5.ut.where/r3-13": [
    "소파 뒤"
  ],
  "en.e5.ut.where/r3-14": [
    "to"
  ],
  "en.e5.ut.where/r3-15": [
    "The cat is under the table.",
    "The bank is next to the park."
  ],
  "en.e5.ut.where/r3-16": [
    "It's next to the bakery."
  ],
  "en.e5.ut.where/r3-17": [
    "ice cream shop"
  ],
  "en.e5.ut.where/r3-18": [
    "A: Where is the hospital?",
    "B: It's across from the bank.",
    "A: Thanks!"
  ],
  "en.e5.ut.where/r3-19": [
    "It's in front the school."
  ],
  "en.e5.ut.where/r3-20": [
    "front"
  ],
  "en.e5.ut.where/r3-21": [
    "파란 책"
  ],
  "en.e5.ut.where/r3-22": [
    "왼쪽"
  ],
  "en.e5.ut.where/r3-23": [
    "왼쪽"
  ],
  "en.e5.ut.where/r3-24": [
    "hospital",
    "the hospital"
  ],
  "en.e5.ut.where/r3-25": [
    [
      "red house",
      "왼쪽 끝"
    ],
    [
      "green house",
      "가운데"
    ],
    [
      "blue house",
      "오른쪽 끝"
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

const nodeIds = ["en.e5.where.places", "en.e5.where.prep", "en.e5.where.route", "en.e5.where.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.where");
if (!ut) throw new Error("en.e5.ut.where 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 3단원 Where Is It? (T204) 정답", () => {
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

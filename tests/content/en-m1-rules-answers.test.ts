import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 4단원 Rules and Manners 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T221. must not·don't have to 문제는 상황(휴일, 무료, 금지 장소)으로 답이 하나만 되게 했다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.rules.words/c1": [
    "Exit"
  ],
  "en.m1.rules.words/c2": [
    "주차 금지"
  ],
  "en.m1.rules.words/c3": [
    "Pull"
  ],
  "en.m1.rules.words/p1": [
    [
      "No pets",
      "반려동물 금지"
    ],
    [
      "Keep off the grass",
      "잔디에 들어가지 마시오"
    ],
    [
      "Please line up",
      "줄을 서 주세요"
    ]
  ],
  "en.m1.rules.words/p2": [
    "다이빙 금지"
  ],
  "en.m1.rules.words/r1": [
    "월요일"
  ],
  "en.m1.rules.words/r2": [
    "Bags must be left in the lockers."
  ],
  "en.m1.rules.words/r3": [
    "adult"
  ],
  "en.m1.rules.words/a1": [
    "No swimming"
  ],
  "en.m1.rules.words/a2": [
    [
      "Entrance",
      "입구"
    ],
    [
      "Caution",
      "주의"
    ],
    [
      "Push",
      "미세요"
    ]
  ],
  "en.m1.rules.words/a3": [
    "Caution: Wet Floor"
  ],
  "en.m1.rules.words/a4": [
    "eating",
    "food"
  ],
  "en.m1.rules.words/a5": [
    "휴대폰을 끄세요."
  ],
  "en.m1.rules.words/d1": [
    "고장"
  ],
  "en.m1.rules.words/d2": [
    "직원만 들어갈 수 있는 문"
  ],
  "en.m1.rules.words/g1-1": [
    "No bikes"
  ],
  "en.m1.rules.words/g1-2": [
    "off"
  ],
  "en.m1.rules.words/g1-3": [
    [
      "library",
      "Keep quiet"
    ],
    [
      "pool",
      "No diving"
    ],
    [
      "museum",
      "Do not touch"
    ]
  ],
  "en.m1.rules.words/g2-1": [
    "a movie theater"
  ],
  "en.m1.rules.words/g2-2": [
    "No smoking",
    "Do not enter"
  ],
  "en.m1.rules.words/g2-3": [
    "Welcome to Green Park!",
    "Please put trash in the bins.",
    "Thank you for visiting."
  ],
  "en.m1.rules.words/g3-1": [
    "키가 125 cm인 지호"
  ],
  "en.m1.rules.words/g3-2": [
    "Do not touch",
    "Do not touch."
  ],
  "en.m1.rules.words/g3-3": [
    "Please",
    "line up",
    "here."
  ],
  "en.m1.rules.must/c1": [
    "clean"
  ],
  "en.m1.rules.must/c2": [
    "일찍 자는 게 좋겠어."
  ],
  "en.m1.rules.must/c3": [
    "Don't",
    "Do not"
  ],
  "en.m1.rules.must/p1": [
    [
      "You must not swim here.",
      "여기서 수영하면 안 된다."
    ],
    [
      "You don't have to swim.",
      "수영할 필요는 없다."
    ],
    [
      "You should swim.",
      "수영하는 게 좋겠다."
    ]
  ],
  "en.m1.rules.must/p2": [
    "I don't have to get up early today."
  ],
  "en.m1.rules.must/r1": [
    "손을 든다."
  ],
  "en.m1.rules.must/r2": [
    "4. You don't have to bring a lunch box. We eat in the cafeteria."
  ],
  "en.m1.rules.must/r3": [
    "phone",
    "your phone",
    "a phone"
  ],
  "en.m1.rules.must/a1": [
    "He",
    "has to",
    "finish",
    "his homework."
  ],
  "en.m1.rules.must/a2": [
    "You should see a doctor."
  ],
  "en.m1.rules.must/a3": [
    "My sister has to wear glasses."
  ],
  "en.m1.rules.must/a4": [
    "must"
  ],
  "en.m1.rules.must/a5": [
    "You must not be late."
  ],
  "en.m1.rules.must/d1": [
    "I had to take the bus yesterday."
  ],
  "en.m1.rules.must/d2": [
    "그녀는 한 시간 동안 기다려야 했다."
  ],
  "en.m1.rules.must/g1-1": [
    "don't have to"
  ],
  "en.m1.rules.must/g1-2": [
    "He has to practice."
  ],
  "en.m1.rules.must/g1-3": [
    "You should eat more vegetables.",
    "We have to wait."
  ],
  "en.m1.rules.must/g2-1": [
    "You must wear a swimming cap."
  ],
  "en.m1.rules.must/g2-2": [
    "You",
    "should",
    "sleep",
    "more."
  ],
  "en.m1.rules.must/g2-3": [
    "zoo"
  ],
  "en.m1.rules.must/g3-1": [
    "돈을 낼 필요 없어. 무료야!"
  ],
  "en.m1.rules.must/g3-2": [
    "You must not eat in the library.",
    "You mustn't eat in the library."
  ],
  "en.m1.rules.must/g3-3": [
    "She",
    "doesn't have to",
    "work",
    "today."
  ],
  "en.m1.rules.read/c1": [
    "제목"
  ],
  "en.m1.rules.read/c2": [
    "중심 내용"
  ],
  "en.m1.rules.read/c3": [
    "detail",
    "details"
  ],
  "en.m1.rules.read/p1": [
    [
      "제목",
      "무엇에 관한 글인지 짐작"
    ],
    [
      "반복되는 낱말",
      "중심 내용의 단서"
    ],
    [
      "규칙 한 줄",
      "세부 내용"
    ]
  ],
  "en.m1.rules.read/p2": [
    "캠프에서 안전하게 지내는 방법"
  ],
  "en.m1.rules.read/r1": [
    "안전하게 등산하는 방법"
  ],
  "en.m1.rules.read/r2": [
    "If you follow these tips, you can enjoy a safe hike."
  ],
  "en.m1.rules.read/r3": [
    "water",
    "snacks",
    "snack"
  ],
  "en.m1.rules.read/a1": [
    "오늘 화재 대피 훈련 때 지킬 일"
  ],
  "en.m1.rules.read/a2": [
    "비가 와서 운동회가 미뤄졌다."
  ],
  "en.m1.rules.read/a3": [
    "Kitchen Safety",
    "Don't touch hot pans with your hands.",
    "Follow these rules and stay safe!"
  ],
  "en.m1.rules.read/a4": [
    "5 p.m.",
    "5 pm",
    "5"
  ],
  "en.m1.rules.read/a5": [
    "Return books in two weeks."
  ],
  "en.m1.rules.read/d1": [
    "빵이 오리에게 해롭기 때문에"
  ],
  "en.m1.rules.read/d2": [
    "불을 보면 119에 전화해."
  ],
  "en.m1.rules.read/g1-1": [
    "Bus Rules"
  ],
  "en.m1.rules.read/g1-2": [
    "Saturday",
    "Sunday",
    "Sat",
    "Sun"
  ],
  "en.m1.rules.read/g1-3": [
    "Raise your hand to speak.",
    "Put your bag in your locker."
  ],
  "en.m1.rules.read/g2-1": [
    "bring an umbrella"
  ],
  "en.m1.rules.read/g2-2": [
    [
      "Please return your tray here.",
      "cafeteria"
    ],
    [
      "Quiet please. Exams in progress.",
      "classroom"
    ],
    [
      "Check out books at the desk.",
      "library"
    ]
  ],
  "en.m1.rules.read/g2-3": [
    "Lunch Line Rules",
    "First, wait for your turn.",
    "Second, don't push in line.",
    "If we follow these rules, lunch is fun!"
  ],
  "en.m1.rules.read/g3-1": [
    "사자가 몇 마리인지"
  ],
  "en.m1.rules.read/g3-2": [
    "5"
  ],
  "en.m1.rules.read/g3-3": [
    "Follow",
    "these rules",
    "and",
    "stay safe."
  ],
  "en.m1.rules.read/g4-1": [
    "보안경을 쓰고 실험한 뒤 손을 씻은 나리"
  ],
  "en.m1.rules.read/g4-2": [
    "Mia picks some roses.",
    "Leo rides his bike on the grass."
  ],
  "en.m1.rules.read/g4-3": [
    [
      "Amy",
      "homework"
    ],
    [
      "Ben",
      "lunch"
    ],
    [
      "Cal",
      "phones"
    ]
  ],
  "en.m1.rules.theme/c1": [
    "미국과 독일"
  ],
  "en.m1.rules.theme/c2": [
    "equal"
  ],
  "en.m1.rules.theme/p1": [
    [
      "express",
      "표현하다"
    ],
    [
      "uncomfortable",
      "불편한"
    ],
    [
      "focus on",
      "~에 집중하다"
    ]
  ],
  "en.m1.rules.theme/p2": [
    "우리는 매일 아침 옷을 고를 필요가 없다."
  ],
  "en.m1.rules.theme/r1": [
    "교복에 반대한다."
  ],
  "en.m1.rules.theme/r2": [
    "We don't have to choose clothes every morning, and nobody feels poor."
  ],
  "en.m1.ut.rules/r1-01": [
    "Entrance"
  ],
  "en.m1.ut.rules/r1-02": [
    "뛰지 마시오"
  ],
  "en.m1.ut.rules/r1-03": [
    "be"
  ],
  "en.m1.ut.rules/r1-04": [
    "has"
  ],
  "en.m1.ut.rules/r1-05": [
    "충고"
  ],
  "en.m1.ut.rules/r1-06": [
    "You must wear a helmet."
  ],
  "en.m1.ut.rules/r1-07": [
    "제목"
  ],
  "en.m1.ut.rules/r1-08": [
    "Push"
  ],
  "en.m1.ut.rules/r1-09": [
    [
      "You must stop.",
      "멈춰야 한다."
    ],
    [
      "You must not stop.",
      "멈추면 안 된다."
    ],
    [
      "You don't have to stop.",
      "멈출 필요 없다."
    ]
  ],
  "en.m1.ut.rules/r1-10": [
    "You",
    "must not",
    "take photos",
    "here."
  ],
  "en.m1.ut.rules/r1-11": [
    "You should wear a coat."
  ],
  "en.m1.ut.rules/r1-12": [
    "He has to get up at six."
  ],
  "en.m1.ut.rules/r1-13": [
    "don't have to"
  ],
  "en.m1.ut.rules/r1-14": [
    "Don't touch.",
    "Do not touch.",
    "Don't touch",
    "Do not touch"
  ],
  "en.m1.ut.rules/r1-15": [
    "Don't shout.",
    "You must not litter."
  ],
  "en.m1.ut.rules/r1-16": [
    "swim in the lake at night"
  ],
  "en.m1.ut.rules/r1-17": [
    "Aquarium Rules",
    "Do not tap on the glass.",
    "Enjoy your visit!"
  ],
  "en.m1.ut.rules/r1-18": [
    "You must to wear a seat belt."
  ],
  "en.m1.ut.rules/r1-19": [
    "You must not use your phone.",
    "You mustn't use your phone."
  ],
  "en.m1.ut.rules/r1-20": [
    "바닷가에서 안전하게 지내는 규칙"
  ],
  "en.m1.ut.rules/r1-21": [
    "a pencil"
  ],
  "en.m1.ut.rules/r1-22": [
    "It's okay to take your time."
  ],
  "en.m1.ut.rules/r1-23": [
    "We should help each other.",
    "They have to wait."
  ],
  "en.m1.ut.rules/r1-24": [
    "키 135 cm인 12살 서준"
  ],
  "en.m1.ut.rules/r1-25": [
    [
      "library",
      "Keep quiet"
    ],
    [
      "pool",
      "No diving"
    ],
    [
      "museum",
      "No food"
    ]
  ],
  "en.m1.ut.rules/r2-01": [
    "Caution"
  ],
  "en.m1.ut.rules/r2-02": [
    "조용히 하세요"
  ],
  "en.m1.ut.rules/r2-03": [
    "brush"
  ],
  "en.m1.ut.rules/r2-04": [
    "have"
  ],
  "en.m1.ut.rules/r2-05": [
    "금지"
  ],
  "en.m1.ut.rules/r2-06": [
    "You must not eat in class."
  ],
  "en.m1.ut.rules/r2-07": [
    "고장"
  ],
  "en.m1.ut.rules/r2-08": [
    "Exit"
  ],
  "en.m1.ut.rules/r2-09": [
    [
      "No pets",
      "반려동물 금지"
    ],
    [
      "Staff Only",
      "직원 전용"
    ],
    [
      "Sold Out",
      "매진"
    ]
  ],
  "en.m1.ut.rules/r2-10": [
    "She",
    "doesn't have to",
    "wear",
    "a uniform."
  ],
  "en.m1.ut.rules/r2-11": [
    "You should go to bed early."
  ],
  "en.m1.ut.rules/r2-12": [
    "You should listen to your teacher."
  ],
  "en.m1.ut.rules/r2-13": [
    "don't have to"
  ],
  "en.m1.ut.rules/r2-14": [
    "Please line up.",
    "Please line up"
  ],
  "en.m1.ut.rules/r2-15": [
    "You must wear a mask.",
    "We have to wait here."
  ],
  "en.m1.ut.rules/r2-16": [
    "money"
  ],
  "en.m1.ut.rules/r2-17": [
    "Cooking Class Rules",
    "First, tie your hair back.",
    "Second, wash your hands."
  ],
  "en.m1.ut.rules/r2-18": [
    "My brother have to clean his room."
  ],
  "en.m1.ut.rules/r2-19": [
    "Don't shout.",
    "Don't shout",
    "Do not shout."
  ],
  "en.m1.ut.rules/r2-20": [
    "영화관에서 다른 사람을 배려하는 규칙"
  ],
  "en.m1.ut.rules/r2-21": [
    "a P.E. uniform"
  ],
  "en.m1.ut.rules/r2-22": [
    "Don't be late."
  ],
  "en.m1.ut.rules/r2-23": [
    "You must be careful.",
    "She should eat breakfast."
  ],
  "en.m1.ut.rules/r2-24": [
    "300 won"
  ],
  "en.m1.ut.rules/r2-25": [
    [
      "Dan",
      "running"
    ],
    [
      "Eve",
      "food"
    ],
    [
      "Fay",
      "phone"
    ]
  ],
  "en.m1.ut.rules/r3-01": [
    "Pull"
  ],
  "en.m1.ut.rules/r3-02": [
    "흡연 금지"
  ],
  "en.m1.ut.rules/r3-03": [
    "follow"
  ],
  "en.m1.ut.rules/r3-04": [
    "has"
  ],
  "en.m1.ut.rules/r3-05": [
    "필요 없음"
  ],
  "en.m1.ut.rules/r3-06": [
    "You should take a rest."
  ],
  "en.m1.ut.rules/r3-07": [
    "main idea"
  ],
  "en.m1.ut.rules/r3-08": [
    "Caution"
  ],
  "en.m1.ut.rules/r3-09": [
    [
      "hospital",
      "Please be quiet."
    ],
    [
      "road",
      "Stop at the red light."
    ],
    [
      "pool",
      "Take a shower first."
    ]
  ],
  "en.m1.ut.rules/r3-10": [
    "You",
    "must",
    "wash",
    "your hands."
  ],
  "en.m1.ut.rules/r3-11": [
    "You should study more."
  ],
  "en.m1.ut.rules/r3-12": [
    "They have to leave now."
  ],
  "en.m1.ut.rules/r3-13": [
    "don't have to"
  ],
  "en.m1.ut.rules/r3-14": [
    "Close the door.",
    "Close the door"
  ],
  "en.m1.ut.rules/r3-15": [
    "You should exercise.",
    "You should eat slowly."
  ],
  "en.m1.ut.rules/r3-16": [
    "take photos without flash"
  ],
  "en.m1.ut.rules/r3-17": [
    "Park Rules",
    "Put your trash in the bins.",
    "Thank you for keeping our park clean!"
  ],
  "en.m1.ut.rules/r3-18": [
    "You should goes to the dentist."
  ],
  "en.m1.ut.rules/r3-19": [
    "Don't run in the hall.",
    "Do not run in the hall."
  ],
  "en.m1.ut.rules/r3-20": [
    "지진이 났을 때 안전하게 행동하는 법"
  ],
  "en.m1.ut.rules/r3-21": [
    "play soccer"
  ],
  "en.m1.ut.rules/r3-22": [
    "Eating too much candy is not a good idea."
  ],
  "en.m1.ut.rules/r3-23": [
    "You must turn off the light.",
    "He doesn't have to work."
  ],
  "en.m1.ut.rules/r3-24": [
    "8,000 won"
  ],
  "en.m1.ut.rules/r3-25": [
    [
      "Kim",
      "Please line up"
    ],
    [
      "Lee",
      "Keep off the grass"
    ],
    [
      "Moe",
      "No pets"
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

const nodeIds = ["en.m1.rules.words", "en.m1.rules.must", "en.m1.rules.read", "en.m1.rules.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.rules");
if (!ut) throw new Error("en.m1.ut.rules 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 4단원 Rules and Manners 정답", () => {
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

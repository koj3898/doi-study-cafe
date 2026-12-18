import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 4단원 How Often? (T213) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.often.habits/c1": [
    "가끔"
  ],
  "en.e6.often.habits/c2": [
    "전혀 ~않다"
  ],
  "en.e6.often.habits/c3": [
    "always"
  ],
  "en.e6.often.habits/p1": [
    "always",
    "usually",
    "sometimes",
    "never"
  ],
  "en.e6.often.habits/p2": [
    "never"
  ],
  "en.e6.often.habits/r1": [
    "밤에 간식 먹기"
  ],
  "en.e6.often.habits/r2": [
    "I always wash my hands before meals."
  ],
  "en.e6.often.habits/r3": [
    "never"
  ],
  "en.e6.often.habits/a1": [
    "손 씻기"
  ],
  "en.e6.often.habits/a2": [
    [
      "🪥",
      "brush my teeth"
    ],
    [
      "🏃",
      "exercise"
    ],
    [
      "🍳",
      "eat breakfast"
    ]
  ],
  "en.e6.often.habits/a3": [
    "이 닦기"
  ],
  "en.e6.often.habits/a4": [
    "exercise"
  ],
  "en.e6.often.habits/a5": [
    "usually"
  ],
  "en.e6.often.habits/d1": [
    "일주일에 한 번"
  ],
  "en.e6.often.habits/d2": [
    "every day"
  ],
  "en.e6.often.habits/g1-1": [
    "대개, 보통"
  ],
  "en.e6.often.habits/g1-2": [
    "often"
  ],
  "en.e6.often.habits/g1-3": [
    [
      "7 days",
      "always"
    ],
    [
      "2 days",
      "sometimes"
    ],
    [
      "0 days",
      "never"
    ]
  ],
  "en.e6.often.habits/g2-1": [
    "read books"
  ],
  "en.e6.often.habits/g2-2": [
    "always",
    "usually"
  ],
  "en.e6.often.habits/g2-3": [
    "brush my teeth",
    "eat breakfast",
    "exercise",
    "read books"
  ],
  "en.e6.often.habits/g3-1": [
    "sometimes"
  ],
  "en.e6.often.habits/g3-2": [
    "always"
  ],
  "en.e6.often.habits/g3-3": [
    "I",
    "usually",
    "go to bed",
    "at ten."
  ],
  "en.e6.often.often/c1": [
    "I read books twice a week."
  ],
  "en.e6.often.often/c2": [
    "일주일에 한 번"
  ],
  "en.e6.often.often/c3": [
    "often"
  ],
  "en.e6.often.often/p1": [
    "I usually walk to school."
  ],
  "en.e6.often.often/p2": [
    [
      "He is ___ late.",
      "is 뒤"
    ],
    [
      "She ___ reads books.",
      "reads 앞"
    ]
  ],
  "en.e6.often.often/r1": [
    "일주일에 세 번"
  ],
  "en.e6.often.often/r2": [
    "대개 늦잠을 자고, 아침에 자주 피곤해한다."
  ],
  "en.e6.often.often/r3": [
    "Mina: He usually sleeps late. He is often tired in the morning."
  ],
  "en.e6.often.often/a1": [
    "피아노 치기"
  ],
  "en.e6.often.often/a2": [
    "gets"
  ],
  "en.e6.often.often/a3": [
    "He exercises three times a week."
  ],
  "en.e6.often.often/a4": [
    "I",
    "am",
    "always",
    "happy."
  ],
  "en.e6.often.often/a5": [
    "I sometimes eat fast food."
  ],
  "en.e6.often.often/d1": [
    "나는 사탕을 거의 안 먹어."
  ],
  "en.e6.often.often/d2": [
    "sometimes"
  ],
  "en.e6.often.often/g1-1": [
    "My dad is always busy."
  ],
  "en.e6.often.often/g1-2": [
    "brushes"
  ],
  "en.e6.often.often/g1-3": [
    [
      "How often do you swim?",
      "Once a week."
    ],
    [
      "Do you like swimming?",
      "Yes, I do."
    ],
    [
      "When do you swim?",
      "On Saturdays."
    ]
  ],
  "en.e6.often.often/g2-1": [
    "소년은 일주일에 두 번 축구를 하고, 늘 일찍 잔다."
  ],
  "en.e6.often.often/g2-2": [
    "She often reads comics.",
    "We are usually busy."
  ],
  "en.e6.often.often/g2-3": [
    "A: How often do you read books?",
    "B: I read books every day.",
    "A: Wow! What do you read?",
    "B: I usually read comics."
  ],
  "en.e6.often.often/g3-1": [
    "I swim three times a week."
  ],
  "en.e6.often.often/g3-2": [
    "often"
  ],
  "en.e6.often.often/g3-3": [
    "My brother",
    "is",
    "sometimes",
    "late."
  ],
  "en.e6.often.write/c1": [
    "But"
  ],
  "en.e6.often.write/c2": [
    "밤늦게 게임하기"
  ],
  "en.e6.often.write/c3": [
    "earlier"
  ],
  "en.e6.often.write/p1": [
    "I always brush my teeth after meals.",
    "I usually exercise after school."
  ],
  "en.e6.often.write/p2": [
    "I sometimes read books."
  ],
  "en.e6.often.write/r1": [
    "운동하기"
  ],
  "en.e6.often.write/r2": [
    "I will go to bed earlier from now on."
  ],
  "en.e6.often.write/r3": [
    "meals"
  ],
  "en.e6.often.write/a1": [
    "I have some good habits.",
    "I always wash my hands.",
    "But I never drink enough water.",
    "I will drink more water."
  ],
  "en.e6.often.write/a2": [
    "I never eat fast food."
  ],
  "en.e6.often.write/a3": [
    "I usually eat breakfast."
  ],
  "en.e6.often.write/a4": [
    "I will exercise more often."
  ],
  "en.e6.often.write/a5": [
    [
      "좋은 습관",
      "I always eat vegetables."
    ],
    [
      "고칠 습관",
      "But I often sleep late."
    ],
    [
      "다짐",
      "I will get up early."
    ]
  ],
  "en.e6.often.write/d1": [
    "매달 책 두 권을 읽을 거야."
  ],
  "en.e6.often.write/d2": [
    "I will exercise three times a week."
  ],
  "en.e6.often.write/g1-1": [
    "usually"
  ],
  "en.e6.often.write/g1-2": [
    "But"
  ],
  "en.e6.often.write/g1-3": [
    [
      "7 days",
      "I always do it."
    ],
    [
      "3 days",
      "I often do it."
    ],
    [
      "0 days",
      "I never do it."
    ]
  ],
  "en.e6.often.write/g2-1": [
    "늘 물을 많이 마시고, 가끔 늦잠을 잔다."
  ],
  "en.e6.often.write/g2-2": [
    "I never exercise.",
    "I always read books."
  ],
  "en.e6.often.write/g2-3": [
    "I will",
    "eat more vegetables",
    "from now on."
  ],
  "en.e6.often.write/g3-1": [
    "I will eat breakfast every day."
  ],
  "en.e6.often.write/g3-2": [
    "twice",
    "two times"
  ],
  "en.e6.often.write/g3-3": [
    "I",
    "usually",
    "do my homework",
    "after school."
  ],
  "en.e6.often.write/g4-1": [
    "밤늦게 게임하기"
  ],
  "en.e6.often.write/g4-2": [
    "I jump always rope.",
    "But I am late often."
  ],
  "en.e6.often.write/g4-3": [
    [
      "Ada",
      "every day"
    ],
    [
      "Ben",
      "three times a week"
    ],
    [
      "Cy",
      "once a week"
    ]
  ],
  "en.e6.often.theme/c1": [
    "아침에 시간이 없어서"
  ],
  "en.e6.often.theme/c2": [
    "milk"
  ],
  "en.e6.often.theme/p1": [
    [
      "energy",
      "힘, 에너지"
    ],
    [
      "without",
      "~없이"
    ],
    [
      "skip",
      "거르다"
    ]
  ],
  "en.e6.often.theme/p2": [
    "아침밥은 뇌에 힘을 준다."
  ],
  "en.e6.often.theme/r1": [
    "가끔 아침을 걸러도 괜찮다."
  ],
  "en.e6.often.theme/r2": [
    "It helps us study well in class."
  ],
  "en.e6.ut.often/r1-01": [
    "늘"
  ],
  "en.e6.ut.often/r1-02": [
    "자주"
  ],
  "en.e6.ut.often/r1-03": [
    "brush my teeth"
  ],
  "en.e6.ut.often/r1-04": [
    "sometimes"
  ],
  "en.e6.ut.often/r1-05": [
    "How often do you exercise?"
  ],
  "en.e6.ut.often/r1-06": [
    "I read books every day."
  ],
  "en.e6.ut.often/r1-07": [
    "I always walk to school."
  ],
  "en.e6.ut.often/r1-08": [
    "breakfast"
  ],
  "en.e6.ut.often/r1-09": [
    [
      "always",
      "100%"
    ],
    [
      "sometimes",
      "40%"
    ],
    [
      "never",
      "0%"
    ]
  ],
  "en.e6.ut.often/r1-10": [
    "I",
    "am",
    "sometimes",
    "late."
  ],
  "en.e6.ut.often/r1-11": [
    "일주일에 두 번"
  ],
  "en.e6.ut.often/r1-12": [
    "She often plays the piano."
  ],
  "en.e6.ut.often/r1-13": [
    "게임하기"
  ],
  "en.e6.ut.often/r1-14": [
    "gets"
  ],
  "en.e6.ut.often/r1-15": [
    "I usually eat rice.",
    "She is always kind."
  ],
  "en.e6.ut.often/r1-16": [
    "3일"
  ],
  "en.e6.ut.often/r1-17": [
    "맞다"
  ],
  "en.e6.ut.often/r1-18": [
    "A: How often do you exercise?",
    "B: Three times a week.",
    "A: That's great!"
  ],
  "en.e6.ut.often/r1-19": [
    "Yes, I swim."
  ],
  "en.e6.ut.often/r1-20": [
    "밤늦게 게임하기"
  ],
  "en.e6.ut.often/r1-21": [
    "60분"
  ],
  "en.e6.ut.often/r1-22": [
    "소녀는 늘 아침을 먹고, 가끔 우유를 마신다."
  ],
  "en.e6.ut.often/r1-23": [
    "Jihu always brushes his teeth.",
    "Jihu usually eats breakfast."
  ],
  "en.e6.ut.often/r1-24": [
    "2개"
  ],
  "en.e6.ut.often/r1-25": [
    [
      "Eva",
      "every day"
    ],
    [
      "Gil",
      "twice a week"
    ],
    [
      "Fox",
      "once a week"
    ]
  ],
  "en.e6.ut.often/r2-01": [
    "전혀 ~않다"
  ],
  "en.e6.ut.often/r2-02": [
    "대개, 보통"
  ],
  "en.e6.ut.often/r2-03": [
    "exercise"
  ],
  "en.e6.ut.often/r2-04": [
    "often"
  ],
  "en.e6.ut.often/r2-05": [
    "I eat fruit every day."
  ],
  "en.e6.ut.often/r2-06": [
    "Once a week."
  ],
  "en.e6.ut.often/r2-07": [
    "often"
  ],
  "en.e6.ut.often/r2-08": [
    "often"
  ],
  "en.e6.ut.often/r2-09": [
    [
      "🧼",
      "wash my hands"
    ],
    [
      "📚",
      "read books"
    ],
    [
      "🛏️",
      "go to bed early"
    ]
  ],
  "en.e6.ut.often/r2-10": [
    "She",
    "always",
    "washes her hands."
  ],
  "en.e6.ut.often/r2-11": [
    "걸어서 학교 가기"
  ],
  "en.e6.ut.often/r2-12": [
    "We are never late."
  ],
  "en.e6.ut.often/r2-13": [
    "일주일에 세 번"
  ],
  "en.e6.ut.often/r2-14": [
    "plays"
  ],
  "en.e6.ut.often/r2-15": [
    "She always walk to school.",
    "I play sometimes games."
  ],
  "en.e6.ut.often/r2-16": [
    "5일"
  ],
  "en.e6.ut.often/r2-17": [
    "틀리다"
  ],
  "en.e6.ut.often/r2-18": [
    "I always drink milk.",
    "But I often eat too much candy.",
    "I will eat more fruit."
  ],
  "en.e6.ut.often/r2-19": [
    "She exercise every day."
  ],
  "en.e6.ut.often/r2-20": [
    "밥 먹은 뒤 이 닦기"
  ],
  "en.e6.ut.often/r2-21": [
    "21번"
  ],
  "en.e6.ut.often/r2-22": [
    "소년은 대개 10시에 자지만 가끔 늦게 잔다."
  ],
  "en.e6.ut.often/r2-23": [
    "I always brush my teeth after meals.",
    "I usually exercise after school.",
    "But I sometimes play games too late at night."
  ],
  "en.e6.ut.often/r2-24": [
    "never: 패스트푸드, sometimes: 책 읽기"
  ],
  "en.e6.ut.often/r2-25": [
    [
      "Hoa",
      "never"
    ],
    [
      "Ian",
      "often"
    ],
    [
      "Jay",
      "sometimes"
    ]
  ],
  "en.e6.ut.often/r3-01": [
    "대개"
  ],
  "en.e6.ut.often/r3-02": [
    "가끔"
  ],
  "en.e6.ut.often/r3-03": [
    "wash my hands"
  ],
  "en.e6.ut.often/r3-04": [
    "never"
  ],
  "en.e6.ut.often/r3-05": [
    "I sometimes watch TV."
  ],
  "en.e6.ut.often/r3-06": [
    "Twice a week."
  ],
  "en.e6.ut.often/r3-07": [
    "I never drink soda."
  ],
  "en.e6.ut.often/r3-08": [
    "habit"
  ],
  "en.e6.ut.often/r3-09": [
    [
      "7 days",
      "always"
    ],
    [
      "5 days",
      "usually"
    ],
    [
      "1 day",
      "sometimes"
    ]
  ],
  "en.e6.ut.often/r3-10": [
    "I",
    "often",
    "go",
    "to the park."
  ],
  "en.e6.ut.often/r3-11": [
    "밥 먹기 전에 손 씻기"
  ],
  "en.e6.ut.often/r3-12": [
    "My mom usually cooks dinner."
  ],
  "en.e6.ut.often/r3-13": [
    "일주일에 한 번"
  ],
  "en.e6.ut.often/r3-14": [
    "always"
  ],
  "en.e6.ut.often/r3-15": [
    "once a week",
    "twice a week"
  ],
  "en.e6.ut.often/r3-16": [
    "1일"
  ],
  "en.e6.ut.often/r3-17": [
    "맞다"
  ],
  "en.e6.ut.often/r3-18": [
    "A: Do you like fast food?",
    "B: No, I don't.",
    "A: How often do you eat it?",
    "B: I never eat it."
  ],
  "en.e6.ut.often/r3-19": [
    "I often am tired in the morning."
  ],
  "en.e6.ut.often/r3-20": [
    "이제부터 더 일찍 자기"
  ],
  "en.e6.ut.often/r3-21": [
    "8번"
  ],
  "en.e6.ut.often/r3-22": [
    "언니는 날마다 운동하고, 늘 일찍 일어난다."
  ],
  "en.e6.ut.often/r3-23": [
    "Jihu always exercises.",
    "Jihu never eats breakfast."
  ],
  "en.e6.ut.often/r3-24": [
    "4일"
  ],
  "en.e6.ut.often/r3-25": [
    [
      "Kim",
      "always"
    ],
    [
      "Lou",
      "sometimes"
    ],
    [
      "Mo",
      "never"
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

const nodeIds = ["en.e6.often.habits", "en.e6.often.often", "en.e6.often.write", "en.e6.often.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.often");
if (!ut) throw new Error("en.e6.ut.often 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 4단원 How Often? (T213) 정답", () => {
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

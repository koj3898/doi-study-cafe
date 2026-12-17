import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 1단원 What's Wrong? (T210) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.wrong.health/c1": [
    "배"
  ],
  "en.e6.wrong.health/c2": [
    "열"
  ],
  "en.e6.wrong.health/c3": [
    "toothache"
  ],
  "en.e6.wrong.health/p1": [
    [
      "head",
      "headache"
    ],
    [
      "stomach",
      "stomachache"
    ]
  ],
  "en.e6.wrong.health/p2": [
    "I have a headache."
  ],
  "en.e6.wrong.health/r1": [
    "열이 나고 목이 아팠다."
  ],
  "en.e6.wrong.health/r2": [
    "\"You have a cold,\" she said."
  ],
  "en.e6.wrong.health/r3": [
    "cold"
  ],
  "en.e6.wrong.health/a1": [
    "이"
  ],
  "en.e6.wrong.health/a2": [
    [
      "🤒",
      "fever"
    ],
    [
      "🤧",
      "cold"
    ],
    [
      "🤕",
      "headache"
    ]
  ],
  "en.e6.wrong.health/a3": [
    "이"
  ],
  "en.e6.wrong.health/a4": [
    "have"
  ],
  "en.e6.wrong.health/a5": [
    "I have a stomachache."
  ],
  "en.e6.wrong.health/d1": [
    "팔이 아파."
  ],
  "en.e6.wrong.health/d2": [
    "earache"
  ],
  "en.e6.wrong.health/g1-1": [
    "stomachache"
  ],
  "en.e6.wrong.health/g1-2": [
    "sore throat"
  ],
  "en.e6.wrong.health/g1-3": [
    [
      "runny nose",
      "콧물"
    ],
    [
      "sore throat",
      "목 아픔"
    ],
    [
      "fever",
      "열"
    ]
  ],
  "en.e6.wrong.health/g2-1": [
    "Sora"
  ],
  "en.e6.wrong.health/g2-2": [
    "I have a cold.",
    "She has a headache."
  ],
  "en.e6.wrong.health/g2-3": [
    "I had a fever.",
    "My mom said, \"You have a cold.\"",
    "I stayed home and slept."
  ],
  "en.e6.wrong.health/g3-1": [
    "a toothache"
  ],
  "en.e6.wrong.health/g3-2": [
    "headache"
  ],
  "en.e6.wrong.health/g3-3": [
    "I have",
    "a sore throat and",
    "a runny nose."
  ],
  "en.e6.wrong.should/c1": [
    "I have a fever."
  ],
  "en.e6.wrong.should/c2": [
    "You should see a dentist."
  ],
  "en.e6.wrong.should/c3": [
    "get",
    "take"
  ],
  "en.e6.wrong.should/p1": [
    "You should take some medicine."
  ],
  "en.e6.wrong.should/p2": [
    [
      "I have a toothache.",
      "You should see a dentist."
    ],
    [
      "I have a cold.",
      "You should drink warm water."
    ]
  ],
  "en.e6.wrong.should/r1": [
    "머리"
  ],
  "en.e6.wrong.should/r2": [
    "너무 늦게까지 게임하기"
  ],
  "en.e6.wrong.should/r3": [
    "Daniel: No. I played games until midnight."
  ],
  "en.e6.wrong.should/a1": [
    "약을 먹고 푹 쉬어라."
  ],
  "en.e6.wrong.should/a2": [
    "wrong"
  ],
  "en.e6.wrong.should/a3": [
    "You should lie down for a while."
  ],
  "en.e6.wrong.should/a4": [
    "You",
    "should",
    "drink",
    "warm water."
  ],
  "en.e6.wrong.should/a5": [
    "You shouldn't eat too much."
  ],
  "en.e6.wrong.should/d1": [
    "얼른 나았으면 좋겠어."
  ],
  "en.e6.wrong.should/d2": [
    "That's too bad."
  ],
  "en.e6.wrong.should/g1-1": [
    "You should drink warm tea."
  ],
  "en.e6.wrong.should/g1-2": [
    "shouldn't",
    "should not"
  ],
  "en.e6.wrong.should/g1-3": [
    [
      "I have a fever.",
      "You should go home and rest."
    ],
    [
      "I have a toothache.",
      "You shouldn't eat candy."
    ],
    [
      "My eyes hurt.",
      "You shouldn't watch TV too long."
    ]
  ],
  "en.e6.wrong.should/g2-1": [
    "여자아이는 감기에 걸렸고, 일찍 자라는 조언을 들었다."
  ],
  "en.e6.wrong.should/g2-2": [
    "You should see a doctor.",
    "You shouldn't run."
  ],
  "en.e6.wrong.should/g2-3": [
    "B: What's wrong?",
    "A: I have a toothache.",
    "B: You should see a dentist.",
    "A: Okay. Thanks."
  ],
  "en.e6.wrong.should/g3-1": [
    "You shouldn't run today."
  ],
  "en.e6.wrong.should/g3-2": [
    "wrong"
  ],
  "en.e6.wrong.should/g3-3": [
    "You",
    "shouldn't",
    "play games",
    "too long."
  ],
  "en.e6.wrong.listen/c1": [
    "콧물"
  ],
  "en.e6.wrong.listen/c2": [
    "You should ___."
  ],
  "en.e6.wrong.listen/c3": [
    "day"
  ],
  "en.e6.wrong.listen/p1": [
    "Doctor: You should take this medicine three times a day.",
    "Doctor: And you shouldn't go to school tomorrow.",
    "Doctor: No. You should drink warm water instead."
  ],
  "en.e6.wrong.listen/p2": [
    "증상"
  ],
  "en.e6.wrong.listen/r1": [
    "내일 학교에 가기"
  ],
  "en.e6.wrong.listen/r2": [
    "Yuri: I have a sore throat and a fever."
  ],
  "en.e6.wrong.listen/r3": [
    "water"
  ],
  "en.e6.wrong.listen/a1": [
    "눈을 쉬게 하기"
  ],
  "en.e6.wrong.listen/a2": [
    "Tom"
  ],
  "en.e6.wrong.listen/a3": [
    "Sora"
  ],
  "en.e6.wrong.listen/a4": [
    [
      "Mina",
      "go home and rest"
    ],
    [
      "Jun",
      "see a dentist"
    ],
    [
      "Leo",
      "lie down for a while"
    ]
  ],
  "en.e6.wrong.listen/a5": [
    "ice cream"
  ],
  "en.e6.wrong.listen/d1": [
    "하루에 두 번"
  ],
  "en.e6.wrong.listen/d2": [
    "three times a day"
  ],
  "en.e6.wrong.listen/g1-1": [
    "심한 감기"
  ],
  "en.e6.wrong.listen/g1-2": [
    "shouldn't",
    "should not"
  ],
  "en.e6.wrong.listen/g1-3": [
    [
      "I have a fever.",
      "증상"
    ],
    [
      "You should rest.",
      "조언"
    ],
    [
      "What's wrong?",
      "묻기"
    ]
  ],
  "en.e6.wrong.listen/g2-1": [
    "벤은 다리를 다쳤고, 오늘 축구를 하지 않는 게 좋다."
  ],
  "en.e6.wrong.listen/g2-2": [
    "Joe: I have a headache.",
    "Joe: And I have a runny nose."
  ],
  "en.e6.wrong.listen/g2-3": [
    "Doctor: What's wrong?",
    "Boy: I have a cough.",
    "Doctor: You should take this medicine.",
    "Boy: Thank you."
  ],
  "en.e6.wrong.listen/g3-1": [
    "3번"
  ],
  "en.e6.wrong.listen/g3-2": [
    "toothache"
  ],
  "en.e6.wrong.listen/g3-3": [
    "You should",
    "take this medicine",
    "twice a day."
  ],
  "en.e6.wrong.listen/g4-1": [
    "Mina"
  ],
  "en.e6.wrong.listen/g4-2": [
    "drink a lot of water",
    "sleep early"
  ],
  "en.e6.wrong.listen/g4-3": [
    [
      "Pam",
      "toothache"
    ],
    [
      "Rex",
      "cold"
    ],
    [
      "Sam",
      "fever"
    ]
  ],
  "en.e6.wrong.theme/c1": [
    "눈이 피곤하고 목이 아플 수 있다."
  ],
  "en.e6.wrong.theme/c2": [
    "hour"
  ],
  "en.e6.wrong.theme/p1": [
    [
      "too long",
      "너무 오래"
    ],
    [
      "less than",
      "~보다 적게"
    ],
    [
      "get tired",
      "피곤해지다"
    ]
  ],
  "en.e6.wrong.theme/p2": [
    "게임은 재미있을 수 있어."
  ],
  "en.e6.wrong.theme/r1": [
    "주말에는 두 시간도 괜찮다."
  ],
  "en.e6.wrong.theme/r2": [
    "We should also play outside and read books."
  ],
  "en.e6.ut.wrong/r1-01": [
    "머리"
  ],
  "en.e6.ut.wrong/r1-02": [
    "감기"
  ],
  "en.e6.ut.wrong/r1-03": [
    "stomachache"
  ],
  "en.e6.ut.wrong/r1-04": [
    "fever"
  ],
  "en.e6.ut.wrong/r1-05": [
    "What's wrong?"
  ],
  "en.e6.ut.wrong/r1-06": [
    "You should drink warm water."
  ],
  "en.e6.ut.wrong/r1-07": [
    "see"
  ],
  "en.e6.ut.wrong/r1-08": [
    "have"
  ],
  "en.e6.ut.wrong/r1-09": [
    [
      "🦷",
      "toothache"
    ],
    [
      "🤒",
      "fever"
    ],
    [
      "🤧",
      "cold"
    ]
  ],
  "en.e6.ut.wrong/r1-10": [
    "You",
    "should",
    "get",
    "some rest."
  ],
  "en.e6.ut.wrong/r1-11": [
    "목 아픔"
  ],
  "en.e6.ut.wrong/r1-12": [
    "You shouldn't eat too much."
  ],
  "en.e6.ut.wrong/r1-13": [
    "치과에 가기"
  ],
  "en.e6.ut.wrong/r1-14": [
    "headache"
  ],
  "en.e6.ut.wrong/r1-15": [
    "You should rest.",
    "You shouldn't run."
  ],
  "en.e6.ut.wrong/r1-16": [
    "열"
  ],
  "en.e6.ut.wrong/r1-17": [
    "Leo"
  ],
  "en.e6.ut.wrong/r1-18": [
    "B: What's wrong?",
    "A: I have a fever.",
    "B: You should take some medicine."
  ],
  "en.e6.ut.wrong/r1-19": [
    "You should drinks hot tea."
  ],
  "en.e6.ut.wrong/r1-20": [
    "따뜻한 물"
  ],
  "en.e6.ut.wrong/r1-21": [
    "6번"
  ],
  "en.e6.ut.wrong/r1-22": [
    "미아는 배가 아프고, 찬 음식을 먹지 말라는 조언을 들었다."
  ],
  "en.e6.ut.wrong/r1-23": [
    "take this medicine",
    "drink warm water"
  ],
  "en.e6.ut.wrong/r1-24": [
    "2명"
  ],
  "en.e6.ut.wrong/r1-25": [
    [
      "Ava",
      "headache"
    ],
    [
      "Bill",
      "cold"
    ],
    [
      "Cole",
      "toothache"
    ]
  ],
  "en.e6.ut.wrong/r2-01": [
    "이"
  ],
  "en.e6.ut.wrong/r2-02": [
    "목 아픔"
  ],
  "en.e6.ut.wrong/r2-03": [
    "cold"
  ],
  "en.e6.ut.wrong/r2-04": [
    "stomachache",
    "stomach ache"
  ],
  "en.e6.ut.wrong/r2-05": [
    "I have a runny nose."
  ],
  "en.e6.ut.wrong/r2-06": [
    "You should see a dentist."
  ],
  "en.e6.ut.wrong/r2-07": [
    "shouldn't"
  ],
  "en.e6.ut.wrong/r2-08": [
    "wrong"
  ],
  "en.e6.ut.wrong/r2-09": [
    [
      "tooth",
      "toothache"
    ],
    [
      "head",
      "headache"
    ],
    [
      "stomach",
      "stomachache"
    ]
  ],
  "en.e6.ut.wrong/r2-10": [
    "You",
    "shouldn't",
    "eat",
    "cold food."
  ],
  "en.e6.ut.wrong/r2-11": [
    "열과 콧물"
  ],
  "en.e6.ut.wrong/r2-12": [
    "I have a stomachache."
  ],
  "en.e6.ut.wrong/r2-13": [
    "휴대전화 쓰기"
  ],
  "en.e6.ut.wrong/r2-14": [
    "runny"
  ],
  "en.e6.ut.wrong/r2-15": [
    "I have a cold.",
    "My leg hurts."
  ],
  "en.e6.ut.wrong/r2-16": [
    "see a dentist"
  ],
  "en.e6.ut.wrong/r2-17": [
    "Mina"
  ],
  "en.e6.ut.wrong/r2-18": [
    "B: What's wrong?",
    "A: I have a bad cold.",
    "B: That's too bad. You should go home.",
    "A: Thanks."
  ],
  "en.e6.ut.wrong/r2-19": [
    "I am a headache."
  ],
  "en.e6.ut.wrong/r2-20": [
    "목 아픔과 열"
  ],
  "en.e6.ut.wrong/r2-21": [
    "7시간"
  ],
  "en.e6.ut.wrong/r2-22": [
    "하루에 두 번"
  ],
  "en.e6.ut.wrong/r2-23": [
    "wear a coat",
    "drink warm milk"
  ],
  "en.e6.ut.wrong/r2-24": [
    "1개"
  ],
  "en.e6.ut.wrong/r2-25": [
    [
      "Dora",
      "see a dentist"
    ],
    [
      "Eli",
      "go to bed early"
    ],
    [
      "Fin",
      "drink warm water"
    ]
  ],
  "en.e6.ut.wrong/r3-01": [
    "목"
  ],
  "en.e6.ut.wrong/r3-02": [
    "콧물"
  ],
  "en.e6.ut.wrong/r3-03": [
    "toothache"
  ],
  "en.e6.ut.wrong/r3-04": [
    "cold"
  ],
  "en.e6.ut.wrong/r3-05": [
    "You should go home and rest."
  ],
  "en.e6.ut.wrong/r3-06": [
    "I have a stomachache."
  ],
  "en.e6.ut.wrong/r3-07": [
    "go"
  ],
  "en.e6.ut.wrong/r3-08": [
    "should"
  ],
  "en.e6.ut.wrong/r3-09": [
    [
      "I have a toothache.",
      "You should see a dentist."
    ],
    [
      "I have a fever.",
      "You should rest."
    ],
    [
      "My eyes hurt.",
      "You shouldn't watch TV."
    ]
  ],
  "en.e6.ut.wrong/r3-10": [
    "I have",
    "a fever and",
    "a sore throat."
  ],
  "en.e6.ut.wrong/r3-11": [
    "따뜻한 물 마시기"
  ],
  "en.e6.ut.wrong/r3-12": [
    "You should see a doctor."
  ],
  "en.e6.ut.wrong/r3-13": [
    "Lily"
  ],
  "en.e6.ut.wrong/r3-14": [
    "earache"
  ],
  "en.e6.ut.wrong/r3-15": [
    "I have a fever.",
    "You shouldn't eat candy."
  ],
  "en.e6.ut.wrong/r3-16": [
    "감기"
  ],
  "en.e6.ut.wrong/r3-17": [
    "Jun"
  ],
  "en.e6.ut.wrong/r3-18": [
    "A: What's wrong?",
    "B: My stomach hurts.",
    "A: You shouldn't eat too fast."
  ],
  "en.e6.ut.wrong/r3-19": [
    "You should eat more candy."
  ],
  "en.e6.ut.wrong/r3-20": [
    "심한 감기"
  ],
  "en.e6.ut.wrong/r3-21": [
    "2시간"
  ],
  "en.e6.ut.wrong/r3-22": [
    "케이트는 기침을 하고, 따뜻한 차를 마시라는 조언을 들었다."
  ],
  "en.e6.ut.wrong/r3-23": [
    "go to school tomorrow",
    "eat ice cream"
  ],
  "en.e6.ut.wrong/r3-24": [
    "3명"
  ],
  "en.e6.ut.wrong/r3-25": [
    [
      "Gina",
      "leg"
    ],
    [
      "Hal",
      "hand"
    ],
    [
      "Ivy",
      "arm"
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

const nodeIds = ["en.e6.wrong.health", "en.e6.wrong.should", "en.e6.wrong.listen", "en.e6.wrong.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.wrong");
if (!ut) throw new Error("en.e6.ut.wrong 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 1단원 What's Wrong? (T210) 정답", () => {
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

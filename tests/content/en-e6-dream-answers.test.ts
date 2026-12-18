import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 3단원 What Do You Want to Be? (T212) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.dream.jobs/c1": [
    "조종사"
  ],
  "en.e6.dream.jobs/c2": [
    "수의사"
  ],
  "en.e6.dream.jobs/c3": [
    "singer"
  ],
  "en.e6.dream.jobs/p1": [
    [
      "teach",
      "teacher"
    ],
    [
      "sing",
      "singer"
    ]
  ],
  "en.e6.dream.jobs/p2": [
    "-neer"
  ],
  "en.e6.dream.jobs/r1": [
    "다리를 만드는 기술자"
  ],
  "en.e6.dream.jobs/r2": [
    "My mom is a doctor. She helps sick people."
  ],
  "en.e6.dream.jobs/r3": [
    "chef",
    "cook"
  ],
  "en.e6.dream.jobs/a1": [
    "과학자"
  ],
  "en.e6.dream.jobs/a2": [
    [
      "🚒",
      "firefighter"
    ],
    [
      "✈️",
      "pilot"
    ],
    [
      "🎤",
      "singer"
    ]
  ],
  "en.e6.dream.jobs/a3": [
    "vet"
  ],
  "en.e6.dream.jobs/a4": [
    "firefighter"
  ],
  "en.e6.dream.jobs/a5": [
    "DOC-tor"
  ],
  "en.e6.dream.jobs/d1": [
    "우주 비행사"
  ],
  "en.e6.dream.jobs/d2": [
    "game designer"
  ],
  "en.e6.dream.jobs/g1-1": [
    "chef"
  ],
  "en.e6.dream.jobs/g1-2": [
    "scientist"
  ],
  "en.e6.dream.jobs/g1-3": [
    [
      "vet",
      "helps sick animals"
    ],
    [
      "firefighter",
      "puts out fires"
    ],
    [
      "chef",
      "cooks food"
    ]
  ],
  "en.e6.dream.jobs/g2-1": [
    "Ho"
  ],
  "en.e6.dream.jobs/g2-2": [
    "engineer",
    "volunteer"
  ],
  "en.e6.dream.jobs/g2-3": [
    "My mom is a doctor.",
    "My dad is an engineer.",
    "My uncle is a chef."
  ],
  "en.e6.dream.jobs/g3-1": [
    "a firefighter"
  ],
  "en.e6.dream.jobs/g3-2": [
    "vet"
  ],
  "en.e6.dream.jobs/g3-3": [
    "My aunt",
    "is",
    "a pilot."
  ],
  "en.e6.dream.want/c1": [
    "I want to be a chef."
  ],
  "en.e6.dream.want/c2": [
    "과학자"
  ],
  "en.e6.dream.want/c3": [
    "an"
  ],
  "en.e6.dream.want/p1": [
    "I want to be a doctor."
  ],
  "en.e6.dream.want/p2": [
    [
      "engineer",
      "an"
    ],
    [
      "pilot",
      "a"
    ]
  ],
  "en.e6.dream.want/r1": [
    "기술자"
  ],
  "en.e6.dream.want/r2": [
    "친구 돕는 것을 좋아해서"
  ],
  "en.e6.dream.want/r3": [
    "Jiwoo: Because I like making robots."
  ],
  "en.e6.dream.want/a1": [
    "소방관"
  ],
  "en.e6.dream.want/a2": [
    "be"
  ],
  "en.e6.dream.want/a3": [
    "He wants to be a pilot."
  ],
  "en.e6.dream.want/a4": [
    "I want",
    "to be",
    "a vet."
  ],
  "en.e6.dream.want/a5": [
    "I want to be an artist."
  ],
  "en.e6.dream.want/d1": [
    "요리사가 되고 싶어서 요리를 연습할 거야."
  ],
  "en.e6.dream.want/d2": [
    "So I will read many science books."
  ],
  "en.e6.dream.want/g1-1": [
    "She wants to be an actor."
  ],
  "en.e6.dream.want/g1-2": [
    "wants"
  ],
  "en.e6.dream.want/g1-3": [
    [
      "What do you want to be?",
      "I want to be a vet."
    ],
    [
      "Why?",
      "Because I love animals."
    ],
    [
      "What will you do?",
      "I will help sick dogs."
    ]
  ],
  "en.e6.dream.want/g2-1": [
    "리나는 요리사가 되고 싶고, 톰은 축구 선수가 되고 싶다."
  ],
  "en.e6.dream.want/g2-2": [
    "I want to be a pilot.",
    "He wants to be an engineer."
  ],
  "en.e6.dream.want/g2-3": [
    "A: What do you want to be?",
    "B: I want to be an astronaut.",
    "A: Why?",
    "B: Because I like space."
  ],
  "en.e6.dream.want/g3-1": [
    "I want to be an artist."
  ],
  "en.e6.dream.want/g3-2": [
    "want"
  ],
  "en.e6.dream.want/g3-3": [
    "She",
    "wants",
    "to be",
    "a scientist."
  ],
  "en.e6.dream.talk/c1": [
    "Because"
  ],
  "en.e6.dream.talk/c2": [
    "과학을 열심히 공부하고 동물 보호소에서 봉사한다."
  ],
  "en.e6.dream.talk/c3": [
    "listening"
  ],
  "en.e6.dream.talk/p1": [
    "Because I love animals, and I want to help sick pets."
  ],
  "en.e6.dream.talk/p2": [
    "Because I want to fly around the world."
  ],
  "en.e6.dream.talk/r1": [
    "동물을 사랑하고 아픈 반려동물을 돕고 싶어서"
  ],
  "en.e6.dream.talk/r2": [
    "To be a vet, I will study science hard.",
    "I will also volunteer at an animal shelter."
  ],
  "en.e6.dream.talk/r3": [
    "volunteer"
  ],
  "en.e6.dream.talk/a1": [
    "날마다 노래 연습하기"
  ],
  "en.e6.dream.talk/a2": [
    [
      "Yuna",
      "I like experiments."
    ],
    [
      "Ho",
      "I love cooking."
    ],
    [
      "Mia",
      "I love animals."
    ]
  ],
  "en.e6.dream.talk/a3": [
    "Dan wants to be a pilot because he wants to fly around the world."
  ],
  "en.e6.dream.talk/a4": [
    "Hello, I'm Rina.",
    "I want to be an engineer.",
    "Because I like building things.",
    "Thank you for listening!"
  ],
  "en.e6.dream.talk/a5": [
    "요리사"
  ],
  "en.e6.dream.talk/d1": [
    "나는 그처럼 되고 싶어."
  ],
  "en.e6.dream.talk/d2": [
    "닮고 싶은 사람"
  ],
  "en.e6.dream.talk/g1-1": [
    "들어 준 것에 고마움을 말한다."
  ],
  "en.e6.dream.talk/g1-2": [
    "future"
  ],
  "en.e6.dream.talk/g1-3": [
    [
      "chef",
      "I will practice cooking."
    ],
    [
      "pilot",
      "I will study English hard."
    ],
    [
      "scientist",
      "I will do many experiments."
    ]
  ],
  "en.e6.dream.talk/g2-1": [
    "민호는 소방관이 되고 싶고, 날마다 운동할 것이다."
  ],
  "en.e6.dream.talk/g2-2": [
    "I want to be a pilot because I like cooking.",
    "I want to be a chef because I love math."
  ],
  "en.e6.dream.talk/g2-3": [
    "I will",
    "exercise every day",
    "to be strong."
  ],
  "en.e6.dream.talk/g3-1": [
    "an astronaut, I will study science."
  ],
  "en.e6.dream.talk/g3-2": [
    "Because"
  ],
  "en.e6.dream.talk/g3-3": [
    "To be",
    "a vet,",
    "I will study science."
  ],
  "en.e6.dream.talk/g4-1": [
    "Mia"
  ],
  "en.e6.dream.talk/g4-2": [
    "Thank you for listening!"
  ],
  "en.e6.dream.talk/g4-3": [
    [
      "Ari",
      "chef"
    ],
    [
      "Bo",
      "vet"
    ],
    [
      "Cy",
      "pilot"
    ]
  ],
  "en.e6.dream.theme/c1": [
    "가로등에 불을 켰다."
  ],
  "en.e6.dream.theme/c2": [
    "disappear"
  ],
  "en.e6.dream.theme/p1": [
    [
      "disappear",
      "사라지다"
    ],
    [
      "over time",
      "시간이 지나며"
    ],
    [
      "grow up",
      "자라다"
    ]
  ],
  "en.e6.dream.theme/p2": [
    "드론 조종사와 로봇 기술자"
  ],
  "en.e6.dream.theme/r1": [
    "로봇은 사람처럼 아이들의 마음을 이해하지 못해서"
  ],
  "en.e6.dream.theme/r2": [
    "We will need people who make and fix them."
  ],
  "en.e6.ut.dream/r1-01": [
    "의사"
  ],
  "en.e6.ut.dream/r1-02": [
    "요리사"
  ],
  "en.e6.ut.dream/r1-03": [
    "teacher"
  ],
  "en.e6.ut.dream/r1-04": [
    "pilot"
  ],
  "en.e6.ut.dream/r1-05": [
    "What do you want to be?"
  ],
  "en.e6.ut.dream/r1-06": [
    "I want to be a singer."
  ],
  "en.e6.ut.dream/r1-07": [
    "an"
  ],
  "en.e6.ut.dream/r1-08": [
    "be"
  ],
  "en.e6.ut.dream/r1-09": [
    [
      "👨‍🍳",
      "chef"
    ],
    [
      "🐶",
      "vet"
    ],
    [
      "🚒",
      "firefighter"
    ]
  ],
  "en.e6.ut.dream/r1-10": [
    "I want",
    "to be",
    "a scientist."
  ],
  "en.e6.ut.dream/r1-11": [
    "선생님"
  ],
  "en.e6.ut.dream/r1-12": [
    "He wants to be a pilot."
  ],
  "en.e6.ut.dream/r1-13": [
    "-neer"
  ],
  "en.e6.ut.dream/r1-14": [
    "vet"
  ],
  "en.e6.ut.dream/r1-15": [
    "an engineer",
    "a doctor"
  ],
  "en.e6.ut.dream/r1-16": [
    "scientist"
  ],
  "en.e6.ut.dream/r1-17": [
    "Ho"
  ],
  "en.e6.ut.dream/r1-18": [
    "A: What do you want to be?",
    "B: I want to be a vet.",
    "A: Why?",
    "B: Because I love animals."
  ],
  "en.e6.ut.dream/r1-19": [
    "I want be a chef."
  ],
  "en.e6.ut.dream/r1-20": [
    "수의사"
  ],
  "en.e6.ut.dream/r1-21": [
    "25살"
  ],
  "en.e6.ut.dream/r1-22": [
    "꿈은 조종사, 할 일은 영어 공부"
  ],
  "en.e6.ut.dream/r1-23": [
    "I want to be a chef because I love cooking.",
    "I want to be a vet because I love animals."
  ],
  "en.e6.ut.dream/r1-24": [
    "2명"
  ],
  "en.e6.ut.dream/r1-25": [
    [
      "Lee",
      "firefighter"
    ],
    [
      "Max",
      "teacher"
    ],
    [
      "Nia",
      "singer"
    ]
  ],
  "en.e6.ut.dream/r2-01": [
    "소방관"
  ],
  "en.e6.ut.dream/r2-02": [
    "기술자"
  ],
  "en.e6.ut.dream/r2-03": [
    "scientist"
  ],
  "en.e6.ut.dream/r2-04": [
    "chef",
    "cook"
  ],
  "en.e6.ut.dream/r2-05": [
    "I want to be a pilot."
  ],
  "en.e6.ut.dream/r2-06": [
    "Because I love music."
  ],
  "en.e6.ut.dream/r2-07": [
    "wants"
  ],
  "en.e6.ut.dream/r2-08": [
    "an"
  ],
  "en.e6.ut.dream/r2-09": [
    [
      "doctor",
      "helps sick people"
    ],
    [
      "teacher",
      "teaches students"
    ],
    [
      "pilot",
      "flies airplanes"
    ]
  ],
  "en.e6.ut.dream/r2-10": [
    "What",
    "do you",
    "want",
    "to be?"
  ],
  "en.e6.ut.dream/r2-11": [
    "로봇 만드는 것을 좋아해서"
  ],
  "en.e6.ut.dream/r2-12": [
    "I want to be an astronaut."
  ],
  "en.e6.ut.dream/r2-13": [
    "PI-"
  ],
  "en.e6.ut.dream/r2-14": [
    "firefighter"
  ],
  "en.e6.ut.dream/r2-15": [
    "I want to be a chef.",
    "She wants to be an engineer."
  ],
  "en.e6.ut.dream/r2-16": [
    "세계를 날아다니고 싶어서"
  ],
  "en.e6.ut.dream/r2-17": [
    "Mia"
  ],
  "en.e6.ut.dream/r2-18": [
    "Hi, I'm Sora.",
    "I want to be a dancer.",
    "I will practice every day.",
    "Thank you for listening!"
  ],
  "en.e6.ut.dream/r2-19": [
    "She want to be a nurse."
  ],
  "en.e6.ut.dream/r2-20": [
    "동물 보호소"
  ],
  "en.e6.ut.dream/r2-21": [
    "0명"
  ],
  "en.e6.ut.dream/r2-22": [
    "꿈은 과학자, 까닭은 별을 좋아해서"
  ],
  "en.e6.ut.dream/r2-23": [
    "I want to be a vet in the future.",
    "Because I love animals, and I want to help sick pets."
  ],
  "en.e6.ut.dream/r2-24": [
    "까닭이 꿈보다 먼저 나왔다."
  ],
  "en.e6.ut.dream/r2-25": [
    [
      "Ella",
      "astronaut"
    ],
    [
      "Finn",
      "doctor"
    ],
    [
      "Gia",
      "chef"
    ]
  ],
  "en.e6.ut.dream/r3-01": [
    "과학자"
  ],
  "en.e6.ut.dream/r3-02": [
    "소방관"
  ],
  "en.e6.ut.dream/r3-03": [
    "singer"
  ],
  "en.e6.ut.dream/r3-04": [
    "doctor"
  ],
  "en.e6.ut.dream/r3-05": [
    "Because I love animals."
  ],
  "en.e6.ut.dream/r3-06": [
    "I want to be an engineer."
  ],
  "en.e6.ut.dream/r3-07": [
    "be"
  ],
  "en.e6.ut.dream/r3-08": [
    "wants"
  ],
  "en.e6.ut.dream/r3-09": [
    [
      "singer",
      "practice singing"
    ],
    [
      "vet",
      "study animals"
    ],
    [
      "pilot",
      "learn about airplanes"
    ]
  ],
  "en.e6.ut.dream/r3-10": [
    "She",
    "wants",
    "to be",
    "an engineer."
  ],
  "en.e6.ut.dream/r3-11": [
    "수의사"
  ],
  "en.e6.ut.dream/r3-12": [
    "I want to be a teacher."
  ],
  "en.e6.ut.dream/r3-13": [
    "TEACH-"
  ],
  "en.e6.ut.dream/r3-14": [
    "artist"
  ],
  "en.e6.ut.dream/r3-15": [
    "She want to be a chef.",
    "I want to be a engineer."
  ],
  "en.e6.ut.dream/r3-16": [
    "scientist"
  ],
  "en.e6.ut.dream/r3-17": [
    "Dan"
  ],
  "en.e6.ut.dream/r3-18": [
    "A: What do you want to be?",
    "B: I want to be a chef.",
    "A: What will you do?",
    "B: I will practice cooking."
  ],
  "en.e6.ut.dream/r3-19": [
    "둘 다 바르다."
  ],
  "en.e6.ut.dream/r3-20": [
    "과학"
  ],
  "en.e6.ut.dream/r3-21": [
    "12명"
  ],
  "en.e6.ut.dream/r3-22": [
    "꿈은 소방관, 날마다 운동할 것이다."
  ],
  "en.e6.ut.dream/r3-23": [
    "I will practice cooking.",
    "I will learn to dance."
  ],
  "en.e6.ut.dream/r3-24": [
    "다섯 부분"
  ],
  "en.e6.ut.dream/r3-25": [
    [
      "Hal",
      "pilot"
    ],
    [
      "Ivy",
      "singer"
    ],
    [
      "Jo",
      "doctor"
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

const nodeIds = ["en.e6.dream.jobs", "en.e6.dream.want", "en.e6.dream.talk", "en.e6.dream.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.dream");
if (!ut) throw new Error("en.e6.ut.dream 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 3단원 What Do You Want to Be? (T212) 정답", () => {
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

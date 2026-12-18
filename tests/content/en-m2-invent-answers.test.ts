import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 2단원 Inventions 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T227
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.invent.words/c1": [
    "invention"
  ],
  "en.m2.invent.words/c2": [
    "개선하다"
  ],
  "en.m2.invent.words/c3": [
    "Finally"
  ],
  "en.m2.invent.words/p1": [
    [
      "inventor",
      "발명가"
    ],
    [
      "invention",
      "발명품"
    ],
    [
      "invent",
      "발명하다"
    ]
  ],
  "en.m2.invent.words/p2": [
    "invention"
  ],
  "en.m2.invent.words/r1": [
    "정사각형 종이를 준비한다"
  ],
  "en.m2.invent.words/r2": [
    "Then, fold the corners down to the middle."
  ],
  "en.m2.invent.words/r3": [
    "test"
  ],
  "en.m2.invent.words/a1": [
    "made a model"
  ],
  "en.m2.invent.words/a2": [
    [
      "material",
      "재료"
    ],
    [
      "solve",
      "해결하다"
    ],
    [
      "model",
      "모형"
    ]
  ],
  "en.m2.invent.words/a3": [
    "an inventor"
  ],
  "en.m2.invent.words/a4": [
    "tested"
  ],
  "en.m2.invent.words/a5": [
    "Next"
  ],
  "en.m2.invent.words/d1": [
    "우연히"
  ],
  "en.m2.invent.words/d2": [
    "patent"
  ],
  "en.m2.invent.words/g1-1": [
    "inventor – invention"
  ],
  "en.m2.invent.words/g1-2": [
    "materials"
  ],
  "en.m2.invent.words/g1-3": [
    "First, find a problem.",
    "Next, draw a design.",
    "Then, make a model and test it.",
    "Finally, sell it."
  ],
  "en.m2.invent.words/g2-1": [
    "It was too heavy."
  ],
  "en.m2.invent.words/g2-2": [
    "First",
    "After that",
    "Finally"
  ],
  "en.m2.invent.words/g2-3": [
    "문제를 해결할 방법을 찾았다"
  ],
  "en.m2.invent.words/g3-1": [
    "그녀는 모형을 세 번 개선했다."
  ],
  "en.m2.invent.words/g3-2": [
    "produces"
  ],
  "en.m2.invent.words/g3-3": [
    "Inventors",
    "solve problems",
    "with new ideas."
  ],
  "en.m2.invent.passive/c1": [
    "was"
  ],
  "en.m2.invent.passive/c2": [
    "made"
  ],
  "en.m2.invent.passive/c3": [
    "by"
  ],
  "en.m2.invent.passive/p1": [
    "This game",
    "is loved",
    "by many people."
  ],
  "en.m2.invent.passive/p2": [
    "The room was cleaned by Jisu."
  ],
  "en.m2.invent.passive/r1": [
    "약 일주일"
  ],
  "en.m2.invent.passive/r2": [
    "Finally, sugar and milk are added, and the chocolate is shaped into bars."
  ],
  "en.m2.invent.passive/r3": [
    "beans",
    "cacao beans"
  ],
  "en.m2.invent.passive/a1": [
    "This book",
    "is read",
    "in many countries."
  ],
  "en.m2.invent.passive/a2": [
    "my uncle"
  ],
  "en.m2.invent.passive/a3": [
    "were"
  ],
  "en.m2.invent.passive/a4": [
    "sent"
  ],
  "en.m2.invent.passive/a5": [
    "The window was broken by the ball."
  ],
  "en.m2.invent.passive/d1": [
    "from"
  ],
  "en.m2.invent.passive/d2": [
    "of"
  ],
  "en.m2.invent.passive/g1-1": [
    "Science is taught by Mr. Kim."
  ],
  "en.m2.invent.passive/g1-2": [
    "were"
  ],
  "en.m2.invent.passive/g1-3": [
    "The cake was eaten by the kids.",
    "These pictures were drawn by Leo."
  ],
  "en.m2.invent.passive/g2-1": [
    "It was built 100 years ago."
  ],
  "en.m2.invent.passive/g2-2": [
    [
      "Ana wrote the poem.",
      "The poem was written by Ana."
    ],
    [
      "Ana writes poems.",
      "Poems are written by Ana."
    ],
    [
      "Ana will write a poem.",
      "A poem will be written by Ana."
    ]
  ],
  "en.m2.invent.passive/g2-3": [
    "개"
  ],
  "en.m2.invent.passive/g3-1": [
    "Korean is spoke in Korea."
  ],
  "en.m2.invent.passive/g3-2": [
    "was fixed"
  ],
  "en.m2.invent.passive/g3-3": [
    "Paper",
    "was invented",
    "in China."
  ],
  "en.m2.invent.read/c1": [
    "비가 많이 왔다"
  ],
  "en.m2.invent.read/c2": [
    "As a result"
  ],
  "en.m2.invent.read/c3": [
    "because"
  ],
  "en.m2.invent.read/p1": [
    [
      "The battery was dead,",
      "so the phone didn't work."
    ],
    [
      "My phone didn't work because",
      "the battery was dead."
    ],
    [
      "I couldn't call you because of",
      "the dead battery."
    ]
  ],
  "en.m2.invent.read/p2": [
    "because of"
  ],
  "en.m2.invent.read/r1": [
    "창문이 없어서"
  ],
  "en.m2.invent.read/r2": [
    "Then, it was put into a hole in the roof."
  ],
  "en.m2.invent.read/r3": [
    "bleach"
  ],
  "en.m2.invent.read/a1": [
    "Fill a bottle with water.",
    "Put the bottle into the roof.",
    "The room becomes bright."
  ],
  "en.m2.invent.read/a2": [
    "Her old bag was too small."
  ],
  "en.m2.invent.read/a3": [
    "다리가 폐쇄되었다"
  ],
  "en.m2.invent.read/a4": [
    "Then"
  ],
  "en.m2.invent.read/a5": [
    "First → Then → Finally"
  ],
  "en.m2.invent.read/d1": [
    "병 전등"
  ],
  "en.m2.invent.read/d2": [
    "해결책"
  ],
  "en.m2.invent.read/g1-1": [
    "원인: 풀이 약했다 / 결과: 모형이 부서졌다"
  ],
  "en.m2.invent.read/g1-2": [
    "because"
  ],
  "en.m2.invent.read/g1-3": [
    "People often forgot their umbrellas.",
    "So an umbrella that beeps was invented.",
    "As a result, nobody forgot their umbrella again."
  ],
  "en.m2.invent.read/g2-1": [
    "a cup that keeps drinks warm"
  ],
  "en.m2.invent.read/g2-2": [
    "The road was icy.",
    "because people were in danger."
  ],
  "en.m2.invent.read/g2-3": [
    "시간 순서에 따른 변화"
  ],
  "en.m2.invent.read/g3-1": [
    "딸기를 씻는다"
  ],
  "en.m2.invent.read/g3-2": [
    "result"
  ],
  "en.m2.invent.read/g3-3": [
    "It rained,",
    "so the picnic",
    "was canceled."
  ],
  "en.m2.invent.read/g4-1": [
    "150 minutes"
  ],
  "en.m2.invent.read/g4-2": [
    "The idea came.",
    "The design was drawn.",
    "The model was made.",
    "The model was tested.",
    "It was sold."
  ],
  "en.m2.invent.read/g4-3": [
    [
      "chair",
      "wood"
    ],
    [
      "lamp",
      "metal"
    ],
    [
      "vase",
      "glass"
    ]
  ],
  "en.m2.invent.theme/c1": [
    "날마다 장보기"
  ],
  "en.m2.invent.theme/c2": [
    "online"
  ],
  "en.m2.invent.theme/p1": [
    [
      "connect",
      "연결하다"
    ],
    [
      "fresh",
      "신선한"
    ],
    [
      "go bad",
      "상하다"
    ]
  ],
  "en.m2.invent.theme/p2": [
    "그것이 없으면 음식이 빨리 상할 것이다."
  ],
  "en.m2.invent.theme/r1": [
    "인터넷"
  ],
  "en.m2.invent.theme/r2": [
    "Without it, food would go bad quickly, and many people would get sick."
  ],
  "en.m2.ut.invent/r1-01": [
    "inventor"
  ],
  "en.m2.ut.invent/r1-02": [
    "재료"
  ],
  "en.m2.ut.invent/r1-03": [
    "was"
  ],
  "en.m2.ut.invent/r1-04": [
    "baked"
  ],
  "en.m2.ut.invent/r1-05": [
    "천천히 걸었다"
  ],
  "en.m2.ut.invent/r1-06": [
    "Eat the sandwich."
  ],
  "en.m2.ut.invent/r1-07": [
    "Because"
  ],
  "en.m2.ut.invent/r1-08": [
    "invention"
  ],
  "en.m2.ut.invent/r1-09": [
    [
      "design",
      "설계"
    ],
    [
      "test",
      "시험하다"
    ],
    [
      "improve",
      "개선하다"
    ]
  ],
  "en.m2.ut.invent/r1-10": [
    "This picture",
    "was painted",
    "by Picasso."
  ],
  "en.m2.ut.invent/r1-11": [
    "my grandma"
  ],
  "en.m2.ut.invent/r1-12": [
    "The windows are cleaned every Friday."
  ],
  "en.m2.ut.invent/r1-13": [
    "because of"
  ],
  "en.m2.ut.invent/r1-14": [
    "My dog was bitten by a bee."
  ],
  "en.m2.ut.invent/r1-15": [
    "The dishes were washed.",
    "The book was written in 1990."
  ],
  "en.m2.ut.invent/r1-16": [
    "She made it lighter."
  ],
  "en.m2.ut.invent/r1-17": [
    "First, boil the water.",
    "Then, add the tea leaves.",
    "Finally, pour it into cups."
  ],
  "en.m2.ut.invent/r1-18": [
    "The letters was delivered yesterday."
  ],
  "en.m2.ut.invent/r1-19": [
    "was drawn"
  ],
  "en.m2.ut.invent/r1-20": [
    "기계가 너무 시끄러웠다"
  ],
  "en.m2.ut.invent/r1-21": [
    "problem → model → test"
  ],
  "en.m2.ut.invent/r1-22": [
    "Wood is used to make paper."
  ],
  "en.m2.ut.invent/r1-23": [
    "Because it was cold,",
    "The bus was late,"
  ],
  "en.m2.ut.invent/r1-24": [
    "10:00"
  ],
  "en.m2.ut.invent/r1-25": [
    [
      "Ari",
      "lamp"
    ],
    [
      "Ben",
      "kite"
    ],
    [
      "Cal",
      "robot"
    ]
  ],
  "en.m2.ut.invent/r2-01": [
    "improve"
  ],
  "en.m2.ut.invent/r2-02": [
    "모형"
  ],
  "en.m2.ut.invent/r2-03": [
    "are"
  ],
  "en.m2.ut.invent/r2-04": [
    "found"
  ],
  "en.m2.ut.invent/r2-05": [
    "배가 고팠다"
  ],
  "en.m2.ut.invent/r2-06": [
    "Wash your hands."
  ],
  "en.m2.ut.invent/r2-07": [
    "발명가"
  ],
  "en.m2.ut.invent/r2-08": [
    "solve"
  ],
  "en.m2.ut.invent/r2-09": [
    [
      "Tom broke the cup.",
      "The cup was broken by Tom."
    ],
    [
      "Tom breaks cups.",
      "Cups are broken by Tom."
    ],
    [
      "Tom will break the cup.",
      "The cup will be broken by Tom."
    ]
  ],
  "en.m2.ut.invent/r2-10": [
    "English",
    "is used",
    "all over the world."
  ],
  "en.m2.ut.invent/r2-11": [
    "a famous band"
  ],
  "en.m2.ut.invent/r2-12": [
    "The car was stolen last night."
  ],
  "en.m2.ut.invent/r2-13": [
    "because"
  ],
  "en.m2.ut.invent/r2-14": [
    "The cookies were eaten by the kids."
  ],
  "en.m2.ut.invent/r2-15": [
    "so",
    "as a result"
  ],
  "en.m2.ut.invent/r2-16": [
    "It waters plants."
  ],
  "en.m2.ut.invent/r2-17": [
    "First, put soil in a pot.",
    "Then, plant the seeds.",
    "Finally, water them every day."
  ],
  "en.m2.ut.invent/r2-18": [
    "This bridge was build in 2010."
  ],
  "en.m2.ut.invent/r2-19": [
    "were written"
  ],
  "en.m2.ut.invent/r2-20": [
    "새들이 집을 잃었다"
  ],
  "en.m2.ut.invent/r2-21": [
    "It was invented by a student."
  ],
  "en.m2.ut.invent/r2-22": [
    "Jiho walked the dog."
  ],
  "en.m2.ut.invent/r2-23": [
    "The room is cleaned every day.",
    "Rice is grown in Asia."
  ],
  "en.m2.ut.invent/r2-24": [
    "240"
  ],
  "en.m2.ut.invent/r2-25": [
    [
      "Dan",
      "boat"
    ],
    [
      "Eva",
      "car"
    ],
    [
      "Fin",
      "drone"
    ]
  ],
  "en.m2.ut.invent/r3-01": [
    "design"
  ],
  "en.m2.ut.invent/r3-02": [
    "해결하다"
  ],
  "en.m2.ut.invent/r3-03": [
    "was"
  ],
  "en.m2.ut.invent/r3-04": [
    "opened"
  ],
  "en.m2.ut.invent/r3-05": [
    "잠을 잘 수 없었다"
  ],
  "en.m2.ut.invent/r3-06": [
    "Fold the paper."
  ],
  "en.m2.ut.invent/r3-07": [
    "마지막으로"
  ],
  "en.m2.ut.invent/r3-08": [
    "improved"
  ],
  "en.m2.ut.invent/r3-09": [
    [
      "invent",
      "inventor"
    ],
    [
      "produce",
      "product"
    ],
    [
      "design",
      "designer"
    ]
  ],
  "en.m2.ut.invent/r3-10": [
    "The box",
    "was sent",
    "by mail."
  ],
  "en.m2.ut.invent/r3-11": [
    "local people"
  ],
  "en.m2.ut.invent/r3-12": [
    "Many movies are made in this city."
  ],
  "en.m2.ut.invent/r3-13": [
    "because of"
  ],
  "en.m2.ut.invent/r3-14": [
    "The window was broken by a ball."
  ],
  "en.m2.ut.invent/r3-15": [
    "The tree was planted in 2020.",
    "The lights were turned off."
  ],
  "en.m2.ut.invent/r3-16": [
    "Her old umbrella broke in the wind."
  ],
  "en.m2.ut.invent/r3-17": [
    "First, put eggs and milk in a bowl.",
    "Then, mix them well.",
    "Finally, cook it in a pan."
  ],
  "en.m2.ut.invent/r3-18": [
    "It were eaten by everyone."
  ],
  "en.m2.ut.invent/r3-19": [
    "were planted"
  ],
  "en.m2.ut.invent/r3-20": [
    "마을에 깨끗한 물이 없었다"
  ],
  "en.m2.ut.invent/r3-21": [
    "old bottles"
  ],
  "en.m2.ut.invent/r3-22": [
    "Jun wrote the letter."
  ],
  "en.m2.ut.invent/r3-23": [
    "so the roads were closed.",
    "I was tired"
  ],
  "en.m2.ut.invent/r3-24": [
    "5:10 p.m."
  ],
  "en.m2.ut.invent/r3-25": [
    [
      "cup",
      "clay"
    ],
    [
      "box",
      "paper"
    ],
    [
      "window",
      "glass"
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

const nodeIds = ["en.m2.invent.words", "en.m2.invent.passive", "en.m2.invent.read", "en.m2.invent.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.invent");
if (!ut) throw new Error("en.m2.ut.invent 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 2단원 Inventions 정답", () => {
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

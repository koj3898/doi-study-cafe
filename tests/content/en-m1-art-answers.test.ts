import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 7단원 Art Around Us 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T224
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.art.words/c1": [
    "peaceful"
  ],
  "en.m1.art.words/c2": [
    "알록달록한"
  ],
  "en.m1.art.words/c3": [
    "excited"
  ],
  "en.m1.art.words/p1": [
    [
      "The book was boring.",
      "그 책은 지루했다."
    ],
    [
      "I was bored.",
      "나는 지루함을 느꼈다."
    ],
    [
      "The book was surprising.",
      "그 책은 놀라웠다."
    ]
  ],
  "en.m1.art.words/p2": [
    "surprising"
  ],
  "en.m1.art.words/r1": [
    "밤하늘"
  ],
  "en.m1.art.words/r2": [
    "The third one is a peaceful painting of water lilies."
  ],
  "en.m1.art.words/r3": [
    "bright"
  ],
  "en.m1.art.words/a1": [
    "bored"
  ],
  "en.m1.art.words/a2": [
    [
      "lively",
      "생기 있는"
    ],
    [
      "strange",
      "이상한"
    ],
    [
      "calm",
      "차분한"
    ]
  ],
  "en.m1.art.words/a3": [
    "I am interested in drawing."
  ],
  "en.m1.art.words/a4": [
    "exciting"
  ],
  "en.m1.art.words/a5": [
    "peaceful"
  ],
  "en.m1.art.words/d1": [
    "portrait"
  ],
  "en.m1.art.words/d2": [
    "풍경화"
  ],
  "en.m1.art.words/g1-1": [
    "amazing – amazed"
  ],
  "en.m1.art.words/g1-2": [
    "tired"
  ],
  "en.m1.art.words/g1-3": [
    [
      "a quiet lake at sunset",
      "peaceful"
    ],
    [
      "a busy street festival",
      "lively"
    ],
    [
      "a monster with three eyes",
      "strange"
    ]
  ],
  "en.m1.art.words/g2-1": [
    "the sculpture of a horse"
  ],
  "en.m1.art.words/g2-2": [
    "I was surprised.",
    "She felt bored."
  ],
  "en.m1.art.words/g2-3": [
    "The painting",
    "was",
    "really",
    "amazing."
  ],
  "en.m1.art.words/g3-1": [
    "조금 무서웠다"
  ],
  "en.m1.art.words/g3-2": [
    "interesting"
  ],
  "en.m1.art.words/g3-3": [
    "I was",
    "moved",
    "by the song."
  ],
  "en.m1.art.looks/c1": [
    "sweet"
  ],
  "en.m1.art.looks/c2": [
    "like"
  ],
  "en.m1.art.looks/c3": [
    "tastes"
  ],
  "en.m1.art.looks/p1": [
    [
      "Drawing is fun.",
      "그리는 것은 재미있다."
    ],
    [
      "I enjoy drawing.",
      "나는 그리는 것을 즐긴다."
    ],
    [
      "I'm good at drawing.",
      "나는 그리기를 잘한다."
    ]
  ],
  "en.m1.art.looks/p2": [
    "We enjoyed singing together."
  ],
  "en.m1.art.looks/r1": [
    "꽃"
  ],
  "en.m1.art.looks/r2": [
    "Making things with my hands is really fun."
  ],
  "en.m1.art.looks/r3": [
    "soft"
  ],
  "en.m1.art.looks/a1": [
    "This flower",
    "smells",
    "good."
  ],
  "en.m1.art.looks/a2": [
    "taking photos"
  ],
  "en.m1.art.looks/a3": [
    "You look happy today."
  ],
  "en.m1.art.looks/a4": [
    "painting"
  ],
  "en.m1.art.looks/a5": [
    "like"
  ],
  "en.m1.art.looks/d1": [
    "내 취미는 우표를 모으는 것이다."
  ],
  "en.m1.art.looks/d2": [
    "making"
  ],
  "en.m1.art.looks/g1-1": [
    "warm"
  ],
  "en.m1.art.looks/g1-2": [
    "I am good at drawing.",
    "I'm good at drawing."
  ],
  "en.m1.art.looks/g1-3": [
    "It sounds great.",
    "It looks like a cat."
  ],
  "en.m1.art.looks/g2-1": [
    "painting outside"
  ],
  "en.m1.art.looks/g2-2": [
    "Singing",
    "makes me",
    "happy."
  ],
  "en.m1.art.looks/g2-3": [
    "tastes great"
  ],
  "en.m1.art.looks/g3-1": [
    "The music sounds peacefully."
  ],
  "en.m1.art.looks/g3-2": [
    "like"
  ],
  "en.m1.art.looks/g3-3": [
    "I finished",
    "drawing",
    "the picture."
  ],
  "en.m1.art.review/c1": [
    "작품 소개"
  ],
  "en.m1.art.review/c2": [
    "추천하다"
  ],
  "en.m1.art.review/c3": [
    "because"
  ],
  "en.m1.art.review/p1": [
    [
      "작품 소개",
      "I saw 'The Blue House' at the city museum."
    ],
    [
      "느낌과 까닭",
      "I felt calm because of the blue colors."
    ],
    [
      "추천",
      "You should see it, too!"
    ]
  ],
  "en.m1.art.review/p2": [
    "the colors were bright and warm"
  ],
  "en.m1.art.review/r1": [
    "연을 날리고 있다"
  ],
  "en.m1.art.review/r2": [
    "I felt happy and lively because the colors were so bright."
  ],
  "en.m1.art.review/r3": [
    "art center"
  ],
  "en.m1.art.review/a1": [
    "I saw 'Snow Tiger' at the museum.",
    "It shows a big tiger in the snow.",
    "I felt excited because the tiger looked strong.",
    "You should see it!"
  ],
  "en.m1.art.review/a2": [
    "because it shows her hometown"
  ],
  "en.m1.art.review/a3": [
    "I think everyone who loves animals will enjoy it."
  ],
  "en.m1.art.review/a4": [
    "powerful"
  ],
  "en.m1.art.review/a5": [
    "느낌과 까닭"
  ],
  "en.m1.art.review/d1": [
    "이상함 → 흥미로움"
  ],
  "en.m1.art.review/d2": [
    "나는 그것이 흥미롭다고 느꼈다."
  ],
  "en.m1.art.review/g1-1": [
    "슬펐던 까닭"
  ],
  "en.m1.art.review/g1-2": [
    "recommend"
  ],
  "en.m1.art.review/g1-3": [
    "The lake was quiet and blue.",
    "Soft light was on the water."
  ],
  "en.m1.art.review/g2-1": [
    "people who like music"
  ],
  "en.m1.art.review/g2-2": [
    [
      "I felt scared",
      "because the colors were dark"
    ],
    [
      "I felt happy",
      "because everyone was smiling"
    ],
    [
      "I felt calm",
      "because the sea was quiet"
    ]
  ],
  "en.m1.art.review/g2-3": [
    "버려진 물건도 예술이 될 수 있다."
  ],
  "en.m1.art.review/g3-1": [
    "I felt lonely because there was only one person on the empty bus."
  ],
  "en.m1.art.review/g3-2": [
    "found"
  ],
  "en.m1.art.review/g3-3": [
    "I",
    "recommend",
    "this painting to you."
  ],
  "en.m1.art.review/g4-1": [
    "Ana and Cai"
  ],
  "en.m1.art.review/g4-2": [
    "Many people are buying fruit.",
    "There is a yellow umbrella in the middle."
  ],
  "en.m1.art.review/g4-3": [
    [
      "Dia",
      "mask"
    ],
    [
      "Eun",
      "poster"
    ],
    [
      "Fay",
      "vase"
    ]
  ],
  "en.m1.art.theme/c1": [
    "특별한 벽"
  ],
  "en.m1.art.theme/c2": [
    "damage"
  ],
  "en.m1.art.theme/p1": [
    [
      "owner",
      "주인"
    ],
    [
      "damage",
      "피해"
    ],
    [
      "agree",
      "동의하다"
    ]
  ],
  "en.m1.art.theme/p2": [
    "예술은 누구에게도 피해를 주면 안 된다."
  ],
  "en.m1.art.theme/r1": [
    "그래피티는 예술이다."
  ],
  "en.m1.art.theme/r2": [
    "Painting on other people's walls is wrong."
  ],
  "en.m1.ut.art/r1-01": [
    "colorful"
  ],
  "en.m1.ut.art/r1-02": [
    "이상한"
  ],
  "en.m1.ut.art/r1-03": [
    "good"
  ],
  "en.m1.ut.art/r1-04": [
    "listening"
  ],
  "en.m1.ut.art/r1-05": [
    "bored"
  ],
  "en.m1.ut.art/r1-06": [
    "drawing cartoons"
  ],
  "en.m1.ut.art/r1-07": [
    "because"
  ],
  "en.m1.ut.art/r1-08": [
    "like"
  ],
  "en.m1.ut.art/r1-09": [
    [
      "smell",
      "냄새가 나다"
    ],
    [
      "taste",
      "맛이 나다"
    ],
    [
      "sound",
      "~하게 들리다"
    ]
  ],
  "en.m1.ut.art/r1-10": [
    "She",
    "is good at",
    "singing."
  ],
  "en.m1.ut.art/r1-11": [
    "excited"
  ],
  "en.m1.ut.art/r1-12": [
    "This sofa feels comfortable."
  ],
  "en.m1.ut.art/r1-13": [
    "interesting – interested"
  ],
  "en.m1.ut.art/r1-14": [
    "She finished cleaning her room."
  ],
  "en.m1.ut.art/r1-15": [
    "The cake tastes sweet.",
    "Drawing is my hobby."
  ],
  "en.m1.ut.art/r1-16": [
    "because it shows his grandma smiling"
  ],
  "en.m1.ut.art/r1-17": [
    "I saw 'Spring Garden' at the gallery.",
    "I felt happy because of the pink flowers.",
    "I recommend it to my family."
  ],
  "en.m1.ut.art/r1-18": [
    "The song sounds sadly."
  ],
  "en.m1.ut.art/r1-19": [
    "I am interested in art.",
    "I'm interested in art."
  ],
  "en.m1.ut.art/r1-20": [
    "큰 파도와 검은 하늘"
  ],
  "en.m1.ut.art/r1-21": [
    "painting a mural"
  ],
  "en.m1.ut.art/r1-22": [
    "Making things with clay is fun for me."
  ],
  "en.m1.ut.art/r1-23": [
    "We were tired.",
    "I felt surprised."
  ],
  "en.m1.ut.art/r1-24": [
    "Room 2"
  ],
  "en.m1.ut.art/r1-25": [
    [
      "Gil",
      "drawing"
    ],
    [
      "Hye",
      "dancing"
    ],
    [
      "Ivo",
      "singing"
    ]
  ],
  "en.m1.ut.art/r2-01": [
    "lively"
  ],
  "en.m1.ut.art/r2-02": [
    "차분한"
  ],
  "en.m1.ut.art/r2-03": [
    "great"
  ],
  "en.m1.ut.art/r2-04": [
    "taking"
  ],
  "en.m1.ut.art/r2-05": [
    "amazing"
  ],
  "en.m1.ut.art/r2-06": [
    "playing the drums"
  ],
  "en.m1.ut.art/r2-07": [
    "추천"
  ],
  "en.m1.ut.art/r2-08": [
    "feels"
  ],
  "en.m1.ut.art/r2-09": [
    [
      "It looks old.",
      "낡아 보인다."
    ],
    [
      "It looks like a boat.",
      "배처럼 보인다."
    ],
    [
      "It sounds old.",
      "오래된 것처럼 들린다."
    ]
  ],
  "en.m1.ut.art/r2-10": [
    "Reading books",
    "is",
    "fun."
  ],
  "en.m1.ut.art/r2-11": [
    "tired"
  ],
  "en.m1.ut.art/r2-12": [
    "The flowers smell sweet."
  ],
  "en.m1.ut.art/r2-13": [
    "surprising – surprised"
  ],
  "en.m1.ut.art/r2-14": [
    "We enjoyed playing outside."
  ],
  "en.m1.ut.art/r2-15": [
    "She looks tired.",
    "Dancing makes me happy.",
    "This sounds like fun."
  ],
  "en.m1.ut.art/r2-16": [
    "people who love animals"
  ],
  "en.m1.ut.art/r2-17": [
    "I saw 'Morning Lake' at the museum.",
    "It shows a quiet lake in the morning.",
    "I felt peaceful."
  ],
  "en.m1.ut.art/r2-18": [
    "My brother enjoys to draw robots."
  ],
  "en.m1.ut.art/r2-19": [
    "tired"
  ],
  "en.m1.ut.art/r2-20": [
    "소년과 개가 함께 행복해 보여서"
  ],
  "en.m1.ut.art/r2-21": [
    "strange → interesting"
  ],
  "en.m1.ut.art/r2-22": [
    "I like taking photos the most."
  ],
  "en.m1.ut.art/r2-23": [
    "It tastes salty.",
    "It looks like a star."
  ],
  "en.m1.ut.art/r2-24": [
    "Monday and Friday"
  ],
  "en.m1.ut.art/r2-25": [
    [
      "vase",
      "Room C"
    ],
    [
      "mask",
      "Room B"
    ],
    [
      "painting",
      "Room A"
    ]
  ],
  "en.m1.ut.art/r3-01": [
    "amazing"
  ],
  "en.m1.ut.art/r3-02": [
    "밝은"
  ],
  "en.m1.ut.art/r3-03": [
    "sour"
  ],
  "en.m1.ut.art/r3-04": [
    "doing"
  ],
  "en.m1.ut.art/r3-05": [
    "scared"
  ],
  "en.m1.ut.art/r3-06": [
    "making videos"
  ],
  "en.m1.ut.art/r3-07": [
    "작품 제목과 본 곳"
  ],
  "en.m1.ut.art/r3-08": [
    "like"
  ],
  "en.m1.ut.art/r3-09": [
    [
      "portrait",
      "초상화"
    ],
    [
      "sculpture",
      "조각"
    ],
    [
      "landscape",
      "풍경화"
    ]
  ],
  "en.m1.ut.art/r3-10": [
    "He",
    "enjoys",
    "drawing cartoons."
  ],
  "en.m1.ut.art/r3-11": [
    "surprised"
  ],
  "en.m1.ut.art/r3-12": [
    "The baby looks sleepy."
  ],
  "en.m1.ut.art/r3-13": [
    "exciting – excited"
  ],
  "en.m1.ut.art/r3-14": [
    "He is good at swimming.",
    "He's good at swimming."
  ],
  "en.m1.ut.art/r3-15": [
    "Singing is fun.",
    "I enjoy painting."
  ],
  "en.m1.ut.art/r3-16": [
    "because the girl in it was alone in the rain"
  ],
  "en.m1.ut.art/r3-17": [
    "It shows two cats sleeping in the sun.",
    "I felt relaxed because they looked so warm.",
    "You should see it!"
  ],
  "en.m1.ut.art/r3-18": [
    "This blanket feels warmly."
  ],
  "en.m1.ut.art/r3-19": [
    "The movie was boring."
  ],
  "en.m1.ut.art/r3-20": [
    "도시가 더 푸르러 보여서"
  ],
  "en.m1.ut.art/r3-21": [
    "take a pottery class"
  ],
  "en.m1.ut.art/r3-22": [
    "I thought the book was boring."
  ],
  "en.m1.ut.art/r3-23": [
    "Swimming is good exercise.",
    "We finished painting the wall."
  ],
  "en.m1.ut.art/r3-24": [
    "$2"
  ],
  "en.m1.ut.art/r3-25": [
    [
      "Jo",
      "excited"
    ],
    [
      "Kai",
      "bored"
    ],
    [
      "Lia",
      "scared"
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

const nodeIds = ["en.m1.art.words", "en.m1.art.looks", "en.m1.art.review", "en.m1.art.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.art");
if (!ut) throw new Error("en.m1.ut.art 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 7단원 Art Around Us 정답", () => {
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

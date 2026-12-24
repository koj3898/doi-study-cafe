import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 2단원 Art Speaks (T287) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.art.words/c1": [
    "초상화"
  ],
  "en.h2.art.words/c2": [
    "걸작"
  ],
  "en.h2.art.words/c3": [
    "landscape",
    "landscape painting"
  ],
  "en.h2.art.words/p1": [
    "symbolize"
  ],
  "en.h2.art.words/p2": [
    [
      "interpret",
      "interpretation"
    ],
    [
      "exhibit",
      "exhibition"
    ],
    [
      "critic",
      "criticism"
    ]
  ],
  "en.h2.art.words/r1": [
    "어촌을 그린 작은 그림"
  ],
  "en.h2.art.words/r2": [
    "Its strong contrast between dark boats and a bright sky catches every visitor's eye."
  ],
  "en.h2.art.words/r3": [
    "exhibition",
    "show",
    "exhibit"
  ],
  "en.h2.art.words/a1": [
    "sculpture"
  ],
  "en.h2.art.words/a2": [
    [
      "brushstroke",
      "붓 자국"
    ],
    [
      "contrast",
      "대비"
    ],
    [
      "interpret",
      "해석하다"
    ]
  ],
  "en.h2.art.words/a3": [
    "그 비평가는 전시회에 대해 긴 비평을 썼다."
  ],
  "en.h2.art.words/a4": [
    "interpretation",
    "reading"
  ],
  "en.h2.art.words/a5": [
    "바다를 그린 풍경화"
  ],
  "en.h2.art.words/d1": [
    "그림 뒤쪽에 작은 교회가 보인다."
  ],
  "en.h2.art.words/d2": [
    "전하다"
  ],
  "en.h2.art.words/g1-1": [
    "portrait, sculpture"
  ],
  "en.h2.art.words/g1-2": [
    "symbolizes",
    "represents",
    "stands for"
  ],
  "en.h2.art.words/g1-3": [
    [
      "symbol",
      "symbolic"
    ],
    [
      "critic",
      "critical"
    ],
    [
      "art",
      "artistic"
    ]
  ],
  "en.h2.art.words/g2-1": [
    "작품을 손으로 만지는 것"
  ],
  "en.h2.art.words/g2-2": [
    "She is a famous art critic.",
    "His interpretation was clear."
  ],
  "en.h2.art.words/g2-3": [
    "The exhibition",
    "runs until",
    "next month."
  ],
  "en.h2.art.words/g3-1": [
    "어두운 배와 밝은 하늘이 강하게 대비되어서"
  ],
  "en.h2.art.words/g3-2": [
    "glance",
    "sight"
  ],
  "en.h2.art.words/g3-3": [
    "The dark colors",
    "convey",
    "sadness."
  ],
  "en.h2.art.itwas/c1": [
    "그 색"
  ],
  "en.h2.art.itwas/c2": [
    "who"
  ],
  "en.h2.art.itwas/c3": [
    "작년 여름"
  ],
  "en.h2.art.itwas/p1": [
    "What"
  ],
  "en.h2.art.itwas/p2": [
    [
      "What we need is patience.",
      "우리에게 필요한 것은 인내다."
    ],
    [
      "It was Jisu who won the prize.",
      "상을 받은 사람은 바로 지수였다."
    ],
    [
      "What surprised me was the size.",
      "나를 놀라게 한 것은 크기였다."
    ]
  ],
  "en.h2.art.itwas/r1": [
    "세 가지"
  ],
  "en.h2.art.itwas/r2": [
    "It was Ms. Han, our art teacher, who told us that the painter had used only three colors."
  ],
  "en.h2.art.itwas/r3": [
    "What"
  ],
  "en.h2.art.itwas/a1": [
    "우리에게 필요한 것은 더 큰 붓이다"
  ],
  "en.h2.art.itwas/a2": [
    "that"
  ],
  "en.h2.art.itwas/a3": [
    "It was my brother that broke the vase."
  ],
  "en.h2.art.itwas/a4": [
    "makes"
  ],
  "en.h2.art.itwas/a5": [
    "It was",
    "she",
    "who made the sculpture."
  ],
  "en.h2.art.itwas/d1": [
    "관람이 끝날 무렵이 되어서야 가장 좋아하는 그림을 찾았다."
  ],
  "en.h2.art.itwas/d2": [
    "that"
  ],
  "en.h2.art.itwas/g1-1": [
    "It was yesterday that Jun drew this picture."
  ],
  "en.h2.art.itwas/g1-2": [
    "What"
  ],
  "en.h2.art.itwas/g1-3": [
    [
      "It was Mia who called.",
      "강조 구문"
    ],
    [
      "It is hard to paint water.",
      "가주어 + to부정사"
    ],
    [
      "What she said is true.",
      "what 명사절 주어"
    ]
  ],
  "en.h2.art.itwas/g2-1": [
    "커다란 하늘색 조각"
  ],
  "en.h2.art.itwas/g2-2": [
    "What surprised me was the soft light on his face.",
    "What I learned that day is that simple things can be beautiful."
  ],
  "en.h2.art.itwas/g2-3": [
    "What",
    "we need",
    "is a quiet room."
  ],
  "en.h2.art.itwas/g3-1": [
    "세 가지 색만 쓴 그림이 아름다웠기 때문에"
  ],
  "en.h2.art.itwas/g3-2": [
    "who",
    "that"
  ],
  "en.h2.art.itwas/g3-3": [
    "It was",
    "the red umbrella",
    "that caught my eye."
  ],
  "en.h2.art.read/c1": [
    "At first glance, Seo Yuna's painting The Empty Chair looks simple: a wooden chair stands in a sunny kitchen."
  ],
  "en.h2.art.read/c2": [
    "사람이 없다는 느낌이 어떤 얼굴보다 강하게 전해진다"
  ],
  "en.h2.art.read/c3": [
    "short",
    "summary",
    "conclusion",
    "brief"
  ],
  "en.h2.art.read/p1": [
    [
      "At first glance, it looks simple.",
      "첫인상"
    ],
    [
      "A cup of tea is still steaming.",
      "근거"
    ],
    [
      "In short, the chair speaks louder.",
      "정리"
    ]
  ],
  "en.h2.art.read/p2": [
    "The Empty Chair is powerful because it shows signs of a person without showing the person."
  ],
  "en.h2.art.read/r1": [
    "김이 나는 찻잔과 안경"
  ],
  "en.h2.art.read/r2": [
    "What makes this painting powerful is what it leaves out."
  ],
  "en.h2.art.read/r3": [
    "notice",
    "see",
    "find"
  ],
  "en.h2.art.read/a1": [
    "그 사진은 단순하지만 깊은 외로움을 보여 준다"
  ],
  "en.h2.art.read/a2": [
    "차에서 아직 김이 난다"
  ],
  "en.h2.art.read/a3": [
    "At first glance, the painting looks simple.",
    "A cup of tea sits on the table, still steaming.",
    "In short, the empty chair speaks louder than any face could."
  ],
  "en.h2.art.read/a4": [
    "out"
  ],
  "en.h2.art.read/a5": [
    "단순해 보인다는 첫인상을 뒤집으며 자세히 보게 한다"
  ],
  "en.h2.art.read/d1": [
    "작품을 좋게 본다"
  ],
  "en.h2.art.read/d2": [
    "작품을 나쁘게 본다"
  ],
  "en.h2.art.read/g1-1": [
    "그림은 보여 주지 않는 것 때문에 힘이 있다"
  ],
  "en.h2.art.read/g1-2": [
    "ordinary",
    "plain",
    "simple",
    "normal"
  ],
  "en.h2.art.read/g1-3": [
    [
      "At first glance",
      "첫인상 말하기"
    ],
    [
      "However",
      "생각 뒤집기"
    ],
    [
      "In short",
      "정리하기"
    ]
  ],
  "en.h2.art.read/g2-1": [
    "깨진 돌로 희망을 보여 주어서"
  ],
  "en.h2.art.read/g2-2": [
    "At first glance, Seo Yuna's painting The Empty Chair looks simple: a wooden chair stands in a sunny kitchen.",
    "A cup of tea sits on the table, still steaming, and a pair of glasses lies beside it."
  ],
  "en.h2.art.read/g2-3": [
    "요지 문장에 밑줄을 긋는다.",
    "근거를 하나 고른다.",
    "한 문장으로 잇는다."
  ],
  "en.h2.art.read/g3-1": [
    "누가 있었는지 궁금하고 그 사람이 없다는 것이 느껴진다"
  ],
  "en.h2.art.read/g3-2": [
    "The longer",
    "you look,",
    "the more you see."
  ],
  "en.h2.art.read/g3-3": [
    "without"
  ],
  "en.h2.art.read/g4-1": [
    "8번"
  ],
  "en.h2.art.read/g4-2": [
    "200cm"
  ],
  "en.h2.art.read/g4-3": [
    [
      "portrait",
      "Room B"
    ],
    [
      "sculpture",
      "Room C"
    ],
    [
      "landscape",
      "Room A"
    ]
  ],
  "en.h2.art.theme/c1": [
    "본 것을 기억하고 친구와 나누는 것"
  ],
  "en.h2.art.theme/c2": [
    "harm",
    "damage",
    "hurt"
  ],
  "en.h2.art.theme/p1": [
    [
      "artwork",
      "미술 작품"
    ],
    [
      "expert",
      "전문가"
    ],
    [
      "harm",
      "해치다"
    ]
  ],
  "en.h2.art.theme/p2": [
    "중요한 것은 바로 그 조용한 순간이다."
  ],
  "en.h2.art.theme/r1": [
    "나중에 사진을 보며 놓친 부분을 찾을 수 있어서"
  ],
  "en.h2.art.theme/r2": [
    "It is the quiet moment in front of a painting that matters."
  ],
  "en.h2.ut.art/r1-01": [
    "풍경화"
  ],
  "en.h2.ut.art/r1-02": [
    "붓 자국"
  ],
  "en.h2.ut.art/r1-03": [
    "exhibition"
  ],
  "en.h2.ut.art/r1-04": [
    "critic",
    "art critic",
    "reviewer"
  ],
  "en.h2.ut.art/r1-05": [
    "who"
  ],
  "en.h2.ut.art/r1-06": [
    "What we need"
  ],
  "en.h2.ut.art/r1-07": [
    "symbolize"
  ],
  "en.h2.ut.art/r1-08": [
    "What"
  ],
  "en.h2.ut.art/r1-09": [
    [
      "portrait",
      "초상화"
    ],
    [
      "sculpture",
      "조각"
    ],
    [
      "masterpiece",
      "걸작"
    ]
  ],
  "en.h2.ut.art/r1-10": [
    "It was",
    "yesterday",
    "that I painted the flower."
  ],
  "en.h2.ut.art/r1-11": [
    "It was the music that made me cry."
  ],
  "en.h2.ut.art/r1-12": [
    "What he painted was a storm."
  ],
  "en.h2.ut.art/r1-13": [
    "contrast"
  ],
  "en.h2.ut.art/r1-14": [
    "criticism",
    "reviews",
    "critiques"
  ],
  "en.h2.ut.art/r1-15": [
    "It was Jiho who found the key.",
    "It was in May that we met."
  ],
  "en.h2.ut.art/r1-16": [
    "사진"
  ],
  "en.h2.ut.art/r1-17": [
    "어린 시절 살던 바닷가가 떠올라서"
  ],
  "en.h2.ut.art/r1-18": [
    "At first glance, the portrait looks plain.",
    "However, her eyes are full of feeling.",
    "In short, it is a quiet masterpiece."
  ],
  "en.h2.ut.art/r1-19": [
    "were를 was로 고친다."
  ],
  "en.h2.ut.art/r1-20": [
    "구석에 있는 작은 그림"
  ],
  "en.h2.ut.art/r1-21": [
    "31,000원"
  ],
  "en.h2.ut.art/r1-22": [
    "미술관이 30분 뒤에 문을 닫는다"
  ],
  "en.h2.ut.art/r1-23": [
    "It was a small painting in the corner that caught my eye.",
    "It was Ms. Han, our art teacher, who told us that the painter had used only three colors."
  ],
  "en.h2.ut.art/r1-24": [
    "7점"
  ],
  "en.h2.ut.art/r1-25": [
    [
      "Ara",
      "portrait"
    ],
    [
      "Ben",
      "still life of fruit"
    ],
    [
      "Cleo",
      "landscape of a mountain"
    ]
  ],
  "en.h2.ut.art/r2-01": [
    "걸작"
  ],
  "en.h2.ut.art/r2-02": [
    "해석하다"
  ],
  "en.h2.ut.art/r2-03": [
    "sculpture"
  ],
  "en.h2.ut.art/r2-04": [
    "portrait"
  ],
  "en.h2.ut.art/r2-05": [
    "that"
  ],
  "en.h2.ut.art/r2-06": [
    "It was Mina who"
  ],
  "en.h2.ut.art/r2-07": [
    "interpretation"
  ],
  "en.h2.ut.art/r2-08": [
    "What"
  ],
  "en.h2.ut.art/r2-09": [
    [
      "gallery",
      "미술관"
    ],
    [
      "review",
      "비평"
    ],
    [
      "symbolize",
      "상징하다"
    ]
  ],
  "en.h2.ut.art/r2-10": [
    "What makes",
    "this photo special",
    "is the smile."
  ],
  "en.h2.ut.art/r2-11": [
    "What I need is a new sketchbook."
  ],
  "en.h2.ut.art/r2-12": [
    "It is easy to fold paper cranes."
  ],
  "en.h2.ut.art/r2-13": [
    "gallery"
  ],
  "en.h2.ut.art/r2-14": [
    "symbol",
    "sign"
  ],
  "en.h2.ut.art/r2-15": [
    "What I saw was amazing.",
    "It was Joon that called me."
  ],
  "en.h2.ut.art/r2-16": [
    "찻잔 옆"
  ],
  "en.h2.ut.art/r2-17": [
    "작품을 나쁘게 본다"
  ],
  "en.h2.ut.art/r2-18": [
    "Last weekend, I visited an art gallery.",
    "It was a small painting that caught my eye.",
    "What I learned that day is that simple things can be beautiful."
  ],
  "en.h2.ut.art/r2-19": [
    "which를 who로 고친다."
  ],
  "en.h2.ut.art/r2-20": [
    "무료다"
  ],
  "en.h2.ut.art/r2-21": [
    "150명"
  ],
  "en.h2.ut.art/r2-22": [
    "화가가 그림을 그린 곳은 바로 감옥이었다"
  ],
  "en.h2.ut.art/r2-23": [
    "What makes this painting powerful is what it leaves out."
  ],
  "en.h2.ut.art/r2-24": [
    "60cm"
  ],
  "en.h2.ut.art/r2-25": [
    [
      "Dami",
      "sculpture"
    ],
    [
      "Eli",
      "landscape"
    ],
    [
      "Finn",
      "portrait"
    ]
  ],
  "en.h2.ut.art/r3-01": [
    "대비"
  ],
  "en.h2.ut.art/r3-02": [
    "비평가"
  ],
  "en.h2.ut.art/r3-03": [
    "symbolize"
  ],
  "en.h2.ut.art/r3-04": [
    "gallery",
    "art gallery",
    "museum",
    "art museum"
  ],
  "en.h2.ut.art/r3-05": [
    "What"
  ],
  "en.h2.ut.art/r3-06": [
    "It was in 1990 that"
  ],
  "en.h2.ut.art/r3-07": [
    "exhibit"
  ],
  "en.h2.ut.art/r3-08": [
    "who",
    "that"
  ],
  "en.h2.ut.art/r3-09": [
    [
      "landscape",
      "풍경화"
    ],
    [
      "critic",
      "비평가"
    ],
    [
      "contrast",
      "대비"
    ]
  ],
  "en.h2.ut.art/r3-10": [
    "What I like",
    "most",
    "is the brushstrokes."
  ],
  "en.h2.ut.art/r3-11": [
    "It was the light that changed everything."
  ],
  "en.h2.ut.art/r3-12": [
    "액자"
  ],
  "en.h2.ut.art/r3-13": [
    "interpret"
  ],
  "en.h2.ut.art/r3-14": [
    "masterpiece",
    "classic"
  ],
  "en.h2.ut.art/r3-15": [
    "What we saw was beautiful.",
    "What matters is your effort."
  ],
  "en.h2.ut.art/r3-16": [
    "그림이 보여 주지 않는 것 때문에"
  ],
  "en.h2.ut.art/r3-17": [
    "그 조각이 아주 작았다"
  ],
  "en.h2.ut.art/r3-18": [
    "요지 문장을 찾는다.",
    "그림 속 사실 하나를 고른다.",
    "근거와 이어 한 문장으로 쓴다."
  ],
  "en.h2.ut.art/r3-19": [
    "That을 What으로 고친다."
  ],
  "en.h2.ut.art/r3-20": [
    "창가에서 책을 읽는 할아버지"
  ],
  "en.h2.ut.art/r3-21": [
    "3점"
  ],
  "en.h2.ut.art/r3-22": [
    "미술관에서 사진은 플래시 없이만 찍어야 한다"
  ],
  "en.h2.ut.art/r3-23": [
    "One critic called a small painting of a fishing village a masterpiece."
  ],
  "en.h2.ut.art/r3-24": [
    "280cm"
  ],
  "en.h2.ut.art/r3-25": [
    [
      "masterpiece",
      "3층"
    ],
    [
      "sculpture",
      "2층"
    ],
    [
      "photo",
      "1층"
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

const nodeIds = ["en.h2.art.words", "en.h2.art.itwas", "en.h2.art.read", "en.h2.art.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.art");
if (!ut) throw new Error("en.h2.ut.art 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 2단원 Art Speaks (T287) 정답", () => {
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

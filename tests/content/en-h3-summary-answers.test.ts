import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 2단원 Sum It Up (T295) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.summary.words/c1": [
    "그늘"
  ],
  "en.h3.summary.words/c2": [
    "도시의"
  ],
  "en.h3.summary.words/c3": [
    "resident",
    "residents",
    "inhabitant"
  ],
  "en.h3.summary.words/p1": [
    "beneficial"
  ],
  "en.h3.summary.words/p2": [
    [
      "reduction",
      "줄임"
    ],
    [
      "improvement",
      "나아짐"
    ],
    [
      "summarize",
      "요약하다"
    ]
  ],
  "en.h3.summary.words/r1": [
    "약 3°C"
  ],
  "en.h3.summary.words/r2": [
    "Their key point was simple: urban trees benefit both health and comfort."
  ],
  "en.h3.summary.words/r3": [
    "summary"
  ],
  "en.h3.summary.words/a1": [
    "absorb"
  ],
  "en.h3.summary.words/a2": [
    [
      "rural",
      "시골의"
    ],
    [
      "temperature",
      "온도"
    ],
    [
      "reduce",
      "줄이다"
    ]
  ],
  "en.h3.summary.words/a3": [
    "녹색 지붕은 건물 안의 온도를 낮출 수 있다."
  ],
  "en.h3.summary.words/a4": [
    "improved"
  ],
  "en.h3.summary.words/a5": [
    "빗물을 흡수해 홍수를 줄인다"
  ],
  "en.h3.summary.words/d1": [
    "heat island"
  ],
  "en.h3.summary.words/d2": [
    "carbon dioxide"
  ],
  "en.h3.summary.words/g1-1": [
    "urban, rural"
  ],
  "en.h3.summary.words/g1-2": [
    "improvement"
  ],
  "en.h3.summary.words/g1-3": [
    [
      "shade",
      "a cool place under a tree"
    ],
    [
      "resident",
      "a person who lives in the area"
    ],
    [
      "summary",
      "a short version of a long text"
    ]
  ],
  "en.h3.summary.words/g2-1": [
    "요지와 핵심 내용만"
  ],
  "en.h3.summary.words/g2-2": [
    "Parks are beneficial to everyone.",
    "We saw a big reduction in noise."
  ],
  "en.h3.summary.words/g2-3": [
    "Urban trees",
    "give shade",
    "and lower the temperature."
  ],
  "en.h3.summary.words/g3-1": [
    "밖에서 더 자주 걸었다"
  ],
  "en.h3.summary.words/g3-2": [
    "idea",
    "point"
  ],
  "en.h3.summary.words/g3-3": [
    "The area",
    "with trees",
    "was about 3°C cooler."
  ],
  "en.h3.summary.notbut/c1": [
    "나무는 그늘뿐만 아니라 깨끗한 공기도 준다."
  ],
  "en.h3.summary.notbut/c2": [
    "either"
  ],
  "en.h3.summary.notbut/c3": [
    "문제는 돈이 아니라 시간이다."
  ],
  "en.h3.summary.notbut/p1": [
    "was"
  ],
  "en.h3.summary.notbut/p2": [
    [
      "She is both smart",
      "and kind."
    ],
    [
      "We can either walk",
      "or ride a bike."
    ],
    [
      "He likes not only swimming",
      "but also hiking."
    ]
  ],
  "en.h3.summary.notbut/r1": [
    "새 나무를 심거나 오래된 나무를 보호하기"
  ],
  "en.h3.summary.notbut/r2": [
    "Cities can either plant new trees or protect old ones."
  ],
  "en.h3.summary.notbut/r3": [
    "also"
  ],
  "en.h3.summary.notbut/a1": [
    "과학자와 주민 둘 다 나무가 좋다고 동의한다"
  ],
  "en.h3.summary.notbut/a2": [
    "The plan is to plant trees and to build a park."
  ],
  "en.h3.summary.notbut/a3": [
    "is"
  ],
  "en.h3.summary.notbut/a4": [
    "are"
  ],
  "en.h3.summary.notbut/a5": [
    "A city with trees is",
    "not only cooler",
    "but also safer."
  ],
  "en.h3.summary.notbut/d1": [
    "언니도 나도 매운 음식을 좋아하지 않는다."
  ],
  "en.h3.summary.notbut/d2": [
    "was"
  ],
  "en.h3.summary.notbut/g1-1": [
    "Not only the students but also the teacher was happy."
  ],
  "en.h3.summary.notbut/g1-2": [
    "but"
  ],
  "en.h3.summary.notbut/g1-3": [
    [
      "Both the park and the library",
      "are near my house."
    ],
    [
      "Either you or your sister",
      "has to clean the room."
    ],
    [
      "Not only my teacher but also my friends",
      "were at the concert."
    ]
  ],
  "en.h3.summary.notbut/g2-1": [
    "도시는 새 나무를 심거나 오래된 나무를 보호할 수 있다"
  ],
  "en.h3.summary.notbut/g2-2": [
    "Both scientists and residents agree that trees make summer days more comfortable.",
    "In short, a city with trees is both cooler and safer."
  ],
  "en.h3.summary.notbut/g2-3": [
    "What matters is",
    "not the number of trees",
    "but their size."
  ],
  "en.h3.summary.notbut/g3-1": [
    "도시 숲은 보기 좋을 뿐 아니라 건강한 도시에 꼭 필요하다"
  ],
  "en.h3.summary.notbut/g3-2": [
    "dancing"
  ],
  "en.h3.summary.notbut/g3-3": [
    "Not only the students",
    "but also the teacher",
    "was surprised."
  ],
  "en.h3.summary.write/c1": [
    "도시를 식히는 나무"
  ],
  "en.h3.summary.write/c2": [
    "요지를 뒷받침하는 예"
  ],
  "en.h3.summary.write/c3": [
    "shade"
  ],
  "en.h3.summary.write/p1": [
    [
      "요지 문장",
      "The text explains that urban trees can cool cities."
    ],
    [
      "핵심 내용",
      "Trees give shade and release water through their leaves."
    ],
    [
      "맺는 문장",
      "So the right trees in the right places can help cities."
    ]
  ],
  "en.h3.summary.write/p2": [
    "'최대 5°C'처럼 예로 든 숫자"
  ],
  "en.h3.summary.write/r1": [
    "그늘을 주고 잎으로 물을 내보낸다"
  ],
  "en.h3.summary.write/r2": [
    "[6] In the end, planting the right trees in the right places can make cities both cooler and healthier."
  ],
  "en.h3.summary.write/r3": [
    "care"
  ],
  "en.h3.summary.write/a1": [
    "알맞은 나무를 알맞은 곳에 심으면 도시가 시원하고 건강해진다"
  ],
  "en.h3.summary.write/a2": [
    "요지 문장을 내 말로 쓴다.",
    "예와 숫자는 빼고 핵심 내용 두세 개를 쓴다.",
    "맺는 문장으로 글쓴이의 결론을 쓴다."
  ],
  "en.h3.summary.write/a3": [
    "나무는 잘 계획해 심으면 도시를 시원하게 하는 간단한 방법이 될 수 있다"
  ],
  "en.h3.summary.write/a4": [
    "explains",
    "says",
    "shows",
    "argues"
  ],
  "en.h3.summary.write/a5": [
    "Trees can cool cities with shade and water from their leaves, but they need careful planning."
  ],
  "en.h3.summary.write/d1": [
    "Leaves send water out into the air."
  ],
  "en.h3.summary.write/d2": [
    "내가 이해했는지 보이고, 남의 글을 내 글처럼 쓰지 않으려고"
  ],
  "en.h3.summary.write/g1-1": [
    "요지 → 까닭 두 가지 → 예 → 주의할 점 → 결론"
  ],
  "en.h3.summary.write/g1-2": [
    "release",
    "send",
    "send out",
    "give off"
  ],
  "en.h3.summary.write/g1-3": [
    [
      "Urban trees may be one of the simplest ways to cool cities.",
      "요지"
    ],
    [
      "Streets with many trees were up to 5°C cooler.",
      "예"
    ],
    [
      "Trees need space, water, and care.",
      "주의할 점"
    ]
  ],
  "en.h3.summary.write/g2-1": [
    "내 의견을 빼기"
  ],
  "en.h3.summary.write/g2-2": [
    "[1] Many cities are getting hotter, and urban trees may be one of the simplest ways to cool them down.",
    "[6] In the end, planting the right trees in the right places can make cities both cooler and healthier."
  ],
  "en.h3.summary.write/g2-3": [
    "The text explains that urban trees can cool cities.",
    "Trees give shade and release water through their leaves.",
    "However, cities must plan carefully to care for them."
  ],
  "en.h3.summary.write/g3-1": [
    "나무를 심을 때 신중히 계획해야 한다는 점을 덧붙이려고"
  ],
  "en.h3.summary.write/g3-2": [
    "The text",
    "explains",
    "that trees can cool cities."
  ],
  "en.h3.summary.write/g3-3": [
    "shorter"
  ],
  "en.h3.summary.write/g4-1": [
    "60낱말"
  ],
  "en.h3.summary.write/g4-2": [
    "30°C"
  ],
  "en.h3.summary.write/g4-3": [
    [
      "Ona",
      "main idea"
    ],
    [
      "Pip",
      "key points"
    ],
    [
      "Quinn",
      "conclusion"
    ]
  ],
  "en.h3.summary.theme/c1": [
    "떨어지는 잎, 벌레, 나무를 돌보는 비용"
  ],
  "en.h3.summary.theme/c2": [
    "pipes"
  ],
  "en.h3.summary.theme/p1": [
    [
      "root",
      "뿌리"
    ],
    [
      "damage",
      "망가뜨리다"
    ],
    [
      "insect",
      "벌레"
    ]
  ],
  "en.h3.summary.theme/p2": [
    "도시 숲은 공기를 식힐 뿐만 아니라 사람들에게 쉴 곳도 준다."
  ],
  "en.h3.summary.theme/r1": [
    "시와 주민 둘 다"
  ],
  "en.h3.summary.theme/r2": [
    "They make the city not only cooler but also more beautiful."
  ],
  "en.h3.ut.summary/r1-01": [
    "온도"
  ],
  "en.h3.ut.summary/r1-02": [
    "시골의"
  ],
  "en.h3.ut.summary/r1-03": [
    "benefit"
  ],
  "en.h3.ut.summary/r1-04": [
    "summary"
  ],
  "en.h3.ut.summary/r1-05": [
    "both"
  ],
  "en.h3.ut.summary/r1-06": [
    "not only fast but also safe"
  ],
  "en.h3.ut.summary/r1-07": [
    "beneficial"
  ],
  "en.h3.ut.summary/r1-08": [
    "reduce",
    "cut"
  ],
  "en.h3.ut.summary/r1-09": [
    [
      "urban",
      "도시의"
    ],
    [
      "resident",
      "주민"
    ],
    [
      "absorb",
      "흡수하다"
    ]
  ],
  "en.h3.ut.summary/r1-10": [
    "You can drink",
    "either tea",
    "or milk."
  ],
  "en.h3.ut.summary/r1-11": [
    "Both my parents and my aunt are teachers."
  ],
  "en.h3.ut.summary/r1-12": [
    "I enjoy hiking, swimming, and cycling."
  ],
  "en.h3.ut.summary/r1-13": [
    "resident"
  ],
  "en.h3.ut.summary/r1-14": [
    "rural",
    "country"
  ],
  "en.h3.ut.summary/r1-15": [
    "Either my sister or my brothers are coming.",
    "Not only Tom but also his friends were late."
  ],
  "en.h3.ut.summary/r1-16": [
    "나무가 많은 동네와 거의 없는 동네"
  ],
  "en.h3.ut.summary/r1-17": [
    "공원은 도시 생활을 더 건강하게 만든다"
  ],
  "en.h3.ut.summary/r1-18": [
    "The article explains that parks help city residents.",
    "Parks give people places to exercise and relax.",
    "So the city should protect its parks."
  ],
  "en.h3.ut.summary/r1-19": [
    "lives를 live로 고친다."
  ],
  "en.h3.ut.summary/r1-20": [
    "나무가 있는 도시는 더 시원하고 더 안전하다"
  ],
  "en.h3.ut.summary/r1-21": [
    "100낱말"
  ],
  "en.h3.ut.summary/r1-22": [
    "원래 글을 베끼지 말고 내 말로 쓰기"
  ],
  "en.h3.ut.summary/r1-23": [
    "On a hot afternoon, the area with trees was about 3°C cooler."
  ],
  "en.h3.ut.summary/r1-24": [
    "2,645그루"
  ],
  "en.h3.ut.summary/r1-25": [
    [
      "Ali",
      "pine"
    ],
    [
      "Bea",
      "oak"
    ],
    [
      "Cole",
      "maple"
    ]
  ],
  "en.h3.ut.summary/r2-01": [
    "흡수하다"
  ],
  "en.h3.ut.summary/r2-02": [
    "그늘"
  ],
  "en.h3.ut.summary/r2-03": [
    "resident"
  ],
  "en.h3.ut.summary/r2-04": [
    "temperature"
  ],
  "en.h3.ut.summary/r2-05": [
    "not"
  ],
  "en.h3.ut.summary/r2-06": [
    "either today or tomorrow"
  ],
  "en.h3.ut.summary/r2-07": [
    "reduction"
  ],
  "en.h3.ut.summary/r2-08": [
    "improved",
    "raised"
  ],
  "en.h3.ut.summary/r2-09": [
    [
      "main idea",
      "요지"
    ],
    [
      "key point",
      "핵심 내용"
    ],
    [
      "benefit",
      "이로움"
    ]
  ],
  "en.h3.ut.summary/r2-10": [
    "I did not borrow",
    "the book",
    "but bought it."
  ],
  "en.h3.ut.summary/r2-11": [
    "Not only the kids but also their mother was happy."
  ],
  "en.h3.ut.summary/r2-12": [
    "Both the cat and the dog are sleeping."
  ],
  "en.h3.ut.summary/r2-13": [
    "benefit"
  ],
  "en.h3.ut.summary/r2-14": [
    "summarized",
    "summarised"
  ],
  "en.h3.ut.summary/r2-15": [
    "He wants to read books and to watch movies.",
    "She is not only kind but also funny."
  ],
  "en.h3.ut.summary/r2-16": [
    "나무는 공간·물·돌봄이 필요해 신중한 계획이 있어야 한다"
  ],
  "en.h3.ut.summary/r2-17": [
    "예로 든 숫자"
  ],
  "en.h3.ut.summary/r2-18": [
    "Trees can make school playgrounds cooler.",
    "For example, one school's playground was 4°C cooler under the trees.",
    "So schools should plant more trees around their playgrounds."
  ],
  "en.h3.ut.summary/r2-19": [
    "are를 is로 고친다."
  ],
  "en.h3.ut.summary/r2-20": [
    "시의회"
  ],
  "en.h3.ut.summary/r2-21": [
    "3,000kg"
  ],
  "en.h3.ut.summary/r2-22": [
    "새 나무를 심고 오래된 나무도 지켜야 한다"
  ],
  "en.h3.ut.summary/r2-23": [
    "Trees not only lower the temperature but also absorb rainwater."
  ],
  "en.h3.ut.summary/r2-24": [
    "1,200㎡"
  ],
  "en.h3.ut.summary/r2-25": [
    [
      "Dara",
      "trees"
    ],
    [
      "Ed",
      "parks"
    ],
    [
      "Fern",
      "rivers"
    ]
  ],
  "en.h3.ut.summary/r3-01": [
    "도시의"
  ],
  "en.h3.ut.summary/r3-02": [
    "나아지게 하다"
  ],
  "en.h3.ut.summary/r3-03": [
    "main idea"
  ],
  "en.h3.ut.summary/r3-04": [
    "shade"
  ],
  "en.h3.ut.summary/r3-05": [
    "but"
  ],
  "en.h3.ut.summary/r3-06": [
    "both cheap and useful"
  ],
  "en.h3.ut.summary/r3-07": [
    "summary"
  ],
  "en.h3.ut.summary/r3-08": [
    "absorbs",
    "soaks up"
  ],
  "en.h3.ut.summary/r3-09": [
    [
      "rural",
      "시골의"
    ],
    [
      "shade",
      "그늘"
    ],
    [
      "reduce",
      "줄이다"
    ]
  ],
  "en.h3.ut.summary/r3-10": [
    "Both my uncle",
    "and my aunt",
    "like hiking."
  ],
  "en.h3.ut.summary/r3-11": [
    "The answer is not A but C."
  ],
  "en.h3.ut.summary/r3-12": [
    "Not only her friends but also she is excited."
  ],
  "en.h3.ut.summary/r3-13": [
    "improve"
  ],
  "en.h3.ut.summary/r3-14": [
    "urban",
    "city"
  ],
  "en.h3.ut.summary/r3-15": [
    "You can choose either red or blue.",
    "She is both smart and brave."
  ],
  "en.h3.ut.summary/r3-16": [
    "5°C"
  ],
  "en.h3.ut.summary/r3-17": [
    "원래 글의 문장을 그대로 베꼈기 때문에"
  ],
  "en.h3.ut.summary/r3-18": [
    "The writer argues that cities need more green roofs.",
    "Green roofs keep buildings cool and hold rainwater.",
    "So, a little planning can make a big difference."
  ],
  "en.h3.ut.summary/r3-19": [
    "helping을 to help로 고친다."
  ],
  "en.h3.ut.summary/r3-20": [
    "대개 더 싸고 빠르다"
  ],
  "en.h3.ut.summary/r3-21": [
    "55분"
  ],
  "en.h3.ut.summary/r3-22": [
    "옥상 정원은 건물을 시원하게 하고 빗물을 모은다"
  ],
  "en.h3.ut.summary/r3-23": [
    "[4] For example, one city found that streets with many trees were up to 5°C cooler in summer."
  ],
  "en.h3.ut.summary/r3-24": [
    "30.6°C"
  ],
  "en.h3.ut.summary/r3-25": [
    [
      "Gus",
      "both ~ and"
    ],
    [
      "Hana",
      "not only ~ but also"
    ],
    [
      "Ian",
      "either ~ or"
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

const nodeIds = ["en.h3.summary.words", "en.h3.summary.notbut", "en.h3.summary.write", "en.h3.summary.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.summary");
if (!ut) throw new Error("en.h3.ut.summary 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 2단원 Sum It Up (T295) 정답", () => {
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

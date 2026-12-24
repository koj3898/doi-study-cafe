import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 3단원 Many Voices (T288) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.voices.words/c1": [
    "주민"
  ],
  "en.h2.voices.words/c2": [
    "유산"
  ],
  "en.h2.voices.words/c3": [
    "souvenir",
    "souvenirs"
  ],
  "en.h2.voices.words/p1": [
    "traditional"
  ],
  "en.h2.voices.words/p2": [
    [
      "tour",
      "tourism"
    ],
    [
      "preserve",
      "preservation"
    ],
    [
      "culture",
      "cultural"
    ]
  ],
  "en.h2.voices.words/r1": [
    "큰길에만 머무르기"
  ],
  "en.h2.voices.words/r2": [
    "Some residents put up signs that say, \"Please respect our privacy.\""
  ],
  "en.h2.voices.words/r3": [
    "crowded",
    "busy",
    "packed",
    "full"
  ],
  "en.h2.voices.words/a1": [
    "attraction"
  ],
  "en.h2.voices.words/a2": [
    [
      "custom",
      "풍습"
    ],
    [
      "preserve",
      "보존하다"
    ],
    [
      "local",
      "그 지역의"
    ]
  ],
  "en.h2.voices.words/a3": [
    "관광업은 그 섬의 경제에 중요하다."
  ],
  "en.h2.voices.words/a4": [
    "preserve",
    "protect",
    "save",
    "keep"
  ],
  "en.h2.voices.words/a5": [
    "손으로 만든 부채"
  ],
  "en.h2.voices.words/d1": [
    "Is it okay to take a picture here?"
  ],
  "en.h2.voices.words/d2": [
    "제가 들어가도 괜찮을까요?"
  ],
  "en.h2.voices.words/g1-1": [
    "tourist, resident"
  ],
  "en.h2.voices.words/g1-2": [
    "heritage"
  ],
  "en.h2.voices.words/g1-3": [
    [
      "tradition",
      "traditional"
    ],
    [
      "culture",
      "cultural"
    ],
    [
      "history",
      "historical"
    ]
  ],
  "en.h2.voices.words/g2-1": [
    "주민의 마당에 들어가는 것"
  ],
  "en.h2.voices.words/g2-2": [
    "Tourism brings money to the town.",
    "Many tourists visited the town."
  ],
  "en.h2.voices.words/g2-3": [
    "We should",
    "respect",
    "local customs."
  ],
  "en.h2.voices.words/g3-1": [
    "주민의 사생활을 지키려고"
  ],
  "en.h2.voices.words/g3-2": [
    "attraction",
    "sight",
    "spot",
    "landmark"
  ],
  "en.h2.voices.words/g3-3": [
    "Is it",
    "okay",
    "to take a picture here?"
  ],
  "en.h2.voices.inversion/c1": [
    "have I seen"
  ],
  "en.h2.voices.inversion/c2": [
    "관광객은 겨울에 좀처럼 오지 않는다."
  ],
  "en.h2.voices.inversion/c3": [
    "그는 한마디도 하지 않았다."
  ],
  "en.h2.voices.inversion/p1": [
    "Neither can I."
  ],
  "en.h2.voices.inversion/p2": [
    [
      "I'm hungry.",
      "So am I."
    ],
    [
      "I didn't sleep well.",
      "Neither did I."
    ],
    [
      "I like spicy food.",
      "So do I."
    ]
  ],
  "en.h2.voices.inversion/r1": [
    "오래된 등대"
  ],
  "en.h2.voices.inversion/r2": [
    "My sister loved the local seafood, and so did I."
  ],
  "en.h2.voices.inversion/r3": [
    "had"
  ],
  "en.h2.voices.inversion/a1": [
    "B도 그 박물관이 좋았다"
  ],
  "en.h2.voices.inversion/a2": [
    "did we know"
  ],
  "en.h2.voices.inversion/a3": [
    "Here it comes."
  ],
  "en.h2.voices.inversion/a4": [
    "am"
  ],
  "en.h2.voices.inversion/a5": [
    "On the hill",
    "stands",
    "an old temple."
  ],
  "en.h2.voices.inversion/d1": [
    "그제야 비로소 그녀의 마음을 이해했다."
  ],
  "en.h2.voices.inversion/d2": [
    "could we"
  ],
  "en.h2.voices.inversion/g1-1": [
    "Rarely have I eaten such fresh fish."
  ],
  "en.h2.voices.inversion/g1-2": [
    "did"
  ],
  "en.h2.voices.inversion/g1-3": [
    [
      "Never have I been so happy.",
      "never"
    ],
    [
      "Not a word did she say.",
      "not a word"
    ],
    [
      "Down came the rain.",
      "down"
    ]
  ],
  "en.h2.voices.inversion/g2-1": [
    "그렇게 많은 사람이 줄 선 것을 처음 봐서"
  ],
  "en.h2.voices.inversion/g2-2": [
    "Never had I seen such clear blue water.",
    "Little did we know that only about 200 people lived on the island.",
    "Rarely do I feel so calm on a trip."
  ],
  "en.h2.voices.inversion/g2-3": [
    "Never",
    "have I met",
    "such kind people."
  ],
  "en.h2.voices.inversion/g3-1": [
    "섬에 사는 사람이 그렇게 적은 줄 미처 몰랐다"
  ],
  "en.h2.voices.inversion/g3-2": [
    "does"
  ],
  "en.h2.voices.inversion/g3-3": [
    "Rarely",
    "does it",
    "rain here."
  ],
  "en.h2.voices.listen/c1": [
    "자랑스러움"
  ],
  "en.h2.voices.listen/c2": [
    "우리 집을 구경거리로 보지 말아 달라"
  ],
  "en.h2.voices.listen/c3": [
    "proud"
  ],
  "en.h2.voices.listen/p1": [
    [
      "That must be hard for you.",
      "상대 마음 알아주기"
    ],
    [
      "I see your point.",
      "상대 관점 인정하기"
    ],
    [
      "Maybe we could make a guide map.",
      "부드럽게 내 생각 말하기"
    ]
  ],
  "en.h2.voices.listen/p2": [
    "That must be hard for you. Maybe visitors could get a map with the rules."
  ],
  "en.h2.voices.listen/r1": [
    "사람이 산다는 것을 기억하고 조용히 말하기"
  ],
  "en.h2.voices.listen/r2": [
    "Mrs. Lee: Some visitors walk into our yards and take pictures of our kitchens."
  ],
  "en.h2.voices.listen/r3": [
    "quietly",
    "softly"
  ],
  "en.h2.voices.listen/a1": [
    "안심했다"
  ],
  "en.h2.voices.listen/a2": [
    "관광객을 막자는 게 아니라, 주민의 삶을 존중해 달라는 것이다"
  ],
  "en.h2.voices.listen/a3": [
    "That must be hard for you.",
    "I see your point.",
    "Maybe we could make clear rules for visitors."
  ],
  "en.h2.voices.listen/a4": [
    "feel"
  ],
  "en.h2.voices.listen/a5": [
    "자랑스러움 뒤에 걱정을 꺼내며 진짜 하고 싶은 말로 넘어간다"
  ],
  "en.h2.voices.listen/d1": [
    "그곳 사람들이 왜 그렇게 하는지 먼저 알아본다"
  ],
  "en.h2.voices.listen/d2": [
    "어떤 문화에서는 실내에서 신발을 벗는 것이 예의다."
  ],
  "en.h2.voices.listen/g1-1": [
    "자랑스러움 → 속상함"
  ],
  "en.h2.voices.listen/g1-2": [
    "hard",
    "difficult",
    "tough"
  ],
  "en.h2.voices.listen/g1-3": [
    [
      "I'm proud that people love our houses.",
      "자랑스러움"
    ],
    [
      "Some visitors walk into our yards.",
      "속상함"
    ],
    [
      "Just remember that real people live here.",
      "바람"
    ]
  ],
  "en.h2.voices.listen/g2-1": [
    "주민의 집 안을 허락 없이 찍어서"
  ],
  "en.h2.voices.listen/g2-2": [
    "Reporter: How do you feel about the many tourists in your village?",
    "Reporter: What do you hope visitors will do?"
  ],
  "en.h2.voices.listen/g2-3": [
    "누가 말하는지 확인한다.",
    "심정 말을 찾는다.",
    "무엇을 바라고 왜 그런지 정리한다."
  ],
  "en.h2.voices.listen/g3-1": [
    "주민들이 그곳에서 실제로 살고 있어서"
  ],
  "en.h2.voices.listen/g3-2": [
    "I see",
    "what you",
    "mean."
  ],
  "en.h2.voices.listen/g3-3": [
    "view"
  ],
  "en.h2.voices.listen/g4-1": [
    "15팀"
  ],
  "en.h2.voices.listen/g4-2": [
    "2,400명"
  ],
  "en.h2.voices.listen/g4-3": [
    [
      "Ana",
      "shoes off"
    ],
    [
      "Ben",
      "speaking quietly"
    ],
    [
      "Cora",
      "asking before photos"
    ]
  ],
  "en.h2.voices.theme/c1": [
    "거리 청소와 옛집 수리"
  ],
  "en.h2.voices.theme/c2": [
    "money"
  ],
  "en.h2.voices.theme/p1": [
    [
      "entrance fee",
      "입장료"
    ],
    [
      "repair",
      "고치다"
    ],
    [
      "keep out",
      "못 들어오게 하다"
    ]
  ],
  "en.h2.voices.theme/p2": [
    "적은 입장료로 큰 인파를 막는 일은 드물다."
  ],
  "en.h2.voices.theme/r1": [
    "인파는 못 막고 돈이 적은 사람만 못 오게 해서"
  ],
  "en.h2.voices.theme/r2": [
    "Rarely do small fees stop big crowds."
  ],
  "en.h2.ut.voices/r1-01": [
    "전통"
  ],
  "en.h2.ut.voices/r1-02": [
    "사생활"
  ],
  "en.h2.ut.voices/r1-03": [
    "crowded"
  ],
  "en.h2.ut.voices/r1-04": [
    "tourist",
    "visitor",
    "traveler",
    "traveller"
  ],
  "en.h2.ut.voices/r1-05": [
    "have I visited"
  ],
  "en.h2.ut.voices/r1-06": [
    "So do I."
  ],
  "en.h2.ut.voices/r1-07": [
    "heritage"
  ],
  "en.h2.ut.voices/r1-08": [
    "can"
  ],
  "en.h2.ut.voices/r1-09": [
    [
      "resident",
      "주민"
    ],
    [
      "souvenir",
      "기념품"
    ],
    [
      "custom",
      "풍습"
    ]
  ],
  "en.h2.ut.voices/r1-10": [
    "Rarely",
    "do tourists",
    "come to this street."
  ],
  "en.h2.ut.voices/r1-11": [
    "Not a word did she say."
  ],
  "en.h2.ut.voices/r1-12": [
    "Down came the rain."
  ],
  "en.h2.ut.voices/r1-13": [
    "preserve"
  ],
  "en.h2.ut.voices/r1-14": [
    "tourism",
    "tourists",
    "visitors"
  ],
  "en.h2.ut.voices/r1-15": [
    "Never have I tasted such food.",
    "Rarely does he complain."
  ],
  "en.h2.ut.voices/r1-16": [
    "수천 명"
  ],
  "en.h2.ut.voices/r1-17": [
    "걱정한다"
  ],
  "en.h2.ut.voices/r1-18": [
    "I understand how you feel.",
    "I see your point.",
    "Maybe we could set quiet hours."
  ],
  "en.h2.ut.voices/r1-19": [
    "I eat를 do I eat로 고친다."
  ],
  "en.h2.ut.voices/r1-20": [
    "섬에 약 200명만 산다는 것"
  ],
  "en.h2.ut.voices/r1-21": [
    "10,000원"
  ],
  "en.h2.ut.voices/r1-22": [
    "오후 6시 뒤에는 골목에 들어갈 수 없다"
  ],
  "en.h2.ut.voices/r1-23": [
    "Mrs. Lee: But never have I seen so many people in our narrow streets."
  ],
  "en.h2.ut.voices/r1-24": [
    "3,000명"
  ],
  "en.h2.ut.voices/r1-25": [
    [
      "Mia",
      "island"
    ],
    [
      "Noah",
      "old city"
    ],
    [
      "Owen",
      "mountain village"
    ]
  ],
  "en.h2.ut.voices/r2-01": [
    "명소"
  ],
  "en.h2.ut.voices/r2-02": [
    "그 지역의"
  ],
  "en.h2.ut.voices/r2-03": [
    "preserve"
  ],
  "en.h2.ut.voices/r2-04": [
    "tradition",
    "traditions"
  ],
  "en.h2.ut.voices/r2-05": [
    "did I know"
  ],
  "en.h2.ut.voices/r2-06": [
    "Neither did I."
  ],
  "en.h2.ut.voices/r2-07": [
    "preservation"
  ],
  "en.h2.ut.voices/r2-08": [
    "am"
  ],
  "en.h2.ut.voices/r2-09": [
    [
      "heritage",
      "유산"
    ],
    [
      "crowded",
      "붐비는"
    ],
    [
      "tourism",
      "관광업"
    ]
  ],
  "en.h2.ut.voices/r2-10": [
    "Never",
    "have I seen",
    "such a beautiful sunset."
  ],
  "en.h2.ut.voices/r2-11": [
    "Here comes the guide."
  ],
  "en.h2.ut.voices/r2-12": [
    "A: I'm tired. B: So am I."
  ],
  "en.h2.ut.voices/r2-13": [
    "souvenir"
  ],
  "en.h2.ut.voices/r2-14": [
    "traditional",
    "old"
  ],
  "en.h2.ut.voices/r2-15": [
    "That must be hard for you.",
    "I see your point."
  ],
  "en.h2.ut.voices/r2-16": [
    "사람이 산다는 것을 기억하고 조용히 말하기"
  ],
  "en.h2.ut.voices/r2-17": [
    "관광은 좋지만 주민의 잠을 지켜 줘야 한다"
  ],
  "en.h2.ut.voices/r2-18": [
    "Last summer, my family visited a small island.",
    "Never had I seen such clear water.",
    "Little did we know that only about 200 people lived there."
  ],
  "en.h2.ut.voices/r2-19": [
    "So do I를 Neither do I로 고친다."
  ],
  "en.h2.ut.voices/r2-20": [
    "사생활을 존중해 달라"
  ],
  "en.h2.ut.voices/r2-21": [
    "8대"
  ],
  "en.h2.ut.voices/r2-22": [
    "그 마을에서는 집 안에 들어갈 때 신발을 벗는다"
  ],
  "en.h2.ut.voices/r2-23": [
    "On a hill near the beach stood an old lighthouse."
  ],
  "en.h2.ut.voices/r2-24": [
    "600,000원"
  ],
  "en.h2.ut.voices/r2-25": [
    [
      "Mr. Kim",
      "no photos of homes"
    ],
    [
      "Ms. Park",
      "quiet hours"
    ],
    [
      "Mr. Choi",
      "entrance fee"
    ]
  ],
  "en.h2.ut.voices/r3-01": [
    "유산"
  ],
  "en.h2.ut.voices/r3-02": [
    "주민"
  ],
  "en.h2.ut.voices/r3-03": [
    "souvenir"
  ],
  "en.h2.ut.voices/r3-04": [
    "privacy"
  ],
  "en.h2.ut.voices/r3-05": [
    "did we see"
  ],
  "en.h2.ut.voices/r3-06": [
    "So does my brother."
  ],
  "en.h2.ut.voices/r3-07": [
    "attraction"
  ],
  "en.h2.ut.voices/r3-08": [
    "have"
  ],
  "en.h2.ut.voices/r3-09": [
    [
      "tradition",
      "전통"
    ],
    [
      "privacy",
      "사생활"
    ],
    [
      "attraction",
      "명소"
    ]
  ],
  "en.h2.ut.voices/r3-10": [
    "Little",
    "did we know",
    "the shop closed so early."
  ],
  "en.h2.ut.voices/r3-11": [
    "On the hill stands an old temple."
  ],
  "en.h2.ut.voices/r3-12": [
    "Here they come."
  ],
  "en.h2.ut.voices/r3-13": [
    "resident"
  ],
  "en.h2.ut.voices/r3-14": [
    "customs",
    "traditions",
    "culture",
    "cultures"
  ],
  "en.h2.ut.voices/r3-15": [
    "A: I can swim. B: So can I.",
    "A: I didn't go. B: Neither did I."
  ],
  "en.h2.ut.voices/r3-16": [
    "방문객이 마당에 들어와 부엌을 찍는다"
  ],
  "en.h2.ut.voices/r3-17": [
    "자랑스럽다"
  ],
  "en.h2.ut.voices/r3-18": [
    "누가 말하는지 확인한다.",
    "심정 말을 찾는다.",
    "바라는 것과 까닭을 정리한다."
  ],
  "en.h2.ut.voices/r3-19": [
    "I have를 have I로 고친다."
  ],
  "en.h2.ut.voices/r3-20": [
    "그 지역 해산물"
  ],
  "en.h2.ut.voices/r3-21": [
    "낮 12시"
  ],
  "en.h2.ut.voices/r3-22": [
    "입장료보다 하루 방문객 수를 정하는 게 낫다"
  ],
  "en.h2.ut.voices/r3-23": [
    "Little did we know that only about 200 people lived on the island.",
    "Rarely do I feel so calm on a trip."
  ],
  "en.h2.ut.voices/r3-24": [
    "300명"
  ],
  "en.h2.ut.voices/r3-25": [
    [
      "Village A",
      "trash"
    ],
    [
      "Village B",
      "traffic"
    ],
    [
      "Village C",
      "noise"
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

const nodeIds = ["en.h2.voices.words", "en.h2.voices.inversion", "en.h2.voices.listen", "en.h2.voices.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.voices");
if (!ut) throw new Error("en.h2.ut.voices 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 3단원 Many Voices (T288) 정답", () => {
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

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 4단원 Around the World (T237) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.world.words/c1": [
    "전통"
  ],
  "en.m3.world.words/c2": [
    "축제"
  ],
  "en.m3.world.words/c3": [
    "culture"
  ],
  "en.m3.world.words/p1": [
    [
      "tradition",
      "traditional"
    ],
    [
      "nation",
      "national"
    ],
    [
      "celebrate",
      "celebration"
    ]
  ],
  "en.m3.world.words/p2": [
    "traditional"
  ],
  "en.m3.world.words/r1": [
    "두 손을 모으고 고개를 조금 숙인다."
  ],
  "en.m3.world.words/r2": [
    "In April, we celebrate Songkran, our New Year festival."
  ],
  "en.m3.world.words/r3": [
    "foreign"
  ],
  "en.m3.world.words/a1": [
    "heritage"
  ],
  "en.m3.world.words/a2": [
    [
      "ancestor",
      "조상"
    ],
    [
      "greet",
      "인사하다"
    ],
    [
      "custom",
      "관습"
    ]
  ],
  "en.m3.world.words/a3": [
    "우리는 가족과 함께 추석을 기념해."
  ],
  "en.m3.world.words/a4": [
    "shake hands"
  ],
  "en.m3.world.words/a5": [
    "일본에서는 인사할 때 고개를 숙인다."
  ],
  "en.m3.world.words/d1": [
    "한국 음식은 몇 가지 점에서 일본 음식과 비슷해."
  ],
  "en.m3.world.words/d2": [
    "우리는 다른 문화를 존중해야 해."
  ],
  "en.m3.world.words/g1-1": [
    "traditional, national, foreign"
  ],
  "en.m3.world.words/g1-2": [
    "ancestor",
    "ancestors"
  ],
  "en.m3.world.words/g1-3": [
    [
      "Thailand",
      "wai (손 모으기)"
    ],
    [
      "Japan",
      "bow (고개 숙이기)"
    ],
    [
      "the U.S.",
      "shake hands (악수)"
    ]
  ],
  "en.m3.world.words/g2-1": [
    "봄에 등불을 띄우는 축제"
  ],
  "en.m3.world.words/g2-2": [
    "We wear hanbok on Seollal.",
    "Our family visits our ancestors' graves on Chuseok."
  ],
  "en.m3.world.words/g2-3": [
    "We should",
    "respect",
    "other cultures."
  ],
  "en.m3.world.words/g3-1": [
    "어떤 나라의 식사 관습"
  ],
  "en.m3.world.words/g3-2": [
    "different"
  ],
  "en.m3.world.words/g3-3": [
    "The festival",
    "is part of",
    "our cultural heritage."
  ],
  "en.m3.world.where/c1": [
    "where"
  ],
  "en.m3.world.where/c2": [
    "when"
  ],
  "en.m3.world.where/c3": [
    "여기가 우리가 축제를 여는 공원이야."
  ],
  "en.m3.world.where/p1": [
    "that"
  ],
  "en.m3.world.where/p2": [
    "The dance was",
    "so beautiful",
    "that everyone clapped."
  ],
  "en.m3.world.where/r1": [
    "기온 축제"
  ],
  "en.m3.world.where/r2": [
    "The streets were so crowded that we had to hold hands."
  ],
  "en.m3.world.where/r3": [
    "where"
  ],
  "en.m3.world.where/a1": [
    "I'll never forget the day when I first saw the sea."
  ],
  "en.m3.world.where/a2": [
    [
      "Seoul is the city",
      "where I grew up."
    ],
    [
      "2025 was the year",
      "when I started middle school."
    ],
    [
      "It was so dark",
      "that I couldn't see anything."
    ]
  ],
  "en.m3.world.where/a3": [
    "This is the museum where we saw the old crowns."
  ],
  "en.m3.world.where/a4": [
    "that"
  ],
  "en.m3.world.where/a5": [
    "비가 너무 많이 와서 축제가 취소됐다."
  ],
  "en.m3.world.where/d1": [
    "그게 내가 스페인어를 배우는 까닭이야."
  ],
  "en.m3.world.where/d2": [
    "This is how we make songpyeon."
  ],
  "en.m3.world.where/g1-1": [
    "I remember the night ___ we saw the fireworks.",
    "Winter is the season ___ we go skiing."
  ],
  "en.m3.world.where/g1-2": [
    "where"
  ],
  "en.m3.world.where/g1-3": [
    "음악이 너무 시끄러워서 우리는 이야기할 수 없었다."
  ],
  "en.m3.world.where/g2-1": [
    "할머니가 처음 김치 만드는 법을 가르쳐 준 부엌"
  ],
  "en.m3.world.where/g2-2": [
    "The festival was",
    "so popular",
    "that the tickets sold out in a day."
  ],
  "en.m3.world.where/g2-3": [
    "where를 when으로 고친다."
  ],
  "en.m3.world.where/g3-1": [
    "This is",
    "the river",
    "where people float lanterns every year."
  ],
  "en.m3.world.where/g3-2": [
    "so"
  ],
  "en.m3.world.where/g3-3": [
    "time"
  ],
  "en.m3.world.listen/c1": [
    "both A and B"
  ],
  "en.m3.world.listen/c2": [
    "떡국"
  ],
  "en.m3.world.listen/c3": [
    "instead"
  ],
  "en.m3.world.listen/p1": [
    "Unlike Korea, Thailand celebrates New Year in April.",
    "China eats dumplings, but Korea eats tteokguk."
  ],
  "en.m3.world.listen/p2": [
    "~처럼"
  ],
  "en.m3.world.listen/r1": [
    "빨간 봉투에 담아 받는다."
  ],
  "en.m3.world.listen/r2": [
    "So, in both Korea and China, children get money, but in Thailand, people share water instead."
  ],
  "en.m3.world.listen/r3": [
    "April"
  ],
  "en.m3.world.listen/a1": [
    "많은 사람들이 집에 들어갈 때 신발을 벗는다."
  ],
  "en.m3.world.listen/a2": [
    [
      "Korean homes",
      "shoes off"
    ],
    [
      "Canadian homes",
      "often shoes off"
    ],
    [
      "offices in both countries",
      "shoes on"
    ]
  ],
  "en.m3.world.listen/a3": [
    "집에서 신발을 벗는 관습은 한국에만 있는 것이 아니다."
  ],
  "en.m3.world.listen/a4": [
    "Like Korea,",
    "many people take off their shoes",
    "in Canada."
  ],
  "en.m3.world.listen/a5": [
    "한국은 음식을 나눠 먹고, 미국은 자기 접시에 덜어 먹는 경우가 많다."
  ],
  "en.m3.world.listen/d1": [
    "그 축제는 우리 축제보다 두 배 오래 이어진다."
  ],
  "en.m3.world.listen/d2": [
    "그들의 새해는 우리 새해와 같지 않다."
  ],
  "en.m3.world.listen/g1-1": [
    "12월의 첫 주말"
  ],
  "en.m3.world.listen/g1-2": [
    "Both countries use chopsticks.",
    "Like Korea, Vietnam celebrates the Lunar New Year."
  ],
  "en.m3.world.listen/g1-3": [
    "Unlike"
  ],
  "en.m3.world.listen/g2-1": [
    "중국"
  ],
  "en.m3.world.listen/g2-2": [
    [
      "Korea",
      "bow to elders"
    ],
    [
      "China",
      "red envelopes"
    ],
    [
      "Thailand",
      "splash water"
    ]
  ],
  "en.m3.world.listen/g2-3": [
    "스페인에서는 새해 자정에 포도 열두 알을 먹어서"
  ],
  "en.m3.world.listen/g3-1": [
    "Children get money in both Korea and China."
  ],
  "en.m3.world.listen/g3-2": [
    "Unlike China,",
    "Korea eats tteokguk",
    "on Seollal."
  ],
  "en.m3.world.listen/g3-3": [
    "춘절이 매우 중요해서 많은 사람이 고향에 간다."
  ],
  "en.m3.world.listen/g4-1": [
    "3일"
  ],
  "en.m3.world.listen/g4-2": [
    "오후 3시"
  ],
  "en.m3.world.listen/g4-3": [
    [
      "Ana",
      "China"
    ],
    [
      "Ben",
      "Thailand"
    ],
    [
      "Cal",
      "Korea"
    ]
  ],
  "en.m3.world.theme/c1": [
    "프랑스의 한 도서관"
  ],
  "en.m3.world.theme/c2": [
    "loans"
  ],
  "en.m3.world.theme/p1": [
    [
      "abroad",
      "해외에"
    ],
    [
      "identity",
      "정체성"
    ],
    [
      "exhibition",
      "전시회"
    ]
  ],
  "en.m3.world.theme/p2": [
    "countries"
  ],
  "en.m3.world.theme/r1": [
    "해외 박물관이 문화재를 가지고 있어도 된다."
  ],
  "en.m3.world.theme/r2": [
    "Because people can learn their own history best in the place where it happened."
  ],
  "en.m3.ut.world/r1-01": [
    "축제"
  ],
  "en.m3.ut.world/r1-02": [
    "유산"
  ],
  "en.m3.ut.world/r1-03": [
    "greet"
  ],
  "en.m3.ut.world/r1-04": [
    "tradition"
  ],
  "en.m3.ut.world/r1-05": [
    "where"
  ],
  "en.m3.ut.world/r1-06": [
    "처음 비행기를 탄 날"
  ],
  "en.m3.ut.world/r1-07": [
    "that"
  ],
  "en.m3.ut.world/r1-08": [
    "Both"
  ],
  "en.m3.ut.world/r1-09": [
    [
      "tradition",
      "traditional"
    ],
    [
      "culture",
      "cultural"
    ],
    [
      "celebrate",
      "celebration"
    ]
  ],
  "en.m3.ut.world/r1-10": [
    "This is",
    "the cafe",
    "where my parents first met."
  ],
  "en.m3.ut.world/r1-11": [
    "The show was so funny that everyone laughed."
  ],
  "en.m3.ut.world/r1-12": [
    "Summer is the season when we go camping."
  ],
  "en.m3.ut.world/r1-13": [
    "ancestor"
  ],
  "en.m3.ut.world/r1-14": [
    "instead"
  ],
  "en.m3.ut.world/r1-15": [
    "Unlike Korea, Thailand celebrates New Year in April.",
    "Korea uses chopsticks, but India often uses hands."
  ],
  "en.m3.ut.world/r1-16": [
    "떡국"
  ],
  "en.m3.ut.world/r1-17": [
    "두 나라 모두 새해에 가족이 모인다."
  ],
  "en.m3.ut.world/r1-18": [
    "Hello, I'm Niran from Thailand.",
    "In April, we celebrate Songkran.",
    "People splash water for good luck.",
    "Thanks for listening!"
  ],
  "en.m3.ut.world/r1-19": [
    "where를 when으로 고친다."
  ],
  "en.m3.ut.world/r1-20": [
    "집에서 신발을 벗는 것은 한국만의 관습이다."
  ],
  "en.m3.ut.world/r1-21": [
    "3,600명"
  ],
  "en.m3.ut.world/r1-22": [
    "눈이 너무 많이 와서"
  ],
  "en.m3.ut.world/r1-23": [
    "In China, the Spring Festival is so important that millions of people travel home. Children get money in red envelopes, and many families eat dumplings."
  ],
  "en.m3.ut.world/r1-24": [
    "오전 3시"
  ],
  "en.m3.ut.world/r1-25": [
    [
      "Mia",
      "lantern festival"
    ],
    [
      "Jun",
      "water festival"
    ],
    [
      "Eva",
      "snow festival"
    ]
  ],
  "en.m3.ut.world/r2-01": [
    "관습"
  ],
  "en.m3.ut.world/r2-02": [
    "외국의"
  ],
  "en.m3.ut.world/r2-03": [
    "celebrate"
  ],
  "en.m3.ut.world/r2-04": [
    "festival"
  ],
  "en.m3.ut.world/r2-05": [
    "when"
  ],
  "en.m3.ut.world/r2-06": [
    "할아버지가 일하셨던 농장"
  ],
  "en.m3.ut.world/r2-07": [
    "that"
  ],
  "en.m3.ut.world/r2-08": [
    "Unlike"
  ],
  "en.m3.ut.world/r2-09": [
    [
      "Thailand",
      "wai"
    ],
    [
      "Japan",
      "bow"
    ],
    [
      "the U.S.",
      "handshake"
    ]
  ],
  "en.m3.ut.world/r2-10": [
    "The street was",
    "so crowded",
    "that we held hands."
  ],
  "en.m3.ut.world/r2-11": [
    "Seollal is the day when families gather."
  ],
  "en.m3.ut.world/r2-12": [
    "This is the beach where we found the shells."
  ],
  "en.m3.ut.world/r2-13": [
    "traditional"
  ],
  "en.m3.ut.world/r2-14": [
    "respect"
  ],
  "en.m3.ut.world/r2-15": [
    "This is the town ___ I grew up.",
    "That is the stadium ___ we played."
  ],
  "en.m3.ut.world/r2-16": [
    "고향으로 간다."
  ],
  "en.m3.ut.world/r2-17": [
    "한국은 설날에 떡국을, 일본은 오조니를 먹는다."
  ],
  "en.m3.ut.world/r2-18": [
    "This is the shop",
    "where",
    "I bought my hanbok."
  ],
  "en.m3.ut.world/r2-19": [
    "when을 that으로 고친다."
  ],
  "en.m3.ut.world/r2-20": [
    "많은 사무실에서 신발을 신고 있다."
  ],
  "en.m3.ut.world/r2-21": [
    "72,000원"
  ],
  "en.m3.ut.world/r2-22": [
    "옛 절과 새 건물이 나란히 있어서"
  ],
  "en.m3.ut.world/r2-23": [
    "In Korea, Seollal is the day when families gather. Children bow to their elders and get New Year's money. Everyone eats tteokguk, a rice cake soup.",
    "In Thailand, Songkran comes in April, the month when it is very hot. People splash water on each other for good luck."
  ],
  "en.m3.ut.world/r2-24": [
    "1977년"
  ],
  "en.m3.ut.world/r2-25": [
    [
      "Lee",
      "Thailand"
    ],
    [
      "Kim",
      "Korea"
    ],
    [
      "Sato",
      "Japan"
    ]
  ],
  "en.m3.ut.world/r3-01": [
    "외국의"
  ],
  "en.m3.ut.world/r3-02": [
    "조상"
  ],
  "en.m3.ut.world/r3-03": [
    "bow"
  ],
  "en.m3.ut.world/r3-04": [
    "heritage"
  ],
  "en.m3.ut.world/r3-05": [
    "where"
  ],
  "en.m3.ut.world/r3-06": [
    "우리는 모두 박수를 쳤다."
  ],
  "en.m3.ut.world/r3-07": [
    "when"
  ],
  "en.m3.ut.world/r3-08": [
    "Like"
  ],
  "en.m3.ut.world/r3-09": [
    [
      "both",
      "같은 점"
    ],
    [
      "unlike",
      "다른 점"
    ],
    [
      "so ~ that",
      "까닭과 결과"
    ]
  ],
  "en.m3.ut.world/r3-10": [
    "I remember",
    "the day",
    "when we first met."
  ],
  "en.m3.ut.world/r3-11": [
    "In both Korea and China, children get money."
  ],
  "en.m3.ut.world/r3-12": [
    "The river was so deep that we couldn't cross it."
  ],
  "en.m3.ut.world/r3-13": [
    "celebrate"
  ],
  "en.m3.ut.world/r3-14": [
    "heritage"
  ],
  "en.m3.ut.world/r3-15": [
    "Both Korea and Japan use chopsticks.",
    "Like Korea, China celebrates the Lunar New Year."
  ],
  "en.m3.ut.world/r3-16": [
    "행운을 빌기 위해서"
  ],
  "en.m3.ut.world/r3-17": [
    "인도에서는 많은 사람이 오른손으로 식사한다."
  ],
  "en.m3.ut.world/r3-18": [
    "Let's compare New Year in three countries.",
    "In both Korea and China, children get money.",
    "But in Thailand, people splash water.",
    "So each country has its own way to welcome the New Year."
  ],
  "en.m3.ut.world/r3-19": [
    "when을 where로 고친다."
  ],
  "en.m3.ut.world/r3-20": [
    "캐나다"
  ],
  "en.m3.ut.world/r3-21": [
    "650년"
  ],
  "en.m3.ut.world/r3-22": [
    "밤에 열리고, 사람들이 등불을 하늘로 날린다."
  ],
  "en.m3.ut.world/r3-23": [
    "Tom: But in many offices, we keep our shoes on."
  ],
  "en.m3.ut.world/r3-24": [
    "화요일"
  ],
  "en.m3.ut.world/r3-25": [
    [
      "Yuna",
      "tteokguk"
    ],
    [
      "Wei",
      "dumplings"
    ],
    [
      "Pablo",
      "grapes"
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

const nodeIds = ["en.m3.world.words", "en.m3.world.where", "en.m3.world.listen", "en.m3.world.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.world");
if (!ut) throw new Error("en.m3.ut.world 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 4단원 Around the World (T237) 정답", () => {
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

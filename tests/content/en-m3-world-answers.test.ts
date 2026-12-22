import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 4단원 Around the World 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T237
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.world.words/c1": [
    "custom"
  ],
  "en.m3.world.words/c2": [
    "전통"
  ],
  "en.m3.world.words/c3": [
    "respect"
  ],
  "en.m3.world.words/p1": [
    [
      "similar",
      "different"
    ],
    [
      "traditional",
      "modern"
    ],
    [
      "common",
      "unique"
    ]
  ],
  "en.m3.world.words/p2": [
    "cultural"
  ],
  "en.m3.world.words/r1": [
    "Holi"
  ],
  "en.m3.world.words/r2": [
    "Day of the Dead (Mexico): Families remember their loved ones who have died. They decorate with flowers and photos."
  ],
  "en.m3.world.words/r3": [
    "April"
  ],
  "en.m3.world.words/a1": [
    "a traditional costume"
  ],
  "en.m3.world.words/a2": [
    [
      "heritage",
      "유산"
    ],
    [
      "unique",
      "독특한"
    ],
    [
      "local",
      "그 지역의"
    ]
  ],
  "en.m3.world.words/a3": [
    "custom"
  ],
  "en.m3.world.words/a4": [
    "similar",
    "alike"
  ],
  "en.m3.world.words/a5": [
    "the local food"
  ],
  "en.m3.world.words/d1": [
    "한국과 달리 태국은 4월에 새해를 축하한다."
  ],
  "en.m3.world.words/d2": [
    "to"
  ],
  "en.m3.world.words/g1-1": [
    "custom"
  ],
  "en.m3.world.words/g1-2": [
    "heritage"
  ],
  "en.m3.world.words/g1-3": [
    [
      "We dance and eat together every spring.",
      "festival"
    ],
    [
      "We wear special clothes for the show.",
      "costume"
    ],
    [
      "We bow to older people.",
      "custom"
    ]
  ],
  "en.m3.world.words/g2-1": [
    "Both have a harvest festival."
  ],
  "en.m3.world.words/g2-2": [
    "traditional",
    "unique"
  ],
  "en.m3.world.words/g2-3": [
    "Chuseok is",
    "similar to",
    "Thanksgiving."
  ],
  "en.m3.world.words/g3-1": [
    "던지는 것이 다르다"
  ],
  "en.m3.world.words/g3-2": [
    "unique"
  ],
  "en.m3.world.words/g3-3": [
    "We should",
    "respect",
    "our differences."
  ],
  "en.m3.world.where/c1": [
    "where"
  ],
  "en.m3.world.where/c2": [
    "when"
  ],
  "en.m3.world.where/c3": [
    "where"
  ],
  "en.m3.world.where/p1": [
    [
      "The soup was so hot that",
      "I couldn't eat it."
    ],
    [
      "The view was so beautiful that",
      "I took many photos."
    ],
    [
      "She was so tired that",
      "she fell asleep on the bus."
    ]
  ],
  "en.m3.world.where/p2": [
    "The music was so loud that I covered my ears."
  ],
  "en.m3.world.where/r1": [
    "4월"
  ],
  "en.m3.world.where/r2": [
    "The streets were so crowded that we walked very slowly."
  ],
  "en.m3.world.where/r3": [
    "breakfast"
  ],
  "en.m3.world.where/a1": [
    "This is",
    "the place",
    "where I play soccer."
  ],
  "en.m3.world.where/a2": [
    "the day she moved to Busan"
  ],
  "en.m3.world.where/a3": [
    "which"
  ],
  "en.m3.world.where/a4": [
    "so"
  ],
  "en.m3.world.where/a5": [
    "너무 추워서 호수가 얼었다."
  ],
  "en.m3.world.where/d1": [
    "such"
  ],
  "en.m3.world.where/d2": [
    "so"
  ],
  "en.m3.world.where/g1-1": [
    "I'll never forget the year ___ I won the prize."
  ],
  "en.m3.world.where/g1-2": [
    "He was so hungry that he ate three bowls."
  ],
  "en.m3.world.where/g1-3": [
    "This is the school where I study.",
    "The book was so funny that I laughed."
  ],
  "en.m3.world.where/g2-1": [
    "It was so noisy outside."
  ],
  "en.m3.world.where/g2-2": [
    [
      "the town where I grew up",
      "내가 자란 마을"
    ],
    [
      "the town which I visited",
      "내가 방문한 마을"
    ],
    [
      "the time when I grew up",
      "내가 자란 시절"
    ]
  ],
  "en.m3.world.where/g2-3": [
    "시장이 너무 커서 길을 잃었다."
  ],
  "en.m3.world.where/g3-1": [
    "I visited the village which my dad was born."
  ],
  "en.m3.world.where/g3-2": [
    "when"
  ],
  "en.m3.world.where/g3-3": [
    "The song was",
    "so sad",
    "that I cried."
  ],
  "en.m3.world.listen/c1": [
    "in July"
  ],
  "en.m3.world.listen/c2": [
    "unlike"
  ],
  "en.m3.world.listen/c3": [
    "15",
    "fifteen"
  ],
  "en.m3.world.listen/p1": [
    [
      "both",
      "공통점"
    ],
    [
      "while",
      "대조"
    ],
    [
      "for example",
      "예"
    ]
  ],
  "en.m3.world.listen/p2": [
    "새해를 축하하는 계절"
  ],
  "en.m3.world.listen/r1": [
    "볼 인사"
  ],
  "en.m3.world.listen/r2": [
    "Mina: Both of our cultures show respect, but in different ways."
  ],
  "en.m3.world.listen/r3": [
    "Brazil"
  ],
  "en.m3.world.listen/a1": [
    "먹는 도구가 다르다"
  ],
  "en.m3.world.listen/a2": [
    "두 나라 모두 젓가락을 쓴다."
  ],
  "en.m3.world.listen/a3": [
    "fifty dollars"
  ],
  "en.m3.world.listen/a4": [
    "Both",
    "festivals",
    "are important to families."
  ],
  "en.m3.world.listen/a5": [
    "to thank the sea"
  ],
  "en.m3.world.listen/d1": [
    "light"
  ],
  "en.m3.world.listen/d2": [
    "제목으로 나올 낱말 예측하기"
  ],
  "en.m3.world.listen/g1-1": [
    "the festival date"
  ],
  "en.m3.world.listen/g1-2": [
    "Both"
  ],
  "en.m3.world.listen/g1-3": [
    [
      "장소",
      "Where is it held?"
    ],
    [
      "때",
      "When does it start?"
    ],
    [
      "까닭",
      "Why do people celebrate it?"
    ]
  ],
  "en.m3.world.listen/g2-1": [
    "Month"
  ],
  "en.m3.world.listen/g2-2": [
    "while",
    "unlike"
  ],
  "en.m3.world.listen/g2-3": [
    "미나는 친구에게 볼 인사를 하지 않는다."
  ],
  "en.m3.world.listen/g3-1": [
    "Both use fire or light."
  ],
  "en.m3.world.listen/g3-2": [
    "while",
    "whereas"
  ],
  "en.m3.world.listen/g3-3": [
    "Unlike Korea,",
    "Thailand celebrates",
    "New Year in April."
  ],
  "en.m3.world.listen/g4-1": [
    "5 a.m. the next day"
  ],
  "en.m3.world.listen/g4-2": [
    "Cal"
  ],
  "en.m3.world.listen/g4-3": [
    [
      "Dan",
      "Brazil"
    ],
    [
      "Eve",
      "Mexico"
    ],
    [
      "Fin",
      "India"
    ]
  ],
  "en.m3.world.theme/c1": [
    "유물은 만들어진 곳의 역사와 정체성의 일부다."
  ],
  "en.m3.world.theme/c2": [
    "lend"
  ],
  "en.m3.world.theme/p1": [
    [
      "return",
      "돌려주다"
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
    "그것들은 만들어진 곳의 것이다."
  ],
  "en.m3.world.theme/r1": [
    "큰 박물관에서 여러 나라 사람이 배울 수 있으니 빌려주기가 나을 수 있다."
  ],
  "en.m3.world.theme/r2": [
    "They are so important to that country that people there should see them first."
  ],
  "en.m3.ut.world/r1-01": [
    "tradition"
  ],
  "en.m3.ut.world/r1-02": [
    "축제"
  ],
  "en.m3.ut.world/r1-03": [
    "where"
  ],
  "en.m3.ut.world/r1-04": [
    "so"
  ],
  "en.m3.ut.world/r1-05": [
    "both"
  ],
  "en.m3.ut.world/r1-06": [
    "thirteen"
  ],
  "en.m3.ut.world/r1-07": [
    "costumes"
  ],
  "en.m3.ut.world/r1-08": [
    "respect"
  ],
  "en.m3.ut.world/r1-09": [
    [
      "It was so windy that",
      "my hat flew away."
    ],
    [
      "The cake was so sweet that",
      "I drank lots of water."
    ],
    [
      "He ran so fast that",
      "he won the race."
    ]
  ],
  "en.m3.ut.world/r1-10": [
    "I remember",
    "the day",
    "when we first met."
  ],
  "en.m3.ut.world/r1-11": [
    "Daegu"
  ],
  "en.m3.ut.world/r1-12": [
    "This is the park where we play."
  ],
  "en.m3.ut.world/r1-13": [
    "언니(누나)는 매운 음식을 좋아하지 않는다."
  ],
  "en.m3.ut.world/r1-14": [
    "The movie was so boring that I fell asleep."
  ],
  "en.m3.ut.world/r1-15": [
    "custom",
    "tradition"
  ],
  "en.m3.ut.world/r1-16": [
    "New Year's food"
  ],
  "en.m3.ut.world/r1-17": [
    "Last summer, I visited Jeju.",
    "First, I went to a beach where the water was clear.",
    "It was so beautiful that I took many photos."
  ],
  "en.m3.ut.world/r1-18": [
    "I miss the days where we played together."
  ],
  "en.m3.ut.world/r1-19": [
    "where"
  ],
  "en.m3.ut.world/r1-20": [
    "두 축제 모두 봄에 열린다."
  ],
  "en.m3.ut.world/r1-21": [
    "the place"
  ],
  "en.m3.ut.world/r1-22": [
    "such"
  ],
  "en.m3.ut.world/r1-23": [
    "Autumn is the season when leaves change color.",
    "The test was so hard that I failed."
  ],
  "en.m3.ut.world/r1-24": [
    "40 dollars"
  ],
  "en.m3.ut.world/r1-25": [
    [
      "Ari",
      "Chuseok"
    ],
    [
      "Bea",
      "Songkran"
    ],
    [
      "Cid",
      "Holi"
    ]
  ],
  "en.m3.ut.world/r2-01": [
    "heritage"
  ],
  "en.m3.ut.world/r2-02": [
    "독특한"
  ],
  "en.m3.ut.world/r2-03": [
    "when"
  ],
  "en.m3.ut.world/r2-04": [
    "that"
  ],
  "en.m3.ut.world/r2-05": [
    "while"
  ],
  "en.m3.ut.world/r2-06": [
    "forty"
  ],
  "en.m3.ut.world/r2-07": [
    "custom"
  ],
  "en.m3.ut.world/r2-08": [
    "similar"
  ],
  "en.m3.ut.world/r2-09": [
    [
      "the beach ___ we swam",
      "where"
    ],
    [
      "the year ___ I was born",
      "when"
    ],
    [
      "the song ___ I like",
      "which"
    ]
  ],
  "en.m3.ut.world/r2-10": [
    "The movie was",
    "so scary",
    "that I closed my eyes."
  ],
  "en.m3.ut.world/r2-11": [
    "winter, because she can ski"
  ],
  "en.m3.ut.world/r2-12": [
    "It was so dark that I couldn't see."
  ],
  "en.m3.ut.world/r2-13": [
    "나와 아빠가 좋아하는 음료가 다르다."
  ],
  "en.m3.ut.world/r2-14": [
    "This is the library where I study every day.",
    "This is the library in which I study every day.",
    "This is the library which I study in every day.",
    "This is the library that I study in every day.",
    "This is the library I study in every day."
  ],
  "en.m3.ut.world/r2-15": [
    "local",
    "similar"
  ],
  "en.m3.ut.world/r2-16": [
    "Both happen at night."
  ],
  "en.m3.ut.world/r2-17": [
    "Today I'll talk about India.",
    "India is a country where many languages are spoken.",
    "Also, unlike in Korea, people there often eat with their hands."
  ],
  "en.m3.ut.world/r2-18": [
    "The soup was too salty that I added water."
  ],
  "en.m3.ut.world/r2-19": [
    "when"
  ],
  "en.m3.ut.world/r2-20": [
    "일본은 금속 젓가락을 주로 쓰지 않는다."
  ],
  "en.m3.ut.world/r2-21": [
    "Price"
  ],
  "en.m3.ut.world/r2-22": [
    "such"
  ],
  "en.m3.ut.world/r2-23": [
    "Paris is a city where many artists live.",
    "He was so kind that everyone liked him."
  ],
  "en.m3.ut.world/r2-24": [
    "12:15"
  ],
  "en.m3.ut.world/r2-25": [
    [
      "Dia",
      "handshake"
    ],
    [
      "Eli",
      "hugging"
    ],
    [
      "Fay",
      "bowing"
    ]
  ],
  "en.m3.ut.world/r3-01": [
    "respect"
  ],
  "en.m3.ut.world/r3-02": [
    "그 지역의"
  ],
  "en.m3.ut.world/r3-03": [
    "where"
  ],
  "en.m3.ut.world/r3-04": [
    "so"
  ],
  "en.m3.ut.world/r3-05": [
    "unlike"
  ],
  "en.m3.ut.world/r3-06": [
    "sixty"
  ],
  "en.m3.ut.world/r3-07": [
    "traditional"
  ],
  "en.m3.ut.world/r3-08": [
    "festival"
  ],
  "en.m3.ut.world/r3-09": [
    [
      "the village where I grew up",
      "내가 자란 마을"
    ],
    [
      "the night when it snowed",
      "눈이 온 밤"
    ],
    [
      "the photo which I took",
      "내가 찍은 사진"
    ]
  ],
  "en.m3.ut.world/r3-10": [
    "This is",
    "the place",
    "where I meet my friends."
  ],
  "en.m3.ut.world/r3-11": [
    "He was so sick."
  ],
  "en.m3.ut.world/r3-12": [
    "I remember the summer when we went camping."
  ],
  "en.m3.ut.world/r3-13": [
    "부모님 두 분 모두 스페인어를 한다."
  ],
  "en.m3.ut.world/r3-14": [
    "I was so excited that I couldn't sleep."
  ],
  "en.m3.ut.world/r3-15": [
    "unlike",
    "while"
  ],
  "en.m3.ut.world/r3-16": [
    "when the school year starts"
  ],
  "en.m3.ut.world/r3-17": [
    "In Korea, people celebrate Chuseok, a harvest holiday, in autumn.",
    "People in the US also celebrate a harvest holiday, Thanksgiving, in November.",
    "So both countries give thanks for the harvest in the fall."
  ],
  "en.m3.ut.world/r3-18": [
    "This is the stadium which we watched the game."
  ],
  "en.m3.ut.world/r3-19": [
    "that"
  ],
  "en.m3.ut.world/r3-20": [
    "좋아하는 장소"
  ],
  "en.m3.ut.world/r3-21": [
    "The festival was crowded."
  ],
  "en.m3.ut.world/r3-22": [
    "such"
  ],
  "en.m3.ut.world/r3-23": [
    "This is the town where my mom grew up.",
    "The music was so loud that I left."
  ],
  "en.m3.ut.world/r3-24": [
    "3 p.m."
  ],
  "en.m3.ut.world/r3-25": [
    [
      "Gil",
      "curry"
    ],
    [
      "Hye",
      "tacos"
    ],
    [
      "Ivo",
      "sushi"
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

describe("중3 영어 4단원 Around the World 정답", () => {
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

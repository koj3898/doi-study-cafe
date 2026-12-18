import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 3단원 Who Is She? 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T228
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.person.words/c1": [
    "achievement"
  ],
  "en.m2.person.words/c2": [
    "존경하다"
  ],
  "en.m2.person.words/c3": [
    "for"
  ],
  "en.m2.person.words/p1": [
    [
      "be famous for",
      "~로 유명하다"
    ],
    [
      "be known as",
      "~로 알려지다"
    ],
    [
      "be born in",
      "~에서 태어나다"
    ]
  ],
  "en.m2.person.words/p2": [
    "as"
  ],
  "en.m2.person.words/r1": [
    "부천"
  ],
  "en.m2.person.words/r2": [
    "Achievement: won a gold medal at the 2010 Winter Olympics"
  ],
  "en.m2.person.words/r3": [
    "Queen"
  ],
  "en.m2.person.words/a1": [
    "an award"
  ],
  "en.m2.person.words/a2": [
    [
      "brave",
      "용감한"
    ],
    [
      "creative",
      "창의적인"
    ],
    [
      "hero",
      "영웅"
    ]
  ],
  "en.m2.person.words/a3": [
    "discover"
  ],
  "en.m2.person.words/a4": [
    "in"
  ],
  "en.m2.person.words/a5": [
    "업적"
  ],
  "en.m2.person.words/d1": [
    "그녀는 결코 포기하지 않았다."
  ],
  "en.m2.person.words/d2": [
    "그는 작은 마을에서 자랐다."
  ],
  "en.m2.person.words/g1-1": [
    "for – as"
  ],
  "en.m2.person.words/g1-2": [
    "won"
  ],
  "en.m2.person.words/g1-3": [
    [
      "불 속에서 아이를 구한 소방관",
      "brave"
    ],
    [
      "새로운 모양의 의자를 만든 디자이너",
      "creative"
    ],
    [
      "평생 모두를 도운 의사",
      "respect"
    ]
  ],
  "en.m2.person.words/g2-1": [
    "She discovered a new kind of plant."
  ],
  "en.m2.person.words/g2-2": [
    "He is famous for his movies.",
    "He is known as a great teacher."
  ],
  "en.m2.person.words/g2-3": [
    "She",
    "is known as",
    "a brave leader."
  ],
  "en.m2.person.words/g3-1": [
    "포기하지 않고 꿈을 이루었다"
  ],
  "en.m2.person.words/g3-2": [
    "respect"
  ],
  "en.m2.person.words/g3-3": [
    "He",
    "grew up",
    "in a small village."
  ],
  "en.m2.person.who/c1": [
    "who"
  ],
  "en.m2.person.who/c2": [
    "which"
  ],
  "en.m2.person.who/c3": [
    "who",
    "that"
  ],
  "en.m2.person.who/p1": [
    "I have an uncle",
    "who",
    "lives in Canada."
  ],
  "en.m2.person.who/p2": [
    "The man who lives next door is a pilot."
  ],
  "en.m2.person.who/r1": [
    "오래된 책"
  ],
  "en.m2.person.who/r2": [
    "He has a small library which is full of old books."
  ],
  "en.m2.person.who/r3": [
    "reading"
  ],
  "en.m2.person.who/a1": [
    "I know",
    "an artist",
    "who draws dogs."
  ],
  "en.m2.person.who/a2": [
    "a bag which has many pockets"
  ],
  "en.m2.person.who/a3": [
    "play"
  ],
  "en.m2.person.who/a4": [
    "which",
    "that"
  ],
  "en.m2.person.who/a5": [
    "The cake that she made was delicious."
  ],
  "en.m2.person.who/d1": [
    "song과 I 사이"
  ],
  "en.m2.person.who/d2": [
    "I have a friend who lives in Jeju."
  ],
  "en.m2.person.who/g1-1": [
    "who – which"
  ],
  "en.m2.person.who/g1-2": [
    "The girl who won the prize is my sister.",
    "The girl that won the prize is my sister."
  ],
  "en.m2.person.who/g1-3": [
    "I like people who are honest.",
    "The dog that barks is mine."
  ],
  "en.m2.person.who/g2-1": [
    "the woman who is wearing a red hat"
  ],
  "en.m2.person.who/g2-2": [
    [
      "A firefighter is a person",
      "who puts out fires."
    ],
    [
      "A fridge is a machine",
      "which keeps food cold."
    ],
    [
      "A library is a place",
      "that has many books."
    ]
  ],
  "en.m2.person.who/g2-3": [
    "내 옆에 앉는 소년"
  ],
  "en.m2.person.who/g3-1": [
    "The writer who wrote it live in Seoul."
  ],
  "en.m2.person.who/g3-2": [
    "which",
    "that"
  ],
  "en.m2.person.who/g3-3": [
    "She is",
    "a teacher",
    "who helps children."
  ],
  "en.m2.person.write/c1": [
    "그 인물이 좋아한 과자"
  ],
  "en.m2.person.write/c2": [
    "I think she is the greatest scientist."
  ],
  "en.m2.person.write/c3": [
    "내 생각"
  ],
  "en.m2.person.write/p1": [
    [
      "기본 정보",
      "Sejong was a king of Joseon."
    ],
    [
      "업적",
      "He created Hangeul."
    ],
    [
      "내 생각",
      "I respect him because he cared about people."
    ]
  ],
  "en.m2.person.write/p2": [
    "Marie Curie was a scientist who won Nobel Prizes in two different sciences."
  ],
  "en.m2.person.write/r1": [
    "모든 여자아이가 교육을 받는 것"
  ],
  "en.m2.person.write/r2": [
    "She has two younger brothers."
  ],
  "en.m2.person.write/r3": [
    "17"
  ],
  "en.m2.person.write/a1": [
    "Malala was born in Pakistan in 1997.",
    "She won the Nobel Peace Prize at 17.",
    "I respect her because she was brave."
  ],
  "en.m2.person.write/a2": [
    "because he never gave up"
  ],
  "en.m2.person.write/a3": [
    "Sejong was a king who created Hangeul for ordinary people."
  ],
  "en.m2.person.write/a4": [
    "who",
    "that"
  ],
  "en.m2.person.write/a5": [
    "Sejong created Hangeul."
  ],
  "en.m2.person.write/d1": [
    "한 사람의 목소리도 세상을 바꿀 수 있다."
  ],
  "en.m2.person.write/d2": [
    "나는 그의 인내심을 배우고 싶다."
  ],
  "en.m2.person.write/g1-1": [
    "He likes blue."
  ],
  "en.m2.person.write/g1-2": [
    "who",
    "that"
  ],
  "en.m2.person.write/g1-3": [
    "I think he is a true hero.",
    "His books are the most interesting in the world."
  ],
  "en.m2.person.write/g2-1": [
    "a doctor who helps children in Africa"
  ],
  "en.m2.person.write/g2-2": [
    [
      "Born: 1997, Pakistan",
      "She was born in Pakistan in 1997."
    ],
    [
      "Did: spoke up for girls' education",
      "She is a girl who spoke up for education."
    ],
    [
      "Won: Nobel Peace Prize, 2014",
      "She won the Nobel Peace Prize in 2014."
    ]
  ],
  "en.m2.person.write/g2-3": [
    "I want to learn from her courage."
  ],
  "en.m2.person.write/g3-1": [
    "Ana is a firefighter who saved three kids from a fire."
  ],
  "en.m2.person.write/g3-2": [
    "from"
  ],
  "en.m2.person.write/g3-3": [
    "He was",
    "a king",
    "who created Hangeul."
  ],
  "en.m2.person.write/g4-1": [
    "5 years"
  ],
  "en.m2.person.write/g4-2": [
    "Jun: She is a scientist who studies the ocean.",
    "Sol: It is a museum that has old maps."
  ],
  "en.m2.person.write/g4-3": [
    [
      "Bo",
      "writer"
    ],
    [
      "Cy",
      "chef"
    ],
    [
      "Dee",
      "pilot"
    ]
  ],
  "en.m2.person.theme/c1": [
    "보통 사람들이 읽고 쓸 수 있게"
  ],
  "en.m2.person.theme/c2": [
    "2"
  ],
  "en.m2.person.theme/p1": [
    [
      "introduce",
      "소개하다"
    ],
    [
      "inspire",
      "영감을 주다"
    ],
    [
      "thanks to",
      "~ 덕분에"
    ]
  ],
  "en.m2.person.theme/p2": [
    "그녀는 과학을 사랑하는 여자아이들에게 영감을 준다."
  ],
  "en.m2.person.theme/r1": [
    "세종대왕"
  ],
  "en.m2.person.theme/r2": [
    "She showed that women can be great scientists.",
    "She inspires girls who love science."
  ],
  "en.m2.ut.person/r1-01": [
    "discover"
  ],
  "en.m2.ut.person/r1-02": [
    "상"
  ],
  "en.m2.ut.person/r1-03": [
    "who"
  ],
  "en.m2.ut.person/r1-04": [
    "for"
  ],
  "en.m2.ut.person/r1-05": [
    "기본 정보 → 업적 → 내 생각"
  ],
  "en.m2.ut.person/r1-06": [
    "1985"
  ],
  "en.m2.ut.person/r1-07": [
    "He is the coolest actor."
  ],
  "en.m2.ut.person/r1-08": [
    "which",
    "that"
  ],
  "en.m2.ut.person/r1-09": [
    [
      "achieve",
      "이루다"
    ],
    [
      "discover",
      "발견하다"
    ],
    [
      "respect",
      "존경하다"
    ]
  ],
  "en.m2.ut.person/r1-10": [
    "He is",
    "a vet",
    "who helps sick animals."
  ],
  "en.m2.ut.person/r1-11": [
    "his aunt who is a pilot"
  ],
  "en.m2.ut.person/r1-12": [
    "The book which I read was fun."
  ],
  "en.m2.ut.person/r1-13": [
    "sit"
  ],
  "en.m2.ut.person/r1-14": [
    "The man who called me is my uncle.",
    "The man that called me is my uncle."
  ],
  "en.m2.ut.person/r1-15": [
    "I like songs which are calm.",
    "This is the bike that I want."
  ],
  "en.m2.ut.person/r1-16": [
    "She kept painting after she lost her sight."
  ],
  "en.m2.ut.person/r1-17": [
    "Mr. Choi was born in Gwangju.",
    "He built a school for poor kids.",
    "I respect him because he helped poor people."
  ],
  "en.m2.ut.person/r1-18": [
    "She has a song who is very famous."
  ],
  "en.m2.ut.person/r1-19": [
    "who",
    "that"
  ],
  "en.m2.ut.person/r1-20": [
    "Jin is a baker who gave free bread to old people."
  ],
  "en.m2.ut.person/r1-21": [
    "the cook who makes our lunch"
  ],
  "en.m2.ut.person/r1-22": [
    "People call him the father of Korean cartoons."
  ],
  "en.m2.ut.person/r1-23": [
    "She was born in 2001.",
    "She has won three gold medals."
  ],
  "en.m2.ut.person/r1-24": [
    "40 years"
  ],
  "en.m2.ut.person/r1-25": [
    [
      "Ari",
      "bronze"
    ],
    [
      "Ben",
      "silver"
    ],
    [
      "Cal",
      "gold"
    ]
  ],
  "en.m2.ut.person/r2-01": [
    "respect"
  ],
  "en.m2.ut.person/r2-02": [
    "영웅"
  ],
  "en.m2.ut.person/r2-03": [
    "which"
  ],
  "en.m2.ut.person/r2-04": [
    "as"
  ],
  "en.m2.ut.person/r2-05": [
    "그 인물의 업적"
  ],
  "en.m2.ut.person/r2-06": [
    "a scientist"
  ],
  "en.m2.ut.person/r2-07": [
    "He wrote three novels."
  ],
  "en.m2.ut.person/r2-08": [
    "who",
    "that"
  ],
  "en.m2.ut.person/r2-09": [
    [
      "grow up",
      "자라다"
    ],
    [
      "give up",
      "포기하다"
    ],
    [
      "dream of",
      "~을 꿈꾸다"
    ]
  ],
  "en.m2.ut.person/r2-10": [
    "This is",
    "an app",
    "which helps students."
  ],
  "en.m2.ut.person/r2-11": [
    "a book which is about a brave girl"
  ],
  "en.m2.ut.person/r2-12": [
    "I have a cat that sleeps all day."
  ],
  "en.m2.ut.person/r2-13": [
    "runs"
  ],
  "en.m2.ut.person/r2-14": [
    "This is the song which I like.",
    "This is the song that I like.",
    "This is the song I like."
  ],
  "en.m2.ut.person/r2-15": [
    "He is a man who fixes cars.",
    "I know a girl who sings well."
  ],
  "en.m2.ut.person/r2-16": [
    "He planted a million trees."
  ],
  "en.m2.ut.person/r2-17": [
    "Ms. Han is a nurse who works in Ulsan.",
    "She saved many people during a big flood.",
    "I want to learn from her courage."
  ],
  "en.m2.ut.person/r2-18": [
    "He has a goat which follow him to school."
  ],
  "en.m2.ut.person/r2-19": [
    "which",
    "that"
  ],
  "en.m2.ut.person/r2-20": [
    "Min is a coach who trained kids for free."
  ],
  "en.m2.ut.person/r2-21": [
    "a programmer who makes games"
  ],
  "en.m2.ut.person/r2-22": [
    "Many people know her because she is very kind."
  ],
  "en.m2.ut.person/r2-23": [
    "He is the kindest man on Earth.",
    "In my opinion, he deserves a prize."
  ],
  "en.m2.ut.person/r2-24": [
    "4 years"
  ],
  "en.m2.ut.person/r2-25": [
    [
      "Dan",
      "Kenya"
    ],
    [
      "Eva",
      "Peru"
    ],
    [
      "Fin",
      "Spain"
    ]
  ],
  "en.m2.ut.person/r3-01": [
    "brave"
  ],
  "en.m2.ut.person/r3-02": [
    "창의적인"
  ],
  "en.m2.ut.person/r3-03": [
    "who"
  ],
  "en.m2.ut.person/r3-04": [
    "in"
  ],
  "en.m2.ut.person/r3-05": [
    "내 생각과 배울 점"
  ],
  "en.m2.ut.person/r3-06": [
    "a gold medal"
  ],
  "en.m2.ut.person/r3-07": [
    "who"
  ],
  "en.m2.ut.person/r3-08": [
    "which",
    "that"
  ],
  "en.m2.ut.person/r3-09": [
    [
      "a person who writes books",
      "writer"
    ],
    [
      "a person who flies planes",
      "pilot"
    ],
    [
      "a person who cooks in a restaurant",
      "chef"
    ]
  ],
  "en.m2.ut.person/r3-10": [
    "She is",
    "a writer",
    "who won many awards."
  ],
  "en.m2.ut.person/r3-11": [
    "a watch which was her grandpa's"
  ],
  "en.m2.ut.person/r3-12": [
    "The boys who live here are twins."
  ],
  "en.m2.ut.person/r3-13": [
    "for"
  ],
  "en.m2.ut.person/r3-14": [
    "I know a girl who plays the cello.",
    "I know a girl that plays the cello."
  ],
  "en.m2.ut.person/r3-15": [
    "The movie which we saw was sad.",
    "She has a dog that is very big."
  ],
  "en.m2.ut.person/r3-16": [
    "his patience"
  ],
  "en.m2.ut.person/r3-17": [
    "Ms. Lim was born in Jeju.",
    "She became the first woman captain in her town.",
    "I respect her because she never gave up."
  ],
  "en.m2.ut.person/r3-18": [
    "The star which she found it is very bright."
  ],
  "en.m2.ut.person/r3-19": [
    "who",
    "that"
  ],
  "en.m2.ut.person/r3-20": [
    "Yuri is a vet who saved a rare bird."
  ],
  "en.m2.ut.person/r3-21": [
    "He wants to be a doctor who helps poor people."
  ],
  "en.m2.ut.person/r3-22": [
    "어제 나를 도와준 소년"
  ],
  "en.m2.ut.person/r3-23": [
    "She likes green tea.",
    "Her car is white."
  ],
  "en.m2.ut.person/r3-24": [
    "25"
  ],
  "en.m2.ut.person/r3-25": [
    [
      "Gil",
      "save a forest"
    ],
    [
      "Hye",
      "write a song"
    ],
    [
      "Ivo",
      "build a bridge"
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

const nodeIds = ["en.m2.person.words", "en.m2.person.who", "en.m2.person.write", "en.m2.person.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.person");
if (!ut) throw new Error("en.m2.ut.person 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 3단원 Who Is She? 정답", () => {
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

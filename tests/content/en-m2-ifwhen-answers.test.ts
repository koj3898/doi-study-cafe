import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 4단원 What If...? 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T229
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.ifwhen.words/c1": [
    "relieved"
  ],
  "en.m2.ifwhen.words/c2": [
    "긴장한"
  ],
  "en.m2.ifwhen.words/c3": [
    "up"
  ],
  "en.m2.ifwhen.words/p1": [
    [
      "if it",
      "이핏"
    ],
    [
      "when I",
      "웨나이"
    ],
    [
      "look at",
      "루캣"
    ]
  ],
  "en.m2.ifwhen.words/p2": [
    "If it rains"
  ],
  "en.m2.ifwhen.words/r1": [
    "휴대폰 보기"
  ],
  "en.m2.ifwhen.words/r2": [
    "3. If you feel stressed, write your worries in a notebook."
  ],
  "en.m2.ifwhen.words/r3": [
    "bed"
  ],
  "en.m2.ifwhen.words/a1": [
    "upset"
  ],
  "en.m2.ifwhen.words/a2": [
    [
      "worried",
      "걱정하는"
    ],
    [
      "stressed",
      "스트레스받는"
    ],
    [
      "calm",
      "차분한"
    ]
  ],
  "en.m2.ifwhen.words/a3": [
    "when I was young"
  ],
  "en.m2.ifwhen.words/a4": [
    "down"
  ],
  "en.m2.ifwhen.words/a5": [
    "relieved"
  ],
  "en.m2.ifwhen.words/d1": [
    "embarrassed"
  ],
  "en.m2.ifwhen.words/d2": [
    "실망한"
  ],
  "en.m2.ifwhen.words/g1-1": [
    "시험을 잘 마쳤다 – relieved"
  ],
  "en.m2.ifwhen.words/g1-2": [
    "stressed"
  ],
  "en.m2.ifwhen.words/g1-3": [
    [
      "nervous",
      "My hands are shaking."
    ],
    [
      "sleepy",
      "I can't keep my eyes open."
    ],
    [
      "upset",
      "I want to cry."
    ]
  ],
  "en.m2.ifwhen.words/g2-1": [
    "He stayed up late playing games."
  ],
  "en.m2.ifwhen.words/g2-2": [
    "if it",
    "look at"
  ],
  "en.m2.ifwhen.words/g2-3": [
    "I was",
    "nervous",
    "before the test."
  ],
  "en.m2.ifwhen.words/g3-1": [
    "자신 있었다"
  ],
  "en.m2.ifwhen.words/g3-2": [
    "disappointed"
  ],
  "en.m2.ifwhen.words/g3-3": [
    "I try",
    "to",
    "get enough sleep."
  ],
  "en.m2.ifwhen.if/c1": [
    "rains"
  ],
  "en.m2.ifwhen.if/c2": [
    "Although"
  ],
  "en.m2.ifwhen.if/c3": [
    "because"
  ],
  "en.m2.ifwhen.if/p1": [
    [
      "If you are hungry,",
      "eat this sandwich."
    ],
    [
      "Although I was tired,",
      "I finished my homework."
    ],
    [
      "Because it was hot,",
      "we went swimming."
    ]
  ],
  "en.m2.ifwhen.if/p2": [
    "Although it was late, he kept studying."
  ],
  "en.m2.ifwhen.if/r1": [
    "자정까지 게임하기"
  ],
  "en.m2.ifwhen.if/r2": [
    "Although I know it's bad, I can't stop."
  ],
  "en.m2.ifwhen.if/r3": [
    "tired"
  ],
  "en.m2.ifwhen.if/a1": [
    "If you are",
    "tired,",
    "go to bed early."
  ],
  "en.m2.ifwhen.if/a2": [
    "if it snows"
  ],
  "en.m2.ifwhen.if/a3": [
    "gets"
  ],
  "en.m2.ifwhen.if/a4": [
    "Although"
  ],
  "en.m2.ifwhen.if/a5": [
    "Because I was hungry, I ate two bowls."
  ],
  "en.m2.ifwhen.if/d1": [
    "If you don't study, you won't pass."
  ],
  "en.m2.ifwhen.if/d2": [
    "Unless"
  ],
  "en.m2.ifwhen.if/g1-1": [
    "Although – When"
  ],
  "en.m2.ifwhen.if/g1-2": [
    "If it is sunny tomorrow, we will go hiking.",
    "If it's sunny tomorrow, we will go hiking."
  ],
  "en.m2.ifwhen.if/g1-3": [
    "When I am free, I read comics.",
    "If you need help, call me."
  ],
  "en.m2.ifwhen.if/g2-1": [
    "when he finishes his homework"
  ],
  "en.m2.ifwhen.if/g2-2": [
    [
      "if",
      "조건"
    ],
    [
      "because",
      "까닭"
    ],
    [
      "although",
      "반대"
    ]
  ],
  "en.m2.ifwhen.if/g2-3": [
    "She practiced a lot, but she didn't win."
  ],
  "en.m2.ifwhen.if/g3-1": [
    "If you will come early, we can talk."
  ],
  "en.m2.ifwhen.if/g3-2": [
    "because"
  ],
  "en.m2.ifwhen.if/g3-3": [
    "Although",
    "it rained,",
    "we played soccer."
  ],
  "en.m2.ifwhen.listen/c1": [
    "거절"
  ],
  "en.m2.ifwhen.listen/c2": [
    "제안"
  ],
  "en.m2.ifwhen.listen/c3": [
    "window"
  ],
  "en.m2.ifwhen.listen/p1": [
    [
      "Could you help me with this box?",
      "부탁"
    ],
    [
      "How about going to the library?",
      "제안"
    ],
    [
      "You should see a doctor.",
      "조언"
    ]
  ],
  "en.m2.ifwhen.listen/p2": [
    "지금은 도와주기 어렵다"
  ],
  "en.m2.ifwhen.listen/r1": [
    "밤에 휴대폰을 방 밖에 두기"
  ],
  "en.m2.ifwhen.listen/r2": [
    "Mina: If I were you, I'd buy a simple alarm clock."
  ],
  "en.m2.ifwhen.listen/r3": [
    "alarm clock"
  ],
  "en.m2.ifwhen.listen/a1": [
    "사과하려고"
  ],
  "en.m2.ifwhen.listen/a2": [
    "영화를 같이 보지 않는다"
  ],
  "en.m2.ifwhen.listen/a3": [
    "조언"
  ],
  "en.m2.ifwhen.listen/a4": [
    "walk to the park"
  ],
  "en.m2.ifwhen.listen/a5": [
    "음악 소리를 줄인다"
  ],
  "en.m2.ifwhen.listen/d1": [
    "실망했다"
  ],
  "en.m2.ifwhen.listen/d2": [
    "고맙지 않고 짜증이 났다"
  ],
  "en.m2.ifwhen.listen/g1-1": [
    "허락을 구한다"
  ],
  "en.m2.ifwhen.listen/g1-2": [
    "but"
  ],
  "en.m2.ifwhen.listen/g1-3": [
    [
      "친구가 아파 보일 때",
      "You should go home and rest."
    ],
    [
      "무거운 짐을 들 때",
      "Could you help me?"
    ],
    [
      "약속에 늦었을 때",
      "I'm sorry I'm late."
    ]
  ],
  "en.m2.ifwhen.listen/g2-1": [
    "a quieter place to study"
  ],
  "en.m2.ifwhen.listen/g2-2": [
    "I'm afraid I can't.",
    "I'd love to, but I have plans."
  ],
  "en.m2.ifwhen.listen/g2-3": [
    "a restaurant"
  ],
  "en.m2.ifwhen.listen/g3-1": [
    "다른 날을 제안한다"
  ],
  "en.m2.ifwhen.listen/g3-2": [
    "were"
  ],
  "en.m2.ifwhen.listen/g3-3": [
    "Why don't",
    "we",
    "take a break?"
  ],
  "en.m2.ifwhen.listen/g4-1": [
    "4:30"
  ],
  "en.m2.ifwhen.listen/g4-2": [
    "18"
  ],
  "en.m2.ifwhen.listen/g4-3": [
    [
      "Bo",
      "friends"
    ],
    [
      "Cy",
      "grades"
    ],
    [
      "Di",
      "sleep"
    ]
  ],
  "en.m2.ifwhen.theme/c1": [
    "8~10시간"
  ],
  "en.m2.ifwhen.theme/c2": [
    "finish"
  ],
  "en.m2.ifwhen.theme/p1": [
    [
      "teenager",
      "십대"
    ],
    [
      "habit",
      "습관"
    ],
    [
      "focus",
      "집중하다"
    ]
  ],
  "en.m2.ifwhen.theme/p2": [
    "학생들이 더 자면 수업에 더 잘 집중할 수 있다."
  ],
  "en.m2.ifwhen.theme/r1": [
    "등교 시각보다 습관을 먼저 바꿔야 한다."
  ],
  "en.m2.ifwhen.theme/r2": [
    "If students sleep more, they can focus better in class."
  ],
  "en.m2.ut.ifwhen/r1-01": [
    "nervous"
  ],
  "en.m2.ut.ifwhen/r1-02": [
    "걱정하는"
  ],
  "en.m2.ut.ifwhen/r1-03": [
    "study"
  ],
  "en.m2.ut.ifwhen/r1-04": [
    "because"
  ],
  "en.m2.ut.ifwhen/r1-05": [
    "제안"
  ],
  "en.m2.ut.ifwhen/r1-06": [
    "look at it"
  ],
  "en.m2.ut.ifwhen/r1-07": [
    "although"
  ],
  "en.m2.ut.ifwhen/r1-08": [
    "relieved"
  ],
  "en.m2.ut.ifwhen/r1-09": [
    [
      "I'm sorry I broke your cup.",
      "사과"
    ],
    [
      "Can you lend me your book?",
      "부탁"
    ],
    [
      "You should drink more water.",
      "조언"
    ]
  ],
  "en.m2.ut.ifwhen/r1-10": [
    "When I",
    "get home,",
    "I'll call you."
  ],
  "en.m2.ut.ifwhen/r1-11": [
    "같이 갈 수 없다"
  ],
  "en.m2.ut.ifwhen/r1-12": [
    "If it snows tomorrow, we will make a snowman."
  ],
  "en.m2.ut.ifwhen/r1-13": [
    "Although"
  ],
  "en.m2.ut.ifwhen/r1-14": [
    "Because I was sick, I stayed home.",
    "I was sick, so I stayed home."
  ],
  "en.m2.ut.ifwhen/r1-15": [
    "Sorry, I can't.",
    "I'm afraid not."
  ],
  "en.m2.ut.ifwhen/r1-16": [
    "She watches videos in bed."
  ],
  "en.m2.ut.ifwhen/r1-17": [
    "Can you come over on Saturday?",
    "Sorry, I can't. I have a soccer game.",
    "Then how about Sunday?"
  ],
  "en.m2.ut.ifwhen/r1-18": [
    "When he will arrive, we will start."
  ],
  "en.m2.ut.ifwhen/r1-19": [
    "When"
  ],
  "en.m2.ut.ifwhen/r1-20": [
    "미나는 피곤했지만 엄마를 도왔다."
  ],
  "en.m2.ut.ifwhen/r1-21": [
    "a café"
  ],
  "en.m2.ut.ifwhen/r1-22": [
    "If you don't hurry, you'll miss the bus."
  ],
  "en.m2.ut.ifwhen/r1-23": [
    "When it's cold, I wear gloves.",
    "If you feel sick, tell me."
  ],
  "en.m2.ut.ifwhen/r1-24": [
    "7 hours"
  ],
  "en.m2.ut.ifwhen/r1-25": [
    [
      "Ari",
      "12"
    ],
    [
      "Ben",
      "11"
    ],
    [
      "Cal",
      "10"
    ]
  ],
  "en.m2.ut.ifwhen/r2-01": [
    "upset"
  ],
  "en.m2.ut.ifwhen/r2-02": [
    "안심한"
  ],
  "en.m2.ut.ifwhen/r2-03": [
    "wakes"
  ],
  "en.m2.ut.ifwhen/r2-04": [
    "Although"
  ],
  "en.m2.ut.ifwhen/r2-05": [
    "부탁"
  ],
  "en.m2.ut.ifwhen/r2-06": [
    "if it's"
  ],
  "en.m2.ut.ifwhen/r2-07": [
    "if"
  ],
  "en.m2.ut.ifwhen/r2-08": [
    "worried"
  ],
  "en.m2.ut.ifwhen/r2-09": [
    [
      "when",
      "~할 때"
    ],
    [
      "because",
      "~ 때문에"
    ],
    [
      "unless",
      "~하지 않으면"
    ]
  ],
  "en.m2.ut.ifwhen/r2-10": [
    "If you",
    "are hungry,",
    "eat this apple."
  ],
  "en.m2.ut.ifwhen/r2-11": [
    "조언"
  ],
  "en.m2.ut.ifwhen/r2-12": [
    "Although I was full, I ate dessert."
  ],
  "en.m2.ut.ifwhen/r2-13": [
    "because"
  ],
  "en.m2.ut.ifwhen/r2-14": [
    "If it rains, I will take an umbrella.",
    "If it rains, I'll take an umbrella."
  ],
  "en.m2.ut.ifwhen/r2-15": [
    "Why don't we go hiking?",
    "Let's have lunch."
  ],
  "en.m2.ut.ifwhen/r2-16": [
    "He studied every day."
  ],
  "en.m2.ut.ifwhen/r2-17": [
    "I can't sleep well these days.",
    "Why don't you drink warm milk before bed?",
    "That's a good idea."
  ],
  "en.m2.ut.ifwhen/r2-18": [
    "Although he is busy, but he will call you."
  ],
  "en.m2.ut.ifwhen/r2-19": [
    "If"
  ],
  "en.m2.ut.ifwhen/r2-20": [
    "길이 얼어서"
  ],
  "en.m2.ut.ifwhen/r2-21": [
    "go to bed at ten"
  ],
  "en.m2.ut.ifwhen/r2-22": [
    "I can't, because I'm busy."
  ],
  "en.m2.ut.ifwhen/r2-23": [
    "If it is sunny, we'll go out.",
    "If you need help, ask me."
  ],
  "en.m2.ut.ifwhen/r2-24": [
    "8:00"
  ],
  "en.m2.ut.ifwhen/r2-25": [
    [
      "Dan",
      "relieved"
    ],
    [
      "Eva",
      "tired"
    ],
    [
      "Fin",
      "nervous"
    ]
  ],
  "en.m2.ut.ifwhen/r3-01": [
    "stressed"
  ],
  "en.m2.ut.ifwhen/r3-02": [
    "진정하다"
  ],
  "en.m2.ut.ifwhen/r3-03": [
    "misses"
  ],
  "en.m2.ut.ifwhen/r3-04": [
    "because"
  ],
  "en.m2.ut.ifwhen/r3-05": [
    "사과"
  ],
  "en.m2.ut.ifwhen/r3-06": [
    "when I'm"
  ],
  "en.m2.ut.ifwhen/r3-07": [
    "when"
  ],
  "en.m2.ut.ifwhen/r3-08": [
    "stay"
  ],
  "en.m2.ut.ifwhen/r3-09": [
    [
      "embarrassed",
      "I fell down in front of everyone."
    ],
    [
      "disappointed",
      "I didn't get the prize."
    ],
    [
      "confident",
      "I'm ready for the speech."
    ]
  ],
  "en.m2.ut.ifwhen/r3-10": [
    "Although I",
    "was tired,",
    "I finished my homework."
  ],
  "en.m2.ut.ifwhen/r3-11": [
    "허락을 구한다"
  ],
  "en.m2.ut.ifwhen/r3-12": [
    "When I finish this, I'll help you."
  ],
  "en.m2.ut.ifwhen/r3-13": [
    "Although"
  ],
  "en.m2.ut.ifwhen/r3-14": [
    "Although the food was cold, it was delicious.",
    "The food was cold, but it was delicious."
  ],
  "en.m2.ut.ifwhen/r3-15": [
    "You should see a dentist.",
    "If I were you, I'd rest."
  ],
  "en.m2.ut.ifwhen/r3-16": [
    "She slept for nine hours."
  ],
  "en.m2.ut.ifwhen/r3-17": [
    "I'm going to the bookstore. Do you want to come?",
    "Sure. I need a new notebook.",
    "OK, let's go together."
  ],
  "en.m2.ut.ifwhen/r3-18": [
    "Because I was hungry, so I ate early."
  ],
  "en.m2.ut.ifwhen/r3-19": [
    "unless"
  ],
  "en.m2.ut.ifwhen/r3-20": [
    "잠을 충분히 자지 않으면"
  ],
  "en.m2.ut.ifwhen/r3-21": [
    "실망했다"
  ],
  "en.m2.ut.ifwhen/r3-22": [
    "He was nervous, but he gave a great speech."
  ],
  "en.m2.ut.ifwhen/r3-23": [
    "If you're cold, wear my jacket.",
    "Although she was busy, she helped me."
  ],
  "en.m2.ut.ifwhen/r3-24": [
    "1 hour"
  ],
  "en.m2.ut.ifwhen/r3-25": [
    [
      "Gil",
      "suggest"
    ],
    [
      "Hye",
      "refuse"
    ],
    [
      "Ivo",
      "apologize"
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

const nodeIds = ["en.m2.ifwhen.words", "en.m2.ifwhen.if", "en.m2.ifwhen.listen", "en.m2.ifwhen.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.ifwhen");
if (!ut) throw new Error("en.m2.ut.ifwhen 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 4단원 What If...? 정답", () => {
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

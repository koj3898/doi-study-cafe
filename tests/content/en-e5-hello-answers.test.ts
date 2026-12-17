import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 1단원 Hello, I'm ___ (T202) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(인사말을 쓰는 때, 나라·그 나라 사람, 강세 자리, be동사, 묻고 답하기)는 2022 개정 성취기준 6영02-01·6영02-04·6영01-10과
 * 일반적인 영어 사전의 발음 표기로 검토했다. 시차 문제는 서머타임이 아닐 때(표준시) 기준이다. 지문은 모두 공부를 위해 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.hello.words/c1": [
    "Good morning"
  ],
  "en.e5.hello.words/c2": [
    "Good morning!"
  ],
  "en.e5.hello.words/c3": [
    "Korea"
  ],
  "en.e5.hello.words/p1": [
    [
      "Korea",
      "Korean"
    ],
    [
      "China",
      "Chinese"
    ],
    [
      "Japan",
      "Japanese"
    ]
  ],
  "en.e5.hello.words/p2": [
    "re"
  ],
  "en.e5.hello.words/r1": [
    "Canada"
  ],
  "en.e5.hello.words/r2": [
    "Hello! I'm Wei. I'm from China."
  ],
  "en.e5.hello.words/r3": [
    "Japan"
  ],
  "en.e5.hello.words/a1": [
    "오후 2시에 친구를 만났을 때"
  ],
  "en.e5.hello.words/a2": [
    [
      "Good morning",
      "아침에 만났을 때"
    ],
    [
      "Good night",
      "밤에 자러 갈 때"
    ],
    [
      "Goodbye",
      "헤어질 때"
    ]
  ],
  "en.e5.hello.words/a3": [
    "Canada"
  ],
  "en.e5.hello.words/a4": [
    "Korean"
  ],
  "en.e5.hello.words/a5": [
    "Japan"
  ],
  "en.e5.hello.words/d1": [
    "Australia"
  ],
  "en.e5.hello.words/d2": [
    "France"
  ],
  "en.e5.hello.words/g1-1": [
    "저녁에 만났을 때"
  ],
  "en.e5.hello.words/g1-2": [
    "Canadian"
  ],
  "en.e5.hello.words/g1-3": [
    [
      "Hi",
      "안녕 (Hello와 비슷한 짧은 인사)"
    ],
    [
      "See you",
      "또 만나"
    ],
    [
      "Nice to meet you",
      "만나서 반가워"
    ]
  ],
  "en.e5.hello.words/g2-1": [
    "Ja-PAN / Ja-pa-NESE"
  ],
  "en.e5.hello.words/g2-2": [
    "Ca"
  ],
  "en.e5.hello.words/g2-3": [
    "China"
  ],
  "en.e5.hello.words/g3-1": [
    "Good morning!"
  ],
  "en.e5.hello.words/g3-2": [
    "Chinese"
  ],
  "en.e5.hello.words/g3-3": [
    "Emma",
    "is",
    "from",
    "Canada."
  ],
  "en.e5.hello.be/c1": [
    "I'm"
  ],
  "en.e5.hello.be/c2": [
    "This is Jake."
  ],
  "en.e5.hello.be/c3": [
    "am"
  ],
  "en.e5.hello.be/p1": [
    [
      "I",
      "am"
    ],
    [
      "You",
      "are"
    ],
    [
      "She",
      "is"
    ]
  ],
  "en.e5.hello.be/p2": [
    "I am from Japan."
  ],
  "en.e5.hello.be/r1": [
    "a cook"
  ],
  "en.e5.hello.be/r2": [
    "I'm Jiho."
  ],
  "en.e5.hello.be/r3": [
    "She"
  ],
  "en.e5.hello.be/a1": [
    "This",
    "is",
    "my",
    "brother."
  ],
  "en.e5.hello.be/a2": [
    "She"
  ],
  "en.e5.hello.be/a3": [
    "I'm"
  ],
  "en.e5.hello.be/a4": [
    "Leo는 캐나다에서 왔다."
  ],
  "en.e5.hello.be/a5": [
    "I'm eleven."
  ],
  "en.e5.hello.be/d1": [
    "are"
  ],
  "en.e5.hello.be/d2": [
    "are"
  ],
  "en.e5.hello.be/g1-1": [
    "He's"
  ],
  "en.e5.hello.be/g1-2": [
    "is"
  ],
  "en.e5.hello.be/g1-3": [
    [
      "This",
      "is"
    ],
    [
      "We",
      "are"
    ],
    [
      "I",
      "am"
    ]
  ],
  "en.e5.hello.be/g2-1": [
    "She is my aunt."
  ],
  "en.e5.hello.be/g2-2": [
    "He",
    "is",
    "from",
    "China."
  ],
  "en.e5.hello.be/g2-3": [
    "I'm Sora.",
    "This is my uncle."
  ],
  "en.e5.hello.be/g3-1": [
    "This is my sister, Amy. She is nine."
  ],
  "en.e5.hello.be/g3-2": [
    "I'm from Korea."
  ],
  "en.e5.hello.be/g3-3": [
    "할아버지는 부산에서 오셨다."
  ],
  "en.e5.hello.intro/c1": [
    "Nice to meet you, too."
  ],
  "en.e5.hello.intro/c2": [
    "I'm from Korea."
  ],
  "en.e5.hello.intro/c3": [
    "your"
  ],
  "en.e5.hello.intro/p1": [
    [
      "What's your name?",
      "My name is Mina."
    ],
    [
      "How are you?",
      "I'm fine, thank you."
    ],
    [
      "Where are you from?",
      "I'm from Canada."
    ]
  ],
  "en.e5.hello.intro/p2": [
    "My name is Sora."
  ],
  "en.e5.hello.intro/r1": [
    "Canada"
  ],
  "en.e5.hello.intro/r2": [
    "Nice to meet you, too."
  ],
  "en.e5.hello.intro/r3": [
    "조금 긴장했지만 괜찮다."
  ],
  "en.e5.hello.intro/a1": [
    "Hello! My name is Ben.",
    "Hi, Ben! I'm Sora. Nice to meet you.",
    "Nice to meet you, too."
  ],
  "en.e5.hello.intro/a2": [
    "I'm fine, thank you."
  ],
  "en.e5.hello.intro/a3": [
    "Where",
    "are",
    "you",
    "from?"
  ],
  "en.e5.hello.intro/a4": [
    "too"
  ],
  "en.e5.hello.intro/a5": [
    "Good morning, Ms. Kim."
  ],
  "en.e5.hello.intro/d1": [
    "I'm eleven years old."
  ],
  "en.e5.hello.intro/d2": [
    "tomorrow"
  ],
  "en.e5.hello.intro/g1-1": [
    "Where are you from?"
  ],
  "en.e5.hello.intro/g1-2": [
    "are"
  ],
  "en.e5.hello.intro/g1-3": [
    [
      "Thank you.",
      "You're welcome."
    ],
    [
      "Goodbye.",
      "See you later."
    ],
    [
      "How are you?",
      "Not bad, thanks."
    ]
  ],
  "en.e5.hello.intro/g2-1": [
    "B: I'm from Brazil."
  ],
  "en.e5.hello.intro/g2-2": [
    "벤과 케이트는 둘 다 호주에서 왔다."
  ],
  "en.e5.hello.intro/g2-3": [
    "A: Hi! What's your name?",
    "B: My name is Yuna. What's your name?",
    "A: I'm Sam. Nice to meet you, Yuna.",
    "B: Nice to meet you, too, Sam."
  ],
  "en.e5.hello.intro/g3-1": [
    "눈을 보며 악수한다."
  ],
  "en.e5.hello.intro/g3-2": [
    "I'm Leo.",
    "I am Leo."
  ],
  "en.e5.hello.intro/g3-3": [
    "Hi, Emma! My name is Jiho."
  ],
  "en.e5.hello.intro/g4-1": [
    "I'm Mia. I'm from France."
  ],
  "en.e5.hello.intro/g4-2": [
    "Ms. Lee: Good morning, class. This is Ravi.",
    "Ravi: Hello! I'm Ravi. I'm from India.",
    "Ella: Hi, Ravi! I'm Ella. India is far from here! Nice to meet you.",
    "Ravi: Nice to meet you, too, Ella."
  ],
  "en.e5.hello.intro/g4-3": [
    "Canadian"
  ],
  "en.e5.hello.theme/c1": [
    "the wai"
  ],
  "en.e5.hello.theme/c2": [
    "hands"
  ],
  "en.e5.hello.theme/p1": [
    [
      "bow",
      "고개 숙여 절하다"
    ],
    [
      "shake hands",
      "악수하다"
    ],
    [
      "press noses together",
      "코를 맞대다"
    ]
  ],
  "en.e5.hello.theme/p2": [
    "~라고 부른다"
  ],
  "en.e5.hello.theme/r1": [
    "다른 나라에 가면 그 나라 인사법을 쓰고 싶다."
  ],
  "en.e5.hello.theme/r2": [
    "Some people don't like touching."
  ],
  "en.e5.ut.hello/r1-01": [
    "Good evening"
  ],
  "en.e5.ut.hello/r1-02": [
    "Good night."
  ],
  "en.e5.ut.hello/r1-03": [
    "중국"
  ],
  "en.e5.ut.hello/r1-04": [
    "am"
  ],
  "en.e5.ut.hello/r1-05": [
    "She's"
  ],
  "en.e5.ut.hello/r1-06": [
    "I'm good, thanks."
  ],
  "en.e5.ut.hello/r1-07": [
    "He"
  ],
  "en.e5.ut.hello/r1-08": [
    "China"
  ],
  "en.e5.ut.hello/r1-09": [
    [
      "What's your name?",
      "I'm Yuna."
    ],
    [
      "Where are you from?",
      "I'm from Japan."
    ],
    [
      "Nice to meet you.",
      "Nice to meet you, too."
    ]
  ],
  "en.e5.ut.hello/r1-10": [
    "This",
    "is",
    "my",
    "friend,",
    "Mina."
  ],
  "en.e5.ut.hello/r1-11": [
    "My name is Jake."
  ],
  "en.e5.ut.hello/r1-12": [
    "Japanese"
  ],
  "en.e5.ut.hello/r1-13": [
    "He is from Canada."
  ],
  "en.e5.ut.hello/r1-14": [
    "Good afternoon!"
  ],
  "en.e5.ut.hello/r1-15": [
    "This is my brother.",
    "This is Ms. Park."
  ],
  "en.e5.ut.hello/r1-16": [
    "소피아는 말하는 사람의 친구이고 브라질에서 왔다."
  ],
  "en.e5.ut.hello/r1-17": [
    "A: Hi! I'm Tom. Where are you from?",
    "B: I'm from Korea.",
    "A: Oh, Korea! Nice to meet you."
  ],
  "en.e5.ut.hello/r1-18": [
    "She is",
    "She's"
  ],
  "en.e5.ut.hello/r1-19": [
    "I from England."
  ],
  "en.e5.ut.hello/r1-20": [
    "Korea, Japan"
  ],
  "en.e5.ut.hello/r1-21": [
    "Good morning!"
  ],
  "en.e5.ut.hello/r1-22": [
    "B: I'm from Japan.",
    "B: My name is Ken."
  ],
  "en.e5.ut.hello/r1-23": [
    "I'm from Spain."
  ],
  "en.e5.ut.hello/r1-24": [
    [
      "Anna",
      "Korea"
    ],
    [
      "Bo",
      "China"
    ],
    [
      "Cleo",
      "Canada"
    ]
  ],
  "en.e5.ut.hello/r1-25": [
    "Mr. Brown: Good morning! Kai, this is Nori.",
    "Nori: Hi, Kai! I'm from Japan.",
    "Kai: Me too! I'm from Japan.",
    "Mr. Brown: You are both from Japan!"
  ],
  "en.e5.ut.hello/r2-01": [
    "Goodbye"
  ],
  "en.e5.ut.hello/r2-02": [
    "Good morning, Mom!"
  ],
  "en.e5.ut.hello/r2-03": [
    "캐나다"
  ],
  "en.e5.ut.hello/r2-04": [
    "are"
  ],
  "en.e5.ut.hello/r2-05": [
    "I'm happy."
  ],
  "en.e5.ut.hello/r2-06": [
    "I'm from Canada."
  ],
  "en.e5.ut.hello/r2-07": [
    "She"
  ],
  "en.e5.ut.hello/r2-08": [
    "Canada"
  ],
  "en.e5.ut.hello/r2-09": [
    [
      "Canada",
      "Canadian"
    ],
    [
      "Korea",
      "Korean"
    ],
    [
      "China",
      "Chinese"
    ]
  ],
  "en.e5.ut.hello/r2-10": [
    "I'm",
    "from",
    "Korea."
  ],
  "en.e5.ut.hello/r2-11": [
    "Nice to meet you, too."
  ],
  "en.e5.ut.hello/r2-12": [
    "My"
  ],
  "en.e5.ut.hello/r2-13": [
    "This is my uncle."
  ],
  "en.e5.ut.hello/r2-14": [
    "Good evening!"
  ],
  "en.e5.ut.hello/r2-15": [
    "I'm Ben.",
    "I'm from England."
  ],
  "en.e5.ut.hello/r2-16": [
    "할머니는 일흔 살이고 친절하시다."
  ],
  "en.e5.ut.hello/r2-17": [
    "A: Good morning, Lisa! How are you?",
    "B: I'm fine, thank you. And you?",
    "A: I'm great!"
  ],
  "en.e5.ut.hello/r2-18": [
    "He is",
    "He's"
  ],
  "en.e5.ut.hello/r2-19": [
    "She is a cook."
  ],
  "en.e5.ut.hello/r2-20": [
    "nese"
  ],
  "en.e5.ut.hello/r2-21": [
    "Good afternoon!"
  ],
  "en.e5.ut.hello/r2-22": [
    "벤도 캐나다에서 왔다."
  ],
  "en.e5.ut.hello/r2-23": [
    "My name is Leo."
  ],
  "en.e5.ut.hello/r2-24": [
    [
      "Amy",
      "Japan"
    ],
    [
      "Ben",
      "Korea"
    ],
    [
      "Carl",
      "Canada"
    ]
  ],
  "en.e5.ut.hello/r2-25": [
    "I from Korea.",
    "He is my mom."
  ],
  "en.e5.ut.hello/r3-01": [
    "Good afternoon"
  ],
  "en.e5.ut.hello/r3-02": [
    "See you!"
  ],
  "en.e5.ut.hello/r3-03": [
    "일본"
  ],
  "en.e5.ut.hello/r3-04": [
    "is"
  ],
  "en.e5.ut.hello/r3-05": [
    "He's my friend."
  ],
  "en.e5.ut.hello/r3-06": [
    "I'm Lily."
  ],
  "en.e5.ut.hello/r3-07": [
    "He"
  ],
  "en.e5.ut.hello/r3-08": [
    "Japan"
  ],
  "en.e5.ut.hello/r3-09": [
    [
      "Good afternoon",
      "오후에 만났을 때"
    ],
    [
      "Good evening",
      "저녁에 만났을 때"
    ],
    [
      "See you",
      "헤어질 때"
    ]
  ],
  "en.e5.ut.hello/r3-10": [
    "She",
    "is",
    "from",
    "Japan."
  ],
  "en.e5.ut.hello/r3-11": [
    "I'm from China."
  ],
  "en.e5.ut.hello/r3-12": [
    "Canadian"
  ],
  "en.e5.ut.hello/r3-13": [
    "I am eleven."
  ],
  "en.e5.ut.hello/r3-14": [
    "Hello, Mr. Brown!"
  ],
  "en.e5.ut.hello/r3-15": [
    "This is my dad.",
    "This is my uncle."
  ],
  "en.e5.ut.hello/r3-16": [
    "말하는 사람은 하준이고 열한 살이며 한국에서 왔다."
  ],
  "en.e5.ut.hello/r3-17": [
    "A: Hello! I'm Ted.",
    "B: Hi, Ted! I'm Mia. Nice to meet you.",
    "B: I'm from Australia."
  ],
  "en.e5.ut.hello/r3-18": [
    "She is",
    "She's"
  ],
  "en.e5.ut.hello/r3-19": [
    "I'm Leo."
  ],
  "en.e5.ut.hello/r3-20": [
    "China, Canada"
  ],
  "en.e5.ut.hello/r3-21": [
    "전날 오후 5시라서 Good afternoon!"
  ],
  "en.e5.ut.hello/r3-22": [
    "A: Nice to meet you, Ella.",
    "B: Nice to meet you, too."
  ],
  "en.e5.ut.hello/r3-23": [
    "He is from China.",
    "He's from China."
  ],
  "en.e5.ut.hello/r3-24": [
    [
      "Dan",
      "eleven"
    ],
    [
      "Eva",
      "twelve"
    ],
    [
      "Fin",
      "ten"
    ]
  ],
  "en.e5.ut.hello/r3-25": [
    "Mina: Hi, I'm Mina. I'm eleven.",
    "Liam: Hi, Mina! I'm Liam. I'm twelve.",
    "Liam: Oh, my sister is eleven, too!",
    "Mina: Nice! What's her name?"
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

const nodeIds = ["en.e5.hello.words", "en.e5.hello.be", "en.e5.hello.intro", "en.e5.hello.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.hello");
if (!ut) throw new Error("en.e5.ut.hello 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 Hello, I'm ___ 정답 (T202)", () => {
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

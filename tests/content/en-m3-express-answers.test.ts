import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 1단원 Express Yourself 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T234
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.express.words/c1": [
    "anxious"
  ],
  "en.m3.express.words/c2": [
    "자신 있는"
  ],
  "en.m3.express.words/c3": [
    "satisfied",
    "happy"
  ],
  "en.m3.express.words/p1": [
    [
      "positive",
      "negative"
    ],
    [
      "satisfied",
      "dissatisfied"
    ],
    [
      "confident",
      "shy"
    ]
  ],
  "en.m3.express.words/p2": [
    "about"
  ],
  "en.m3.express.words/r1": [
    "anxious"
  ],
  "en.m3.express.words/r2": [
    "Comment: \"I feel anxious, but I try to stay positive.\" – Grade 9 student"
  ],
  "en.m3.express.words/r3": [
    "25",
    "25%"
  ],
  "en.m3.express.words/a1": [
    "thrilled"
  ],
  "en.m3.express.words/a2": [
    [
      "impressed",
      "감명받은"
    ],
    [
      "frustrated",
      "답답한"
    ],
    [
      "doubtful",
      "의심스러워하는"
    ]
  ],
  "en.m3.express.words/a3": [
    "doubtful"
  ],
  "en.m3.express.words/a4": [
    "impressed",
    "moved"
  ],
  "en.m3.express.words/a5": [
    "positive"
  ],
  "en.m3.express.words/d1": [
    "furious"
  ],
  "en.m3.express.words/d2": [
    "extremely happy"
  ],
  "en.m3.express.words/g1-1": [
    "컴퓨터가 계속 멈춘다 – frustrated"
  ],
  "en.m3.express.words/g1-2": [
    "negative"
  ],
  "en.m3.express.words/g1-3": [
    [
      "anxious",
      "What if I fail?"
    ],
    [
      "satisfied",
      "I'm happy with the result."
    ],
    [
      "impressed",
      "Wow, that was amazing!"
    ]
  ],
  "en.m3.express.words/g2-1": [
    "anxious → relieved"
  ],
  "en.m3.express.words/g2-2": [
    "confident",
    "passionate"
  ],
  "en.m3.express.words/g2-3": [
    "I'm",
    "satisfied",
    "with my result."
  ],
  "en.m3.express.words/g3-1": [
    "confident"
  ],
  "en.m3.express.words/g3-2": [
    "furious"
  ],
  "en.m3.express.words/g3-3": [
    "She is",
    "passionate",
    "about animals."
  ],
  "en.m3.express.what/c1": [
    "What"
  ],
  "en.m3.express.what/c2": [
    "This is what I bought."
  ],
  "en.m3.express.what/c3": [
    "what"
  ],
  "en.m3.express.what/p1": [
    [
      "It was Tom that called me.",
      "Tom"
    ],
    [
      "It was at the park that I lost my key.",
      "at the park"
    ],
    [
      "It is music that makes me happy.",
      "music"
    ]
  ],
  "en.m3.express.what/p2": [
    "It was at the library that I met Jiho."
  ],
  "en.m3.express.what/r1": [
    "작은 행동이 중요하다"
  ],
  "en.m3.express.what/r2": [
    "It was my best friend Dami that made a poster for our club."
  ],
  "en.m3.express.what/r3": [
    "clean"
  ],
  "en.m3.express.what/a1": [
    "What",
    "I like",
    "is your smile."
  ],
  "en.m3.express.what/a2": [
    "his grandmother"
  ],
  "en.m3.express.what/a3": [
    "what"
  ],
  "en.m3.express.what/a4": [
    "that"
  ],
  "en.m3.express.what/a5": [
    "The book that I read was fun."
  ],
  "en.m3.express.what/d1": [
    "나는 어제 정말 너에게 전화했어."
  ],
  "en.m3.express.what/d2": [
    "He does love soccer."
  ],
  "en.m3.express.what/g1-1": [
    "This is the song ___ I like."
  ],
  "en.m3.express.what/g1-2": [
    "What surprised me was his answer.",
    "The thing that surprised me was his answer.",
    "The thing which surprised me was his answer."
  ],
  "en.m3.express.what/g1-3": [
    "What he said was true.",
    "It was Sumi that helped me."
  ],
  "en.m3.express.what/g2-1": [
    "a quiet place to read"
  ],
  "en.m3.express.what/g2-2": [
    [
      "What I need is time.",
      "내게 필요한 것은 시간이다."
    ],
    [
      "It is time that I need.",
      "내게 필요한 것은 바로 시간이다."
    ],
    [
      "I need the time that you have.",
      "나는 네가 가진 그 시간이 필요하다."
    ]
  ],
  "en.m3.express.what/g2-3": [
    "The rain ruined our picnic."
  ],
  "en.m3.express.what/g3-1": [
    "It was my dad what fixed the bike."
  ],
  "en.m3.express.what/g3-2": [
    "What"
  ],
  "en.m3.express.what/g3-3": [
    "It was",
    "the book",
    "that changed me."
  ],
  "en.m3.express.talk/c1": [
    "I strongly believe that we need more parks."
  ],
  "en.m3.express.talk/c2": [
    "kindness"
  ],
  "en.m3.express.talk/c3": [
    "strongly"
  ],
  "en.m3.express.talk/p1": [
    [
      "낱말",
      "I definitely agree."
    ],
    [
      "문장 틀",
      "What matters is our safety."
    ],
    [
      "동사 강조",
      "I do care about you."
    ]
  ],
  "en.m3.express.talk/p2": [
    "핵심 한두 곳만 강조하고 나머지는 차분히 말한다"
  ],
  "en.m3.express.talk/r1": [
    "점심시간에 친구와 이야기하기"
  ],
  "en.m3.express.talk/r2": [
    "Minsu: I understand, but I do need my phone to check messages from my parents."
  ],
  "en.m3.express.talk/r3": [
    "week"
  ],
  "en.m3.express.talk/a1": [
    "Students need more sleep."
  ],
  "en.m3.express.talk/a2": [
    "정말로 들어가고 싶은 마음"
  ],
  "en.m3.express.talk/a3": [
    "In my opinion, we could try another way."
  ],
  "en.m3.express.talk/a4": [
    "What",
    "matters most",
    "is our safety."
  ],
  "en.m3.express.talk/a5": [
    "Teamwork helped them win."
  ],
  "en.m3.express.talk/d1": [
    "아무도 하루 종일 공부하고 싶지 않다."
  ],
  "en.m3.express.talk/d2": [
    "It is really wonderful."
  ],
  "en.m3.express.talk/g1-1": [
    "together"
  ],
  "en.m3.express.talk/g1-2": [
    "do",
    "really"
  ],
  "en.m3.express.talk/g1-3": [
    [
      "I'm absolutely sure.",
      "아주 강하게"
    ],
    [
      "I think so.",
      "보통으로"
    ],
    [
      "Maybe, I'm not sure.",
      "조심스럽게"
    ]
  ],
  "en.m3.express.talk/g2-1": [
    "safety"
  ],
  "en.m3.express.talk/g2-2": [
    "I strongly disagree.",
    "What we need is change."
  ],
  "en.m3.express.talk/g2-3": [
    "네 마음은 정말 이해하지만 동의할 수는 없어."
  ],
  "en.m3.express.talk/g3-1": [
    "We should use less plastic."
  ],
  "en.m3.express.talk/g3-2": [
    "What"
  ],
  "en.m3.express.talk/g3-3": [
    "I strongly",
    "believe that",
    "we can do it."
  ],
  "en.m3.express.talk/g4-1": [
    "아니다, 14명은 절반이 안 된다"
  ],
  "en.m3.express.talk/g4-2": [
    "Bo"
  ],
  "en.m3.express.talk/g4-3": [
    [
      "Dan",
      "money"
    ],
    [
      "Eve",
      "time"
    ],
    [
      "Fin",
      "health"
    ]
  ],
  "en.m3.express.theme/c1": [
    "18살"
  ],
  "en.m3.express.theme/c2": [
    "experience"
  ],
  "en.m3.express.theme/p1": [
    [
      "election",
      "선거"
    ],
    [
      "affect",
      "영향을 주다"
    ],
    [
      "prepared",
      "준비된"
    ]
  ],
  "en.m3.express.theme/p2": [
    "중요한 것은 나이가 아니라 관심이다."
  ],
  "en.m3.express.theme/r1": [
    "좋은 선택에는 경험이 필요하니 18살이 낫다."
  ],
  "en.m3.express.theme/r2": [
    "I strongly believe 16 is old enough."
  ],
  "en.m3.ut.express/r1-01": [
    "confident"
  ],
  "en.m3.ut.express/r1-02": [
    "답답한"
  ],
  "en.m3.ut.express/r1-03": [
    "What"
  ],
  "en.m3.ut.express/r1-04": [
    "that"
  ],
  "en.m3.ut.express/r1-05": [
    "I'm absolutely sure about it."
  ],
  "en.m3.ut.express/r1-06": [
    "What I need"
  ],
  "en.m3.ut.express/r1-07": [
    "with"
  ],
  "en.m3.ut.express/r1-08": [
    "passionate"
  ],
  "en.m3.ut.express/r1-09": [
    [
      "anxious",
      "I have a big test tomorrow."
    ],
    [
      "impressed",
      "His painting was amazing."
    ],
    [
      "frustrated",
      "The door won't open again!"
    ]
  ],
  "en.m3.ut.express/r1-10": [
    "What",
    "he said",
    "was true."
  ],
  "en.m3.ut.express/r1-11": [
    "her coach"
  ],
  "en.m3.ut.express/r1-12": [
    "I bought what I needed."
  ],
  "en.m3.ut.express/r1-13": [
    "좋아한다는 것을 강조한다"
  ],
  "en.m3.ut.express/r1-14": [
    "This is the bag that I lost.",
    "This is the bag which I lost.",
    "This is what I lost.",
    "This is the bag I lost."
  ],
  "en.m3.ut.express/r1-15": [
    "I can do it!",
    "Let's try again!"
  ],
  "en.m3.ut.express/r1-16": [
    "He finished the project by himself."
  ],
  "en.m3.ut.express/r1-17": [
    "A: I strongly believe we need a quiet room.",
    "A: What students need is a place to rest.",
    "B: That's fair. Let's try it."
  ],
  "en.m3.ut.express/r1-18": [
    "It was in Busan what I was born."
  ],
  "en.m3.ut.express/r1-19": [
    "what"
  ],
  "en.m3.ut.express/r1-20": [
    "친절해야 한다"
  ],
  "en.m3.ut.express/r1-21": [
    "doubtful → confident"
  ],
  "en.m3.ut.express/r1-22": [
    "누구나 아이스크림을 좋아한다."
  ],
  "en.m3.ut.express/r1-23": [
    "What she wrote was beautiful.",
    "It is music that I love."
  ],
  "en.m3.ut.express/r1-24": [
    "75%"
  ],
  "en.m3.ut.express/r1-25": [
    [
      "Ari",
      "satisfied"
    ],
    [
      "Bea",
      "thrilled"
    ],
    [
      "Cid",
      "anxious"
    ]
  ],
  "en.m3.ut.express/r2-01": [
    "passionate"
  ],
  "en.m3.ut.express/r2-02": [
    "감명받은"
  ],
  "en.m3.ut.express/r2-03": [
    "what"
  ],
  "en.m3.ut.express/r2-04": [
    "that"
  ],
  "en.m3.ut.express/r2-05": [
    "Maybe we could try it."
  ],
  "en.m3.ut.express/r2-06": [
    "It was Mina that"
  ],
  "en.m3.ut.express/r2-07": [
    "about"
  ],
  "en.m3.ut.express/r2-08": [
    "doubtful"
  ],
  "en.m3.ut.express/r2-09": [
    [
      "It was Dad that cooked.",
      "Dad"
    ],
    [
      "It was on Monday that it snowed.",
      "on Monday"
    ],
    [
      "It is love that we need.",
      "love"
    ]
  ],
  "en.m3.ut.express/r2-10": [
    "What",
    "surprised me",
    "was her answer."
  ],
  "en.m3.ut.express/r2-11": [
    "more time with family"
  ],
  "en.m3.ut.express/r2-12": [
    "The movie that we saw was long."
  ],
  "en.m3.ut.express/r2-13": [
    "그녀는 정말 열심히 일한다."
  ],
  "en.m3.ut.express/r2-14": [
    "What I want is peace.",
    "The thing that I want is peace.",
    "The thing which I want is peace.",
    "The thing I want is peace."
  ],
  "en.m3.ut.express/r2-15": [
    "I definitely think so.",
    "I do believe it."
  ],
  "en.m3.ut.express/r2-16": [
    "Her computer keeps freezing."
  ],
  "en.m3.ut.express/r2-17": [
    "Our beaches are full of plastic.",
    "What we need is a change in our habits.",
    "So let's use less plastic."
  ],
  "en.m3.ut.express/r2-18": [
    "It is Jun what broke the cup."
  ],
  "en.m3.ut.express/r2-19": [
    "What"
  ],
  "en.m3.ut.express/r2-20": [
    "음악"
  ],
  "en.m3.ut.express/r2-21": [
    "honesty"
  ],
  "en.m3.ut.express/r2-22": [
    "This view is really amazing."
  ],
  "en.m3.ut.express/r2-23": [
    "It was at night that I heard it.",
    "I know what you mean."
  ],
  "en.m3.ut.express/r2-24": [
    "5 minutes"
  ],
  "en.m3.ut.express/r2-25": [
    [
      "Dia",
      "confident"
    ],
    [
      "Eli",
      "doubtful"
    ],
    [
      "Fay",
      "shy"
    ]
  ],
  "en.m3.ut.express/r3-01": [
    "satisfied"
  ],
  "en.m3.ut.express/r3-02": [
    "의심스러워하는"
  ],
  "en.m3.ut.express/r3-03": [
    "what"
  ],
  "en.m3.ut.express/r3-04": [
    "that"
  ],
  "en.m3.ut.express/r3-05": [
    "What I want to say is ~"
  ],
  "en.m3.ut.express/r3-06": [
    "I do believe"
  ],
  "en.m3.ut.express/r3-07": [
    "by"
  ],
  "en.m3.ut.express/r3-08": [
    "thrilled"
  ],
  "en.m3.ut.express/r3-09": [
    [
      "I'm definitely right.",
      "강하게"
    ],
    [
      "I think so.",
      "보통으로"
    ],
    [
      "Perhaps, but I'm not sure.",
      "조심스럽게"
    ]
  ],
  "en.m3.ut.express/r3-10": [
    "It was",
    "the trip",
    "that changed me."
  ],
  "en.m3.ut.express/r3-11": [
    "last summer"
  ],
  "en.m3.ut.express/r3-12": [
    "What he cooked was delicious."
  ],
  "en.m3.ut.express/r3-13": [
    "문을 정말 잠갔다는 것"
  ],
  "en.m3.ut.express/r3-14": [
    "I like the cake that Mom made.",
    "I like the cake which Mom made.",
    "I like what Mom made.",
    "I like the cake Mom made."
  ],
  "en.m3.ut.express/r3-15": [
    "It will never work.",
    "Why bother?"
  ],
  "en.m3.ut.express/r3-16": [
    "A young girl gave a great speech."
  ],
  "en.m3.ut.express/r3-17": [
    "A: I strongly believe we need longer breaks.",
    "B: I do understand, but it is safety that comes first.",
    "A: That's fair. Let's think about both."
  ],
  "en.m3.ut.express/r3-18": [
    "The thing what I lost was my key."
  ],
  "en.m3.ut.express/r3-19": [
    "that"
  ],
  "en.m3.ut.express/r3-20": [
    "노력"
  ],
  "en.m3.ut.express/r3-21": [
    "Everyone should learn to swim."
  ],
  "en.m3.ut.express/r3-22": [
    "아무도 영원히 혼자이고 싶지 않다."
  ],
  "en.m3.ut.express/r3-23": [
    "It was Kim that won.",
    "Tell me what happened."
  ],
  "en.m3.ut.express/r3-24": [
    "40"
  ],
  "en.m3.ut.express/r3-25": [
    [
      "Gil",
      "not sure"
    ],
    [
      "Hye",
      "against"
    ],
    [
      "Ivo",
      "for"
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

const nodeIds = ["en.m3.express.words", "en.m3.express.what", "en.m3.express.talk", "en.m3.express.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.express");
if (!ut) throw new Error("en.m3.ut.express 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 1단원 Express Yourself 정답", () => {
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

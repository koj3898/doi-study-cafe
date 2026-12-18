import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 8단원 Why Is That? (T217) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.why.opinion/c1": [
    "위험한"
  ],
  "en.e6.why.opinion/c2": [
    "fun"
  ],
  "en.e6.why.opinion/c3": [
    "noisy",
    "loud"
  ],
  "en.e6.why.opinion/p1": [
    [
      "safe",
      "dangerous"
    ],
    [
      "quiet",
      "noisy"
    ]
  ],
  "en.e6.why.opinion/p2": [
    "It's a good idea."
  ],
  "en.e6.why.opinion/r1": [
    "위험하다"
  ],
  "en.e6.why.opinion/r2": [
    "Ara: I think the science museum is exciting. It's also helpful for our study."
  ],
  "en.e6.why.opinion/r3": [
    "fun"
  ],
  "en.e6.why.opinion/a1": [
    "helpful"
  ],
  "en.e6.why.opinion/a2": [
    [
      "important",
      "중요한"
    ],
    [
      "exciting",
      "신나는"
    ],
    [
      "quiet",
      "조용한"
    ]
  ],
  "en.e6.why.opinion/a3": [
    "그 게임은 지루해."
  ],
  "en.e6.why.opinion/a4": [
    "safe"
  ],
  "en.e6.why.opinion/a5": [
    "도서관은 조용해서 좋은 곳이다."
  ],
  "en.e6.why.opinion/d1": [
    "조금 시끄러운"
  ],
  "en.e6.why.opinion/d2": [
    "그건 너무 위험해."
  ],
  "en.e6.why.opinion/g1-1": [
    "safe, helpful, fun"
  ],
  "en.e6.why.opinion/g1-2": [
    "important"
  ],
  "en.e6.why.opinion/g1-3": [
    [
      "fun",
      "boring"
    ],
    [
      "a good idea",
      "a bad idea"
    ],
    [
      "helpful",
      "not helpful"
    ]
  ],
  "en.e6.why.opinion/g2-1": [
    "신나지만 조금 시끄러운 곳"
  ],
  "en.e6.why.opinion/g2-2": [
    "It's a bad idea.",
    "It's too dangerous."
  ],
  "en.e6.why.opinion/g2-3": [
    "I think",
    "it",
    "is a good idea."
  ],
  "en.e6.why.opinion/g3-1": [
    "I think the pool is safe."
  ],
  "en.e6.why.opinion/g3-2": [
    "exciting"
  ],
  "en.e6.why.opinion/g3-3": [
    "It's",
    "too",
    "noisy."
  ],
  "en.e6.why.because/c1": [
    "Why"
  ],
  "en.e6.why.because/c2": [
    "꽃을 볼 수 있어서"
  ],
  "en.e6.why.because/c3": [
    "Because"
  ],
  "en.e6.why.because/p1": [
    "Because I can swim."
  ],
  "en.e6.why.because/p2": [
    "Because it is fun."
  ],
  "en.e6.why.because/r1": [
    "스키를 탈 수 있어서"
  ],
  "en.e6.why.because/r2": [
    "Ben: Why do you like winter?"
  ],
  "en.e6.why.because/r3": [
    "think"
  ],
  "en.e6.why.because/a1": [
    "Why do you like cats?"
  ],
  "en.e6.why.because/a2": [
    "Why"
  ],
  "en.e6.why.because/a3": [
    "Because I can see many animals."
  ],
  "en.e6.why.because/a4": [
    "Because",
    "it is",
    "fun."
  ],
  "en.e6.why.because/a5": [
    "축구가 신난다고 생각한다."
  ],
  "en.e6.why.because/d1": [
    "너는 어떻게 생각해?"
  ],
  "en.e6.why.because/d2": [
    "Because it's safe."
  ],
  "en.e6.why.because/g1-1": [
    "A: Why do you like dogs? B: Because they are cute."
  ],
  "en.e6.why.because/g1-2": [
    "think"
  ],
  "en.e6.why.because/g1-3": [
    [
      "Why do you like spring?",
      "Because I can see flowers."
    ],
    [
      "What season do you like?",
      "I like spring."
    ],
    [
      "Where is the park?",
      "It's next to the school."
    ]
  ],
  "en.e6.why.because/g2-1": [
    "너무 더워서"
  ],
  "en.e6.why.because/g2-2": [
    "Because I can fly a kite.",
    "I think it is safe."
  ],
  "en.e6.why.because/g2-3": [
    "I like fall",
    "because",
    "it's cool."
  ],
  "en.e6.why.because/g3-1": [
    "I can make a snowman"
  ],
  "en.e6.why.because/g3-2": [
    "so"
  ],
  "en.e6.why.because/g3-3": [
    "Why",
    "do you",
    "like math?"
  ],
  "en.e6.why.talk/c1": [
    "For example"
  ],
  "en.e6.why.talk/c2": [
    "매일 아침 독서 시간을 갖는 것은 좋은 생각이다."
  ],
  "en.e6.why.talk/c3": [
    "agree"
  ],
  "en.e6.why.talk/p1": [
    "Because reading is fun and helpful."
  ],
  "en.e6.why.talk/p2": [
    "Because trees give us clean air."
  ],
  "en.e6.why.talk/r1": [
    "책 읽기가 재미있고 도움이 되어서"
  ],
  "en.e6.why.talk/r2": [
    "I think it's a good idea.",
    "So I think we should have a reading time every morning."
  ],
  "en.e6.why.talk/r3": [
    "example"
  ],
  "en.e6.why.talk/a1": [
    "소풍은 공원으로 가는 게 좋다."
  ],
  "en.e6.why.talk/a2": [
    [
      "Minho",
      "we can play more"
    ],
    [
      "Sora",
      "we need time for classes"
    ],
    [
      "Tae",
      "we can eat slowly"
    ]
  ],
  "en.e6.why.talk/a3": [
    "I don't agree. Because we need time for classes."
  ],
  "en.e6.why.talk/a4": [
    "So",
    "I think",
    "it's a good idea."
  ],
  "en.e6.why.talk/a5": [
    "자전거를 타면 다리가 튼튼해진다."
  ],
  "en.e6.why.talk/d1": [
    "나는 반대야."
  ],
  "en.e6.why.talk/d2": [
    "That's a good point."
  ],
  "en.e6.why.talk/g1-1": [
    "의견 → 까닭 → 예 → 다시 의견"
  ],
  "en.e6.why.talk/g1-2": [
    "So"
  ],
  "en.e6.why.talk/g1-3": [
    [
      "I think it's a good idea.",
      "의견"
    ],
    [
      "Because it's helpful.",
      "까닭"
    ],
    [
      "For example, we can learn words.",
      "예"
    ]
  ],
  "en.e6.why.talk/g2-1": [
    "너무 비싸서"
  ],
  "en.e6.why.talk/g2-2": [
    "I don't agree. Because it's dangerous.",
    "I see your point, but I don't agree."
  ],
  "en.e6.why.talk/g2-3": [
    "I think a school garden is a good idea.",
    "Because it's fun and helpful.",
    "For example, we can grow vegetables.",
    "So I think we should make a garden."
  ],
  "en.e6.why.talk/g3-1": [
    "Because it saves energy. For example, an empty room doesn't need light."
  ],
  "en.e6.why.talk/g3-2": [
    "point"
  ],
  "en.e6.why.talk/g3-3": [
    "I'm for it",
    "because",
    "it's safe."
  ],
  "en.e6.why.talk/g4-1": [
    "I like ice cream very much."
  ],
  "en.e6.why.talk/g4-2": [
    "I don't agree.",
    "I'm for it."
  ],
  "en.e6.why.talk/g4-3": [
    [
      "Sam",
      "for"
    ],
    [
      "Kai",
      "not sure"
    ],
    [
      "Lia",
      "against"
    ]
  ],
  "en.e6.why.theme/c1": [
    "먹이를 주고 집을 청소한다."
  ],
  "en.e6.why.theme/c2": [
    "holidays"
  ],
  "en.e6.why.theme/p1": [
    [
      "feed",
      "먹이를 주다"
    ],
    [
      "responsible",
      "책임감 있는"
    ],
    [
      "allergy",
      "알레르기"
    ]
  ],
  "en.e6.why.theme/p2": [
    "반려동물을 돌보면 학생들이 책임감을 배울 수 있다."
  ],
  "en.e6.why.theme/r1": [
    "교실에서 반려동물을 키우는 것에 반대한다."
  ],
  "en.e6.why.theme/r2": [
    "For example, we can feed the fish every morning."
  ],
  "en.e6.ut.why/r1-01": [
    "지루한"
  ],
  "en.e6.ut.why/r1-02": [
    "dangerous"
  ],
  "en.e6.ut.why/r1-03": [
    "noisy"
  ],
  "en.e6.ut.why/r1-04": [
    "fun",
    "interesting"
  ],
  "en.e6.ut.why/r1-05": [
    "Because"
  ],
  "en.e6.ut.why/r1-06": [
    "날씨가 시원해서"
  ],
  "en.e6.ut.why/r1-07": [
    "Because it makes me happy."
  ],
  "en.e6.ut.why/r1-08": [
    "think"
  ],
  "en.e6.ut.why/r1-09": [
    [
      "helpful",
      "도움이 되는"
    ],
    [
      "dangerous",
      "위험한"
    ],
    [
      "exciting",
      "신나는"
    ]
  ],
  "en.e6.ut.why/r1-10": [
    "I think",
    "it",
    "is dangerous."
  ],
  "en.e6.ut.why/r1-11": [
    "Why do you like pizza?"
  ],
  "en.e6.ut.why/r1-12": [
    "Because I can play outside."
  ],
  "en.e6.ut.why/r1-13": [
    "important"
  ],
  "en.e6.ut.why/r1-14": [
    "Why"
  ],
  "en.e6.ut.why/r1-15": [
    "It's helpful.",
    "It's safe."
  ],
  "en.e6.ut.why/r1-16": [
    "책에서 새 낱말을 배울 수 있다."
  ],
  "en.e6.ut.why/r1-17": [
    "그림 그리기가 좋다, 마음이 편해져서"
  ],
  "en.e6.ut.why/r1-18": [
    "I think we should eat vegetables.",
    "Because it's good for our health.",
    "For example, carrots are good for our eyes.",
    "So I think vegetables are important."
  ],
  "en.e6.ut.why/r1-19": [
    "B의 대답을 Because로 시작하는 까닭으로 고친다."
  ],
  "en.e6.ut.why/r1-20": [
    "바다에서 수영할 수 있어서"
  ],
  "en.e6.ut.why/r1-21": [
    "16명"
  ],
  "en.e6.ut.why/r1-22": [
    "시간이 너무 오래 걸려서"
  ],
  "en.e6.ut.why/r1-23": [
    "Because trees give us shade.",
    "Also, birds can live in them."
  ],
  "en.e6.ut.why/r1-24": [
    "까닭 (Because ~)"
  ],
  "en.e6.ut.why/r1-25": [
    [
      "Ana",
      "winter"
    ],
    [
      "Bo",
      "spring"
    ],
    [
      "Cy",
      "summer"
    ]
  ],
  "en.e6.ut.why/r2-01": [
    "조용한"
  ],
  "en.e6.ut.why/r2-02": [
    "boring"
  ],
  "en.e6.ut.why/r2-03": [
    "helpful"
  ],
  "en.e6.ut.why/r2-04": [
    "dangerous"
  ],
  "en.e6.ut.why/r2-05": [
    "Why"
  ],
  "en.e6.ut.why/r2-06": [
    "함께 산책할 수 있어서"
  ],
  "en.e6.ut.why/r2-07": [
    "Because it's fun to solve problems."
  ],
  "en.e6.ut.why/r2-08": [
    "Because"
  ],
  "en.e6.ut.why/r2-09": [
    [
      "It's a good idea.",
      "좋은 생각이야."
    ],
    [
      "It's a bad idea.",
      "좋지 않은 생각이야."
    ],
    [
      "I agree.",
      "나도 같은 생각이야."
    ]
  ],
  "en.e6.ut.why/r2-10": [
    "Why",
    "do you",
    "like soccer?"
  ],
  "en.e6.ut.why/r2-11": [
    "헬멧을 써야 한다."
  ],
  "en.e6.ut.why/r2-12": [
    "I think it is helpful."
  ],
  "en.e6.ut.why/r2-13": [
    "exciting"
  ],
  "en.e6.ut.why/r2-14": [
    "against"
  ],
  "en.e6.ut.why/r2-15": [
    "Because I can play there.",
    "Because it's big and quiet."
  ],
  "en.e6.ut.why/r2-16": [
    "들어 줘서 고마워."
  ],
  "en.e6.ut.why/r2-17": [
    "일찍 자면 아침에 덜 피곤하다."
  ],
  "en.e6.ut.why/r2-18": [
    "A: What season do you like?",
    "B: I like spring.",
    "A: Why do you like spring?",
    "B: Because I can see flowers."
  ],
  "en.e6.ut.why/r2-19": [
    "because snow를 because it snows로 고친다."
  ],
  "en.e6.ut.why/r2-20": [
    "스키 타기"
  ],
  "en.e6.ut.why/r2-21": [
    "4배"
  ],
  "en.e6.ut.why/r2-22": [
    "남자아이 찬성, 여자아이 반대"
  ],
  "en.e6.ut.why/r2-23": [
    "I don't agree. Because it's too cold.",
    "I see, but I'm against it because it's far."
  ],
  "en.e6.ut.why/r2-24": [
    "Because music makes us happy. For example, we sing together and smile."
  ],
  "en.e6.ut.why/r2-25": [
    [
      "Mia",
      "against"
    ],
    [
      "Jay",
      "not sure"
    ],
    [
      "Rob",
      "for"
    ]
  ],
  "en.e6.ut.why/r3-01": [
    "안전한"
  ],
  "en.e6.ut.why/r3-02": [
    "noisy"
  ],
  "en.e6.ut.why/r3-03": [
    "important"
  ],
  "en.e6.ut.why/r3-04": [
    "boring"
  ],
  "en.e6.ut.why/r3-05": [
    "For example"
  ],
  "en.e6.ut.why/r3-06": [
    "눈싸움을 할 수 있어서"
  ],
  "en.e6.ut.why/r3-07": [
    "Because my friends are kind."
  ],
  "en.e6.ut.why/r3-08": [
    "agree"
  ],
  "en.e6.ut.why/r3-09": [
    [
      "I think ~",
      "의견"
    ],
    [
      "Because ~",
      "까닭"
    ],
    [
      "For example, ~",
      "예"
    ]
  ],
  "en.e6.ut.why/r3-10": [
    "For example,",
    "we can",
    "plant flowers."
  ],
  "en.e6.ut.why/r3-11": [
    "교실을 함께 청소해야 한다."
  ],
  "en.e6.ut.why/r3-12": [
    "I like cats because they are soft."
  ],
  "en.e6.ut.why/r3-13": [
    "dangerous"
  ],
  "en.e6.ut.why/r3-14": [
    "for"
  ],
  "en.e6.ut.why/r3-15": [
    "I think it's good.",
    "It's a bad idea."
  ],
  "en.e6.ut.why/r3-16": [
    "매일 아침 독서 시간을 가져야 할까?"
  ],
  "en.e6.ut.why/r3-17": [
    "교실이 너무 시끄러워져서"
  ],
  "en.e6.ut.why/r3-18": [
    "A: What animal do you like?",
    "B: I like horses.",
    "A: Why do you like horses?",
    "B: Because they are fast."
  ],
  "en.e6.ut.why/r3-19": [
    "A의 What을 Why로 고친다."
  ],
  "en.e6.ut.why/r3-20": [
    "좋아하는 계절"
  ],
  "en.e6.ut.why/r3-21": [
    "28번"
  ],
  "en.e6.ut.why/r3-22": [
    "걷기는 몸에 좋다 – 이제 더 빨리 달릴 수 있다"
  ],
  "en.e6.ut.why/r3-23": [
    "Because reading is fun and helpful.",
    "For example, we can learn new words from books."
  ],
  "en.e6.ut.why/r3-24": [
    "I think we should save water. Because water is important for life."
  ],
  "en.e6.ut.why/r3-25": [
    [
      "Yuri",
      "zoo"
    ],
    [
      "Dan",
      "farm"
    ],
    [
      "Eli",
      "museum"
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

const nodeIds = ["en.e6.why.opinion", "en.e6.why.because", "en.e6.why.talk", "en.e6.why.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.why");
if (!ut) throw new Error("en.e6.ut.why 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 8단원 Why Is That? (T217) 정답", () => {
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

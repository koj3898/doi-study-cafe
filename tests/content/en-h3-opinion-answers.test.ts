import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 6단원 Agree to Disagree (T299) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.opinion.words/c1": [
    "주민"
  ],
  "en.h3.opinion.words/c2": [
    "보존하다"
  ],
  "en.h3.opinion.words/c3": [
    "compromise"
  ],
  "en.h3.opinion.words/p1": [
    "diversity"
  ],
  "en.h3.opinion.words/p2": [
    [
      "inclusive",
      "모두를 품는"
    ],
    [
      "preservation",
      "보존"
    ],
    [
      "perspective",
      "관점"
    ]
  ],
  "en.h3.opinion.words/r1": [
    "60년"
  ],
  "en.h3.opinion.words/r2": [
    "Some residents welcome the plan because their old houses are cold and unsafe."
  ],
  "en.h3.opinion.words/r3": [
    "perspectives",
    "views",
    "opinions",
    "viewpoints",
    "ideas",
    "thoughts"
  ],
  "en.h3.opinion.words/a1": [
    "heritage"
  ],
  "en.h3.opinion.words/a2": [
    [
      "local",
      "지역의"
    ],
    [
      "tradition",
      "전통"
    ],
    [
      "redevelop",
      "재개발하다"
    ]
  ],
  "en.h3.opinion.words/a3": [
    "그 축제는 모든 나이의 사람들을 함께하게 한다."
  ],
  "en.h3.opinion.words/a4": [
    "inclusive",
    "open",
    "accepting"
  ],
  "en.h3.opinion.words/a5": [
    "시장이 지역 유산의 일부라서"
  ],
  "en.h3.opinion.words/d1": [
    "함께 살다, 공존하다"
  ],
  "en.h3.opinion.words/d2": [
    "오른 집세 때문에 많은 가족이 살던 곳에서 밀려났다."
  ],
  "en.h3.opinion.words/g1-1": [
    "diversity, inclusion, preservation"
  ],
  "en.h3.opinion.words/g1-2": [
    "heritage",
    "history"
  ],
  "en.h3.opinion.words/g1-3": [
    [
      "resident",
      "a person who lives in a place"
    ],
    [
      "tradition",
      "a custom passed down for a long time"
    ],
    [
      "compromise",
      "an agreement where each side gives up a little"
    ]
  ],
  "en.h3.opinion.words/g2-1": [
    "새 건물과 옛 시장이 함께 있는 것"
  ],
  "en.h3.opinion.words/g2-2": [
    "We should respect cultural diversity.",
    "The town supports the preservation of old houses."
  ],
  "en.h3.opinion.words/g2-3": [
    "Some residents",
    "want to preserve the market",
    "as local heritage."
  ],
  "en.h3.opinion.words/g3-1": [
    "파는 사람들이 모두의 이름을 알아서"
  ],
  "en.h3.opinion.words/g3-2": [
    "redevelop",
    "rebuild",
    "develop",
    "turn",
    "convert",
    "transform",
    "change"
  ],
  "en.h3.opinion.words/g3-3": [
    "Our neighborhood has",
    "a small market",
    "that is more than 60 years old."
  ],
  "en.h3.opinion.would/c1": [
    "taking"
  ],
  "en.h3.opinion.would/c2": [
    "getting"
  ],
  "en.h3.opinion.would/c3": [
    "먼저 주민들에게 물어보기"
  ],
  "en.h3.opinion.would/p1": [
    "While I understand your worry, I think we should try."
  ],
  "en.h3.opinion.would/p2": [
    [
      "You're wrong.",
      "I'm not sure that's right."
    ],
    [
      "Do it now.",
      "It might be worth doing it soon."
    ],
    [
      "Do it my way.",
      "I would suggest another way."
    ]
  ],
  "en.h3.opinion.would/r1": [
    "시장을 남기고 그 둘레에 새집을 짓기"
  ],
  "en.h3.opinion.would/r2": [
    "While I understand that many houses here are old and unsafe, I'm not sure that tearing down the whole market is the best answer."
  ],
  "en.h3.opinion.would/r3": [
    "holding",
    "having"
  ],
  "en.h3.opinion.would/a1": [
    "상대 생각을 이해하지만 다르게 생각한다"
  ],
  "en.h3.opinion.would/a2": [
    "I'm not sure that this plan works for everyone."
  ],
  "en.h3.opinion.would/a3": [
    "I would suggest visiting the market on weekends."
  ],
  "en.h3.opinion.would/a4": [
    "while",
    "although",
    "though"
  ],
  "en.h3.opinion.would/a5": [
    "It might be",
    "worth",
    "asking the residents first."
  ],
  "en.h3.opinion.would/d1": [
    "Perhaps we could meet halfway."
  ],
  "en.h3.opinion.would/d2": [
    "시간을 바꿀 수 있을지 궁금하다(바꿔 보면 어떨까)."
  ],
  "en.h3.opinion.would/g1-1": [
    "It might be worth asking the residents first."
  ],
  "en.h3.opinion.would/g1-2": [
    "taking",
    "having"
  ],
  "en.h3.opinion.would/g1-3": [
    [
      "While I understand your point,",
      "I see it a little differently."
    ],
    [
      "It might be worth",
      "checking the facts again."
    ],
    [
      "I would suggest that we",
      "meet again next week."
    ]
  ],
  "en.h3.opinion.would/g2-1": [
    "상대를 인정한 뒤 부드럽게 반대했다"
  ],
  "en.h3.opinion.would/g2-2": [
    "It might be worth trying again.",
    "While I respect your view, I disagree."
  ],
  "en.h3.opinion.would/g2-3": [
    "I'm not sure that",
    "tearing down the whole market",
    "is the best answer."
  ],
  "en.h3.opinion.would/g3-1": [
    "더 많은 주민이 생각을 나눌 수 있도록"
  ],
  "en.h3.opinion.would/g3-2": [
    "sure",
    "certain",
    "convinced"
  ],
  "en.h3.opinion.would/g3-3": [
    "I would suggest",
    "that the city",
    "keep the market and build new homes around it."
  ],
  "en.h3.opinion.write/c1": [
    "완전한 금지보다 '휴대폰 없는 식탁'을 만들자"
  ],
  "en.h3.opinion.write/c2": [
    "반대쪽 생각에도 일리가 있다고 인정했다"
  ],
  "en.h3.opinion.write/c3": [
    "sides"
  ],
  "en.h3.opinion.write/p1": [
    [
      "쟁점 소개",
      "Some think we should ban phones, while others disagree."
    ],
    [
      "함께할 수 있는 제안",
      "I would suggest that we make a phone-free table."
    ],
    [
      "맺음",
      "This way, we can respect both sides."
    ]
  ],
  "en.h3.opinion.write/p2": [
    "People who disagree with me are not smart."
  ],
  "en.h3.opinion.write/r1": [
    "30명 중 18명"
  ],
  "en.h3.opinion.write/r2": [
    "[5] I would suggest that we make one \"phone-free table\" where students can sit if they want to talk."
  ],
  "en.h3.opinion.write/r3": [
    "call",
    "phone",
    "contact"
  ],
  "en.h3.opinion.write/a1": [
    "원하는 학생만 쓰는 조용한 독서실을 만들기"
  ],
  "en.h3.opinion.write/a2": [
    "Some want longer class meetings, while others want shorter ones.",
    "While I understand both sides, I think long meetings make people tired.",
    "I would suggest that we try a shorter meeting first."
  ],
  "en.h3.opinion.write/a3": [
    "완전한 금지가 공평하지 않다는 근거"
  ],
  "en.h3.opinion.write/a4": [
    "disagree"
  ],
  "en.h3.opinion.write/a5": [
    "양쪽을 모두 존중하는 태도"
  ],
  "en.h3.opinion.write/d1": [
    "We all want our lunch time to be fun."
  ],
  "en.h3.opinion.write/d2": [
    "상대 말을 바꿔 말해 확인하기"
  ],
  "en.h3.opinion.write/g1-1": [
    "쟁점 → 인정과 의견 → 근거 → 제안 → 맺음"
  ],
  "en.h3.opinion.write/g1-2": [
    "ban"
  ],
  "en.h3.opinion.write/g1-3": [
    [
      "Some think we should ban phones, while others disagree.",
      "쟁점 소개"
    ],
    [
      "18 out of 30 students use phones for less than ten minutes.",
      "근거"
    ],
    [
      "We can respect both sides.",
      "맺음"
    ]
  ],
  "en.h3.opinion.write/g2-1": [
    "상대를 탓하는 말"
  ],
  "en.h3.opinion.write/g2-2": [
    "[2] While I understand that phones can stop us from talking to each other, I'm not sure that a full ban is fair.",
    "[5] I would suggest that we make one \"phone-free table\" where students can sit if they want to talk."
  ],
  "en.h3.opinion.write/g2-3": [
    "두 의견을 정리한다.",
    "상대 쪽에서 맞는 점을 찾는다.",
    "둘 다 살리는 제안을 생각한다."
  ],
  "en.h3.opinion.write/g3-1": [
    "이야기하고 싶은 학생과 휴대폰이 필요한 학생을 모두 존중하려고"
  ],
  "en.h3.opinion.write/g3-2": [
    "While some students",
    "disagree,",
    "I understand the idea."
  ],
  "en.h3.opinion.write/g3-3": [
    "friendly",
    "pleasant",
    "fun",
    "enjoyable"
  ],
  "en.h3.opinion.write/g4-1": [
    "70%"
  ],
  "en.h3.opinion.write/g4-2": [
    "50명"
  ],
  "en.h3.opinion.write/g4-3": [
    [
      "Tia",
      "While I understand"
    ],
    [
      "Uri",
      "I'm not sure"
    ],
    [
      "Vic",
      "I would suggest"
    ]
  ],
  "en.h3.opinion.theme/c1": [
    "오래 산 주민이 밀려나고 동네의 역사가 사라질 수 있어서"
  ],
  "en.h3.opinion.theme/c2": [
    "up"
  ],
  "en.h3.opinion.theme/p1": [
    [
      "narrow",
      "좁은"
    ],
    [
      "erase",
      "지우다"
    ],
    [
      "supporter",
      "지지하는 사람"
    ]
  ],
  "en.h3.opinion.theme/p2": [
    "몇몇 오래된 건물을 고쳐 쓰는 것도 해 볼 만할 것 같다."
  ],
  "en.h3.opinion.theme/r1": [
    "주민들이 그 동네에 머무를 수 있도록"
  ],
  "en.h3.opinion.theme/r2": [
    "While I understand that people love the old streets, many houses there are too cold in winter."
  ],
  "en.h3.ut.opinion/r1-01": [
    "공동체"
  ],
  "en.h3.ut.opinion/r1-02": [
    "전통"
  ],
  "en.h3.ut.opinion/r1-03": [
    "diverse"
  ],
  "en.h3.ut.opinion/r1-04": [
    "resident",
    "residents"
  ],
  "en.h3.ut.opinion/r1-05": [
    "reading"
  ],
  "en.h3.ut.opinion/r1-06": [
    "It might be worth"
  ],
  "en.h3.ut.opinion/r1-07": [
    "inclusion"
  ],
  "en.h3.ut.opinion/r1-08": [
    "that",
    "if",
    "whether"
  ],
  "en.h3.ut.opinion/r1-09": [
    [
      "heritage",
      "유산"
    ],
    [
      "preserve",
      "보존하다"
    ],
    [
      "perspective",
      "관점"
    ]
  ],
  "en.h3.ut.opinion/r1-10": [
    "While I understand",
    "the rule,",
    "I hope we can change it."
  ],
  "en.h3.ut.opinion/r1-11": [
    "I would suggest that we leave early."
  ],
  "en.h3.ut.opinion/r1-12": [
    "I'm not sure this is the best time for it."
  ],
  "en.h3.ut.opinion/r1-13": [
    "compromise"
  ],
  "en.h3.ut.opinion/r1-14": [
    "visiting",
    "seeing"
  ],
  "en.h3.ut.opinion/r1-15": [
    "I would suggest bringing an umbrella.",
    "While I like the idea, I have one worry."
  ],
  "en.h3.ut.opinion/r1-16": [
    "시"
  ],
  "en.h3.ut.opinion/r1-17": [
    "상대 걱정을 이해하며 다른 방법을 제안한다"
  ],
  "en.h3.ut.opinion/r1-18": [
    "Some want a long school trip, while others want a short one.",
    "While I understand the fun of a long trip, it costs more.",
    "I would suggest a shorter trip so that everyone can join."
  ],
  "en.h3.ut.opinion/r1-19": [
    "to call을 calling으로 고친다."
  ],
  "en.h3.ut.opinion/r1-20": [
    "땅의 절반은 주차장, 절반은 놀이터로 쓰기"
  ],
  "en.h3.ut.opinion/r1-21": [
    "280명"
  ],
  "en.h3.ut.opinion/r1-22": [
    "모두의 의견을 들은 뒤에 결정하기"
  ],
  "en.h3.ut.opinion/r1-23": [
    "Neighbor B: While I understand the parking problem, I'm not sure we need more cars here. Kids have nowhere to play.",
    "Neighbor C: Maybe we could use half of the lot for parking and turn the other half into a small playground.",
    "Neighbor A: That sounds fair. It might be worth asking the city to help pay for it."
  ],
  "en.h3.ut.opinion/r1-24": [
    "90명"
  ],
  "en.h3.ut.opinion/r1-25": [
    [
      "Mr. Han",
      "park"
    ],
    [
      "Ms. Lee",
      "market"
    ],
    [
      "Mr. Kim",
      "library"
    ]
  ],
  "en.h3.ut.opinion/r2-01": [
    "동네"
  ],
  "en.h3.ut.opinion/r2-02": [
    "타협"
  ],
  "en.h3.ut.opinion/r2-03": [
    "preserve"
  ],
  "en.h3.ut.opinion/r2-04": [
    "perspective",
    "viewpoint",
    "view",
    "point of view",
    "viewpoints",
    "views",
    "perspectives"
  ],
  "en.h3.ut.opinion/r2-05": [
    "While"
  ],
  "en.h3.ut.opinion/r2-06": [
    "I'm not sure that"
  ],
  "en.h3.ut.opinion/r2-07": [
    "inclusive"
  ],
  "en.h3.ut.opinion/r2-08": [
    "changing",
    "moving",
    "rescheduling",
    "adjusting"
  ],
  "en.h3.ut.opinion/r2-09": [
    [
      "local",
      "지역의"
    ],
    [
      "diverse",
      "다양한"
    ],
    [
      "redevelop",
      "재개발하다"
    ]
  ],
  "en.h3.ut.opinion/r2-10": [
    "It might be worth",
    "checking",
    "the bus schedule first."
  ],
  "en.h3.ut.opinion/r2-11": [
    "While I respect your choice, I have a different idea."
  ],
  "en.h3.ut.opinion/r2-12": [
    "번갈아 하면 어떨까?"
  ],
  "en.h3.ut.opinion/r2-13": [
    "tradition"
  ],
  "en.h3.ut.opinion/r2-14": [
    "diversity",
    "differences"
  ],
  "en.h3.ut.opinion/r2-15": [
    "I'm not sure that's the best way.",
    "While I see your point, I'd like to try another way."
  ],
  "en.h3.ut.opinion/r2-16": [
    "이웃들이 만나고 서로 돕는 곳이라서"
  ],
  "en.h3.ut.opinion/r2-17": [
    "두 의견을 모두 시험해 보기"
  ],
  "en.h3.ut.opinion/r2-18": [
    "I want a parking area here.",
    "I understand, but kids need a place to play. Maybe we could share the space.",
    "That's a fair idea. Let's ask the city."
  ],
  "en.h3.ut.opinion/r2-19": [
    "but을 뺀다."
  ],
  "en.h3.ut.opinion/r2-20": [
    "아이들이 놀 곳이 없는 것"
  ],
  "en.h3.ut.opinion/r2-21": [
    "10만 원"
  ],
  "en.h3.ut.opinion/r2-22": [
    "새것과 옛것이 함께 있는 동네가 좋다"
  ],
  "en.h3.ut.opinion/r2-23": [
    "I would suggest that the city keep the market and build new homes around it.",
    "It might also be worth holding another meeting so that more residents can share their ideas."
  ],
  "en.h3.ut.opinion/r2-24": [
    "60곳"
  ],
  "en.h3.ut.opinion/r2-25": [
    [
      "Wes",
      "note-taker"
    ],
    [
      "Yui",
      "timekeeper"
    ],
    [
      "Zoe",
      "speaker"
    ]
  ],
  "en.h3.ut.opinion/r3-01": [
    "유산"
  ],
  "en.h3.ut.opinion/r3-02": [
    "주민"
  ],
  "en.h3.ut.opinion/r3-03": [
    "include"
  ],
  "en.h3.ut.opinion/r3-04": [
    "tradition",
    "custom"
  ],
  "en.h3.ut.opinion/r3-05": [
    "watching"
  ],
  "en.h3.ut.opinion/r3-06": [
    "I would suggest"
  ],
  "en.h3.ut.opinion/r3-07": [
    "preservation"
  ],
  "en.h3.ut.opinion/r3-08": [
    "compromise",
    "deal",
    "agreement"
  ],
  "en.h3.ut.opinion/r3-09": [
    [
      "community",
      "공동체"
    ],
    [
      "include",
      "포함하다"
    ],
    [
      "tradition",
      "전통"
    ]
  ],
  "en.h3.ut.opinion/r3-10": [
    "I'm not sure that",
    "it",
    "is fair to everyone."
  ],
  "en.h3.ut.opinion/r3-11": [
    "It might be worth trying a new way."
  ],
  "en.h3.ut.opinion/r3-12": [
    "네 마음은 이해하지만, 나는 기다려야 한다고 생각해."
  ],
  "en.h3.ut.opinion/r3-13": [
    "perspective"
  ],
  "en.h3.ut.opinion/r3-14": [
    "share",
    "bring",
    "give",
    "write",
    "submit",
    "suggest",
    "send",
    "propose",
    "offer",
    "present",
    "contribute"
  ],
  "en.h3.ut.opinion/r3-15": [
    "It might be worth asking an adult.",
    "I would suggest that we meet at noon."
  ],
  "en.h3.ut.opinion/r3-16": [
    "부모님께 전화하거나 버스 시간을 보는 학생"
  ],
  "en.h3.ut.opinion/r3-17": [
    "모두 안전한 동네를 바란다"
  ],
  "en.h3.ut.opinion/r3-18": [
    "두 의견을 소개한다.",
    "다른 의견을 인정하고 내 의견을 쓴다.",
    "둘 다 살리는 제안을 쓴다."
  ],
  "en.h3.ut.opinion/r3-19": [
    "to ask를 asking으로 고친다."
  ],
  "en.h3.ut.opinion/r3-20": [
    "두 시간"
  ],
  "en.h3.ut.opinion/r3-21": [
    "20%"
  ],
  "en.h3.ut.opinion/r3-22": [
    "상대 말을 끝까지 듣고 바꿔 말해 보기"
  ],
  "en.h3.ut.opinion/r3-23": [
    "[3] For example, some students need to call their parents or check the bus time.",
    "[4] Also, a survey in our class showed that 18 out of 30 students use their phones for less than ten minutes at lunch."
  ],
  "en.h3.ut.opinion/r3-24": [
    "22명"
  ],
  "en.h3.ut.opinion/r3-25": [
    [
      "Ms. Park",
      "garden"
    ],
    [
      "Mr. Cho",
      "mural"
    ],
    [
      "Ms. Yoon",
      "bench"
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

const nodeIds = ["en.h3.opinion.words", "en.h3.opinion.would", "en.h3.opinion.write", "en.h3.opinion.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.opinion");
if (!ut) throw new Error("en.h3.ut.opinion 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 6단원 Agree to Disagree (T299) 정답", () => {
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

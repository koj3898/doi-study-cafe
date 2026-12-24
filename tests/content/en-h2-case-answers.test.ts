import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 6단원 Make Your Case (T291) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.case.words/c1": [
    "증거"
  ],
  "en.h2.case.words/c2": [
    "상대편"
  ],
  "en.h2.case.words/c3": [
    "claim",
    "argument",
    "opinion"
  ],
  "en.h2.case.words/p1": [
    "persuasive"
  ],
  "en.h2.case.words/p2": [
    [
      "argument",
      "주장, 논거"
    ],
    [
      "agreement",
      "동의"
    ],
    [
      "respectful",
      "존중하는"
    ]
  ],
  "en.h2.case.words/r1": [
    "학생 200명 설문 조사"
  ],
  "en.h2.case.words/r2": [
    "In my rebuttal, I said that some uniforms are actually expensive."
  ],
  "en.h2.case.words/r3": [
    "debate",
    "discussion"
  ],
  "en.h2.case.words/a1": [
    "rebuttal"
  ],
  "en.h2.case.words/a2": [
    [
      "convince",
      "납득시키다"
    ],
    [
      "disagree",
      "동의하지 않다"
    ],
    [
      "debate",
      "토론"
    ]
  ],
  "en.h2.case.words/a3": [
    "네 주장에 대한 근거를 좀 들어 줘."
  ],
  "en.h2.case.words/a4": [
    "respect"
  ],
  "en.h2.case.words/a5": [
    "돈을 아낄 수 있다는 점"
  ],
  "en.h2.case.words/d1": [
    "전문가 의견"
  ],
  "en.h2.case.words/d2": [
    "숫자 자료"
  ],
  "en.h2.case.words/g1-1": [
    "persuasive, respectful"
  ],
  "en.h2.case.words/g1-2": [
    "disagree"
  ],
  "en.h2.case.words/g1-3": [
    [
      "claim",
      "Students need more sleep."
    ],
    [
      "evidence",
      "A survey shows that 70% feel tired."
    ],
    [
      "rebuttal",
      "That's true, but the data is old."
    ]
  ],
  "en.h2.case.words/g2-1": [
    "주장마다 근거를 하나씩 들기"
  ],
  "en.h2.case.words/g2-2": [
    "Her argument was strong.",
    "We reached an agreement."
  ],
  "en.h2.case.words/g2-3": [
    "I see your point,",
    "but I have",
    "different evidence."
  ],
  "en.h2.case.words/g3-1": [
    "교복은 가족의 돈을 아껴 준다"
  ],
  "en.h2.case.words/g3-2": [
    "persuasive",
    "convincing"
  ],
  "en.h2.case.words/g3-3": [
    "We",
    "listened with respect",
    "even when we disagreed."
  ],
  "en.h2.case.unless/c1": [
    "비가 오지 않으면 우리는 하이킹을 갈 것이다."
  ],
  "en.h2.case.unless/c2": [
    "unless"
  ],
  "en.h2.case.unless/c3": [
    "서두르지 않으면 버스를 놓칠 거야."
  ],
  "en.h2.case.unless/p1": [
    "in case"
  ],
  "en.h2.case.unless/p2": [
    [
      "in case",
      "~할 경우에 대비해서"
    ],
    [
      "as long as",
      "~하기만 하면"
    ],
    [
      "unless",
      "~하지 않으면"
    ]
  ],
  "en.h2.case.unless/r1": [
    "공부하고 싶은 학생이 있을 경우에 대비해서"
  ],
  "en.h2.case.unless/r2": [
    "Unless students get enough rest, they cannot focus in the afternoon."
  ],
  "en.h2.case.unless/r3": [
    "provided",
    "providing"
  ],
  "en.h2.case.unless/a1": [
    "돌려주기만 하면 내 자전거를 써도 된다"
  ],
  "en.h2.case.unless/a2": [
    "Unless you study, you won't pass the test."
  ],
  "en.h2.case.unless/a3": [
    "in case"
  ],
  "en.h2.case.unless/a4": [
    "rains"
  ],
  "en.h2.case.unless/a5": [
    "Unless students",
    "get enough rest,",
    "they cannot focus."
  ],
  "en.h2.case.unless/d1": [
    "재킷을 입어. 안 그러면 감기에 걸릴 거야."
  ],
  "en.h2.case.unless/d2": [
    "Unless you study hard, you will fail the test."
  ],
  "en.h2.case.unless/g1-1": [
    "Unless you wear a helmet, you can't ride the bike."
  ],
  "en.h2.case.unless/g1-2": [
    "case"
  ],
  "en.h2.case.unless/g1-3": [
    [
      "Take some water in case",
      "you get thirsty on the trip."
    ],
    [
      "You can stay out late as long as",
      "you call me first."
    ],
    [
      "You will catch a cold unless",
      "you wear a coat."
    ]
  ],
  "en.h2.case.unless/g2-1": [
    "수업을 제시간에 끝내기만 하면 된다"
  ],
  "en.h2.case.unless/g2-2": [
    "As long as we finish our classes on time, a longer break will not hurt our studies.",
    "Unless students get enough rest, they cannot focus in the afternoon.",
    "Provided that there are clear rules, this problem can be solved.",
    "We should also prepare quiet rooms in case some students want to study."
  ],
  "en.h2.case.unless/g2-3": [
    "Provided that",
    "there are clear rules,",
    "this problem can be solved."
  ],
  "en.h2.case.unless/g3-1": [
    "학생들이 너무 많이 놀 거라는 걱정"
  ],
  "en.h2.case.unless/g3-2": [
    "unless"
  ],
  "en.h2.case.unless/g3-3": [
    "I'll lend you my notebook",
    "as long as",
    "you give it back."
  ],
  "en.h2.case.talk/c1": [
    "Yuna: A survey shows that 65% of our students sleep less than seven hours."
  ],
  "en.h2.case.talk/c2": [
    "상대 의견을 인정한 뒤 내 생각을 말한다"
  ],
  "en.h2.case.talk/c3": [
    "however",
    "but"
  ],
  "en.h2.case.talk/p1": [
    [
      "더 설명해 달라고 부탁하기",
      "Could you explain that a little more?"
    ],
    [
      "상대 의견 인정하기",
      "I see what you mean."
    ],
    [
      "함께 정하자고 제안하기",
      "Let's ask other classes what they think."
    ]
  ],
  "en.h2.case.talk/p2": [
    "That's an interesting idea. However, I have a different view."
  ],
  "en.h2.case.talk/r1": [
    "65%"
  ],
  "en.h2.case.talk/r2": [
    "Leo: Hmm, that could work. Let's ask other classes what they think."
  ],
  "en.h2.case.talk/r3": [
    "point"
  ],
  "en.h2.case.talk/a1": [
    "상대에게 더 설명해 달라고 부탁한다"
  ],
  "en.h2.case.talk/a2": [
    "I think school should start later.",
    "A survey shows that many students sleep too little.",
    "So, let's start school fifteen minutes later."
  ],
  "en.h2.case.talk/a3": [
    "방과 후 활동 시간이 줄어들어서"
  ],
  "en.h2.case.talk/a4": [
    "opinion",
    "view"
  ],
  "en.h2.case.talk/a5": [
    "수업 사이 쉬는 시간을 줄인다"
  ],
  "en.h2.case.talk/d1": [
    "논리(logos)"
  ],
  "en.h2.case.talk/d2": [
    "감정(pathos)"
  ],
  "en.h2.case.talk/g1-1": [
    "유나의 주장과 근거 → 레오의 반대 까닭 → 유나의 해결책 → 레오의 함께 알아보자는 제안"
  ],
  "en.h2.case.talk/g1-2": [
    "mean"
  ],
  "en.h2.case.talk/g1-3": [
    [
      "I think our school should start later.",
      "주장"
    ],
    [
      "A survey shows that 65% sleep too little.",
      "근거"
    ],
    [
      "I see your point, but it will finish later.",
      "반대 의견"
    ]
  ],
  "en.h2.case.talk/g2-1": [
    "상대 의견을 인정하면서 다른 생각을 말한다"
  ],
  "en.h2.case.talk/g2-2": [
    "Leo: I see your point, but if school starts later, it will also finish later.",
    "Yuna: That's a good point. However, we can keep the same end time as long as we shorten the break between classes."
  ],
  "en.h2.case.talk/g2-3": [
    "Yuna gives survey results.",
    "Leo says school will finish later.",
    "Yuna suggests a shorter break."
  ],
  "en.h2.case.talk/g3-1": [
    "레오가 걱정한 점(늦게 끝나는 것)을 풀어 주는 해결책이라서"
  ],
  "en.h2.case.talk/g3-2": [
    "That's a good point.",
    "However, we can",
    "solve it together."
  ],
  "en.h2.case.talk/g3-3": [
    "think"
  ],
  "en.h2.case.talk/g4-1": [
    "15분"
  ],
  "en.h2.case.talk/g4-2": [
    "260명"
  ],
  "en.h2.case.talk/g4-3": [
    [
      "Mia",
      "claim"
    ],
    [
      "Noah",
      "rebuttal"
    ],
    [
      "Owen",
      "evidence"
    ]
  ],
  "en.h2.case.theme/c1": [
    "조금 더 길어진다"
  ],
  "en.h2.case.theme/c2": [
    "families",
    "family"
  ],
  "en.h2.case.theme/p1": [
    [
      "supporter",
      "찬성하는 사람"
    ],
    [
      "take care of",
      "돌보다"
    ],
    [
      "plan carefully",
      "신중하게 계획하다"
    ]
  ],
  "en.h2.case.theme/p2": [
    "학교가 신중하게 계획하지 않으면, 주 4일 등교는 새 문제를 낳을 수 있다."
  ],
  "en.h2.case.theme/r1": [
    "금요일에 일해야 하는 부모가 있을 수 있어서"
  ],
  "en.h2.case.theme/r2": [
    "As long as the school days are not too long, we will have more energy on Monday."
  ],
  "en.h2.ut.case/r1-01": [
    "토론"
  ],
  "en.h2.ut.case/r1-02": [
    "주장"
  ],
  "en.h2.ut.case/r1-03": [
    "persuade"
  ],
  "en.h2.ut.case/r1-04": [
    "evidence",
    "proof"
  ],
  "en.h2.ut.case/r1-05": [
    "unless"
  ],
  "en.h2.ut.case/r1-06": [
    "in case it rains"
  ],
  "en.h2.ut.case/r1-07": [
    "persuasive"
  ],
  "en.h2.ut.case/r1-08": [
    "point",
    "argument",
    "claim",
    "case"
  ],
  "en.h2.ut.case/r1-09": [
    [
      "opponent",
      "상대편"
    ],
    [
      "rebuttal",
      "반박"
    ],
    [
      "respect",
      "존중하다"
    ]
  ],
  "en.h2.ut.case/r1-10": [
    "You can watch TV",
    "as long as",
    "you finish dinner."
  ],
  "en.h2.ut.case/r1-11": [
    "Unless you wear a helmet, you can't ride."
  ],
  "en.h2.ut.case/r1-12": [
    "We'll stay inside unless the rain stops."
  ],
  "en.h2.ut.case/r1-13": [
    "opponent"
  ],
  "en.h2.ut.case/r1-14": [
    "agreement"
  ],
  "en.h2.ut.case/r1-15": [
    "Bring a jacket in case it gets cold.",
    "You can go out as long as you finish your homework."
  ],
  "en.h2.ut.case/r1-16": [
    "학생이 옷을 고를 수 있어야 한다"
  ],
  "en.h2.ut.case/r1-17": [
    "상대 의견을 인정하며 반대한다"
  ],
  "en.h2.ut.case/r1-18": [
    "주장을 밝힌다.",
    "근거를 든다.",
    "해결책으로 맺는다."
  ],
  "en.h2.ut.case/r1-19": [
    "don't hurry를 hurry로 고친다."
  ],
  "en.h2.ut.case/r1-20": [
    "학생들이 충분히 쉬지 못할 때"
  ],
  "en.h2.ut.case/r1-21": [
    "14분"
  ],
  "en.h2.ut.case/r1-22": [
    "주장마다 근거 두 가지 찾기"
  ],
  "en.h2.ut.case/r1-23": [
    "Even when we disagreed, everyone listened with respect."
  ],
  "en.h2.ut.case/r1-24": [
    "30명"
  ],
  "en.h2.ut.case/r1-25": [
    [
      "Ari",
      "note-taker"
    ],
    [
      "Bo",
      "speaker"
    ],
    [
      "Cy",
      "timekeeper"
    ]
  ],
  "en.h2.ut.case/r2-01": [
    "반박"
  ],
  "en.h2.ut.case/r2-02": [
    "납득시키다"
  ],
  "en.h2.ut.case/r2-03": [
    "opponent"
  ],
  "en.h2.ut.case/r2-04": [
    "respect"
  ],
  "en.h2.ut.case/r2-05": [
    "in case"
  ],
  "en.h2.ut.case/r2-06": [
    "as long as you're careful"
  ],
  "en.h2.ut.case/r2-07": [
    "argument"
  ],
  "en.h2.ut.case/r2-08": [
    "however",
    "but"
  ],
  "en.h2.ut.case/r2-09": [
    [
      "claim",
      "주장"
    ],
    [
      "evidence",
      "증거"
    ],
    [
      "disagree",
      "동의하지 않다"
    ]
  ],
  "en.h2.ut.case/r2-10": [
    "Provided that",
    "there are clear rules,",
    "we can try it."
  ],
  "en.h2.ut.case/r2-11": [
    "That's an interesting idea. However, I disagree."
  ],
  "en.h2.ut.case/r2-12": [
    "Write down her number in case you forget it."
  ],
  "en.h2.ut.case/r2-13": [
    "persuasive"
  ],
  "en.h2.ut.case/r2-14": [
    "respectful"
  ],
  "en.h2.ut.case/r2-15": [
    "Unless you practice, you won't improve.",
    "I'll call you unless I'm busy."
  ],
  "en.h2.ut.case/r2-16": [
    "학교를 15분 늦게 시작해야 한다"
  ],
  "en.h2.ut.case/r2-17": [
    "의사의 말"
  ],
  "en.h2.ut.case/r2-18": [
    "Many students think a longer lunch break is a good idea.",
    "Some teachers worry that students will play too much.",
    "Provided that there are clear rules, this problem can be solved."
  ],
  "en.h2.ut.case/r2-19": [
    "will need를 need로 고친다."
  ],
  "en.h2.ut.case/r2-20": [
    "어떤 교복은 사실 비싸다"
  ],
  "en.h2.ut.case/r2-21": [
    "180분"
  ],
  "en.h2.ut.case/r2-22": [
    "상대가 말할 때 끊지 않기"
  ],
  "en.h2.ut.case/r2-23": [
    "Yuna: That's a good point. However, we can keep the same end time as long as we shorten the break between classes."
  ],
  "en.h2.ut.case/r2-24": [
    "7분 30초"
  ],
  "en.h2.ut.case/r2-25": [
    [
      "Dana",
      "uniforms"
    ],
    [
      "Eli",
      "lunch"
    ],
    [
      "Finn",
      "homework"
    ]
  ],
  "en.h2.ut.case/r3-01": [
    "동의하지 않다"
  ],
  "en.h2.ut.case/r3-02": [
    "증거"
  ],
  "en.h2.ut.case/r3-03": [
    "rebuttal"
  ],
  "en.h2.ut.case/r3-04": [
    "debate",
    "discussion"
  ],
  "en.h2.ut.case/r3-05": [
    "as long as"
  ],
  "en.h2.ut.case/r3-06": [
    "unless it snows"
  ],
  "en.h2.ut.case/r3-07": [
    "respect"
  ],
  "en.h2.ut.case/r3-08": [
    "opinion",
    "view"
  ],
  "en.h2.ut.case/r3-09": [
    [
      "persuade",
      "설득하다"
    ],
    [
      "argue",
      "주장하다"
    ],
    [
      "agree",
      "동의하다"
    ]
  ],
  "en.h2.ut.case/r3-10": [
    "Bring a flashlight",
    "in case",
    "it gets dark."
  ],
  "en.h2.ut.case/r3-11": [
    "I see your point, but the data is too old."
  ],
  "en.h2.ut.case/r3-12": [
    "I will go if you don't come with me."
  ],
  "en.h2.ut.case/r3-13": [
    "convince"
  ],
  "en.h2.ut.case/r3-14": [
    "persuasive",
    "convincing"
  ],
  "en.h2.ut.case/r3-15": [
    "Take a coat in case it gets cold.",
    "Save some money in case you need it later."
  ],
  "en.h2.ut.case/r3-16": [
    "다른 반의 생각을 물어보자"
  ],
  "en.h2.ut.case/r3-17": [
    "듣는 사람의 감정에 호소하기"
  ],
  "en.h2.ut.case/r3-18": [
    "Mina: I think our school should have a garden.",
    "Jun: That's a nice idea, but who will water the plants?",
    "Mina: Each class can take turns, as long as we make a schedule."
  ],
  "en.h2.ut.case/r3-19": [
    "will return을 return으로 고친다."
  ],
  "en.h2.ut.case/r3-20": [
    "분명한 규칙"
  ],
  "en.h2.ut.case/r3-21": [
    "21시간"
  ],
  "en.h2.ut.case/r3-22": [
    "계획을 세우기만 하면 주 4일 등교도 괜찮다"
  ],
  "en.h2.ut.case/r3-23": [
    "Some teachers worry that students will play too much."
  ],
  "en.h2.ut.case/r3-24": [
    "50%"
  ],
  "en.h2.ut.case/r3-25": [
    [
      "Gia",
      "survey"
    ],
    [
      "Hal",
      "expert opinion"
    ],
    [
      "Ivy",
      "experience"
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

const nodeIds = ["en.h2.case.words", "en.h2.case.unless", "en.h2.case.talk", "en.h2.case.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.case");
if (!ut) throw new Error("en.h2.ut.case 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 6단원 Make Your Case (T291) 정답", () => {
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

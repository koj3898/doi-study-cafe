import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 3단원 Different Tables (T280) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.tables.words/c1": [
    "풍습, 관습"
  ],
  "en.h1.tables.words/c2": [
    "무례한"
  ],
  "en.h1.tables.words/c3": [
    "respect"
  ],
  "en.h1.tables.words/p1": [
    "impolite"
  ],
  "en.h1.tables.words/p2": [
    [
      "respect",
      "disrespect"
    ],
    [
      "usual",
      "unusual"
    ],
    [
      "appropriate",
      "inappropriate"
    ]
  ],
  "en.h1.tables.words/r1": [
    "밥그릇을 입 가까이 들기"
  ],
  "en.h1.tables.words/r2": [
    "In Korea, however, lifting your bowl can look a little impolite."
  ],
  "en.h1.tables.words/r3": [
    "customs"
  ],
  "en.h1.tables.words/a1": [
    "ingredient"
  ],
  "en.h1.tables.words/a2": [
    [
      "offend",
      "기분 상하게 하다"
    ],
    [
      "appreciate",
      "고맙게 여기다"
    ],
    [
      "utensil",
      "식사 도구"
    ]
  ],
  "en.h1.tables.words/a3": [
    "일본에서 국수를 후루룩 먹는 것은 음식을 즐긴다는 표시다."
  ],
  "en.h1.tables.words/a4": [
    "rude",
    "impolite"
  ],
  "en.h1.tables.words/a5": [
    "주인이 먼저 먹을 때까지 기다렸다."
  ],
  "en.h1.tables.words/d1": [
    "이 닭튀김은 정말 바삭하다."
  ],
  "en.h1.tables.words/d2": [
    "bland"
  ],
  "en.h1.tables.words/g1-1": [
    "polite, rude"
  ],
  "en.h1.tables.words/g1-2": [
    "tradition"
  ],
  "en.h1.tables.words/g1-3": [
    [
      "bitter",
      "쓴"
    ],
    [
      "chewy",
      "쫄깃한"
    ],
    [
      "savory",
      "짭짤하고 감칠맛 나는"
    ]
  ],
  "en.h1.tables.words/g2-1": [
    "그 나라에서는 접시를 깨끗이 비우면 더 달라는 뜻이라서"
  ],
  "en.h1.tables.words/g2-2": [
    "impolite",
    "disrespect"
  ],
  "en.h1.tables.words/g2-3": [
    "It is important",
    "to respect the customs",
    "of other cultures."
  ],
  "en.h1.tables.words/g3-1": [
    "풍습을 알면 다른 문화를 존중할 수 있다고 말하려고"
  ],
  "en.h1.tables.words/g3-2": [
    "right"
  ],
  "en.h1.tables.words/g3-3": [
    "In some cultures,",
    "it is polite",
    "to eat noisily."
  ],
  "en.h1.tables.musthave/c1": [
    "must have"
  ],
  "en.h1.tables.musthave/c2": [
    "그가 한 시간 만에 그 책을 다 읽었을 리가 없다."
  ],
  "en.h1.tables.musthave/c3": [
    "그녀가 열쇠를 차에 두고 왔을지도 몰라."
  ],
  "en.h1.tables.musthave/p1": [
    "말한 사람은 선물을 가져오지 않았다."
  ],
  "en.h1.tables.musthave/p2": [
    [
      "He must have been tired.",
      "그는 피곤했음이 틀림없다."
    ],
    [
      "He might have been tired.",
      "그는 피곤했을지도 모른다."
    ],
    [
      "He can't have been tired.",
      "그는 피곤했을 리가 없다."
    ]
  ],
  "en.h1.tables.musthave/r1": [
    "머리를 토닥였다."
  ],
  "en.h1.tables.musthave/r2": [
    "'I should have learned about the local customs before the trip,' she said."
  ],
  "en.h1.tables.musthave/r3": [
    "done"
  ],
  "en.h1.tables.musthave/a1": [
    "You shouldn't have eaten so much."
  ],
  "en.h1.tables.musthave/a2": [
    [
      "The grass is wet this morning.",
      "It must have rained at night."
    ],
    [
      "I failed the test.",
      "I should have studied harder."
    ],
    [
      "Mina is not here yet.",
      "She may have missed the bus."
    ]
  ],
  "en.h1.tables.musthave/a3": [
    "He might have forgotten our plan."
  ],
  "en.h1.tables.musthave/a4": [
    "can't",
    "cannot",
    "couldn't"
  ],
  "en.h1.tables.musthave/a5": [
    "신발을 벗지 않은 일"
  ],
  "en.h1.tables.musthave/d1": [
    "상대는 저녁을 실제로 요리했다."
  ],
  "en.h1.tables.musthave/d2": [
    "needn't"
  ],
  "en.h1.tables.musthave/g1-1": [
    "She must have heard the news."
  ],
  "en.h1.tables.musthave/g1-2": [
    "left"
  ],
  "en.h1.tables.musthave/g1-3": [
    [
      "I should have called her.",
      "전화하지 않았다."
    ],
    [
      "I needn't have called her.",
      "전화했다 (안 해도 됐다)."
    ],
    [
      "I can't have called her.",
      "전화했을 리가 없다."
    ]
  ],
  "en.h1.tables.musthave/g2-1": [
    "준호가 집에 이미 갔을지도 모른다."
  ],
  "en.h1.tables.musthave/g2-2": [
    "They must have arrived.",
    "You should have told me."
  ],
  "en.h1.tables.musthave/g2-3": [
    "They",
    "must",
    "have gotten lost."
  ],
  "en.h1.tables.musthave/g3-1": [
    "모두가 갑자기 조용해져서"
  ],
  "en.h1.tables.musthave/g3-2": [
    "learned",
    "learnt"
  ],
  "en.h1.tables.musthave/g3-3": [
    "He",
    "can't",
    "have known the truth."
  ],
  "en.h1.tables.listen/c1": [
    "누가, 무엇에 대해, 어떻게 보는지"
  ],
  "en.h1.tables.listen/c2": [
    "충분히 먹었다는 표시"
  ],
  "en.h1.tables.listen/c3": [
    "Neither",
    "No"
  ],
  "en.h1.tables.listen/p1": [
    "창문이나 문을 닫아 주면 좋겠다."
  ],
  "en.h1.tables.listen/p2": [
    [
      "Help yourself.",
      "마음껏 드세요."
    ],
    [
      "I'm full. Everything was great.",
      "그만 먹을게, 잘 먹었어."
    ],
    [
      "It's getting late.",
      "이제 집에 가야겠어."
    ]
  ],
  "en.h1.tables.listen/r1": [
    "음식이 좋았다는 표시"
  ],
  "en.h1.tables.listen/r2": [
    "Host: That's interesting. Neither way is wrong. They're just different ways of saying thank you."
  ],
  "en.h1.tables.listen/r3": [
    "yourself"
  ],
  "en.h1.tables.listen/a1": [
    "한 사람은 손으로 먹는 것이 자연스럽다고, 다른 사람은 낯설다고 본다."
  ],
  "en.h1.tables.listen/a2": [
    [
      "I'm sorry. I left some rice.",
      "무례했을까 걱정함"
    ],
    [
      "That's interesting.",
      "새로운 생각에 호기심을 보임"
    ],
    [
      "I'm glad I learned something new.",
      "배워서 기뻐함"
    ]
  ],
  "en.h1.tables.listen/a3": [
    "문화마다 고마움을 나타내는 방식이 다를 뿐이다."
  ],
  "en.h1.tables.listen/a4": [
    "way"
  ],
  "en.h1.tables.listen/a5": [
    "에어컨을 꺼 주기"
  ],
  "en.h1.tables.listen/d1": [
    "낯선 문화에서 느끼는 놀람과 혼란"
  ],
  "en.h1.tables.listen/d2": [
    "그 나라 풍습을 미리 배우고 열린 마음으로 묻는다."
  ],
  "en.h1.tables.listen/g1-1": [
    "That's an interesting way to see it."
  ],
  "en.h1.tables.listen/g1-2": [
    "enough"
  ],
  "en.h1.tables.listen/g1-3": [
    [
      "Do you know what time it is?",
      "시간이 늦었다."
    ],
    [
      "This box is so heavy.",
      "좀 도와줄래?"
    ],
    [
      "I've already eaten.",
      "음식은 괜찮아."
    ]
  ],
  "en.h1.tables.listen/g2-1": [
    "이제 그만 이야기하고 공부해야 한다."
  ],
  "en.h1.tables.listen/g2-2": [
    "Leo: Really? In my country, we try to finish everything to show we liked it."
  ],
  "en.h1.tables.listen/g2-3": [
    "누가 말하는지 확인한다.",
    "각자의 생각과 까닭을 적는다.",
    "같은 점과 다른 점을 비교한다."
  ],
  "en.h1.tables.listen/g3-1": [
    "둘 다 식사로 주인에게 고마움을 나타낸다."
  ],
  "en.h1.tables.listen/g3-2": [
    "In my country,",
    "it is polite",
    "to finish all your food."
  ],
  "en.h1.tables.listen/g3-3": [
    "interesting"
  ],
  "en.h1.tables.listen/g4-1": [
    "7번"
  ],
  "en.h1.tables.listen/g4-2": [
    "30번"
  ],
  "en.h1.tables.listen/g4-3": [
    [
      "Ana",
      "Japan"
    ],
    [
      "Ben",
      "France"
    ],
    [
      "Cal",
      "India"
    ]
  ],
  "en.h1.tables.theme/c1": [
    "음식을 즐기고 있다는 것"
  ],
  "en.h1.tables.theme/c2": [
    "customs"
  ],
  "en.h1.tables.theme/p1": [
    [
      "slurp",
      "후루룩 소리 내어 먹다"
    ],
    [
      "visitor",
      "방문객"
    ],
    [
      "follow",
      "따르다"
    ]
  ],
  "en.h1.tables.theme/p2": [
    "다른 곳에서는 같은 소리가 무례해 보일 수 있다."
  ],
  "en.h1.tables.theme/r1": [
    "방문객이 모든 풍습을 알 수는 없어서"
  ],
  "en.h1.tables.theme/r2": [
    "but they can't have known every custom."
  ],
  "en.h1.ut.tables/r1-01": [
    "예절"
  ],
  "en.h1.ut.tables/r1-02": [
    "예의 바른"
  ],
  "en.h1.ut.tables/r1-03": [
    "ingredient"
  ],
  "en.h1.ut.tables/r1-04": [
    "share",
    "divide"
  ],
  "en.h1.ut.tables/r1-05": [
    "must have"
  ],
  "en.h1.ut.tables/r1-06": [
    "should have"
  ],
  "en.h1.ut.tables/r1-07": [
    "disrespect"
  ],
  "en.h1.ut.tables/r1-08": [
    "yourself",
    "yourselves"
  ],
  "en.h1.ut.tables/r1-09": [
    [
      "custom",
      "풍습"
    ],
    [
      "utensil",
      "식사 도구"
    ],
    [
      "offend",
      "기분 상하게 하다"
    ]
  ],
  "en.h1.ut.tables/r1-10": [
    "She",
    "may",
    "have missed my message."
  ],
  "en.h1.ut.tables/r1-11": [
    "He can't have known the rule."
  ],
  "en.h1.ut.tables/r1-12": [
    "말한 사람은 코트를 입지 않았다."
  ],
  "en.h1.ut.tables/r1-13": [
    "tradition"
  ],
  "en.h1.ut.tables/r1-14": [
    "must"
  ],
  "en.h1.ut.tables/r1-15": [
    "She might have left early.",
    "We should have asked."
  ],
  "en.h1.ut.tables/r1-16": [
    "남겨도 괜찮다, 충분히 먹었다는 표시다."
  ],
  "en.h1.ut.tables/r1-17": [
    "택배가 이미 왔음이 틀림없다."
  ],
  "en.h1.ut.tables/r1-18": [
    "Jisu patted a boy on the head.",
    "Everyone became quiet.",
    "She learned about the local custom."
  ],
  "en.h1.ut.tables/r1-19": [
    "tell을 told로 고친다."
  ],
  "en.h1.ut.tables/r1-20": [
    "한국은 반찬을 같은 접시에서 나눠 먹고, 서양은 각자 접시를 쓴다."
  ],
  "en.h1.ut.tables/r1-21": [
    "7개"
  ],
  "en.h1.ut.tables/r1-22": [
    "이제 그만 먹겠다."
  ],
  "en.h1.ut.tables/r1-23": [
    "Jisu thought, 'I must have done something wrong.'",
    "'I should have learned about the local customs before the trip,' she said."
  ],
  "en.h1.ut.tables/r1-24": [
    "오후 8시 20분"
  ],
  "en.h1.ut.tables/r1-25": [
    [
      "Dae",
      "chopsticks"
    ],
    [
      "Eun",
      "hands"
    ],
    [
      "Fay",
      "fork"
    ]
  ],
  "en.h1.ut.tables/r2-01": [
    "존중하다"
  ],
  "en.h1.ut.tables/r2-02": [
    "전통"
  ],
  "en.h1.ut.tables/r2-03": [
    "rude"
  ],
  "en.h1.ut.tables/r2-04": [
    "manners",
    "etiquette"
  ],
  "en.h1.ut.tables/r2-05": [
    "may"
  ],
  "en.h1.ut.tables/r2-06": [
    "can't have"
  ],
  "en.h1.ut.tables/r2-07": [
    "unusual"
  ],
  "en.h1.ut.tables/r2-08": [
    "Both"
  ],
  "en.h1.ut.tables/r2-09": [
    [
      "polite",
      "impolite"
    ],
    [
      "appropriate",
      "inappropriate"
    ],
    [
      "respect",
      "disrespect"
    ]
  ],
  "en.h1.ut.tables/r2-10": [
    "I",
    "should",
    "have been more careful."
  ],
  "en.h1.ut.tables/r2-11": [
    "They might have forgotten the time."
  ],
  "en.h1.ut.tables/r2-12": [
    "He might have been sick."
  ],
  "en.h1.ut.tables/r2-13": [
    "appreciate"
  ],
  "en.h1.ut.tables/r2-14": [
    "shouldn't",
    "should not"
  ],
  "en.h1.ut.tables/r2-15": [
    "This bag is so heavy.",
    "I can't reach the top shelf."
  ],
  "en.h1.ut.tables/r2-16": [
    "자기 나라에서는 음식을 다 먹는 것이 좋아했다는 표시라서"
  ],
  "en.h1.ut.tables/r2-17": [
    "한 사람은 팁을 꼭 줘야 한다고, 다른 사람은 필요 없다고 본다."
  ],
  "en.h1.ut.tables/r2-18": [
    "In my country, leaving a little food is polite.",
    "Really? In my country, we finish everything.",
    "That's interesting. Neither way is wrong."
  ],
  "en.h1.ut.tables/r2-19": [
    "has를 have로 고친다."
  ],
  "en.h1.ut.tables/r2-20": [
    "태국에서는 머리를 만지는 것이 무례할 수 있다."
  ],
  "en.h1.ut.tables/r2-21": [
    "3개"
  ],
  "en.h1.ut.tables/r2-22": [
    "그 나라 말로 고맙다는 말을 배우지 않은 일"
  ],
  "en.h1.ut.tables/r2-23": [
    "Host: Please help yourself. We made a lot of food."
  ],
  "en.h1.ut.tables/r2-24": [
    "3개"
  ],
  "en.h1.ut.tables/r2-25": [
    [
      "Gus",
      "Could I have some more?"
    ],
    [
      "Hal",
      "This is delicious!"
    ],
    [
      "Ivy",
      "I'm full, thank you."
    ]
  ],
  "en.h1.ut.tables/r3-01": [
    "기분 상하게 하다"
  ],
  "en.h1.ut.tables/r3-02": [
    "식사 도구"
  ],
  "en.h1.ut.tables/r3-03": [
    "appreciate"
  ],
  "en.h1.ut.tables/r3-04": [
    "custom",
    "customs"
  ],
  "en.h1.ut.tables/r3-05": [
    "must"
  ],
  "en.h1.ut.tables/r3-06": [
    "might have"
  ],
  "en.h1.ut.tables/r3-07": [
    "inappropriate"
  ],
  "en.h1.ut.tables/r3-08": [
    "seem",
    "look",
    "sound"
  ],
  "en.h1.ut.tables/r3-09": [
    [
      "It's getting late.",
      "이제 가야겠어."
    ],
    [
      "I'm full.",
      "그만 먹을게."
    ],
    [
      "It's a bit chilly.",
      "창문 좀 닫아 줄래?"
    ]
  ],
  "en.h1.ut.tables/r3-10": [
    "He",
    "can't",
    "have written the email."
  ],
  "en.h1.ut.tables/r3-11": [
    "We should have left earlier."
  ],
  "en.h1.ut.tables/r3-12": [
    "That's a different way, and it's interesting."
  ],
  "en.h1.ut.tables/r3-13": [
    "utensil"
  ],
  "en.h1.ut.tables/r3-14": [
    "may",
    "might"
  ],
  "en.h1.ut.tables/r3-15": [
    "I should have brought an umbrella.",
    "I shouldn't have stayed up late."
  ],
  "en.h1.ut.tables/r3-16": [
    "두 문화의 방식을 모두 존중한다."
  ],
  "en.h1.ut.tables/r3-17": [
    "음악 소리를 줄여 주면 좋겠다."
  ],
  "en.h1.ut.tables/r3-18": [
    "누가 말하는지 확인한다.",
    "각자의 생각과 까닭을 적는다.",
    "같은 점과 다른 점을 비교한다."
  ],
  "en.h1.ut.tables/r3-19": [
    "see를 seen으로 고친다."
  ],
  "en.h1.ut.tables/r3-20": [
    "나라마다 식사 예절이 다르니 알고 존중하면 좋다."
  ],
  "en.h1.ut.tables/r3-21": [
    "6일"
  ],
  "en.h1.ut.tables/r3-22": [
    "친구가 그 식당 이름을 잘못 알았을지도 모른다."
  ],
  "en.h1.ut.tables/r3-23": [
    "In parts of India and the Middle East, many people eat with their right hand."
  ],
  "en.h1.ut.tables/r3-24": [
    "10번"
  ],
  "en.h1.ut.tables/r3-25": [
    [
      "Jay",
      "must have"
    ],
    [
      "Kim",
      "can't have"
    ],
    [
      "Lee",
      "might have"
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

const nodeIds = ["en.h1.tables.words", "en.h1.tables.musthave", "en.h1.tables.listen", "en.h1.tables.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.tables");
if (!ut) throw new Error("en.h1.ut.tables 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 3단원 Different Tables (T280) 정답", () => {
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

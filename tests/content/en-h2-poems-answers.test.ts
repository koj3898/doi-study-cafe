import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 5단원 The Road Not Taken (T290) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.poems.words/c1": [
    "연"
  ],
  "en.h2.poems.words/c2": [
    "시 속에서 말하는 이"
  ],
  "en.h2.poems.words/c3": [
    "poet"
  ],
  "en.h2.poems.words/p1": [
    "poem"
  ],
  "en.h2.poems.words/p2": [
    [
      "poetic",
      "시적인"
    ],
    [
      "regretful",
      "후회하는"
    ],
    [
      "imagination",
      "상상"
    ]
  ],
  "en.h2.poems.words/r1": [
    "4연"
  ],
  "en.h2.poems.words/r2": [
    "Many readers think the two roads are a metaphor for choices in life."
  ],
  "en.h2.poems.words/r3": [
    "poet",
    "writer"
  ],
  "en.h2.poems.words/a1": [
    "metaphor"
  ],
  "en.h2.poems.words/a2": [
    [
      "rhyme",
      "운"
    ],
    [
      "tone",
      "어조"
    ],
    [
      "regret",
      "후회"
    ]
  ],
  "en.h2.poems.words/a3": [
    "그 시의 어조는 차분하지만 조금 슬프다."
  ],
  "en.h2.poems.words/a4": [
    "poetry",
    "poems"
  ],
  "en.h2.poems.words/a5": [
    "노란 숲의 심상"
  ],
  "en.h2.poems.words/d1": [
    "stood"
  ],
  "en.h2.poems.words/d2": [
    "sigh, I"
  ],
  "en.h2.poems.words/g1-1": [
    "stanza, line"
  ],
  "en.h2.poems.words/g1-2": [
    "regrets"
  ],
  "en.h2.poems.words/g1-3": [
    [
      "metaphor",
      "Life is a road."
    ],
    [
      "rhyme",
      "wood / stood"
    ],
    [
      "imagery",
      "a yellow wood in autumn"
    ]
  ],
  "en.h2.poems.words/g2-1": [
    "행 끝에서 운이 맞는 낱말"
  ],
  "en.h2.poems.words/g2-2": [
    "He is a famous poet.",
    "I love poetry."
  ],
  "en.h2.poems.words/g2-3": [
    "The poem",
    "has four",
    "stanzas."
  ],
  "en.h2.poems.words/g3-1": [
    "노란 숲에서 두 길 가운데 하나를 골라야 한다"
  ],
  "en.h2.poems.words/g3-2": [
    "tone",
    "mood"
  ],
  "en.h2.poems.words/g3-3": [
    "The two roads",
    "are a metaphor for",
    "choices in life."
  ],
  "en.h2.poems.gerund/c1": [
    "그(he)"
  ],
  "en.h2.poems.gerund/c2": [
    "his being"
  ],
  "en.h2.poems.gerund/c3": [
    "내가 여기 앉아도 괜찮을까요?"
  ],
  "en.h2.poems.gerund/p1": [
    "worrying"
  ],
  "en.h2.poems.gerund/p2": [
    [
      "It is no use waiting.",
      "기다려도 소용없다."
    ],
    [
      "I couldn't help laughing.",
      "나는 웃지 않을 수 없었다."
    ],
    [
      "This poem is worth reading.",
      "이 시는 읽을 가치가 있다."
    ]
  ],
  "en.h2.poems.gerund/r1": [
    "미술 동아리"
  ],
  "en.h2.poems.gerund/r2": [
    "My mom said, \"It is no use thinking about it forever.\""
  ],
  "en.h2.poems.gerund/r3": [
    "worrying"
  ],
  "en.h2.poems.gerund/a1": [
    "그 책은 다시 읽을 가치가 있다"
  ],
  "en.h2.poems.gerund/a2": [
    "saying"
  ],
  "en.h2.poems.gerund/a3": [
    "There is no use complaining now."
  ],
  "en.h2.poems.gerund/a4": [
    "brother's",
    "brother",
    "brothers"
  ],
  "en.h2.poems.gerund/a5": [
    "It is",
    "no use",
    "worrying about the past."
  ],
  "en.h2.poems.gerund/d1": [
    "너를 만나기를 기대하고 있어."
  ],
  "en.h2.poems.gerund/d2": [
    "writing"
  ],
  "en.h2.poems.gerund/g1-1": [
    "Do you mind my turning on the light?"
  ],
  "en.h2.poems.gerund/g1-2": [
    "learning",
    "memorizing"
  ],
  "en.h2.poems.gerund/g1-3": [
    [
      "It is no use",
      "crying over it."
    ],
    [
      "It goes without saying",
      "that honesty matters."
    ],
    [
      "I couldn't help",
      "smiling at the poem."
    ]
  ],
  "en.h2.poems.gerund/g2-1": [
    "끝없이 고민해도 소용없다"
  ],
  "en.h2.poems.gerund/g2-2": [
    "I couldn't help worrying that I would choose the wrong one.",
    "My mom said, \"It is no use thinking about it forever.\"",
    "In the end, I joined the art club, and it was worth trying.",
    "It goes without saying that every choice teaches you something."
  ],
  "en.h2.poems.gerund/g2-3": [
    "It goes",
    "without saying",
    "that every choice teaches us something."
  ],
  "en.h2.poems.gerund/g3-1": [
    "친구들이 내가 자기 동아리에 들어올지 계속 물었다"
  ],
  "en.h2.poems.gerund/g3-2": [
    "crying"
  ],
  "en.h2.poems.gerund/g3-3": [
    "Joining",
    "the art club",
    "was worth trying."
  ],
  "en.h2.poems.read/c1": [
    "두 길을 다 갈 수 없어서"
  ],
  "en.h2.poems.read/c2": [
    "삶에서 선택해야 하는 순간이 왔다"
  ],
  "en.h2.poems.read/c3": [
    "diverged",
    "split",
    "parted"
  ],
  "en.h2.poems.read/p1": [
    [
      "with a sigh",
      "한숨을 쉬며"
    ],
    [
      "ages and ages hence",
      "아주 먼 훗날"
    ],
    [
      "less traveled by",
      "사람이 덜 다닌"
    ]
  ],
  "en.h2.poems.read/p2": [
    "그 선택이 화자의 삶을 크게 바꿨다"
  ],
  "en.h2.poems.read/r1": [
    "한 길을 굽어지는 곳까지 멀리 바라보았다"
  ],
  "en.h2.poems.read/r2": [
    "I took the one less traveled by,"
  ],
  "en.h2.poems.read/r3": [
    "sigh"
  ],
  "en.h2.poems.read/a1": [
    "어떤 선택이든 가지 않은 길이 남는다는 아쉬움"
  ],
  "en.h2.poems.read/a2": [
    "쉽게 고르지 못하고 오래 망설인다"
  ],
  "en.h2.poems.read/a3": [
    "화자가 있는 장면을 그려 본다.",
    "화자의 심정을 찾는다.",
    "내 경험과 이어 감상을 말한다."
  ],
  "en.h2.poems.read/a4": [
    "difference"
  ],
  "en.h2.poems.read/a5": [
    "길 끝이 덤불 속으로 굽어 그 뒤를 볼 수 없다"
  ],
  "en.h2.poems.read/d1": [
    "두 길이 사실 거의 똑같이 닳아 있었다"
  ],
  "en.h2.poems.read/d2": [
    "화자가 고른 길이 정말 덜 다닌 길이었을까?"
  ],
  "en.h2.poems.read/g1-1": [
    "두 길을 다 갈 수 없는 아쉬움 → 먼 훗날 한숨 섞인 회상"
  ],
  "en.h2.poems.read/g1-2": [
    "traveled",
    "travelled"
  ],
  "en.h2.poems.read/g1-3": [
    [
      "a yellow wood",
      "심상"
    ],
    [
      "sorry I could not travel both",
      "심정"
    ],
    [
      "two roads",
      "숨은 뜻(선택)"
    ]
  ],
  "en.h2.poems.read/g2-1": [
    "화자가 먼 훗날 자기 선택을 좋게 꾸며 말할 수도 있다"
  ],
  "en.h2.poems.read/g2-2": [
    "I shall be telling this with a sigh"
  ],
  "en.h2.poems.read/g2-3": [
    "장면 그리기",
    "심정 찾기",
    "숨은 뜻 찾기"
  ],
  "en.h2.poems.read/g3-1": [
    "아무리 멀리 봐도 한 길의 끝을 알 수 없어 고르기 어려웠다"
  ],
  "en.h2.poems.read/g3-2": [
    "The poem",
    "makes me",
    "think about my choices."
  ],
  "en.h2.poems.read/g3-3": [
    "sorry",
    "sad"
  ],
  "en.h2.poems.read/g4-1": [
    "20행"
  ],
  "en.h2.poems.read/g4-2": [
    "110년"
  ],
  "en.h2.poems.read/g4-3": [
    [
      "Hana",
      "grassy road"
    ],
    [
      "Ivan",
      "hill road"
    ],
    [
      "Jae",
      "river road"
    ]
  ],
  "en.h2.poems.theme/c1": [
    "용기 있게 다른 길을 고르는 시"
  ],
  "en.h2.poems.theme/c2": [
    "same"
  ],
  "en.h2.poems.theme/p1": [
    [
      "literature",
      "문학"
    ],
    [
      "brave",
      "용감한"
    ],
    [
      "discuss",
      "이야기를 나누다"
    ]
  ],
  "en.h2.poems.theme/p2": [
    "목표를 생각하는 것은 해 볼 가치가 있다."
  ],
  "en.h2.poems.theme/r1": [
    "목표를 생각해 보기"
  ],
  "en.h2.poems.theme/r2": [
    "It goes without saying that every road has something good and something we miss."
  ],
  "en.h2.ut.poems/r1-01": [
    "시인"
  ],
  "en.h2.ut.poems/r1-02": [
    "행"
  ],
  "en.h2.ut.poems/r1-03": [
    "metaphor"
  ],
  "en.h2.ut.poems/r1-04": [
    "speaker",
    "narrator"
  ],
  "en.h2.ut.poems/r1-05": [
    "complaining"
  ],
  "en.h2.ut.poems/r1-06": [
    "worth reading"
  ],
  "en.h2.ut.poems/r1-07": [
    "poems"
  ],
  "en.h2.ut.poems/r1-08": [
    "saying"
  ],
  "en.h2.ut.poems/r1-09": [
    [
      "stanza",
      "연"
    ],
    [
      "rhyme",
      "운"
    ],
    [
      "imagery",
      "심상"
    ]
  ],
  "en.h2.ut.poems/r1-10": [
    "I couldn't",
    "help",
    "laughing."
  ],
  "en.h2.ut.poems/r1-11": [
    "Do you mind my opening the door?"
  ],
  "en.h2.ut.poems/r1-12": [
    "There is no use arguing about it."
  ],
  "en.h2.ut.poems/r1-13": [
    "imagery"
  ],
  "en.h2.ut.poems/r1-14": [
    "poetry",
    "poems"
  ],
  "en.h2.ut.poems/r1-15": [
    "I couldn't help crying.",
    "The film is worth watching."
  ],
  "en.h2.ut.poems/r1-16": [
    "1916년"
  ],
  "en.h2.ut.poems/r1-17": [
    "아쉽다"
  ],
  "en.h2.ut.poems/r1-18": [
    "장면을 그려 본다.",
    "화자의 심정을 찾는다.",
    "숨은 뜻을 찾는다."
  ],
  "en.h2.ut.poems/r1-19": [
    "cry를 crying으로 고친다."
  ],
  "en.h2.ut.poems/r1-20": [
    "모든 선택은 무언가를 가르쳐 준다"
  ],
  "en.h2.ut.poems/r1-21": [
    "28분"
  ],
  "en.h2.ut.poems/r1-22": [
    "마지막 연을 외워 오기"
  ],
  "en.h2.ut.poems/r1-23": [
    "And sorry I could not travel both"
  ],
  "en.h2.ut.poems/r1-24": [
    "102분"
  ],
  "en.h2.ut.poems/r1-25": [
    [
      "Mina",
      "road poem"
    ],
    [
      "Noah",
      "star poem"
    ],
    [
      "Owen",
      "sea poem"
    ]
  ],
  "en.h2.ut.poems/r2-01": [
    "운"
  ],
  "en.h2.ut.poems/r2-02": [
    "어조"
  ],
  "en.h2.ut.poems/r2-03": [
    "poem"
  ],
  "en.h2.ut.poems/r2-04": [
    "stanza",
    "verse"
  ],
  "en.h2.ut.poems/r2-05": [
    "my sister's"
  ],
  "en.h2.ut.poems/r2-06": [
    "couldn't help smiling"
  ],
  "en.h2.ut.poems/r2-07": [
    "tone"
  ],
  "en.h2.ut.poems/r2-08": [
    "walking",
    "taking",
    "trying"
  ],
  "en.h2.ut.poems/r2-09": [
    [
      "poet",
      "시인"
    ],
    [
      "metaphor",
      "은유"
    ],
    [
      "regret",
      "후회"
    ]
  ],
  "en.h2.ut.poems/r2-10": [
    "It is",
    "no use",
    "regretting the past."
  ],
  "en.h2.ut.poems/r2-11": [
    "It goes without saying that practice matters."
  ],
  "en.h2.ut.poems/r2-12": [
    "She was happy about his passing the test."
  ],
  "en.h2.ut.poems/r2-13": [
    "stanza"
  ],
  "en.h2.ut.poems/r2-14": [
    "poems"
  ],
  "en.h2.ut.poems/r2-15": [
    "It is no use waiting.",
    "The book is worth reading."
  ],
  "en.h2.ut.poems/r2-16": [
    "사람이 덜 다닌 길"
  ],
  "en.h2.ut.poems/r2-17": [
    "두 길은 삶의 선택을 빗댄 것이다"
  ],
  "en.h2.ut.poems/r2-18": [
    "Last year, I had to choose between two clubs.",
    "I couldn't help worrying about my choice.",
    "In the end, I joined the art club."
  ],
  "en.h2.ut.poems/r2-19": [
    "visit을 visiting으로 고친다."
  ],
  "en.h2.ut.poems/r2-20": [
    "삶의 선택을 빗댄 것"
  ],
  "en.h2.ut.poems/r2-21": [
    "16일"
  ],
  "en.h2.ut.poems/r2-22": [
    "친구의 시를 읽는 것"
  ],
  "en.h2.ut.poems/r2-23": [
    "My friends kept asking about my joining their club."
  ],
  "en.h2.ut.poems/r2-24": [
    "5권"
  ],
  "en.h2.ut.poems/r2-25": [
    [
      "Ara",
      "first stanza"
    ],
    [
      "Ben",
      "second stanza"
    ],
    [
      "Cy",
      "last stanza"
    ]
  ],
  "en.h2.ut.poems/r3-01": [
    "후회"
  ],
  "en.h2.ut.poems/r3-02": [
    "심상"
  ],
  "en.h2.ut.poems/r3-03": [
    "poetry"
  ],
  "en.h2.ut.poems/r3-04": [
    "sigh"
  ],
  "en.h2.ut.poems/r3-05": [
    "my closing"
  ],
  "en.h2.ut.poems/r3-06": [
    "no use waiting"
  ],
  "en.h2.ut.poems/r3-07": [
    "poet"
  ],
  "en.h2.ut.poems/r3-08": [
    "crying"
  ],
  "en.h2.ut.poems/r3-09": [
    [
      "speaker",
      "화자"
    ],
    [
      "tone",
      "어조"
    ],
    [
      "sigh",
      "한숨"
    ]
  ],
  "en.h2.ut.poems/r3-10": [
    "The poem is",
    "worth learning",
    "by heart."
  ],
  "en.h2.ut.poems/r3-11": [
    "I'm sure of his coming back."
  ],
  "en.h2.ut.poems/r3-12": [
    "I'm looking forward to reading your poem."
  ],
  "en.h2.ut.poems/r3-13": [
    "metaphor"
  ],
  "en.h2.ut.poems/r3-14": [
    "rhyme"
  ],
  "en.h2.ut.poems/r3-15": [
    "I'm proud of my son's winning.",
    "She didn't like his being late."
  ],
  "en.h2.ut.poems/r3-16": [
    "덤불 속"
  ],
  "en.h2.ut.poems/r3-17": [
    "마지막 행"
  ],
  "en.h2.ut.poems/r3-18": [
    "I shall be telling this with a sigh",
    "I took the one less traveled by,",
    "And that has made all the difference."
  ],
  "en.h2.ut.poems/r3-19": [
    "to laugh를 laughing으로 고친다."
  ],
  "en.h2.ut.poems/r3-20": [
    "끝없이 고민해도 소용없다"
  ],
  "en.h2.ut.poems/r3-21": [
    "7분 30초"
  ],
  "en.h2.ut.poems/r3-22": [
    "선택에는 정답이 없고 저마다 얻는 것이 있다"
  ],
  "en.h2.ut.poems/r3-23": [
    "Had worn them really about the same,"
  ],
  "en.h2.ut.poems/r3-24": [
    "45명"
  ],
  "en.h2.ut.poems/r3-25": [
    [
      "Dami",
      "nature"
    ],
    [
      "Eli",
      "friendship"
    ],
    [
      "Finn",
      "love"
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

const nodeIds = ["en.h2.poems.words", "en.h2.poems.gerund", "en.h2.poems.read", "en.h2.poems.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.poems");
if (!ut) throw new Error("en.h2.ut.poems 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 5단원 The Road Not Taken (T290) 정답", () => {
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

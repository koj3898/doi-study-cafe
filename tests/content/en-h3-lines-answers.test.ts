import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 3단원 Between the Lines (T296) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.lines.words/c1": [
    "안심한"
  ],
  "en.h3.lines.words/c2": [
    "겸손한"
  ],
  "en.h3.lines.words/c3": [
    "impression"
  ],
  "en.h3.lines.words/p1": [
    "embarrassed"
  ],
  "en.h3.lines.words/p2": [
    [
      "impressive",
      "인상적인"
    ],
    [
      "impolite",
      "무례한"
    ],
    [
      "sincerely",
      "진심으로"
    ]
  ],
  "en.h3.lines.words/r1": [
    "무례하다"
  ],
  "en.h3.lines.words/r2": [
    "Mina felt embarrassed about judging him so quickly."
  ],
  "en.h3.lines.words/r3": [
    "sincere",
    "kind",
    "warm"
  ],
  "en.h3.lines.words/a1": [
    "attitude"
  ],
  "en.h3.lines.words/a2": [
    [
      "polite",
      "예의 바른"
    ],
    [
      "disappointed",
      "실망한"
    ],
    [
      "tone",
      "어조"
    ]
  ],
  "en.h3.lines.words/a3": [
    "그의 어조는 차가웠지만 행동은 친절했다."
  ],
  "en.h3.lines.words/a4": [
    "disappointing"
  ],
  "en.h3.lines.words/a5": [
    "안심했다"
  ],
  "en.h3.lines.words/d1": [
    "비가 와서 싫다"
  ],
  "en.h3.lines.words/d2": [
    "비꼬는"
  ],
  "en.h3.lines.words/g1-1": [
    "proud, humble"
  ],
  "en.h3.lines.words/g1-2": [
    "impressive",
    "amazing"
  ],
  "en.h3.lines.words/g1-3": [
    [
      "시험 결과를 기다리다 합격 소식을 들었다",
      "relieved"
    ],
    [
      "기대하던 공연이 취소되었다",
      "disappointed"
    ],
    [
      "발표 중에 말을 더듬었다",
      "embarrassed"
    ]
  ],
  "en.h3.lines.words/g2-1": [
    "첫인상으로 사람을 판단하지 마라"
  ],
  "en.h3.lines.words/g2-2": [
    "I was disappointed with the ending.",
    "It was an embarrassing moment."
  ],
  "en.h3.lines.words/g2-3": [
    "A shy person",
    "can look proud",
    "at first."
  ],
  "en.h3.lines.words/g3-1": [
    "수줍지만 친절하다"
  ],
  "en.h3.lines.words/g3-2": [
    "attitude"
  ],
  "en.h3.lines.words/g3-3": [
    "My first",
    "impression",
    "of him was wrong."
  ],
  "en.h3.lines.seem/c1": [
    "It seems that he is upset."
  ],
  "en.h3.lines.seem/c2": [
    "not to have slept"
  ],
  "en.h3.lines.seem/c3": [
    "오늘 오후에 비가 올 것 같다."
  ],
  "en.h3.lines.seem/p1": [
    "She is said to have been a famous singer."
  ],
  "en.h3.lines.seem/p2": [
    [
      "The bridge is said to be 500 years old.",
      "그 다리는 500년 되었다고들 한다."
    ],
    [
      "He appears to have lost his key.",
      "그는 열쇠를 잃어버린 것 같다."
    ],
    [
      "It is likely to snow tomorrow.",
      "내일 눈이 올 것 같다."
    ]
  ],
  "en.h3.lines.seem/r1": [
    "유명한 바이올린 연주자"
  ],
  "en.h3.lines.seem/r2": [
    "He is likely to be lonelier than he looks."
  ],
  "en.h3.lines.seem/r3": [
    "seems",
    "appears"
  ],
  "en.h3.lines.seem/a1": [
    "그 성은 유령이 나온다고들 한다"
  ],
  "en.h3.lines.seem/a2": [
    "He is said to have built this house in 1920."
  ],
  "en.h3.lines.seem/a3": [
    "She appears to have forgotten my name."
  ],
  "en.h3.lines.seem/a4": [
    "likely"
  ],
  "en.h3.lines.seem/a5": [
    "He is said",
    "to have been",
    "a famous player long ago."
  ],
  "en.h3.lines.seem/d1": [
    "그 조용한 소년은 재능 있는 가수로 드러났다."
  ],
  "en.h3.lines.seem/d2": [
    "happened"
  ],
  "en.h3.lines.seem/g1-1": [
    "The movie seems to have been very popular."
  ],
  "en.h3.lines.seem/g1-2": [
    "been"
  ],
  "en.h3.lines.seem/g1-3": [
    [
      "She seems to have",
      "cried; her eyes are red."
    ],
    [
      "It is likely to",
      "be sunny this weekend."
    ],
    [
      "He is said to be",
      "the best cook in town."
    ]
  ],
  "en.h3.lines.seem/g2-1": [
    "사고로 가족을 잃은 것 같다"
  ],
  "en.h3.lines.seem/g2-2": [
    "He seems to be unfriendly because he rarely talks to anyone.",
    "It is said that he was a famous violinist long ago.",
    "Some neighbors say he appears to have lost his family in an accident.",
    "He is likely to be lonelier than he looks."
  ],
  "en.h3.lines.seem/g2-3": [
    "He is likely",
    "to be lonelier",
    "than he looks."
  ],
  "en.h3.lines.seem/g3-1": [
    "혼자 살며 가족을 잃었다고 하고, 창밖으로 바이올린 소리가 들렸다"
  ],
  "en.h3.lines.seem/g3-2": [
    "out"
  ],
  "en.h3.lines.seem/g3-3": [
    "She appears",
    "to have lost",
    "her key."
  ],
  "en.h3.lines.read/c1": [
    "마음에 들지 않았다"
  ],
  "en.h3.lines.read/c2": [
    "할머니는 뜨개질로 말하지 못한 사랑을 전했다"
  ],
  "en.h3.lines.read/c3": [
    "warm"
  ],
  "en.h3.lines.read/p1": [
    [
      "열 살 때 스웨터를 받았을 때",
      "실망, 무관심"
    ],
    [
      "이사하다 스웨터를 다시 찾았을 때",
      "그리움"
    ],
    [
      "마지막 문장을 쓸 때",
      "깨달음"
    ]
  ],
  "en.h3.lines.read/p2": [
    "할머니의 사랑이 아직 남아 있다"
  ],
  "en.h3.lines.read/r1": [
    "할머니가 돌아가신 뒤 이사하다가"
  ],
  "en.h3.lines.read/r2": [
    "[3] I said \"Thank you\" quickly and pushed it to the back of my closet."
  ],
  "en.h3.lines.read/r3": [
    "ugliest"
  ],
  "en.h3.lines.read/a1": [
    "후회스럽다"
  ],
  "en.h3.lines.read/a2": [
    "실망과 무관심",
    "그리움",
    "깨달음"
  ],
  "en.h3.lines.read/a3": [
    "뒤늦게 깨달은 할머니의 사랑"
  ],
  "en.h3.lines.read/a4": [
    "loud"
  ],
  "en.h3.lines.read/a5": [
    "진심이 담기지 않은 형식적인 고마움"
  ],
  "en.h3.lines.read/d1": [
    "그런 생각을 하는 사람들을 살짝 비꼰다"
  ],
  "en.h3.lines.read/d2": [
    "누구나 인정하는"
  ],
  "en.h3.lines.read/g1-1": [
    "선물을 받은 일 → 무관심 → 할머니가 돌아가신 뒤 다시 찾음 → 깨달음"
  ],
  "en.h3.lines.read/g1-2": [
    "away"
  ],
  "en.h3.lines.read/g1-3": [
    [
      "the ugliest thing",
      "처음의 심정"
    ],
    [
      "pushed it to the back of my closet",
      "무관심한 행동"
    ],
    [
      "every stitch",
      "숨은 뜻(사랑)"
    ]
  ],
  "en.h3.lines.read/g2-1": [
    "스웨터의 온기는 할머니의 사랑을 뜻한다"
  ],
  "en.h3.lines.read/g2-2": [
    "[2] It was bright orange, and I thought it was the ugliest thing I had ever seen.",
    "[3] I said \"Thank you\" quickly and pushed it to the back of my closet."
  ],
  "en.h3.lines.read/g2-3": [
    "심정 낱말에 동그라미를 친다.",
    "처음과 마지막 마음의 변화를 찾는다.",
    "숨은 뜻을 찾는다."
  ],
  "en.h3.lines.read/g3-1": [
    "필자는 자랐지만 할머니의 사랑은 그대로 남아 있다"
  ],
  "en.h3.lines.read/g3-2": [
    "Now I",
    "understand",
    "that she loved me."
  ],
  "en.h3.lines.read/g3-3": [
    "herself"
  ],
  "en.h3.lines.read/g4-1": [
    "28살"
  ],
  "en.h3.lines.read/g4-2": [
    "30시간"
  ],
  "en.h3.lines.read/g4-3": [
    [
      "Ann",
      "proud"
    ],
    [
      "Bo",
      "shy"
    ],
    [
      "Cy",
      "rude"
    ]
  ],
  "en.h3.lines.theme/c1": [
    "First Impressions"
  ],
  "en.h3.lines.theme/c2": [
    "rude"
  ],
  "en.h3.lines.theme/p1": [
    [
      "novel",
      "소설"
    ],
    [
      "false",
      "거짓의"
    ],
    [
      "turn out to be",
      "~로 드러나다"
    ]
  ],
  "en.h3.lines.theme/p2": [
    "다아시는 거만해 보였지만 친절한 사람으로 드러났다."
  ],
  "en.h3.lines.theme/r1": [
    "모든 것을 보여 주지는 않아도 무언가 사실을 보여 줄 수 있다"
  ],
  "en.h3.lines.theme/r2": [
    "Darcy seemed to be proud, but he turned out to be kind."
  ],
  "en.h3.ut.lines/r1-01": [
    "겸손한"
  ],
  "en.h3.ut.lines/r1-02": [
    "무례한"
  ],
  "en.h3.ut.lines/r1-03": [
    "disappointed"
  ],
  "en.h3.ut.lines/r1-04": [
    "shy"
  ],
  "en.h3.ut.lines/r1-05": [
    "to be"
  ],
  "en.h3.ut.lines/r1-06": [
    "is said to be"
  ],
  "en.h3.ut.lines/r1-07": [
    "disappointing"
  ],
  "en.h3.ut.lines/r1-08": [
    "polite",
    "kind",
    "nice"
  ],
  "en.h3.ut.lines/r1-09": [
    [
      "attitude",
      "태도"
    ],
    [
      "sincere",
      "진심 어린"
    ],
    [
      "relieved",
      "안심한"
    ]
  ],
  "en.h3.ut.lines/r1-10": [
    "The bridge is said",
    "to have been built",
    "200 years ago."
  ],
  "en.h3.ut.lines/r1-11": [
    "She appears to have missed the bus."
  ],
  "en.h3.ut.lines/r1-12": [
    "It seems that he was busy yesterday."
  ],
  "en.h3.ut.lines/r1-13": [
    "embarrassed"
  ],
  "en.h3.ut.lines/r1-14": [
    "impressive",
    "amazing"
  ],
  "en.h3.ut.lines/r1-15": [
    "He is likely to come late.",
    "It is said that the tree is 300 years old."
  ],
  "en.h3.ut.lines/r1-16": [
    "길 잃은 아이"
  ],
  "en.h3.ut.lines/r1-17": [
    "실망했다"
  ],
  "en.h3.ut.lines/r1-18": [
    "처음 마음을 찾는다.",
    "마음이 바뀐 계기를 찾는다.",
    "마지막 마음을 찾는다."
  ],
  "en.h3.ut.lines/r1-19": [
    "to be를 to have been으로 고친다."
  ],
  "en.h3.ut.lines/r1-20": [
    "창문에서 흘러나오는 아름다운 바이올린 소리"
  ],
  "en.h3.ut.lines/r1-21": [
    "15일"
  ],
  "en.h3.ut.lines/r1-22": [
    "주인공의 마음이 바뀌는 장면 찾기"
  ],
  "en.h3.ut.lines/r1-23": [
    "She learned that a shy person can look proud at first."
  ],
  "en.h3.ut.lines/r1-24": [
    "213년"
  ],
  "en.h3.ut.lines/r1-25": [
    [
      "Dan",
      "relieved"
    ],
    [
      "Eve",
      "disappointed"
    ],
    [
      "Fay",
      "embarrassed"
    ]
  ],
  "en.h3.ut.lines/r2-01": [
    "태도"
  ],
  "en.h3.ut.lines/r2-02": [
    "거만한"
  ],
  "en.h3.ut.lines/r2-03": [
    "relieved"
  ],
  "en.h3.ut.lines/r2-04": [
    "rude",
    "impolite"
  ],
  "en.h3.ut.lines/r2-05": [
    "likely"
  ],
  "en.h3.ut.lines/r2-06": [
    "seems to have"
  ],
  "en.h3.ut.lines/r2-07": [
    "embarrassed"
  ],
  "en.h3.ut.lines/r2-08": [
    "sincere",
    "honest",
    "genuine"
  ],
  "en.h3.ut.lines/r2-09": [
    [
      "humble",
      "겸손한"
    ],
    [
      "impression",
      "인상"
    ],
    [
      "tone",
      "어조"
    ]
  ],
  "en.h3.ut.lines/r2-10": [
    "She seems",
    "to have heard",
    "the news already."
  ],
  "en.h3.ut.lines/r2-11": [
    "It is said that he lived in Paris."
  ],
  "en.h3.ut.lines/r2-12": [
    "The ship is believed to have sunk 100 years ago."
  ],
  "en.h3.ut.lines/r2-13": [
    "sincere"
  ],
  "en.h3.ut.lines/r2-14": [
    "disappointing",
    "sad",
    "bad"
  ],
  "en.h3.ut.lines/r2-15": [
    "She seems to have left already.",
    "He appears to have broken the cup."
  ],
  "en.h3.ut.lines/r2-16": [
    "밝은 주황색"
  ],
  "en.h3.ut.lines/r2-17": [
    "안심했다"
  ],
  "en.h3.ut.lines/r2-18": [
    "He seems to be unfriendly because he rarely talks to anyone.",
    "Last week, I heard beautiful violin music coming from his window.",
    "He is likely to be lonelier than he looks."
  ],
  "en.h3.ut.lines/r2-19": [
    "to build를 to have been built로 고친다."
  ],
  "en.h3.ut.lines/r2-20": [
    "다정하고 진심 어린 목소리"
  ],
  "en.h3.ut.lines/r2-21": [
    "21명"
  ],
  "en.h3.ut.lines/r2-22": [
    "필자의 마음이 드러나는 낱말"
  ],
  "en.h3.ut.lines/r2-23": [
    "[6] Now I understand that every stitch was a way of saying what she never said out loud."
  ],
  "en.h3.ut.lines/r2-24": [
    "27명"
  ],
  "en.h3.ut.lines/r2-25": [
    [
      "Gia",
      "novel"
    ],
    [
      "Han",
      "poem"
    ],
    [
      "Ivy",
      "essay"
    ]
  ],
  "en.h3.ut.lines/r3-01": [
    "인상"
  ],
  "en.h3.ut.lines/r3-02": [
    "예의 바른"
  ],
  "en.h3.ut.lines/r3-03": [
    "sincere"
  ],
  "en.h3.ut.lines/r3-04": [
    "disappointed",
    "upset",
    "sad"
  ],
  "en.h3.ut.lines/r3-05": [
    "to know"
  ],
  "en.h3.ut.lines/r3-06": [
    "turned out to be"
  ],
  "en.h3.ut.lines/r3-07": [
    "relieved"
  ],
  "en.h3.ut.lines/r3-08": [
    "tone",
    "voice"
  ],
  "en.h3.ut.lines/r3-09": [
    [
      "shy",
      "수줍은"
    ],
    [
      "rude",
      "무례한"
    ],
    [
      "embarrassed",
      "당황한"
    ]
  ],
  "en.h3.ut.lines/r3-10": [
    "It is likely",
    "to be hot",
    "tomorrow."
  ],
  "en.h3.ut.lines/r3-11": [
    "The singer is said to have lived here."
  ],
  "en.h3.ut.lines/r3-12": [
    "It seems that she was sick."
  ],
  "en.h3.ut.lines/r3-13": [
    "attitude"
  ],
  "en.h3.ut.lines/r3-14": [
    "humble",
    "modest"
  ],
  "en.h3.ut.lines/r3-15": [
    "It is said that the river was once clean.",
    "The tower is said to be haunted."
  ],
  "en.h3.ut.lines/r3-16": [
    "빨리 고맙다고 하고 옷장 뒤로 밀어 넣었다"
  ],
  "en.h3.ut.lines/r3-17": [
    "비가 와서 싫다"
  ],
  "en.h3.ut.lines/r3-18": [
    "My grandmother gave me a sweater.",
    "I found it again while moving.",
    "I put it on, and it was still warm."
  ],
  "en.h3.ut.lines/r3-19": [
    "to lose를 to have lost로 고친다."
  ],
  "en.h3.ut.lines/r3-20": [
    "좀처럼 누구와도 이야기하지 않아서"
  ],
  "en.h3.ut.lines/r3-21": [
    "4분"
  ],
  "en.h3.ut.lines/r3-22": [
    "첫인상은 모든 것을 보여 주지 않는다"
  ],
  "en.h3.ut.lines/r3-23": [
    "It is said that he was a famous violinist long ago."
  ],
  "en.h3.ut.lines/r3-24": [
    "5,100부"
  ],
  "en.h3.ut.lines/r3-25": [
    [
      "Kim",
      "humble"
    ],
    [
      "Lee",
      "proud"
    ],
    [
      "Moon",
      "polite"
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

const nodeIds = ["en.h3.lines.words", "en.h3.lines.seem", "en.h3.lines.read", "en.h3.lines.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.lines");
if (!ut) throw new Error("en.h3.ut.lines 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 3단원 Between the Lines (T296) 정답", () => {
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

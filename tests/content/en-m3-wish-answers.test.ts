import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 3단원 Wishes and Regrets 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T236
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.wish.words/c1": [
    "regret"
  ],
  "en.m3.wish.words/c2": [
    "상상하다"
  ],
  "en.m3.wish.words/c3": [
    "hope"
  ],
  "en.m3.wish.words/p1": [
    [
      "possible",
      "impossible"
    ],
    [
      "remember",
      "forget"
    ],
    [
      "hope",
      "give up"
    ]
  ],
  "en.m3.wish.words/p2": [
    "hope"
  ],
  "en.m3.wish.words/r1": [
    "Jiwoo"
  ],
  "en.m3.wish.words/r2": [
    "Hana: I wish I could speak five languages."
  ],
  "en.m3.wish.words/r3": [
    "vet",
    "a vet"
  ],
  "en.m3.wish.words/a1": [
    "regret"
  ],
  "en.m3.wish.words/a2": [
    [
      "someday",
      "언젠가"
    ],
    [
      "goal",
      "목표"
    ],
    [
      "mistake",
      "실수"
    ]
  ],
  "en.m3.wish.words/a3": [
    "impossible"
  ],
  "en.m3.wish.words/a4": [
    "imagine"
  ],
  "en.m3.wish.words/a5": [
    "to visit her grandmother"
  ],
  "en.m3.wish.words/d1": [
    "Best wishes,"
  ],
  "en.m3.wish.words/d2": [
    "행운을 빌어."
  ],
  "en.m3.wish.words/g1-1": [
    "I ___ it will be sunny tomorrow."
  ],
  "en.m3.wish.words/g1-2": [
    "mistake"
  ],
  "en.m3.wish.words/g1-3": [
    [
      "I wish I were taller.",
      "사실과 다른 바람"
    ],
    [
      "I hope you win!",
      "이룰 수 있는 바람"
    ],
    [
      "I regret saying that.",
      "후회"
    ]
  ],
  "en.m3.wish.words/g2-1": [
    "not studying for the test"
  ],
  "en.m3.wish.words/g2-2": [
    "hope",
    "wish"
  ],
  "en.m3.wish.words/g2-3": [
    "My dream",
    "is",
    "to become a doctor someday."
  ],
  "en.m3.wish.words/g3-1": [
    "regret"
  ],
  "en.m3.wish.words/g3-2": [
    "possible"
  ],
  "en.m3.wish.words/g3-3": [
    "I",
    "hope",
    "you get well soon."
  ],
  "en.m3.wish.ifwere/c1": [
    "were"
  ],
  "en.m3.wish.ifwere/c2": [
    "would"
  ],
  "en.m3.wish.ifwere/c3": [
    "had"
  ],
  "en.m3.wish.ifwere/p1": [
    [
      "I wish I ___ a sister.",
      "had"
    ],
    [
      "I wish I ___ swim well.",
      "could"
    ],
    [
      "I wish it ___ Sunday today.",
      "were"
    ]
  ],
  "en.m3.wish.ifwere/p2": [
    "나는 새가 아니다."
  ],
  "en.m3.wish.ifwere/r1": [
    "공원을 더 짓는다"
  ],
  "en.m3.wish.ifwere/r2": [
    "I'm not the mayor, but I can start small. Tomorrow, I will ride my bike to school."
  ],
  "en.m3.wish.ifwere/r3": [
    "bikes"
  ],
  "en.m3.wish.ifwere/a1": [
    "If I",
    "were you,",
    "I would say sorry."
  ],
  "en.m3.wish.ifwere/a2": [
    "to have a pet"
  ],
  "en.m3.wish.ifwere/a3": [
    "could"
  ],
  "en.m3.wish.ifwere/a4": [
    "would"
  ],
  "en.m3.wish.ifwere/a5": [
    "If it snows tomorrow, we will make a snowman."
  ],
  "en.m3.wish.ifwere/d1": [
    "그녀는 마치 여왕인 것처럼 행동한다."
  ],
  "en.m3.wish.ifwere/d2": [
    "knew"
  ],
  "en.m3.wish.ifwere/g1-1": [
    "If it ___ tomorrow, we will stay home. (rain)"
  ],
  "en.m3.wish.ifwere/g1-2": [
    "If I were you, I would study harder.",
    "If I was you, I would study harder."
  ],
  "en.m3.wish.ifwere/g1-3": [
    "I wish I could sing well.",
    "If I had time, I would help you."
  ],
  "en.m3.wish.ifwere/g2-1": [
    "a bike"
  ],
  "en.m3.wish.ifwere/g2-2": [
    [
      "I wish I were taller.",
      "나는 키가 작다."
    ],
    [
      "If I knew her number, I would call her.",
      "나는 그녀 번호를 모른다."
    ],
    [
      "I wish I could swim.",
      "나는 수영을 못한다."
    ]
  ],
  "en.m3.wish.ifwere/g2-3": [
    "나는 바다 근처에 살지 않는다."
  ],
  "en.m3.wish.ifwere/g3-1": [
    "If I had a time machine, I will visit the past."
  ],
  "en.m3.wish.ifwere/g3-2": [
    "could"
  ],
  "en.m3.wish.ifwere/g3-3": [
    "If I",
    "had wings,",
    "I would fly to you."
  ],
  "en.m3.wish.letter/c1": [
    "I'm writing to ask about the camp."
  ],
  "en.m3.wish.letter/c2": [
    "to thank the teacher"
  ],
  "en.m3.wish.letter/c3": [
    "Dear"
  ],
  "en.m3.wish.letter/p1": [
    [
      "첫인사",
      "Dear Grandma,"
    ],
    [
      "마무리",
      "I look forward to seeing you."
    ],
    [
      "끝인사",
      "Love, Jimin"
    ]
  ],
  "en.m3.wish.letter/p2": [
    "Dear Mr. Choi,",
    "I'm writing to ask about the book club.",
    "Sincerely, Minji"
  ],
  "en.m3.wish.letter/r1": [
    "영어 만화책을 더 들여 달라고 부탁하려고"
  ],
  "en.m3.wish.letter/r2": [
    "Many students in my class love comics, but there are only a few in English. If we had more, I think students would read more English."
  ],
  "en.m3.wish.letter/r3": [
    "Sincerely"
  ],
  "en.m3.wish.letter/a1": [
    "a longer lunch break"
  ],
  "en.m3.wish.letter/a2": [
    "Take care, Sumi"
  ],
  "en.m3.wish.letter/a3": [
    "I look forward to hearing from you."
  ],
  "en.m3.wish.letter/a4": [
    "I",
    "hope",
    "we can meet soon."
  ],
  "en.m3.wish.letter/a5": [
    "a grandmother"
  ],
  "en.m3.wish.letter/d1": [
    "Would it be possible to borrow this book?"
  ],
  "en.m3.wish.letter/d2": [
    "파일을 보내 주실 수 있나요?"
  ],
  "en.m3.wish.letter/g1-1": [
    "to invite friends to a party"
  ],
  "en.m3.wish.letter/g1-2": [
    "hearing"
  ],
  "en.m3.wish.letter/g1-3": [
    [
      "선생님",
      "Dear Ms. Yoon,"
    ],
    [
      "친한 친구",
      "Hi Dana!"
    ],
    [
      "누군지 모르는 담당자",
      "To whom it may concern,"
    ]
  ],
  "en.m3.wish.letter/g2-1": [
    "more recycling bins at school"
  ],
  "en.m3.wish.letter/g2-2": [
    "Thank you for reading my letter.",
    "I look forward to your reply."
  ],
  "en.m3.wish.letter/g2-3": [
    "조언"
  ],
  "en.m3.wish.letter/g3-1": [
    "끝인사와 이름"
  ],
  "en.m3.wish.letter/g3-2": [
    "to"
  ],
  "en.m3.wish.letter/g3-3": [
    "I'm writing",
    "to ask",
    "about the club."
  ],
  "en.m3.wish.letter/g4-1": [
    "Thursday 2 p.m."
  ],
  "en.m3.wish.letter/g4-2": [
    "Bo"
  ],
  "en.m3.wish.letter/g4-3": [
    [
      "Dan",
      "mayor"
    ],
    [
      "Eve",
      "teacher"
    ],
    [
      "Fin",
      "friend"
    ]
  ],
  "en.m3.wish.theme/c1": [
    "세계의 사람과 문제에 관심을 가지는 사람"
  ],
  "en.m3.wish.theme/c2": [
    "understanding others"
  ],
  "en.m3.wish.theme/p1": [
    [
      "poverty",
      "가난"
    ],
    [
      "border",
      "국경"
    ],
    [
      "speak up",
      "목소리를 내다"
    ]
  ],
  "en.m3.wish.theme/p2": [
    "모든 학생이 플라스틱을 덜 쓴다면 세상이 더 깨끗해질 텐데."
  ],
  "en.m3.wish.theme/r1": [
    "작은 행동도 좋지만 학생들이 목소리를 더 내면 좋겠다."
  ],
  "en.m3.wish.theme/r2": [
    "If every student used less plastic, the world would be cleaner."
  ],
  "en.m3.ut.wish/r1-01": [
    "imagine"
  ],
  "en.m3.ut.wish/r1-02": [
    "후회하다"
  ],
  "en.m3.ut.wish/r1-03": [
    "had"
  ],
  "en.m3.ut.wish/r1-04": [
    "could"
  ],
  "en.m3.ut.wish/r1-05": [
    "Dear Mr. Kang,"
  ],
  "en.m3.ut.wish/r1-06": [
    "If I were you"
  ],
  "en.m3.ut.wish/r1-07": [
    "hope"
  ],
  "en.m3.ut.wish/r1-08": [
    "dream"
  ],
  "en.m3.ut.wish/r1-09": [
    [
      "쓰는 까닭",
      "I'm writing to say thank you."
    ],
    [
      "마무리",
      "I look forward to your reply."
    ],
    [
      "끝인사",
      "Best wishes, Hana"
    ]
  ],
  "en.m3.ut.wish/r1-10": [
    "If I",
    "were a bird,",
    "I would fly in the sky."
  ],
  "en.m3.ut.wish/r1-11": [
    "a bigger room"
  ],
  "en.m3.ut.wish/r1-12": [
    "If I knew his address, I would visit him."
  ],
  "en.m3.ut.wish/r1-13": [
    "나는 수학을 잘하지 못한다."
  ],
  "en.m3.ut.wish/r1-14": [
    "I wish I had more friends.",
    "I wish I could have more friends."
  ],
  "en.m3.ut.wish/r1-15": [
    "Sincerely,",
    "Love,"
  ],
  "en.m3.ut.wish/r1-16": [
    "to ask about the school trip"
  ],
  "en.m3.ut.wish/r1-17": [
    "Dear Aunt Sue,",
    "Thank you for the birthday present.",
    "Love, Minsu"
  ],
  "en.m3.ut.wish/r1-18": [
    "If I were taller, I will play basketball."
  ],
  "en.m3.ut.wish/r1-19": [
    "were",
    "was"
  ],
  "en.m3.ut.wish/r1-20": [
    "If you study hard, you will pass."
  ],
  "en.m3.ut.wish/r1-21": [
    "time"
  ],
  "en.m3.ut.wish/r1-22": [
    "그는 마치 사장인 것처럼 행동한다."
  ],
  "en.m3.ut.wish/r1-23": [
    "I wish I were at the beach.",
    "If I had a dog, I would walk it every day."
  ],
  "en.m3.ut.wish/r1-24": [
    "12 weeks"
  ],
  "en.m3.ut.wish/r1-25": [
    [
      "Ari",
      "pilot"
    ],
    [
      "Bea",
      "chef"
    ],
    [
      "Cid",
      "vet"
    ]
  ],
  "en.m3.ut.wish/r2-01": [
    "possible"
  ],
  "en.m3.ut.wish/r2-02": [
    "언젠가"
  ],
  "en.m3.ut.wish/r2-03": [
    "had"
  ],
  "en.m3.ut.wish/r2-04": [
    "would"
  ],
  "en.m3.ut.wish/r2-05": [
    "I'm writing to ~"
  ],
  "en.m3.ut.wish/r2-06": [
    "I wish I could"
  ],
  "en.m3.ut.wish/r2-07": [
    "regret"
  ],
  "en.m3.ut.wish/r2-08": [
    "impossible"
  ],
  "en.m3.ut.wish/r2-09": [
    [
      "If I ___ rich, I would travel.",
      "were"
    ],
    [
      "I wish I ___ ski.",
      "could"
    ],
    [
      "If I had wings, I ___ fly.",
      "would"
    ]
  ],
  "en.m3.ut.wish/r2-10": [
    "I",
    "wish",
    "I were taller."
  ],
  "en.m3.ut.wish/r2-11": [
    "say sorry to her"
  ],
  "en.m3.ut.wish/r2-12": [
    "I wish it were summer now."
  ],
  "en.m3.ut.wish/r2-13": [
    "나는 차가 없다."
  ],
  "en.m3.ut.wish/r2-14": [
    "If I had time, I would call you."
  ],
  "en.m3.ut.wish/r2-15": [
    "Dear Ms. Oh,",
    "Hi Jisu!"
  ],
  "en.m3.ut.wish/r2-16": [
    "more benches in the park"
  ],
  "en.m3.ut.wish/r2-17": [
    "Dear Mr. Shin,",
    "I'm writing to join the reading club.",
    "Sincerely, Hyun"
  ],
  "en.m3.ut.wish/r2-18": [
    "I wish I can speak Chinese."
  ],
  "en.m3.ut.wish/r2-19": [
    "seeing"
  ],
  "en.m3.ut.wish/r2-20": [
    "부탁"
  ],
  "en.m3.ut.wish/r2-21": [
    "swim"
  ],
  "en.m3.ut.wish/r2-22": [
    "were"
  ],
  "en.m3.ut.wish/r2-23": [
    "If I were you, I would rest.",
    "I wish we had more time."
  ],
  "en.m3.ut.wish/r2-24": [
    "Monday"
  ],
  "en.m3.ut.wish/r2-25": [
    [
      "Dia",
      "trip"
    ],
    [
      "Eli",
      "bike"
    ],
    [
      "Fay",
      "dog"
    ]
  ],
  "en.m3.ut.wish/r3-01": [
    "mistake"
  ],
  "en.m3.ut.wish/r3-02": [
    "목표"
  ],
  "en.m3.ut.wish/r3-03": [
    "were"
  ],
  "en.m3.ut.wish/r3-04": [
    "knew"
  ],
  "en.m3.ut.wish/r3-05": [
    "Sincerely,"
  ],
  "en.m3.ut.wish/r3-06": [
    "I'm writing to"
  ],
  "en.m3.ut.wish/r3-07": [
    "wish"
  ],
  "en.m3.ut.wish/r3-08": [
    "mistake"
  ],
  "en.m3.ut.wish/r3-09": [
    [
      "I wish I had a phone.",
      "나는 휴대폰이 없다."
    ],
    [
      "If I were older, I could drive.",
      "나는 나이가 어리다."
    ],
    [
      "I wish I could cook.",
      "나는 요리를 못한다."
    ]
  ],
  "en.m3.ut.wish/r3-10": [
    "If I",
    "had time,",
    "I would help you."
  ],
  "en.m3.ut.wish/r3-11": [
    "a pen pal"
  ],
  "en.m3.ut.wish/r3-12": [
    "If I lived near you, I would visit often."
  ],
  "en.m3.ut.wish/r3-13": [
    "나는 교장이 아니다."
  ],
  "en.m3.ut.wish/r3-14": [
    "I wish I could stay longer."
  ],
  "en.m3.ut.wish/r3-15": [
    "Thank you for your time.",
    "I hope to hear from you soon."
  ],
  "en.m3.ut.wish/r3-16": [
    "to suggest a school garden"
  ],
  "en.m3.ut.wish/r3-17": [
    "Dear Grandpa,",
    "I hope you can come.",
    "Love, Yuri"
  ],
  "en.m3.ut.wish/r3-18": [
    "I wish it is Friday."
  ],
  "en.m3.ut.wish/r3-19": [
    "had"
  ],
  "en.m3.ut.wish/r3-20": [
    "조언"
  ],
  "en.m3.ut.wish/r3-21": [
    "not saying sorry"
  ],
  "en.m3.ut.wish/r3-22": [
    "were"
  ],
  "en.m3.ut.wish/r3-23": [
    "I wish I lived in a big city.",
    "If I were a doctor, I would help sick people."
  ],
  "en.m3.ut.wish/r3-24": [
    "10"
  ],
  "en.m3.ut.wish/r3-25": [
    [
      "Gil",
      "ask"
    ],
    [
      "Hye",
      "invite"
    ],
    [
      "Ivo",
      "thank"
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

const nodeIds = ["en.m3.wish.words", "en.m3.wish.ifwere", "en.m3.wish.letter", "en.m3.wish.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.wish");
if (!ut) throw new Error("en.m3.ut.wish 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 3단원 Wishes and Regrets 정답", () => {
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

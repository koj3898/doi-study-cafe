import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 1단원 A Fresh Start (T278) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.start.words/c1": [
    "목표"
  ],
  "en.h1.start.words/c2": [
    "골라 듣는 선택 과목"
  ],
  "en.h1.start.words/c3": [
    "career"
  ],
  "en.h1.start.words/p1": [
    "achievement"
  ],
  "en.h1.start.words/p2": [
    [
      "improve",
      "improvement"
    ],
    [
      "confident",
      "confidence"
    ],
    [
      "explore",
      "exploration"
    ]
  ],
  "en.h1.start.words/r1": [
    "192학점"
  ],
  "en.h1.start.words/r2": [
    "From your second year, you can choose electives based on your interests."
  ],
  "en.h1.start.words/r3": [
    "explore"
  ],
  "en.h1.start.words/a1": [
    "confident"
  ],
  "en.h1.start.words/a2": [
    [
      "required",
      "필수의"
    ],
    [
      "schedule",
      "시간표, 일정"
    ],
    [
      "motivated",
      "의욕이 있는"
    ]
  ],
  "en.h1.start.words/a3": [
    "나는 올해 말하기 실력을 높이고 싶다."
  ],
  "en.h1.start.words/a4": [
    "confidence"
  ],
  "en.h1.start.words/a5": [
    "새 친구를 사귀는 일"
  ],
  "en.h1.start.words/d1": [
    "나는 수학 실력이 많이 늘었다."
  ],
  "en.h1.start.words/d2": [
    "set a goal"
  ],
  "en.h1.start.words/g1-1": [
    "nervous, confident"
  ],
  "en.h1.start.words/g1-2": [
    "elective"
  ],
  "en.h1.start.words/g1-3": [
    [
      "set a goal",
      "목표를 세우다"
    ],
    [
      "reach a goal",
      "목표에 이르다"
    ],
    [
      "make progress",
      "나아지다"
    ]
  ],
  "en.h1.start.words/g2-1": [
    "과학 선택 과목을 고르기"
  ],
  "en.h1.start.words/g2-2": [
    "achievement",
    "confidence"
  ],
  "en.h1.start.words/g2-3": [
    "I want to set",
    "a clear goal",
    "this year."
  ],
  "en.h1.start.words/g3-1": [
    "신입생의 긴장을 덜어 주려고"
  ],
  "en.h1.start.words/g3-2": [
    "required",
    "compulsory",
    "mandatory"
  ],
  "en.h1.start.words/g3-3": [
    "Every student can",
    "choose subjects",
    "based on their interests."
  ],
  "en.h1.start.willhave/c1": [
    "will have read"
  ],
  "en.h1.start.willhave/c2": [
    "get"
  ],
  "en.h1.start.willhave/c3": [
    "다음 달이면 나는 이 학교에서 1년을 공부한 셈이 될 거야."
  ],
  "en.h1.start.willhave/p1": [
    "I know her phone number."
  ],
  "en.h1.start.willhave/p2": [
    [
      "He is being very quiet today.",
      "오늘따라 그가 아주 조용히 군다."
    ],
    [
      "I painted this picture myself.",
      "이 그림은 내가 직접 그렸다."
    ],
    [
      "She will have left by noon.",
      "정오쯤이면 그녀는 떠났을 것이다."
    ]
  ],
  "en.h1.start.willhave/r1": [
    "영어책 스무 권 읽기"
  ],
  "en.h1.start.willhave/r2": [
    "I myself chose these goals, so I am really motivated."
  ],
  "en.h1.start.willhave/r3": [
    "joined"
  ],
  "en.h1.start.willhave/a1": [
    "By Friday, we will have finished the project."
  ],
  "en.h1.start.willhave/a2": [
    [
      "By the time the bus arrives,",
      "we will have eaten lunch."
    ],
    [
      "Please be quiet.",
      "The baby is sleeping."
    ],
    [
      "Nobody helped me.",
      "I did it myself."
    ]
  ],
  "en.h1.start.willhave/a3": [
    "This bag belongs to me."
  ],
  "en.h1.start.willhave/a4": [
    "being"
  ],
  "en.h1.start.willhave/a5": [
    "동아리 영상 편집"
  ],
  "en.h1.start.willhave/d1": [
    "오후 3시면 그들은 두 시간째 기다리고 있는 셈이 된다."
  ],
  "en.h1.start.willhave/d2": [
    "working"
  ],
  "en.h1.start.willhave/g1-1": [
    "By noon, the snow will have melted."
  ],
  "en.h1.start.willhave/g1-2": [
    "myself"
  ],
  "en.h1.start.willhave/g1-3": [
    [
      "I cut myself on the paper.",
      "종이에 베였다."
    ],
    [
      "I myself wrote the song.",
      "그 노래는 내가 직접 썼다."
    ],
    [
      "Please help yourself.",
      "마음껏 드세요."
    ]
  ],
  "en.h1.start.willhave/g2-1": [
    "평소와 달리 아주 조용하다."
  ],
  "en.h1.start.willhave/g2-2": [
    "I need some water.",
    "She is being silly now."
  ],
  "en.h1.start.willhave/g2-3": [
    "By the time you come back,",
    "I",
    "will have finished my homework."
  ],
  "en.h1.start.willhave/g3-1": [
    "선생님께 부탁을 부드럽고 예의 있게 하려고"
  ],
  "en.h1.start.willhave/g3-2": [
    "graduated"
  ],
  "en.h1.start.willhave/g3-3": [
    "I",
    "myself",
    "chose these goals."
  ],
  "en.h1.start.talk/c1": [
    "I'm planning to join the club."
  ],
  "en.h1.start.talk/c2": [
    "많은 사람 앞에서 말하기"
  ],
  "en.h1.start.talk/c3": [
    "honest"
  ],
  "en.h1.start.talk/p1": [
    "Not at all."
  ],
  "en.h1.start.talk/p2": [
    [
      "Help me.",
      "Could you help me?"
    ],
    [
      "No.",
      "I'm afraid I can't."
    ],
    [
      "You're wrong.",
      "I see your point, but I think differently."
    ]
  ],
  "en.h1.start.talk/r1": [
    "더 자신감 있는 사람이 되고 싶어서"
  ],
  "en.h1.start.talk/r2": [
    "Teacher: I understand. Would you like some tips from the club leader?"
  ],
  "en.h1.start.talk/r3": [
    "helpful"
  ],
  "en.h1.start.talk/a1": [
    "매일 아침 30분씩 영어 뉴스를 듣기"
  ],
  "en.h1.start.talk/a2": [
    [
      "Would you mind waiting a minute?",
      "Not at all. Take your time."
    ],
    [
      "Can you help me with my essay?",
      "Sure. Let me see it."
    ],
    [
      "Would you like some cookies?",
      "Yes, please. They look delicious."
    ]
  ],
  "en.h1.start.talk/a3": [
    "I see your point, but I have a different idea."
  ],
  "en.h1.start.talk/a4": [
    "afraid",
    "sorry"
  ],
  "en.h1.start.talk/a5": [
    "새 학기가 설레지만 조금 긴장된다."
  ],
  "en.h1.start.talk/d1": [
    "아주 공손하게 부탁하는 말"
  ],
  "en.h1.start.talk/d2": [
    "It might be better to start early."
  ],
  "en.h1.start.talk/g1-1": [
    "Would you mind lending me your notes?"
  ],
  "en.h1.start.talk/g1-2": [
    "planning",
    "going"
  ],
  "en.h1.start.talk/g1-3": [
    [
      "I'm worried about the test.",
      "시험이 걱정된다."
    ],
    [
      "I'm looking forward to the trip.",
      "여행이 기대된다."
    ],
    [
      "I'm proud of my team.",
      "우리 팀이 자랑스럽다."
    ]
  ],
  "en.h1.start.talk/g2-1": [
    "오늘 오후에 병원에 가야 해서"
  ],
  "en.h1.start.talk/g2-2": [
    "Yuna: Well, I'm planning to join the debate club. I want to become more confident.",
    "Yuna: To be honest, I'm a bit nervous about speaking in front of many people."
  ],
  "en.h1.start.talk/g2-3": [
    "Would you mind passing me the salt?",
    "Not at all. Here you are.",
    "Thank you."
  ],
  "en.h1.start.talk/g3-1": [
    "유나의 걱정을 듣고 도와주려고"
  ],
  "en.h1.start.talk/g3-2": [
    "I was wondering",
    "if",
    "you could check my presentation."
  ],
  "en.h1.start.talk/g3-3": [
    "asking"
  ],
  "en.h1.start.talk/g4-1": [
    "360개"
  ],
  "en.h1.start.talk/g4-2": [
    "62학점"
  ],
  "en.h1.start.talk/g4-3": [
    [
      "Mina",
      "book club"
    ],
    [
      "Jun",
      "robotics"
    ],
    [
      "Hana",
      "debate"
    ]
  ],
  "en.h1.start.theme/c1": [
    "자기 과목을 많이 직접 고른다."
  ],
  "en.h1.start.theme/c2": [
    "credits"
  ],
  "en.h1.start.theme/p1": [
    [
      "match",
      "~과 맞다"
    ],
    [
      "related to",
      "~와 관련된"
    ],
    [
      "system",
      "제도"
    ]
  ],
  "en.h1.start.theme/p2": [
    "그 과목들이 꿈꾸는 직업과 관련이 없더라도"
  ],
  "en.h1.start.theme/r1": [
    "일찍 고르면 시간을 아낄 수 있어서"
  ],
  "en.h1.start.theme/r2": [
    "I see Seo-yeon's point, but enjoying a class helps us study harder."
  ],
  "en.h1.ut.start/r1-01": [
    "학점"
  ],
  "en.h1.ut.start/r1-02": [
    "긴장한"
  ],
  "en.h1.ut.start/r1-03": [
    "achieve"
  ],
  "en.h1.ut.start/r1-04": [
    "goal",
    "aim"
  ],
  "en.h1.ut.start/r1-05": [
    "will have watched"
  ],
  "en.h1.ut.start/r1-06": [
    "Would you mind"
  ],
  "en.h1.ut.start/r1-07": [
    "He knows the answer."
  ],
  "en.h1.ut.start/r1-08": [
    "honest"
  ],
  "en.h1.ut.start/r1-09": [
    [
      "career",
      "진로, 직업"
    ],
    [
      "required",
      "필수의"
    ],
    [
      "motivated",
      "의욕이 있는"
    ]
  ],
  "en.h1.ut.start/r1-10": [
    "By June,",
    "we",
    "will have read the book."
  ],
  "en.h1.ut.start/r1-11": [
    "She is being very careful today."
  ],
  "en.h1.ut.start/r1-12": [
    "Of course not."
  ],
  "en.h1.ut.start/r1-13": [
    "elective"
  ],
  "en.h1.ut.start/r1-14": [
    "himself"
  ],
  "en.h1.ut.start/r1-15": [
    "I belong to the art club.",
    "By noon, he will have left."
  ],
  "en.h1.ut.start/r1-16": [
    "고마워하며 받아들였다."
  ],
  "en.h1.ut.start/r1-17": [
    "올해 말까지 영어 일기 100편 쓰기"
  ],
  "en.h1.ut.start/r1-18": [
    "What are your plans for this year?",
    "I'm planning to join the band.",
    "Would you like me to introduce you to the leader?",
    "Yes, please. That would be great."
  ],
  "en.h1.ut.start/r1-19": [
    "will arrive를 arrive로 고친다."
  ],
  "en.h1.ut.start/r1-20": [
    "관심에 따라 선택 과목을 고른다."
  ],
  "en.h1.ut.start/r1-21": [
    "28학점"
  ],
  "en.h1.ut.start/r1-22": [
    "오늘 저녁에 동생을 돌봐야 해서"
  ],
  "en.h1.ut.start/r1-23": [
    "By the end of the first semester, I will have joined the science club.",
    "By next winter, I will have read twenty English books."
  ],
  "en.h1.ut.start/r1-24": [
    "4월 14일"
  ],
  "en.h1.ut.start/r1-25": [
    [
      "Ara",
      "biology"
    ],
    [
      "Bomi",
      "art"
    ],
    [
      "Chan",
      "economics"
    ]
  ],
  "en.h1.ut.start/r2-01": [
    "진로, 직업"
  ],
  "en.h1.ut.start/r2-02": [
    "자신감 있는"
  ],
  "en.h1.ut.start/r2-03": [
    "required"
  ],
  "en.h1.ut.start/r2-04": [
    "subject"
  ],
  "en.h1.ut.start/r2-05": [
    "comes"
  ],
  "en.h1.ut.start/r2-06": [
    "I'm planning to"
  ],
  "en.h1.ut.start/r2-07": [
    "myself"
  ],
  "en.h1.ut.start/r2-08": [
    "afraid"
  ],
  "en.h1.ut.start/r2-09": [
    [
      "achievement",
      "성취"
    ],
    [
      "improvement",
      "향상"
    ],
    [
      "confidence",
      "자신감"
    ]
  ],
  "en.h1.ut.start/r2-10": [
    "Would you",
    "mind",
    "opening the window?"
  ],
  "en.h1.ut.start/r2-11": [
    "By next month, I will have saved enough money."
  ],
  "en.h1.ut.start/r2-12": [
    "I'm afraid I can't make it."
  ],
  "en.h1.ut.start/r2-13": [
    "achieve"
  ],
  "en.h1.ut.start/r2-14": [
    "being"
  ],
  "en.h1.ut.start/r2-15": [
    "I myself cooked dinner.",
    "I wrote the letter myself."
  ],
  "en.h1.ut.start/r2-16": [
    "걱정을 물어보고 도움을 제안하며 배려한다."
  ],
  "en.h1.ut.start/r2-17": [
    "첫 발표를 앞두고 긴장하지만 잘하고 싶다."
  ],
  "en.h1.ut.start/r2-18": [
    "Dear Mr. Kim,",
    "I am writing to tell you about my plan.",
    "By July, I will have joined the volunteer club.",
    "Thank you!"
  ],
  "en.h1.ut.start/r2-19": [
    "is belonging을 belongs로 고친다."
  ],
  "en.h1.ut.start/r2-20": [
    "스스로 목표를 골라서"
  ],
  "en.h1.ut.start/r2-21": [
    "20일"
  ],
  "en.h1.ut.start/r2-22": [
    "선생님이 동아리 고문을 맡아 주기를"
  ],
  "en.h1.ut.start/r2-23": [
    "Don't be nervous. Everyone is new here, and everyone starts together."
  ],
  "en.h1.ut.start/r2-24": [
    "39번"
  ],
  "en.h1.ut.start/r2-25": [
    [
      "Dana",
      "speaking"
    ],
    [
      "Eli",
      "friends"
    ],
    [
      "Fin",
      "grades"
    ]
  ],
  "en.h1.ut.start/r3-01": [
    "탐색하다"
  ],
  "en.h1.ut.start/r3-02": [
    "학기"
  ],
  "en.h1.ut.start/r3-03": [
    "motivated"
  ],
  "en.h1.ut.start/r3-04": [
    "schedule",
    "timetable"
  ],
  "en.h1.ut.start/r3-05": [
    "will have developed"
  ],
  "en.h1.ut.start/r3-06": [
    "I see your point"
  ],
  "en.h1.ut.start/r3-07": [
    "wrote"
  ],
  "en.h1.ut.start/r3-08": [
    "helping"
  ],
  "en.h1.ut.start/r3-09": [
    [
      "set a goal",
      "목표를 세우다"
    ],
    [
      "make progress",
      "나아지다"
    ],
    [
      "take a class",
      "수업을 듣다"
    ]
  ],
  "en.h1.ut.start/r3-10": [
    "To be",
    "honest,",
    "I'm a bit nervous."
  ],
  "en.h1.ut.start/r3-11": [
    "By the time we get there, the store will have closed."
  ],
  "en.h1.ut.start/r3-12": [
    "That's a good point, but I see it differently."
  ],
  "en.h1.ut.start/r3-13": [
    "schedule"
  ],
  "en.h1.ut.start/r3-14": [
    "recovered",
    "healed"
  ],
  "en.h1.ut.start/r3-15": [
    "Could you lend me a pen?",
    "Would you mind lending me a pen?"
  ],
  "en.h1.ut.start/r3-16": [
    "동아리 부장에게 도움말 듣기"
  ],
  "en.h1.ut.start/r3-17": [
    "방과 후에 도서관에서 1시간씩 공부하기"
  ],
  "en.h1.ut.start/r3-18": [
    "Would you mind turning down the music?",
    "Not at all.",
    "Thanks a lot."
  ],
  "en.h1.ut.start/r3-19": [
    "learn을 learned로 고친다."
  ],
  "en.h1.ut.start/r3-20": [
    "올해 목표를 알리고 조언을 부탁하려고"
  ],
  "en.h1.ut.start/r3-21": [
    "28과목"
  ],
  "en.h1.ut.start/r3-22": [
    "평소엔 수줍지만 오늘은 아주 용감하게 군다."
  ],
  "en.h1.ut.start/r3-23": [
    "Yuna: Yes, please. That would be really helpful. Thank you for asking."
  ],
  "en.h1.ut.start/r3-24": [
    "6주"
  ],
  "en.h1.ut.start/r3-25": [
    [
      "Gio",
      "math"
    ],
    [
      "Hyun",
      "singing"
    ],
    [
      "Ivy",
      "drawing"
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

const nodeIds = ["en.h1.start.words", "en.h1.start.willhave", "en.h1.start.talk", "en.h1.start.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.start");
if (!ut) throw new Error("en.h1.ut.start 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 1단원 A Fresh Start (T278) 정답", () => {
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

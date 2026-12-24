import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 7단원 My Story on Paper (T292) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.paper.words/c1": [
    "출처"
  ],
  "en.h2.paper.words/c2": [
    "자기소개서"
  ],
  "en.h2.paper.words/c3": [
    "major"
  ],
  "en.h2.paper.words/p1": [
    "achievement"
  ],
  "en.h2.paper.words/p2": [
    [
      "strength",
      "장점"
    ],
    [
      "applicant",
      "지원자"
    ],
    [
      "quotation",
      "인용문"
    ]
  ],
  "en.h2.paper.words/r1": [
    "세 가지"
  ],
  "en.h2.paper.words/r2": [
    "If you quote other people's words in your report, write down the source."
  ],
  "en.h2.paper.words/r3": [
    "documents",
    "papers"
  ],
  "en.h2.paper.words/a1": [
    "achievement"
  ],
  "en.h2.paper.words/a2": [
    [
      "career",
      "진로"
    ],
    [
      "summary",
      "요약"
    ],
    [
      "edit",
      "고쳐 쓰다"
    ]
  ],
  "en.h2.paper.words/a3": [
    "이 인용문의 출처를 적어 주세요."
  ],
  "en.h2.paper.words/a4": [
    "strength"
  ],
  "en.h2.paper.words/a5": [
    "환경 공학자"
  ],
  "en.h2.paper.words/d1": [
    "호기심 많은"
  ],
  "en.h2.paper.words/d2": [
    "My friends always ask me to keep their important things."
  ],
  "en.h2.paper.words/g1-1": [
    "résumé, report"
  ],
  "en.h2.paper.words/g1-2": [
    "applicants"
  ],
  "en.h2.paper.words/g1-3": [
    [
      "personal statement",
      "my goals and why I want to join"
    ],
    [
      "résumé",
      "a list of my activities and dates"
    ],
    [
      "report",
      "purpose, method, and results of a study"
    ]
  ],
  "en.h2.paper.words/g2-1": [
    "모든 출처"
  ],
  "en.h2.paper.words/g2-2": [
    "Her strength is patience.",
    "I sent my application yesterday."
  ],
  "en.h2.paper.words/g2-3": [
    "My career goal",
    "is to become",
    "a nurse."
  ],
  "en.h2.paper.words/g3-1": [
    "활동과 이룬 일"
  ],
  "en.h2.paper.words/g3-2": [
    "summary"
  ],
  "en.h2.paper.words/g3-3": [
    "If you quote",
    "other people's words,",
    "write down the source."
  ],
  "en.h2.paper.cannot/c1": [
    "나는 선생님께 아무리 감사해도 모자란다."
  ],
  "en.h2.paper.cannot/c2": [
    "enough"
  ],
  "en.h2.paper.cannot/c3": [
    "건강에는 아무리 조심해도 지나치지 않다."
  ],
  "en.h2.paper.cannot/p1": [
    "than"
  ],
  "en.h2.paper.cannot/p2": [
    [
      "I would rather read than watch TV.",
      "TV를 보느니 차라리 책을 읽겠다."
    ],
    [
      "You may well be proud of yourself.",
      "네가 너 자신을 자랑스러워하는 것도 당연하다."
    ],
    [
      "You cannot be too kind to others.",
      "남에게 아무리 친절해도 지나치지 않다."
    ]
  ],
  "en.h2.paper.cannot/r1": [
    "중학교 때 태양광 발전소를 방문한 것"
  ],
  "en.h2.paper.cannot/r2": [
    "I would rather learn by doing experiments than just read textbooks."
  ],
  "en.h2.paper.cannot/r3": [
    "enough"
  ],
  "en.h2.paper.cannot/a1": [
    "밖에서 운동하기"
  ],
  "en.h2.paper.cannot/a2": [
    "I would rather write by hand than type."
  ],
  "en.h2.paper.cannot/a3": [
    "아마 ~일 것이다"
  ],
  "en.h2.paper.cannot/a4": [
    "too"
  ],
  "en.h2.paper.cannot/a5": [
    "I would rather",
    "learn by doing experiments",
    "than just read textbooks."
  ],
  "en.h2.paper.cannot/d1": [
    "가게가 닫았어. 집에 가는 편이 낫겠어."
  ],
  "en.h2.paper.cannot/d2": [
    "had better"
  ],
  "en.h2.paper.cannot/g1-1": [
    "You cannot be too honest."
  ],
  "en.h2.paper.cannot/g1-2": [
    "than"
  ],
  "en.h2.paper.cannot/g1-3": [
    [
      "You cannot practice",
      "enough before a big concert."
    ],
    [
      "I would rather walk",
      "than wait for the late bus."
    ],
    [
      "After running ten kilometers, you may well",
      "feel very tired."
    ]
  ],
  "en.h2.paper.cannot/g2-1": [
    "팀원들에게 정말 고맙다"
  ],
  "en.h2.paper.cannot/g2-2": [
    "I cannot thank my teammates enough for their hard work.",
    "I would rather learn by doing experiments than just read textbooks."
  ],
  "en.h2.paper.cannot/g2-3": [
    "You may well",
    "be tired",
    "after a long day."
  ],
  "en.h2.paper.cannot/g3-1": [
    "직접 해 보며 배우기를 더 좋아한다"
  ],
  "en.h2.paper.cannot/g3-2": [
    "well"
  ],
  "en.h2.paper.cannot/g3-3": [
    "I cannot",
    "thank",
    "my parents enough."
  ],
  "en.h2.paper.write/c1": [
    "We counted plastic cups and spoons for five school days."
  ],
  "en.h2.paper.write/c2": [
    "Our town's environment office says that, in its 2025 survey, schools recycled about 30% of their plastic."
  ],
  "en.h2.paper.write/c3": [
    "suggest",
    "recommend",
    "propose"
  ],
  "en.h2.paper.write/p1": [
    [
      "책의 문장을 그대로 쓰고 싶다",
      "따옴표와 출처를 함께 쓴다"
    ],
    [
      "기사 내용을 내 말로 줄여 쓰고 싶다",
      "바꿔 쓰고 출처를 밝힌다"
    ],
    [
      "AI가 문장 다듬기를 도와주었다",
      "도움받은 것을 밝힌다"
    ]
  ],
  "en.h2.paper.write/p2": [
    "'According to the city's 2025 report, ~'처럼 숫자의 출처를 밝혔다."
  ],
  "en.h2.paper.write/r1": [
    "수업일 5일"
  ],
  "en.h2.paper.write/r2": [
    "Conclusion: We suggest using washable cups and spoons."
  ],
  "en.h2.paper.write/r3": [
    "result",
    "results"
  ],
  "en.h2.paper.write/a1": [
    "숫자의 출처를 밝히기"
  ],
  "en.h2.paper.write/a2": [
    "Purpose: To find out how many plastic items we use.",
    "Method: We counted cups and spoons for five days.",
    "Result: We used about 1,200 plastic items."
  ],
  "en.h2.paper.write/a3": [
    "I organized three science fairs as the leader of my club."
  ],
  "en.h2.paper.write/a4": [
    "according"
  ],
  "en.h2.paper.write/a5": [
    "마을 환경 사무소"
  ],
  "en.h2.paper.write/d1": [
    "According to the teacher's handout, daily reading helps you learn more words."
  ],
  "en.h2.paper.write/d2": [
    "출처를 밝힌다"
  ],
  "en.h2.paper.write/g1-1": [
    "한 주에 플라스틱 물건을 약 1,200개나 썼다는 결과 때문에"
  ],
  "en.h2.paper.write/g1-2": [
    "purpose",
    "goal",
    "aim",
    "objective"
  ],
  "en.h2.paper.write/g1-3": [
    [
      "Purpose",
      "To find out how much paper our class uses"
    ],
    [
      "Method",
      "We weighed the paper bin every Friday."
    ],
    [
      "Conclusion",
      "We suggest printing on both sides."
    ]
  ],
  "en.h2.paper.write/g2-1": [
    "AI의 도움을 받은 것을 선생님께 밝혔다"
  ],
  "en.h2.paper.write/g2-2": [
    "\"Knowledge is power,\" said Francis Bacon.",
    "According to a 2025 town survey, schools recycled about 30% of their plastic."
  ],
  "en.h2.paper.write/g2-3": [
    "무엇을 알아볼지 정한다.",
    "직접 세거나 재서 자료를 모은다.",
    "알아낸 숫자를 바탕으로 제안을 쓴다."
  ],
  "en.h2.paper.write/g3-1": [
    "실제로 이룬 일을 숫자로 보여 주어서"
  ],
  "en.h2.paper.write/g3-2": [
    "I have been interested",
    "in robots",
    "since middle school."
  ],
  "en.h2.paper.write/g3-3": [
    "to"
  ],
  "en.h2.paper.write/g4-1": [
    "240개"
  ],
  "en.h2.paper.write/g4-2": [
    "170낱말"
  ],
  "en.h2.paper.write/g4-3": [
    [
      "Rina",
      "purpose"
    ],
    [
      "Sam",
      "conclusion"
    ],
    [
      "Toby",
      "method"
    ]
  ],
  "en.h2.paper.theme/c1": [
    "문법 실수를 고치거나 문단 전체를 쓴다"
  ],
  "en.h2.paper.theme/c2": [
    "dictionary"
  ],
  "en.h2.paper.theme/p1": [
    [
      "paragraph",
      "문단"
    ],
    [
      "helpful",
      "도움이 되는"
    ],
    [
      "no longer",
      "더는 ~ 않다"
    ]
  ],
  "en.h2.paper.theme/p2": [
    "아무리 정직해도 지나치지 않다."
  ],
  "en.h2.paper.theme/r1": [
    "문법 확인만"
  ],
  "en.h2.paper.theme/r2": [
    "We cannot be too honest, so I would tell my teacher how I used it."
  ],
  "en.h2.ut.paper/r1-01": [
    "진로"
  ],
  "en.h2.ut.paper/r1-02": [
    "이력서"
  ],
  "en.h2.ut.paper/r1-03": [
    "source"
  ],
  "en.h2.ut.paper/r1-04": [
    "summary"
  ],
  "en.h2.ut.paper/r1-05": [
    "enough"
  ],
  "en.h2.ut.paper/r1-06": [
    "would rather swim"
  ],
  "en.h2.ut.paper/r1-07": [
    "applicant"
  ],
  "en.h2.ut.paper/r1-08": [
    "results",
    "findings",
    "outcomes"
  ],
  "en.h2.ut.paper/r1-09": [
    [
      "major",
      "전공"
    ],
    [
      "goal",
      "목표"
    ],
    [
      "quote",
      "인용하다"
    ]
  ],
  "en.h2.ut.paper/r1-10": [
    "I would rather",
    "walk",
    "than wait in line."
  ],
  "en.h2.ut.paper/r1-11": [
    "You cannot be too careful online."
  ],
  "en.h2.ut.paper/r1-12": [
    "I would rather cook at home than eat out."
  ],
  "en.h2.ut.paper/r1-13": [
    "personal statement"
  ],
  "en.h2.ut.paper/r1-14": [
    "strength",
    "asset"
  ],
  "en.h2.ut.paper/r1-15": [
    "We can't praise her enough.",
    "You can't be too polite to guests."
  ],
  "en.h2.ut.paper/r1-16": [
    "6월 30일"
  ],
  "en.h2.ut.paper/r1-17": [
    "캠프 지도자들에게 정말 고맙다"
  ],
  "en.h2.ut.paper/r1-18": [
    "We want to find out how much water our class uses.",
    "We checked the water meter every morning.",
    "We suggest turning off the tap while brushing our teeth."
  ],
  "en.h2.ut.paper/r1-19": [
    "to take를 take로 고친다."
  ],
  "en.h2.ut.paper/r1-20": [
    "학교 전기 사용을 10% 줄였다"
  ],
  "en.h2.ut.paper/r1-21": [
    "5월 6일"
  ],
  "en.h2.ut.paper/r1-22": [
    "실제 경험을 구체적으로 쓰기"
  ],
  "en.h2.ut.paper/r1-23": [
    "First, write a personal statement about your goals and strengths."
  ],
  "en.h2.ut.paper/r1-24": [
    "30명"
  ],
  "en.h2.ut.paper/r1-25": [
    [
      "Ana",
      "medicine"
    ],
    [
      "Ben",
      "design"
    ],
    [
      "Cara",
      "law"
    ]
  ],
  "en.h2.ut.paper/r2-01": [
    "성취"
  ],
  "en.h2.ut.paper/r2-02": [
    "보고서"
  ],
  "en.h2.ut.paper/r2-03": [
    "edit"
  ],
  "en.h2.ut.paper/r2-04": [
    "quote",
    "cite"
  ],
  "en.h2.ut.paper/r2-05": [
    "than"
  ],
  "en.h2.ut.paper/r2-06": [
    "may well be right"
  ],
  "en.h2.ut.paper/r2-07": [
    "application"
  ],
  "en.h2.ut.paper/r2-08": [
    "achievement"
  ],
  "en.h2.ut.paper/r2-09": [
    [
      "source",
      "출처"
    ],
    [
      "strength",
      "장점"
    ],
    [
      "career",
      "진로"
    ]
  ],
  "en.h2.ut.paper/r2-10": [
    "You cannot",
    "check your work enough",
    "before handing it in."
  ],
  "en.h2.ut.paper/r2-11": [
    "I would rather stay home than go out tonight."
  ],
  "en.h2.ut.paper/r2-12": [
    "~하는 것도 당연하다"
  ],
  "en.h2.ut.paper/r2-13": [
    "source"
  ],
  "en.h2.ut.paper/r2-14": [
    "major"
  ],
  "en.h2.ut.paper/r2-15": [
    "I'd rather stay than leave.",
    "She'd rather read than talk."
  ],
  "en.h2.ut.paper/r2-16": [
    "급식실에서 한 주에 쓰는 플라스틱 물건 수"
  ],
  "en.h2.ut.paper/r2-17": [
    "인용한 말의 출처를 밝혔다"
  ],
  "en.h2.ut.paper/r2-18": [
    "I am applying for the Robot Camp.",
    "I have loved robots since I was ten.",
    "At the camp, I hope to learn how to build robots."
  ],
  "en.h2.ut.paper/r2-19": [
    "be enough careful을 be too careful로 고친다."
  ],
  "en.h2.ut.paper/r2-20": [
    "아이디어를 실제 프로젝트로 바꾸는 법 배우기"
  ],
  "en.h2.ut.paper/r2-21": [
    "8문장"
  ],
  "en.h2.ut.paper/r2-22": [
    "숫자마다 출처 적기"
  ],
  "en.h2.ut.paper/r2-23": [
    "Method: We counted plastic cups and spoons for five school days."
  ],
  "en.h2.ut.paper/r2-24": [
    "300개"
  ],
  "en.h2.ut.paper/r2-25": [
    [
      "Dan",
      "report"
    ],
    [
      "Eva",
      "personal statement"
    ],
    [
      "Finn",
      "résumé"
    ]
  ],
  "en.h2.ut.paper/r3-01": [
    "장점"
  ],
  "en.h2.ut.paper/r3-02": [
    "요약"
  ],
  "en.h2.ut.paper/r3-03": [
    "goal"
  ],
  "en.h2.ut.paper/r3-04": [
    "résumé",
    "resume",
    "cv"
  ],
  "en.h2.ut.paper/r3-05": [
    "enough"
  ],
  "en.h2.ut.paper/r3-06": [
    "cannot be too kind"
  ],
  "en.h2.ut.paper/r3-07": [
    "summary"
  ],
  "en.h2.ut.paper/r3-08": [
    "according"
  ],
  "en.h2.ut.paper/r3-09": [
    [
      "résumé",
      "이력서"
    ],
    [
      "report",
      "보고서"
    ],
    [
      "achievement",
      "성취"
    ]
  ],
  "en.h2.ut.paper/r3-10": [
    "You may well",
    "be hungry",
    "after walking all day."
  ],
  "en.h2.ut.paper/r3-11": [
    "I can't thank my coach enough."
  ],
  "en.h2.ut.paper/r3-12": [
    "부정행위를 하느니 차라리 떨어지겠다."
  ],
  "en.h2.ut.paper/r3-13": [
    "résumé"
  ],
  "en.h2.ut.paper/r3-14": [
    "applicants",
    "candidates"
  ],
  "en.h2.ut.paper/r3-15": [
    "\"Practice makes perfect,\" my coach often says.",
    "According to a 2024 school survey, 60% of students walk to school."
  ],
  "en.h2.ut.paper/r3-16": [
    "씻어 쓰는 컵과 숟가락 쓰기"
  ],
  "en.h2.ut.paper/r3-17": [
    "맞춤법 확인에만 썼다"
  ],
  "en.h2.ut.paper/r3-18": [
    "Check that each part has the right content.",
    "Check that every number has a source.",
    "Check spelling and grammar."
  ],
  "en.h2.ut.paper/r3-19": [
    "too를 enough로 고친다."
  ],
  "en.h2.ut.paper/r3-20": [
    "관심 있는 주제로 써서 첨부한다"
  ],
  "en.h2.ut.paper/r3-21": [
    "200낱말"
  ],
  "en.h2.ut.paper/r3-22": [
    "AI는 도울 수 있지만 내 이야기는 내가 써야 한다"
  ],
  "en.h2.ut.paper/r3-23": [
    "Last year, I led a team project on saving energy at our school, and we reduced electricity use by 10%."
  ],
  "en.h2.ut.paper/r3-24": [
    "450개"
  ],
  "en.h2.ut.paper/r3-25": [
    [
      "Gia",
      "dictionary"
    ],
    [
      "Hugo",
      "AI tool"
    ],
    [
      "Ivy",
      "teacher"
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

const nodeIds = ["en.h2.paper.words", "en.h2.paper.cannot", "en.h2.paper.write", "en.h2.paper.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.paper");
if (!ut) throw new Error("en.h2.ut.paper 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 7단원 My Story on Paper (T292) 정답", () => {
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

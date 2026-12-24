import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 7단원 Dear Admissions (T300) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.letters.words/c1": [
    "마감일"
  ],
  "en.h3.letters.words/c2": [
    "장학금"
  ],
  "en.h3.letters.words/c3": [
    "admission",
    "entrance"
  ],
  "en.h3.letters.words/p1": [
    "applicant"
  ],
  "en.h3.letters.words/p2": [
    [
      "requirement",
      "필요조건"
    ],
    [
      "recommendation",
      "추천서"
    ],
    [
      "inquiry",
      "문의"
    ]
  ],
  "en.h3.letters.words/r1": [
    "5월 31일"
  ],
  "en.h3.letters.words/r2": [
    "Each applicant must attach one letter of recommendation from a teacher."
  ],
  "en.h3.letters.words/r3": [
    "scholarship"
  ],
  "en.h3.letters.words/a1": [
    "recommendation"
  ],
  "en.h3.letters.words/a2": [
    [
      "attach",
      "첨부하다"
    ],
    [
      "volunteer",
      "자원봉사하다"
    ],
    [
      "require",
      "요구하다"
    ]
  ],
  "en.h3.letters.words/a3": [
    "그 프로그램은 짧은 영상을 요구한다."
  ],
  "en.h3.letters.words/a4": [
    "apply",
    "sign up"
  ],
  "en.h3.letters.words/a5": [
    "캠프 사무실에 이메일 보내기"
  ],
  "en.h3.letters.words/d1": [
    "성적 증명서"
  ],
  "en.h3.letters.words/d2": [
    "personal statement"
  ],
  "en.h3.letters.words/g1-1": [
    "applicant, volunteer"
  ],
  "en.h3.letters.words/g1-2": [
    "requirement",
    "must",
    "prerequisite"
  ],
  "en.h3.letters.words/g1-3": [
    [
      "deadline",
      "the last day you can send something"
    ],
    [
      "scholarship",
      "money given to help a student study"
    ],
    [
      "inquiry",
      "a question you ask to get information"
    ]
  ],
  "en.h3.letters.words/g2-1": [
    "마감일 전에 에세이 두 편을 내기"
  ],
  "en.h3.letters.words/g2-2": [
    "Her application was accepted.",
    "I will apply for the camp."
  ],
  "en.h3.letters.words/g2-3": [
    "Applicants",
    "must be",
    "between 15 and 18 years old."
  ],
  "en.h3.letters.words/g3-1": [
    "캠프 비용을 모두 대 준다"
  ],
  "en.h3.letters.words/g3-2": [
    "inquiries",
    "questions",
    "inquiry",
    "question",
    "enquiry",
    "enquiries"
  ],
  "en.h3.letters.words/g3-3": [
    "The Summer Science Camp",
    "is now accepting",
    "applications."
  ],
  "en.h3.letters.writingto/c1": [
    "it"
  ],
  "en.h3.letters.writingto/c2": [
    "I am writing to ask about the scholarship."
  ],
  "en.h3.letters.writingto/c3": [
    "지원서 양식을 보내 달라"
  ],
  "en.h3.letters.writingto/p1": [
    "are"
  ],
  "en.h3.letters.writingto/p2": [
    [
      "I am writing to ~",
      "목적 밝히기"
    ],
    [
      "Attached is ~",
      "첨부 알리기"
    ],
    [
      "I look forward to ~",
      "답장 기다리며 끝맺기"
    ]
  ],
  "en.h3.letters.writingto/r1": [
    "다른 도시 학생도 지원할 수 있는지"
  ],
  "en.h3.letters.writingto/r2": [
    "Attached is my teacher's letter of recommendation, in case you need it."
  ],
  "en.h3.letters.writingto/r3": [
    "hearing"
  ],
  "en.h3.letters.writingto/a1": [
    "답장"
  ],
  "en.h3.letters.writingto/a2": [
    "Attached is a copy of my report card."
  ],
  "en.h3.letters.writingto/a3": [
    "Sincerely,"
  ],
  "en.h3.letters.writingto/a4": [
    "appreciate"
  ],
  "en.h3.letters.writingto/a5": [
    "I am writing",
    "to ask",
    "about the summer program."
  ],
  "en.h3.letters.writingto/d1": [
    "언제든 편하게 연락 주세요."
  ],
  "en.h3.letters.writingto/d2": [
    "I am writing to ask about the course."
  ],
  "en.h3.letters.writingto/g1-1": [
    "I would appreciate it if you could send me the form."
  ],
  "en.h3.letters.writingto/g1-2": [
    "are"
  ],
  "en.h3.letters.writingto/g1-3": [
    [
      "I am writing to",
      "ask about the camp."
    ],
    [
      "I would appreciate it if you could",
      "reply by Friday."
    ],
    [
      "I look forward to",
      "meeting you."
    ]
  ],
  "en.h3.letters.writingto/g2-1": [
    "이력서와 추천서 두 장"
  ],
  "en.h3.letters.writingto/g2-2": [
    "I look forward to seeing you.",
    "Attached are my answers."
  ],
  "en.h3.letters.writingto/g2-3": [
    "Attached",
    "is",
    "my teacher's letter of recommendation."
  ],
  "en.h3.letters.writingto/g3-1": [
    "혹시 필요할 경우에 대비해서"
  ],
  "en.h3.letters.writingto/g3-2": [
    "attached",
    "enclosed"
  ],
  "en.h3.letters.writingto/g3-3": [
    "I would appreciate it",
    "if you could tell me",
    "whether students from other cities can apply."
  ],
  "en.h3.letters.write/c1": [
    "어린 수의사 프로그램"
  ],
  "en.h3.letters.write/c2": [
    "경험을 보여 주는 구체적인 장면"
  ],
  "en.h3.letters.write/c3": [
    "patience"
  ],
  "en.h3.letters.write/p1": [
    [
      "문의 이메일",
      "I am writing to ask about the volunteer program."
    ],
    [
      "지원 이메일",
      "I am writing to apply for the summer internship."
    ],
    [
      "자기소개서",
      "When I was twelve, I joined a robot club."
    ]
  ],
  "en.h3.letters.write/p2": [
    "지원 까닭과 경험이 분명히 드러나는가"
  ],
  "en.h3.letters.write/r1": [
    "열네 살"
  ],
  "en.h3.letters.write/r2": [
    "[4] This experience taught me that patience matters as much as knowledge."
  ],
  "en.h3.letters.write/r3": [
    "care"
  ],
  "en.h3.letters.write/a1": [
    "로봇을 더 배우고 싶어서"
  ],
  "en.h3.letters.write/a2": [
    "Dear Mr. Park,",
    "I am writing to ask about the art class.",
    "I look forward to hearing from you."
  ],
  "en.h3.letters.write/a3": [
    "겁먹은 개 옆에 한 시간 동안 앉아 있었던 일"
  ],
  "en.h3.letters.write/a4": [
    "applying"
  ],
  "en.h3.letters.write/a5": [
    "In the future, I hope to become a vet who helps both animals and people."
  ],
  "en.h3.letters.write/d1": [
    "I volunteered every Saturday for two years."
  ],
  "en.h3.letters.write/d2": [
    "Hey, what's up? Send me the file."
  ],
  "en.h3.letters.write/g1-1": [
    "경험 → 장면 → 배운 점 → 지원 까닭 → 꿈"
  ],
  "en.h3.letters.write/g1-2": [
    "volunteering",
    "working",
    "helping"
  ],
  "en.h3.letters.write/g1-3": [
    [
      "I sat with a scared dog for an hour.",
      "구체적인 장면"
    ],
    [
      "This experience taught me that patience matters.",
      "배운 점"
    ],
    [
      "I hope to become a vet.",
      "앞으로의 꿈"
    ]
  ],
  "en.h3.letters.write/g2-1": [
    "'열심히 했다' 대신 장면을 보여 주기"
  ],
  "en.h3.letters.write/g2-2": [
    "[5] I am applying to the Young Vet Program because I want to learn more about animal health.",
    "[6] In the future, I hope to become a vet who helps both animals and the people who love them."
  ],
  "en.h3.letters.write/g2-3": [
    "목적과 읽는 사람을 정한다.",
    "쓸 내용을 떠올리고 고른다.",
    "짜임에 맞춰 초안을 쓴다."
  ],
  "en.h3.letters.write/g3-1": [
    "겁먹은 개가 기다려 준 끝에 먹이를 먹었기 때문에"
  ],
  "en.h3.letters.write/g3-2": [
    "I am applying",
    "to the program",
    "because I want to learn more about animal health."
  ],
  "en.h3.letters.write/g3-3": [
    "future"
  ],
  "en.h3.letters.write/g4-1": [
    "6일"
  ],
  "en.h3.letters.write/g4-2": [
    "70낱말"
  ],
  "en.h3.letters.write/g4-3": [
    [
      "Mia",
      "inquiry email"
    ],
    [
      "Noah",
      "thank-you letter"
    ],
    [
      "Owen",
      "personal statement"
    ]
  ],
  "en.h3.letters.theme/c1": [
    "일하기, 여행하기, 자원봉사하기, 새 기술 배우기"
  ],
  "en.h3.letters.theme/c2": [
    "later"
  ],
  "en.h3.letters.theme/p1": [
    [
      "skill",
      "기술"
    ],
    [
      "accepted",
      "합격한"
    ],
    [
      "common",
      "흔한"
    ]
  ],
  "en.h3.letters.theme/p2": [
    "지지하는 사람들은 갭이어가 학생들의 성장을 돕는다고 말한다."
  ],
  "en.h3.letters.theme/r1": [
    "갭이어가 공부할 것을 찾는 데 도움이 된다는 근거로"
  ],
  "en.h3.letters.theme/r2": [
    "I see the benefits, but I'm not sure it's for everyone."
  ],
  "en.h3.ut.letters/r1-01": [
    "지원자"
  ],
  "en.h3.ut.letters/r1-02": [
    "첨부하다"
  ],
  "en.h3.ut.letters/r1-03": [
    "experience"
  ],
  "en.h3.ut.letters/r1-04": [
    "scholarship"
  ],
  "en.h3.ut.letters/r1-05": [
    "it"
  ],
  "en.h3.ut.letters/r1-06": [
    "I am writing to"
  ],
  "en.h3.ut.letters/r1-07": [
    "deadline"
  ],
  "en.h3.ut.letters/r1-08": [
    "seeing",
    "meeting"
  ],
  "en.h3.ut.letters/r1-09": [
    [
      "admission",
      "입학"
    ],
    [
      "require",
      "요구하다"
    ],
    [
      "inquiry",
      "문의"
    ]
  ],
  "en.h3.ut.letters/r1-10": [
    "Attached",
    "are",
    "my portfolio and three photos."
  ],
  "en.h3.ut.letters/r1-11": [
    "I would appreciate it if you could call me back."
  ],
  "en.h3.ut.letters/r1-12": [
    "I am writing to apply for the art program."
  ],
  "en.h3.ut.letters/r1-13": [
    "scholarship"
  ],
  "en.h3.ut.letters/r1-14": [
    "requires",
    "needs",
    "asks for",
    "requests",
    "demands"
  ],
  "en.h3.ut.letters/r1-15": [
    "I look forward to working with you.",
    "Attached is my application form."
  ],
  "en.h3.ut.letters/r1-16": [
    "15세에서 18세"
  ],
  "en.h3.ut.letters/r1-17": [
    "수업료가 얼마인지"
  ],
  "en.h3.ut.letters/r1-18": [
    "Dear Ms. Chen,",
    "I am writing to apply for the tutor position.",
    "Attached is my résumé."
  ],
  "en.h3.ut.letters/r1-19": [
    "appreciate 뒤에 it을 넣는다."
  ],
  "en.h3.ut.letters/r1-20": [
    "면접이 언제 열리는지"
  ],
  "en.h3.ut.letters/r1-21": [
    "17일"
  ],
  "en.h3.ut.letters/r1-22": [
    "첫 문장을 기억에 남는 경험으로 시작하기"
  ],
  "en.h3.ut.letters/r1-23": [
    "I am writing to apply for the weekend volunteer position at City Library.",
    "Attached are my résumé and a letter from the center's director.",
    "I would appreciate it if you could let me know when the interviews will be held.",
    "I look forward to hearing from you."
  ],
  "en.h3.ut.letters/r1-24": [
    "20명"
  ],
  "en.h3.ut.letters/r1-25": [
    [
      "Ana",
      "art camp"
    ],
    [
      "Ben",
      "music camp"
    ],
    [
      "Cara",
      "coding camp"
    ]
  ],
  "en.h3.ut.letters/r2-01": [
    "장학금"
  ],
  "en.h3.ut.letters/r2-02": [
    "입학"
  ],
  "en.h3.ut.letters/r2-03": [
    "require"
  ],
  "en.h3.ut.letters/r2-04": [
    "inquiry",
    "enquiry",
    "question"
  ],
  "en.h3.ut.letters/r2-05": [
    "is"
  ],
  "en.h3.ut.letters/r2-06": [
    "I look forward to"
  ],
  "en.h3.ut.letters/r2-07": [
    "applied"
  ],
  "en.h3.ut.letters/r2-08": [
    "move",
    "change",
    "reschedule",
    "push",
    "shift",
    "postpone",
    "push back",
    "put off",
    "move up",
    "bring forward"
  ],
  "en.h3.ut.letters/r2-09": [
    [
      "applicant",
      "지원자"
    ],
    [
      "attach",
      "첨부하다"
    ],
    [
      "experience",
      "경험"
    ]
  ],
  "en.h3.ut.letters/r2-10": [
    "I am writing",
    "to ask",
    "about the debate club."
  ],
  "en.h3.ut.letters/r2-11": [
    "Please find attached my project report."
  ],
  "en.h3.ut.letters/r2-12": [
    "Feel free to ask me any questions."
  ],
  "en.h3.ut.letters/r2-13": [
    "deadline"
  ],
  "en.h3.ut.letters/r2-14": [
    "apply"
  ],
  "en.h3.ut.letters/r2-15": [
    "I would appreciate it if you could help me.",
    "Attached are three drawings."
  ],
  "en.h3.ut.letters/r2-16": [
    "필요할 경우에 대비해서"
  ],
  "en.h3.ut.letters/r2-17": [
    "사진 두 장과 그림 한 점"
  ],
  "en.h3.ut.letters/r2-18": [
    "Last year, I led a team project at school.",
    "One day, our team argued, so I helped everyone share ideas.",
    "This taught me how to work with others."
  ],
  "en.h3.ut.letters/r2-19": [
    "meet를 meeting으로 고친다."
  ],
  "en.h3.ut.letters/r2-20": [
    "이력서와 센터장의 편지"
  ],
  "en.h3.ut.letters/r2-21": [
    "36만 원"
  ],
  "en.h3.ut.letters/r2-22": [
    "공부 습관을 잃을 수 있다"
  ],
  "en.h3.ut.letters/r2-23": [
    "I would appreciate it if you could tell me whether students from other cities can also apply.",
    "I look forward to hearing from you."
  ],
  "en.h3.ut.letters/r2-24": [
    "20%"
  ],
  "en.h3.ut.letters/r2-25": [
    [
      "Dev",
      "museum"
    ],
    [
      "Eva",
      "library"
    ],
    [
      "Finn",
      "zoo"
    ]
  ],
  "en.h3.ut.letters/r3-01": [
    "추천서"
  ],
  "en.h3.ut.letters/r3-02": [
    "마감일"
  ],
  "en.h3.ut.letters/r3-03": [
    "application"
  ],
  "en.h3.ut.letters/r3-04": [
    "volunteer"
  ],
  "en.h3.ut.letters/r3-05": [
    "reading"
  ],
  "en.h3.ut.letters/r3-06": [
    "Please find attached"
  ],
  "en.h3.ut.letters/r3-07": [
    "recommendation"
  ],
  "en.h3.ut.letters/r3-08": [
    "are"
  ],
  "en.h3.ut.letters/r3-09": [
    [
      "scholarship",
      "장학금"
    ],
    [
      "deadline",
      "마감일"
    ],
    [
      "volunteer",
      "자원봉사하다"
    ]
  ],
  "en.h3.ut.letters/r3-10": [
    "I would",
    "appreciate it",
    "if you could tell me the interview date."
  ],
  "en.h3.ut.letters/r3-11": [
    "Attached are the photos from the trip."
  ],
  "en.h3.ut.letters/r3-12": [
    "Thank you for your time. Sincerely, Yuna"
  ],
  "en.h3.ut.letters/r3-13": [
    "admission"
  ],
  "en.h3.ut.letters/r3-14": [
    "hesitate"
  ],
  "en.h3.ut.letters/r3-15": [
    "I am writing to thank you for your help.",
    "I look forward to visiting your school."
  ],
  "en.h3.ut.letters/r3-16": [
    "우리 청소하기"
  ],
  "en.h3.ut.letters/r3-17": [
    "봉사 기회에 대해 감사 인사하기"
  ],
  "en.h3.ut.letters/r3-18": [
    "목적과 읽는 사람을 정한다.",
    "짜임에 맞춰 초안을 쓴다.",
    "점검표로 고쳐 쓴다."
  ],
  "en.h3.ut.letters/r3-19": [
    "is를 are로 고친다."
  ],
  "en.h3.ut.letters/r3-20": [
    "10명"
  ],
  "en.h3.ut.letters/r3-21": [
    "6월 6일"
  ],
  "en.h3.ut.letters/r3-22": [
    "이메일을 보내기 전에 소리 내어 읽어 보기"
  ],
  "en.h3.ut.letters/r3-23": [
    "[1] When I was fourteen, I started volunteering at a local animal shelter every Saturday.",
    "[3] One day, a scared dog named Coco refused to eat, so I sat with her for an hour until she finally ate from my hand."
  ],
  "en.h3.ut.letters/r3-24": [
    "81점"
  ],
  "en.h3.ut.letters/r3-25": [
    [
      "Gia",
      "greeting"
    ],
    [
      "Hal",
      "subject line"
    ],
    [
      "Ivy",
      "closing"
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

const nodeIds = ["en.h3.letters.words", "en.h3.letters.writingto", "en.h3.letters.write", "en.h3.letters.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.letters");
if (!ut) throw new Error("en.h3.ut.letters 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 7단원 Dear Admissions (T300) 정답", () => {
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

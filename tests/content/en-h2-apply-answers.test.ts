import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 영어 1단원 Apply Yourself (T286) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h2.apply.words/c1": [
    "마감일"
  ],
  "en.h2.apply.words/c2": [
    "시간이 되는"
  ],
  "en.h2.apply.words/c3": [
    "applicant",
    "candidate"
  ],
  "en.h2.apply.words/p1": [
    "application"
  ],
  "en.h2.apply.words/p2": [
    [
      "responsible",
      "responsibility"
    ],
    [
      "qualify",
      "qualification"
    ],
    [
      "available",
      "availability"
    ]
  ],
  "en.h2.apply.words/r1": [
    "토요일 아침"
  ],
  "en.h2.apply.words/r2": [
    "To apply, fill out the application form and include one reference."
  ],
  "en.h2.apply.words/r3": [
    "deadline",
    "due date"
  ],
  "en.h2.apply.words/a1": [
    "experience"
  ],
  "en.h2.apply.words/a2": [
    [
      "position",
      "자리, 맡을 일"
    ],
    [
      "require",
      "필요로 하다"
    ],
    [
      "reference",
      "추천해 주는 사람"
    ]
  ],
  "en.h2.apply.words/a3": [
    "아이들과 지낸 경험이 있으면 더 좋다."
  ],
  "en.h2.apply.words/a4": [
    "responsibility"
  ],
  "en.h2.apply.words/a5": [
    "동물 보호소 산책 도우미"
  ],
  "en.h2.apply.words/d1": [
    "기본 컴퓨터 실력이 있으면 더 좋다."
  ],
  "en.h2.apply.words/d2": [
    "Applicants must be 16 or older."
  ],
  "en.h2.apply.words/g1-1": [
    "application, reference"
  ],
  "en.h2.apply.words/g1-2": [
    "require",
    "need"
  ],
  "en.h2.apply.words/g1-3": [
    [
      "must be available",
      "꼭 시간이 되어야 한다"
    ],
    [
      "is a plus",
      "있으면 더 좋다"
    ],
    [
      "is not required",
      "필요 없다"
    ]
  ],
  "en.h2.apply.words/g2-1": [
    "한 달에 두 번 이상 올 수 있는 시간"
  ],
  "en.h2.apply.words/g2-2": [
    "I sent my application yesterday.",
    "She is the youngest applicant."
  ],
  "en.h2.apply.words/g2-3": [
    "I would like",
    "to apply for",
    "the position."
  ],
  "en.h2.apply.words/g3-1": [
    "아이들과 꾸준히 만날 사람이 필요해서"
  ],
  "en.h2.apply.words/g3-2": [
    "out",
    "in"
  ],
  "en.h2.apply.words/g3-3": [
    "I am",
    "available",
    "every Saturday morning."
  ],
  "en.h2.apply.inwhich/c1": [
    "which"
  ],
  "en.h2.apply.inwhich/c2": [
    "내가 봉사하는 까닭은 단순하다."
  ],
  "en.h2.apply.inwhich/c3": [
    "그분이 내가 이야기를 나눈 담당자다."
  ],
  "en.h2.apply.inwhich/p1": [
    "which"
  ],
  "en.h2.apply.inwhich/p2": [
    [
      "Whoever comes first can choose.",
      "먼저 오는 사람은 누구든 고를 수 있다."
    ],
    [
      "Take whatever you need.",
      "필요한 것은 무엇이든 가져가."
    ],
    [
      "I passed, which made me happy.",
      "나는 붙었고, 그것이 나를 기쁘게 했다."
    ]
  ],
  "en.h2.apply.inwhich/r1": [
    "주민 센터에서 아이들을 도운 경험 때문에"
  ],
  "en.h2.apply.inwhich/r2": [
    "The teacher with whom I worked taught me how to explain things clearly."
  ],
  "en.h2.apply.inwhich/r3": [
    "whatever",
    "anything",
    "everything",
    "what"
  ],
  "en.h2.apply.inwhich/a1": [
    "먼저 신청하는 사람은 누구든 무료 티셔츠를 받는다"
  ],
  "en.h2.apply.inwhich/a2": [
    "why"
  ],
  "en.h2.apply.inwhich/a3": [
    "그가 1등을 한 일"
  ],
  "en.h2.apply.inwhich/a4": [
    "whom"
  ],
  "en.h2.apply.inwhich/a5": [
    "This is",
    "the library",
    "in which I volunteered."
  ],
  "en.h2.apply.inwhich/d1": [
    "아무리 바빠도 답장해 줘."
  ],
  "en.h2.apply.inwhich/d2": [
    "whenever"
  ],
  "en.h2.apply.inwhich/g1-1": [
    "which"
  ],
  "en.h2.apply.inwhich/g1-2": [
    "Whoever",
    "Anyone who"
  ],
  "en.h2.apply.inwhich/g1-3": [
    [
      "in which",
      "where"
    ],
    [
      "whoever",
      "anyone who"
    ],
    [
      "whatever",
      "anything that"
    ]
  ],
  "en.h2.apply.inwhich/g2-1": [
    "아이들이 웃는 모습을 볼 수 있어서"
  ],
  "en.h2.apply.inwhich/g2-2": [
    "Last year, I volunteered at a community center, which changed my life."
  ],
  "en.h2.apply.inwhich/g2-3": [
    "Whatever",
    "you choose",
    "is fine"
  ],
  "en.h2.apply.inwhich/g3-1": [
    "누구든 도움이 필요하면 받을 수 있는 곳이었다"
  ],
  "en.h2.apply.inwhich/g3-2": [
    "whom"
  ],
  "en.h2.apply.inwhich/g3-3": [
    "I passed the test,",
    "which made",
    "my mom happy."
  ],
  "en.h2.apply.write/c1": [
    "Saturdays, 10 a.m. to 1 p.m."
  ],
  "en.h2.apply.write/c2": [
    "Why I am applying: Reading is something I love, which is why I want to share it with children."
  ],
  "en.h2.apply.write/c3": [
    "volunteered",
    "worked",
    "helped"
  ],
  "en.h2.apply.write/p1": [
    [
      "I'm gonna help.",
      "I will help."
    ],
    [
      "I did some stuff.",
      "I organized books and read stories."
    ],
    [
      "Thanks a lot!",
      "Thank you for considering my application."
    ]
  ],
  "en.h2.apply.write/p2": [
    "I taught basic math to three children every Tuesday last year."
  ],
  "en.h2.apply.write/r1": [
    "토요일 오전 10시부터 오후 1시까지"
  ],
  "en.h2.apply.write/r2": [
    "I am responsible and always on time, and I will help whoever needs it."
  ],
  "en.h2.apply.write/r3": [
    "time"
  ],
  "en.h2.apply.write/a1": [
    "Experience"
  ],
  "en.h2.apply.write/a2": [
    "Name: Junho Lee",
    "Experience: I walked dogs at a shelter.",
    "Why I am applying: I love animals."
  ],
  "en.h2.apply.write/a3": [
    "I'm gonna do lots of stuff, LOL."
  ],
  "en.h2.apply.write/a4": [
    "application"
  ],
  "en.h2.apply.write/a5": [
    "책 읽기를 좋아한다는 것이 지원하는 까닭임을 잇는다"
  ],
  "en.h2.apply.write/d1": [
    "예시 글을 참고하되 내 경험을 내 말로 쓴다"
  ],
  "en.h2.apply.write/d2": [
    "Sincerely, Minji Park"
  ],
  "en.h2.apply.write/g1-1": [
    "Availability: Saturdays, 9 a.m. to 12 p.m."
  ],
  "en.h2.apply.write/g1-2": [
    "for"
  ],
  "en.h2.apply.write/g1-3": [
    [
      "Position",
      "Library helper"
    ],
    [
      "Experience",
      "I tutored math last year."
    ],
    [
      "Why I am applying",
      "I want to share my love of books."
    ]
  ],
  "en.h2.apply.write/g2-1": [
    "경험을 더 구체적으로 쓰라고"
  ],
  "en.h2.apply.write/g2-2": [
    "Experience: Last summer, I volunteered at a community center, where I read books to young children."
  ],
  "en.h2.apply.write/g2-3": [
    "칸마다 맞는 내용인지 본다.",
    "지난 경험을 과거 시제로 썼는지 본다.",
    "날짜·시간이 공고와 맞는지 본다."
  ],
  "en.h2.apply.write/g3-1": [
    "어떤 아이든 기꺼이 돕겠다는 마음을 보여 주려고"
  ],
  "en.h2.apply.write/g3-2": [
    "Thank you",
    "for considering",
    "my application."
  ],
  "en.h2.apply.write/g3-3": [
    "read"
  ],
  "en.h2.apply.write/g4-1": [
    "36시간"
  ],
  "en.h2.apply.write/g4-2": [
    "5명"
  ],
  "en.h2.apply.write/g4-3": [
    [
      "Hana",
      "dog walking"
    ],
    [
      "Ian",
      "front desk"
    ],
    [
      "Jun",
      "reading helper"
    ]
  ],
  "en.h2.apply.theme/c1": [
    "정해진 봉사 시간"
  ],
  "en.h2.apply.theme/c2": [
    "heart"
  ],
  "en.h2.apply.theme/p1": [
    [
      "graduate",
      "졸업하다"
    ],
    [
      "required",
      "의무인"
    ],
    [
      "from the heart",
      "진심으로"
    ]
  ],
  "en.h2.apply.theme/p2": [
    "억지로 봉사하게 된 사람은 누구든 마음을 쓰지 않을지도 모른다."
  ],
  "en.h2.apply.theme/r1": [
    "의무 덕분에 요양원에 가 보고 지금은 스스로 다녀서"
  ],
  "en.h2.apply.theme/r2": [
    "That is the reason why it should be a choice."
  ],
  "en.h2.ut.apply/r1-01": [
    "자격"
  ],
  "en.h2.ut.apply/r1-02": [
    "추천해 주는 사람"
  ],
  "en.h2.ut.apply/r1-03": [
    "responsible"
  ],
  "en.h2.ut.apply/r1-04": [
    "volunteer"
  ],
  "en.h2.ut.apply/r1-05": [
    "which"
  ],
  "en.h2.ut.apply/r1-06": [
    "the reason why"
  ],
  "en.h2.ut.apply/r1-07": [
    "application"
  ],
  "en.h2.ut.apply/r1-08": [
    "Whoever",
    "Anyone who"
  ],
  "en.h2.ut.apply/r1-09": [
    [
      "deadline",
      "마감일"
    ],
    [
      "available",
      "시간이 되는"
    ],
    [
      "position",
      "자리, 맡을 일"
    ]
  ],
  "en.h2.ut.apply/r1-10": [
    "She is",
    "the teacher",
    "to whom I spoke."
  ],
  "en.h2.ut.apply/r1-11": [
    "I joined the team, which was a great choice."
  ],
  "en.h2.ut.apply/r1-12": [
    "This is the box in which I keep my letters."
  ],
  "en.h2.ut.apply/r1-13": [
    "applicant"
  ],
  "en.h2.ut.apply/r1-14": [
    "responsibility"
  ],
  "en.h2.ut.apply/r1-15": [
    "That is the reason why I left.",
    "Take whatever you want."
  ],
  "en.h2.ut.apply/r1-16": [
    "특별한 자격"
  ],
  "en.h2.ut.apply/r1-17": [
    "노인분들의 이야기를 듣는 것이 좋아서"
  ],
  "en.h2.ut.apply/r1-18": [
    "Position: Reading helper",
    "Experience: I tutored my cousin.",
    "Why I am applying: I love children."
  ],
  "en.h2.ut.apply/r1-19": [
    "that을 which로 고친다."
  ],
  "en.h2.ut.apply/r1-20": [
    "아이들이 방과 후에 공부할 수 있는 작은 곳"
  ],
  "en.h2.ut.apply/r1-21": [
    "40시간"
  ],
  "en.h2.ut.apply/r1-22": [
    "마감일까지 추천인 한 명을 함께 내기"
  ],
  "en.h2.ut.apply/r1-23": [
    "Whoever needed help came to our table.",
    "I will do whatever I can to help children learn."
  ],
  "en.h2.ut.apply/r1-24": [
    "10명"
  ],
  "en.h2.ut.apply/r1-25": [
    [
      "Mina",
      "hospital"
    ],
    [
      "Noah",
      "library"
    ],
    [
      "Owen",
      "animal shelter"
    ]
  ],
  "en.h2.ut.apply/r2-01": [
    "꾸준히 하겠다는 약속"
  ],
  "en.h2.ut.apply/r2-02": [
    "자리, 맡을 일"
  ],
  "en.h2.ut.apply/r2-03": [
    "require"
  ],
  "en.h2.ut.apply/r2-04": [
    "application",
    "application form",
    "form"
  ],
  "en.h2.ut.apply/r2-05": [
    "whom"
  ],
  "en.h2.ut.apply/r2-06": [
    "to whom"
  ],
  "en.h2.ut.apply/r2-07": [
    "which"
  ],
  "en.h2.ut.apply/r2-08": [
    "whatever",
    "anything",
    "what"
  ],
  "en.h2.ut.apply/r2-09": [
    [
      "experience",
      "경험"
    ],
    [
      "qualification",
      "자격"
    ],
    [
      "volunteer",
      "자원봉사자"
    ]
  ],
  "en.h2.ut.apply/r2-10": [
    "This is",
    "the gym",
    "in which the contest was held."
  ],
  "en.h2.ut.apply/r2-11": [
    "Whoever wants to join can apply online."
  ],
  "en.h2.ut.apply/r2-12": [
    "I met Jisu, who is a great volunteer."
  ],
  "en.h2.ut.apply/r2-13": [
    "available"
  ],
  "en.h2.ut.apply/r2-14": [
    "deadline",
    "due date"
  ],
  "en.h2.ut.apply/r2-15": [
    "Thank you for considering my application.",
    "I am available on weekends."
  ],
  "en.h2.ut.apply/r2-16": [
    "주민 센터에서 아이들에게 책을 읽어 주었다"
  ],
  "en.h2.ut.apply/r2-17": [
    "지원자는 다음 주 월요일에 면접을 본다"
  ],
  "en.h2.ut.apply/r2-18": [
    "I volunteered at a community center.",
    "The teacher taught me how to explain things.",
    "That is the reason why I want to become a teacher."
  ],
  "en.h2.ut.apply/r2-19": [
    "that을 which로 고친다."
  ],
  "en.h2.ut.apply/r2-20": [
    "적어도 석 달"
  ],
  "en.h2.ut.apply/r2-21": [
    "60장"
  ],
  "en.h2.ut.apply/r2-22": [
    "작은 도움도 누군가에게는 크다는 것"
  ],
  "en.h2.ut.apply/r2-23": [
    "Experience: Last summer, I volunteered at a community center, where I read books to young children."
  ],
  "en.h2.ut.apply/r2-24": [
    "8시간"
  ],
  "en.h2.ut.apply/r2-25": [
    [
      "Form A",
      "informal words"
    ],
    [
      "Form B",
      "vague experience"
    ],
    [
      "Form C",
      "missing date"
    ]
  ],
  "en.h2.ut.apply/r3-01": [
    "시간이 되는"
  ],
  "en.h2.ut.apply/r3-02": [
    "꾸준히 하겠다는 약속"
  ],
  "en.h2.ut.apply/r3-03": [
    "experience"
  ],
  "en.h2.ut.apply/r3-04": [
    "deadline",
    "due date"
  ],
  "en.h2.ut.apply/r3-05": [
    "why"
  ],
  "en.h2.ut.apply/r3-06": [
    "in which"
  ],
  "en.h2.ut.apply/r3-07": [
    "responsible"
  ],
  "en.h2.ut.apply/r3-08": [
    "whom"
  ],
  "en.h2.ut.apply/r3-09": [
    [
      "applicant",
      "지원자"
    ],
    [
      "require",
      "필요로 하다"
    ],
    [
      "commitment",
      "꾸준히 하겠다는 약속"
    ]
  ],
  "en.h2.ut.apply/r3-10": [
    "I won the prize,",
    "which surprised",
    "me."
  ],
  "en.h2.ut.apply/r3-11": [
    "That is the reason why I volunteer."
  ],
  "en.h2.ut.apply/r3-12": [
    "You can invite whoever you like."
  ],
  "en.h2.ut.apply/r3-13": [
    "qualification"
  ],
  "en.h2.ut.apply/r3-14": [
    "requires",
    "needs"
  ],
  "en.h2.ut.apply/r3-15": [
    "I tutored two middle school students in math every Friday last year.",
    "Last summer, I cleaned a beach with 20 volunteers."
  ],
  "en.h2.ut.apply/r3-16": [
    "알기 쉽게 설명하는 방법"
  ],
  "en.h2.ut.apply/r3-17": [
    "수요일과 금요일 오후"
  ],
  "en.h2.ut.apply/r3-18": [
    "Volunteers wanted for the beach cleanup.",
    "Applicants must be 15 or older.",
    "The deadline is May 1."
  ],
  "en.h2.ut.apply/r3-19": [
    "who를 whom으로 고친다."
  ],
  "en.h2.ut.apply/r3-20": [
    "아이들 책 읽기 도우미"
  ],
  "en.h2.ut.apply/r3-21": [
    "5달"
  ],
  "en.h2.ut.apply/r3-22": [
    "봉사는 의무보다 스스로 선택해야 한다"
  ],
  "en.h2.ut.apply/r3-23": [
    "It was a small place in which children could study after school."
  ],
  "en.h2.ut.apply/r3-24": [
    "오후 2시"
  ],
  "en.h2.ut.apply/r3-25": [
    [
      "Ad 1",
      "driver's license"
    ],
    [
      "Ad 2",
      "first aid training"
    ],
    [
      "Ad 3",
      "English skill"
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

const nodeIds = ["en.h2.apply.words", "en.h2.apply.inwhich", "en.h2.apply.write", "en.h2.apply.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h2.ut.apply");
if (!ut) throw new Error("en.h2.ut.apply 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 영어 1단원 Apply Yourself (T286) 정답", () => {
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

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 1단원 Read for Details (T294) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.details.words/c1": [
    "문단"
  ],
  "en.h3.details.words/c2": [
    "기사 제목"
  ],
  "en.h3.details.words/c3": [
    "author",
    "writer"
  ],
  "en.h3.details.words/p1": [
    "scan"
  ],
  "en.h3.details.words/p2": [
    [
      "researcher",
      "연구자"
    ],
    [
      "detailed",
      "자세한"
    ],
    [
      "digitally",
      "디지털로"
    ]
  ],
  "en.h3.details.words/r1": [
    "300명"
  ],
  "en.h3.details.words/r2": [
    "However, only about one in five students read a whole book last month."
  ],
  "en.h3.details.words/r3": [
    "headline",
    "title"
  ],
  "en.h3.details.words/a1": [
    "research"
  ],
  "en.h3.details.words/a2": [
    [
      "habit",
      "습관"
    ],
    [
      "survey",
      "설문 조사"
    ],
    [
      "detail",
      "세부 내용"
    ]
  ],
  "en.h3.details.words/a3": [
    "짧은 영상이 우리의 집중 시간을 줄일 수도 있다."
  ],
  "en.h3.details.words/a4": [
    "researcher",
    "scientist"
  ],
  "en.h3.details.words/a5": [
    "날짜만 찾아 읽기"
  ],
  "en.h3.details.words/d1": [
    "사실을 다룬 글"
  ],
  "en.h3.details.words/d2": [
    "autobiography"
  ],
  "en.h3.details.words/g1-1": [
    "skim, scan"
  ],
  "en.h3.details.words/g1-2": [
    "detailed",
    "specific"
  ],
  "en.h3.details.words/g1-3": [
    [
      "기사 전체가 무엇에 대한 것인지 알고 싶다",
      "skim"
    ],
    [
      "행사 날짜 하나만 찾고 싶다",
      "scan"
    ],
    [
      "어려운 연구 결과를 정확히 이해하고 싶다",
      "천천히 자세히 읽기"
    ]
  ],
  "en.h3.details.words/g2-1": [
    "제목과 첫 문단 훑어 읽기"
  ],
  "en.h3.details.words/g2-2": [
    "She is a famous researcher.",
    "He gave a detailed answer."
  ],
  "en.h3.details.words/g2-3": [
    "I first",
    "skim the headline",
    "and the first paragraph."
  ],
  "en.h3.details.words/g3-1": [
    "좋아하는 책을 나누어 달라"
  ],
  "en.h3.details.words/g3-2": [
    "habit"
  ],
  "en.h3.details.words/g3-3": [
    "Most students",
    "read on their phones",
    "every day."
  ],
  "en.h3.details.agree/c1": [
    "is"
  ],
  "en.h3.details.agree/c2": [
    "are"
  ],
  "en.h3.details.agree/c3": [
    "the report"
  ],
  "en.h3.details.agree/p1": [
    "is"
  ],
  "en.h3.details.agree/p2": [
    [
      "The news",
      "is surprising."
    ],
    [
      "A number of students",
      "are reading e-books."
    ],
    [
      "One of my friends",
      "is a poet."
    ]
  ],
  "en.h3.details.agree/r1": [
    "읽는 방식이 바뀌고 있을 뿐 사라지는 것은 아니다"
  ],
  "en.h3.details.agree/r2": [
    "According to the report, the number of students who read paper books is falling."
  ],
  "en.h3.details.agree/r3": [
    "is"
  ],
  "en.h3.details.agree/a1": [
    "많은 학생이 태블릿으로 책을 읽는다"
  ],
  "en.h3.details.agree/a2": [
    "The results of the survey were surprising."
  ],
  "en.h3.details.agree/a3": [
    "is"
  ],
  "en.h3.details.agree/a4": [
    "know"
  ],
  "en.h3.details.agree/a5": [
    "The number of students",
    "who read paper books",
    "is falling."
  ],
  "en.h3.details.agree/d1": [
    "has"
  ],
  "en.h3.details.agree/d2": [
    "The family is having dinner together.",
    "The family are arguing about where to go."
  ],
  "en.h3.details.agree/g1-1": [
    "The number of libraries in our city is small."
  ],
  "en.h3.details.agree/g1-2": [
    "are"
  ],
  "en.h3.details.agree/g1-3": [
    [
      "The list of new books",
      "has twenty titles."
    ],
    [
      "Many of the new books",
      "are about science."
    ],
    [
      "The news about the library",
      "is on TV tonight."
    ]
  ],
  "en.h3.details.agree/g2-1": [
    "종이책을 읽는 학생 수가 줄고 있다"
  ],
  "en.h3.details.agree/g2-2": [
    "According to the report, the number of students who read paper books is falling.",
    "One of the researchers explains that the way we read is changing, not disappearing.",
    "The news is not all bad, she says."
  ],
  "en.h3.details.agree/g2-3": [
    "One of",
    "my friends",
    "is a writer."
  ],
  "en.h3.details.agree/g3-1": [
    "the way"
  ],
  "en.h3.details.agree/g3-2": [
    "say"
  ],
  "en.h3.details.agree/g3-3": [
    "The results",
    "of the new survey",
    "were published last week."
  ],
  "en.h3.details.read/c1": [
    "1,000명"
  ],
  "en.h3.details.read/c2": [
    "매일 온라인에서 무언가를 읽는 학생"
  ],
  "en.h3.details.read/c3": [
    "chapter"
  ],
  "en.h3.details.read/p1": [
    [
      "82%",
      "매일 온라인에서 무언가를 읽는 학생 비율"
    ],
    [
      "25%",
      "지난 한 달 동안 책을 끝까지 읽은 학생 비율"
    ],
    [
      "20 minutes",
      "하루에 긴 글을 읽는 최소 시간"
    ]
  ],
  "en.h3.details.read/p2": [
    "suggest"
  ],
  "en.h3.details.read/r1": [
    "하루 적어도 20분씩 긴 글을 읽은 학생"
  ],
  "en.h3.details.read/r2": [
    "[6] Reading is not dying, they say, but deep reading needs practice."
  ],
  "en.h3.details.read/r3": [
    "least"
  ],
  "en.h3.details.read/a1": [
    "25%가 지난달 책을 다 읽었다"
  ],
  "en.h3.details.read/a2": [
    "물음을 먼저 읽는다.",
    "핵심어를 글에서 찾아 읽는다.",
    "찾은 문장을 자세히 읽는다."
  ],
  "en.h3.details.read/a3": [
    "설문에 참여한 학생의 82%가 지난달 책을 다 읽었다."
  ],
  "en.h3.details.read/a4": [
    "room"
  ],
  "en.h3.details.read/a5": [
    "질문을 던져 글의 화제를 꺼낸다"
  ],
  "en.h3.details.read/d1": [
    "글에 없는 'all'을 보탰다"
  ],
  "en.h3.details.read/d2": [
    "대상 바꾸기"
  ],
  "en.h3.details.read/g1-1": [
    "질문 → 설문 결과 → 연구 결과 → 제안 → 정리"
  ],
  "en.h3.details.read/g1-2": [
    "practice",
    "practise"
  ],
  "en.h3.details.read/g1-3": [
    [
      "몇 명에게 설문했나?",
      "1,000"
    ],
    [
      "연구자의 제안은?",
      "suggest"
    ],
    [
      "시험을 잘 본 학생은?",
      "did better"
    ]
  ],
  "en.h3.details.read/g2-1": [
    "물음을 먼저 읽기"
  ],
  "en.h3.details.read/g2-2": [
    "[2] A survey of 1,000 high school students in one city found that 82% read something online every day, such as news or comments.",
    "[3] However, only 25% said they had finished a book in the past month.",
    "[4] Researchers found that students who read long texts for at least 20 minutes a day did better on reading tests."
  ],
  "en.h3.details.read/g2-3": [
    "물음의 핵심어를 찾는다.",
    "글에서 그 핵심어를 찾아 문장을 자세히 읽는다.",
    "보기와 견주어 함정을 지운다."
  ],
  "en.h3.details.read/g3-1": [
    "휴대폰에 방해받지 않고 긴 글을 깊이 읽게 하려고"
  ],
  "en.h3.details.read/g3-2": [
    "According to the article,",
    "only 25% of students",
    "finished a book."
  ],
  "en.h3.details.read/g3-3": [
    "anymore"
  ],
  "en.h3.details.read/g4-1": [
    "250명"
  ],
  "en.h3.details.read/g4-2": [
    "10시간"
  ],
  "en.h3.details.read/g4-3": [
    [
      "Lia",
      "skim"
    ],
    [
      "Moe",
      "scan"
    ],
    [
      "Nat",
      "read every word slowly"
    ]
  ],
  "en.h3.details.theme/c1": [
    "짧은 글 읽기 습관 때문에 긴 책을 읽기 어려워지는 것"
  ],
  "en.h3.details.theme/c2": [
    "deeply"
  ],
  "en.h3.details.theme/p1": [
    [
      "post",
      "게시물"
    ],
    [
      "point out",
      "지적하다"
    ],
    [
      "form",
      "형태"
    ]
  ],
  "en.h3.details.theme/p2": [
    "책을 다 읽는 학생의 수가 줄고 있다."
  ],
  "en.h3.details.theme/r1": [
    "긴 이야기를 온라인으로 읽는 친구가 많다"
  ],
  "en.h3.details.theme/r2": [
    "The number of students who finish books is falling, and I believe that is a real loss."
  ],
  "en.h3.ut.details/r1-01": [
    "기사"
  ],
  "en.h3.ut.details/r1-02": [
    "필요한 정보를 훑어 찾다"
  ],
  "en.h3.ut.details/r1-03": [
    "survey"
  ],
  "en.h3.ut.details/r1-04": [
    "habit"
  ],
  "en.h3.ut.details/r1-05": [
    "are"
  ],
  "en.h3.ut.details/r1-06": [
    "a number of people"
  ],
  "en.h3.ut.details/r1-07": [
    "researcher"
  ],
  "en.h3.ut.details/r1-08": [
    "paragraph"
  ],
  "en.h3.ut.details/r1-09": [
    [
      "headline",
      "기사 제목"
    ],
    [
      "author",
      "글쓴이"
    ],
    [
      "skim",
      "대충 훑어 읽다"
    ]
  ],
  "en.h3.ut.details/r1-10": [
    "One of",
    "the students in my class",
    "is a poet."
  ],
  "en.h3.ut.details/r1-11": [
    "The news about the concert is exciting."
  ],
  "en.h3.ut.details/r1-12": [
    "The color of these flowers is bright."
  ],
  "en.h3.ut.details/r1-13": [
    "headline"
  ],
  "en.h3.ut.details/r1-14": [
    "skimmed",
    "read"
  ],
  "en.h3.ut.details/r1-15": [
    "The number of visitors is growing.",
    "A number of visitors are waiting outside."
  ],
  "en.h3.ut.details/r1-16": [
    "Are We Still Reading Books?"
  ],
  "en.h3.ut.details/r1-17": [
    "필요한 이름만 찾아 읽었다"
  ],
  "en.h3.ut.details/r1-18": [
    "Read the question first.",
    "Look for the key word in the text.",
    "Read the sentence with the key word carefully."
  ],
  "en.h3.ut.details/r1-19": [
    "live를 lives로 고친다."
  ],
  "en.h3.ut.details/r1-20": [
    "여전히 읽기 실력이 좋다"
  ],
  "en.h3.ut.details/r1-21": [
    "20일"
  ],
  "en.h3.ut.details/r1-22": [
    "기사를 읽고 숫자 정보 세 가지 찾기"
  ],
  "en.h3.ut.details/r1-23": [
    "In the second paragraph, she wrote that most students read on their phones every day."
  ],
  "en.h3.ut.details/r1-24": [
    "90권"
  ],
  "en.h3.ut.details/r1-25": [
    [
      "Ari",
      "biography"
    ],
    [
      "Ben",
      "news"
    ],
    [
      "Cy",
      "fiction"
    ]
  ],
  "en.h3.ut.details/r2-01": [
    "세부 내용"
  ],
  "en.h3.ut.details/r2-02": [
    "글쓴이"
  ],
  "en.h3.ut.details/r2-03": [
    "paragraph"
  ],
  "en.h3.ut.details/r2-04": [
    "research",
    "study"
  ],
  "en.h3.ut.details/r2-05": [
    "is"
  ],
  "en.h3.ut.details/r2-06": [
    "one of the best"
  ],
  "en.h3.ut.details/r2-07": [
    "detailed"
  ],
  "en.h3.ut.details/r2-08": [
    "author",
    "writer"
  ],
  "en.h3.ut.details/r2-09": [
    [
      "article",
      "기사"
    ],
    [
      "research",
      "연구"
    ],
    [
      "digital",
      "디지털의"
    ]
  ],
  "en.h3.ut.details/r2-10": [
    "The flowers",
    "in the garden",
    "are beautiful."
  ],
  "en.h3.ut.details/r2-11": [
    "The number of members is getting bigger."
  ],
  "en.h3.ut.details/r2-12": [
    "Each of the players has a uniform."
  ],
  "en.h3.ut.details/r2-13": [
    "survey"
  ],
  "en.h3.ut.details/r2-14": [
    "scanned",
    "checked",
    "searched",
    "read"
  ],
  "en.h3.ut.details/r2-15": [
    "The news",
    "The number of students"
  ],
  "en.h3.ut.details/r2-16": [
    "종이책을 읽는 학생 수"
  ],
  "en.h3.ut.details/r2-17": [
    "제목과 첫 문단으로 전체 내용을 잡았다"
  ],
  "en.h3.ut.details/r2-18": [
    "Many people say teenagers do not read anymore.",
    "A survey found that 82% of students read online every day.",
    "The researchers suggest reading one chapter before bed."
  ],
  "en.h3.ut.details/r2-19": [
    "were를 was로 고친다."
  ],
  "en.h3.ut.details/r2-20": [
    "우리 학교 학생 300명"
  ],
  "en.h3.ut.details/r2-21": [
    "60명"
  ],
  "en.h3.ut.details/r2-22": [
    "숫자가 무엇의 숫자인지 확인하기"
  ],
  "en.h3.ut.details/r2-23": [
    "However, a number of students say they enjoy long stories on their tablets."
  ],
  "en.h3.ut.details/r2-24": [
    "900분"
  ],
  "en.h3.ut.details/r2-25": [
    [
      "Dee",
      "paper book"
    ],
    [
      "Eli",
      "phone"
    ],
    [
      "Fay",
      "tablet"
    ]
  ],
  "en.h3.ut.details/r3-01": [
    "습관"
  ],
  "en.h3.ut.details/r3-02": [
    "대충 전체를 훑어 읽다"
  ],
  "en.h3.ut.details/r3-03": [
    "headline"
  ],
  "en.h3.ut.details/r3-04": [
    "article",
    "story",
    "report"
  ],
  "en.h3.ut.details/r3-05": [
    "are"
  ],
  "en.h3.ut.details/r3-06": [
    "the news is"
  ],
  "en.h3.ut.details/r3-07": [
    "digitally"
  ],
  "en.h3.ut.details/r3-08": [
    "research",
    "study"
  ],
  "en.h3.ut.details/r3-09": [
    [
      "scan",
      "필요한 정보를 찾다"
    ],
    [
      "paragraph",
      "문단"
    ],
    [
      "survey",
      "설문 조사"
    ]
  ],
  "en.h3.ut.details/r3-10": [
    "The number of students",
    "who play games",
    "is increasing."
  ],
  "en.h3.ut.details/r3-11": [
    "One of the windows is broken."
  ],
  "en.h3.ut.details/r3-12": [
    "많은 학생이 그 동아리에 들어갔다."
  ],
  "en.h3.ut.details/r3-13": [
    "paragraph"
  ],
  "en.h3.ut.details/r3-14": [
    "are"
  ],
  "en.h3.ut.details/r3-15": [
    "The boxes in the room are heavy.",
    "The box with the toys is heavy."
  ],
  "en.h3.ut.details/r3-16": [
    "읽기는 사라지지 않지만 깊이 읽기에는 연습이 필요하다"
  ],
  "en.h3.ut.details/r3-17": [
    "글에 없는 'all'이 들어 있어서"
  ],
  "en.h3.ut.details/r3-18": [
    "Find the key word in the question.",
    "Scan the text for that key word.",
    "Cross out choices that change the numbers."
  ],
  "en.h3.ut.details/r3-19": [
    "are를 is로 고친다."
  ],
  "en.h3.ut.details/r3-20": [
    "지난 한 달 동안 책을 끝까지 읽은 학생"
  ],
  "en.h3.ut.details/r3-21": [
    "2시간 30분"
  ],
  "en.h3.ut.details/r3-22": [
    "읽는 형태가 바뀌었을 뿐 독서는 사라지지 않는다"
  ],
  "en.h3.ut.details/r3-23": [
    "[5] The researchers suggest a simple plan: put the phone in another room and read one chapter before bed."
  ],
  "en.h3.ut.details/r3-24": [
    "2,420권"
  ],
  "en.h3.ut.details/r3-25": [
    [
      "Gina",
      "date"
    ],
    [
      "Hal",
      "name"
    ],
    [
      "Ivy",
      "number"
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

const nodeIds = ["en.h3.details.words", "en.h3.details.agree", "en.h3.details.read", "en.h3.details.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.details");
if (!ut) throw new Error("en.h3.ut.details 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 1단원 Read for Details (T294) 정답", () => {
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

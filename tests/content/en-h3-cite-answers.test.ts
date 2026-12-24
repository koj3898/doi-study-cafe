import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 8단원 Read and Cite (T301) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.cite.words/c1": [
    "표절"
  ],
  "en.h3.cite.words/c2": [
    "연구 결과"
  ],
  "en.h3.cite.words/c3": [
    "copyright"
  ],
  "en.h3.cite.words/p1": [
    "permission"
  ],
  "en.h3.cite.words/p2": [
    [
      "citation",
      "출처 표시"
    ],
    [
      "originality",
      "독창성"
    ],
    [
      "plagiarize",
      "표절하다"
    ]
  ],
  "en.h3.cite.words/r1": [
    "200명"
  ],
  "en.h3.cite.words/r2": [
    "I wanted to use one of her sentences, so I put it in quotation marks and wrote her name."
  ],
  "en.h3.cite.words/r3": [
    "paraphrased",
    "rewrote",
    "restated",
    "rephrased",
    "reworded"
  ],
  "en.h3.cite.words/a1": [
    "citation"
  ],
  "en.h3.cite.words/a2": [
    [
      "author",
      "저자"
    ],
    [
      "original",
      "독창적인"
    ],
    [
      "credit",
      "출처 표시"
    ]
  ],
  "en.h3.cite.words/a3": [
    "친구의 에세이를 베끼는 것은 표절이다."
  ],
  "en.h3.cite.words/a4": [
    "citation",
    "source",
    "reference"
  ],
  "en.h3.cite.words/a5": [
    "다른 사람의 일을 존중하는 방법이다"
  ],
  "en.h3.cite.words/d1": [
    "참고 문헌 목록"
  ],
  "en.h3.cite.words/d2": [
    "다른 전문가들이 미리 검토했다"
  ],
  "en.h3.cite.words/g1-1": [
    "quote, paraphrase, cite"
  ],
  "en.h3.cite.words/g1-2": [
    "originality",
    "creativity"
  ],
  "en.h3.cite.words/g1-3": [
    [
      "plagiarism",
      "using someone's words without giving credit"
    ],
    [
      "copyright",
      "the legal right to a creative work"
    ],
    [
      "findings",
      "what a study found out"
    ]
  ],
  "en.h3.cite.words/g2-1": [
    "남의 말을 그대로 쓸 때는 따옴표를 쓰기"
  ],
  "en.h3.cite.words/g2-2": [
    "Always ask for permission first.",
    "Please add a citation for this fact."
  ],
  "en.h3.cite.words/g2-3": [
    "Citing sources",
    "is a way to respect",
    "other people's work."
  ],
  "en.h3.cite.words/g3-1": [
    "여덟 시간 잔 학생이 낱말을 더 많이 기억했다"
  ],
  "en.h3.cite.words/g3-2": [
    "author",
    "writer"
  ],
  "en.h3.cite.words/g3-3": [
    "I put the sentence",
    "in quotation marks",
    "and wrote her name."
  ],
  "en.h3.cite.according/c1": [
    "According to the study, most teens sleep too little."
  ],
  "en.h3.cite.according/c2": [
    "argues"
  ],
  "en.h3.cite.according/c3": [
    "보고서에 따르면 그 도시의 인구가 늘었다"
  ],
  "en.h3.cite.according/p1": [
    "had"
  ],
  "en.h3.cite.according/p2": [
    [
      "\"I am busy.\"",
      "She said that she was busy."
    ],
    [
      "\"I will help.\"",
      "She said that she would help."
    ],
    [
      "\"I lost my key.\"",
      "She said that she had lost her key."
    ]
  ],
  "en.h3.cite.according/r1": [
    "학교가 아침에 더 늦게 시작해야 한다"
  ],
  "en.h3.cite.according/r2": [
    "According to a 2023 article in a science magazine, many teenagers do not get enough sleep."
  ],
  "en.h3.cite.according/r3": [
    "had",
    "has"
  ],
  "en.h3.cite.according/a1": [
    "코치가 경기에 늦을 거라고 말했다"
  ],
  "en.h3.cite.according/a2": [
    "The researcher claims that the method works."
  ],
  "en.h3.cite.according/a3": [
    "할머니 말씀에 따르면 그 집은 100년 되었다."
  ],
  "en.h3.cite.according/a4": [
    "would"
  ],
  "en.h3.cite.according/a5": [
    "According to",
    "the article,",
    "many teenagers do not get enough sleep."
  ],
  "en.h3.cite.according/d1": [
    "연구의 약점을 인정한다"
  ],
  "en.h3.cite.according/d2": [
    "그는 에세이를 베꼈다는 것을 부인한다."
  ],
  "en.h3.cite.according/g1-1": [
    "According to the article, coffee keeps people awake."
  ],
  "en.h3.cite.according/g1-2": [
    "was"
  ],
  "en.h3.cite.according/g1-3": [
    [
      "argue",
      "근거를 들어 주장하다"
    ],
    [
      "find",
      "연구로 알아내다"
    ],
    [
      "state",
      "분명히 밝히다"
    ]
  ],
  "en.h3.cite.according/g2-1": [
    "밖에서 노는 아이들이 더 잘 잔다"
  ],
  "en.h3.cite.according/g2-2": [
    "According to the teacher, the test is on Friday.",
    "Last month, Leo said that he was sick that day."
  ],
  "en.h3.cite.according/g2-3": [
    "The principal",
    "said that",
    "students were happier after the change."
  ],
  "en.h3.cite.according/g3-1": [
    "일부 학부모"
  ],
  "en.h3.cite.according/g3-2": [
    "claims",
    "argues",
    "says",
    "states"
  ],
  "en.h3.cite.according/g3-3": [
    "The author argues",
    "that schools",
    "should start later in the morning."
  ],
  "en.h3.cite.read/c1": [
    "음악이 공부에 도움이 될까?"
  ],
  "en.h3.cite.read/c2": [
    "내용의 출처(누가, 언제 발표했는지)"
  ],
  "en.h3.cite.read/c3": [
    "lyrics",
    "words"
  ],
  "en.h3.cite.read/p1": [
    [
      "그대로 인용",
      "Lee (2023) wrote, \"Songs with lyrics made reading harder.\""
    ],
    [
      "바꿔 쓰기",
      "According to Lee (2023), reading is harder with lyrics."
    ],
    [
      "표절",
      "Songs with lyrics made reading harder. (출처 없음)"
    ]
  ],
  "en.h3.cite.read/p2": [
    "Park (2022) found that calm music without words helped students solve math problems more quickly."
  ],
  "en.h3.cite.read/r1": [
    "노랫말 없는 잔잔한 음악을 들은 학생"
  ],
  "en.h3.cite.read/r2": [
    "[5] Park argues that calm music can lower stress, while Lee claims that words in songs compete with the words we read."
  ],
  "en.h3.cite.read/r3": [
    "found",
    "discovered",
    "showed",
    "reported"
  ],
  "en.h3.cite.read/a1": [
    "바꿔 쓴 문장에도 출처를 밝혔다"
  ],
  "en.h3.cite.read/a2": [
    "Turn the title into a question.",
    "Underline names and years.",
    "Check the conclusion."
  ],
  "en.h3.cite.read/a3": [
    "음악의 종류와 과제의 종류가 모두 중요하다"
  ],
  "en.h3.cite.read/a4": [
    "marks"
  ],
  "en.h3.cite.read/a5": [
    "앞 연구와 다른 결과를 소개한다"
  ],
  "en.h3.cite.read/d1": [
    "대학 연구팀이 학술지에 낸 논문"
  ],
  "en.h3.cite.read/d2": [
    "더 최근 자료인지와 둘 다 믿을 만한 곳에 실렸는지"
  ],
  "en.h3.cite.read/g1-1": [
    "질문 → 연구 1 → 다른 결과의 연구 2 → 해석 → 결론"
  ],
  "en.h3.cite.read/g1-2": [
    "cite",
    "credit",
    "name",
    "mention"
  ],
  "en.h3.cite.read/g1-3": [
    [
      "Can music help students study?",
      "질문"
    ],
    [
      "Lee (2023) found that songs with lyrics made reading harder.",
      "근거가 된 연구"
    ],
    [
      "The type of music and the type of task both matter.",
      "결론"
    ]
  ],
  "en.h3.cite.read/g2-1": [
    "출처 표시가 없는 문장"
  ],
  "en.h3.cite.read/g2-2": [
    "[3] In a study by Park (2022), students who listened to calm music without lyrics finished math problems faster than students who studied in silence.",
    "[4] However, Lee (2023) found that songs with lyrics made reading tasks harder."
  ],
  "en.h3.cite.read/g2-3": [
    "그대로 인용",
    "바꿔 쓰기",
    "요약"
  ],
  "en.h3.cite.read/g3-1": [
    "연구마다 음악의 종류와 과제가 달랐기 때문에"
  ],
  "en.h3.cite.read/g3-2": [
    "According to",
    "Park (2022),",
    "calm music can lower stress."
  ],
  "en.h3.cite.read/g3-3": [
    "conclusion",
    "short",
    "summary",
    "sum"
  ],
  "en.h3.cite.read/g4-1": [
    "50낱말"
  ],
  "en.h3.cite.read/g4-2": [
    "25%"
  ],
  "en.h3.cite.read/g4-3": [
    [
      "Rin",
      "direct quote"
    ],
    [
      "Sam",
      "paraphrase"
    ],
    [
      "Tom",
      "summary"
    ]
  ],
  "en.h3.cite.theme/c1": [
    "AI가 허락 없이 그들의 그림으로 배웠을 수 있어서"
  ],
  "en.h3.cite.theme/c2": [
    "permission"
  ],
  "en.h3.cite.theme/p1": [
    [
      "own",
      "소유하다"
    ],
    [
      "creativity",
      "창의성"
    ],
    [
      "protect",
      "보호하다"
    ]
  ],
  "en.h3.cite.theme/p2": [
    "다른 사람들은 낱말을 고르고 결과를 다듬는 것도 창작의 한 가지일 수 있다고 주장한다."
  ],
  "en.h3.cite.theme/r1": [
    "낱말을 고르고 다듬는 데 시간을 쓴 사람은 어느 정도 인정받아야 한다"
  ],
  "en.h3.cite.theme/r2": [
    "According to the U.S. Copyright Office, a picture made only by AI is not protected."
  ],
  "en.h3.ut.cite/r1-01": [
    "저작권"
  ],
  "en.h3.ut.cite/r1-02": [
    "저자"
  ],
  "en.h3.ut.cite/r1-03": [
    "permission"
  ],
  "en.h3.ut.cite/r1-04": [
    "plagiarism"
  ],
  "en.h3.ut.cite/r1-05": [
    "According to"
  ],
  "en.h3.ut.cite/r1-06": [
    "The author argues that"
  ],
  "en.h3.ut.cite/r1-07": [
    "citation"
  ],
  "en.h3.ut.cite/r1-08": [
    "was",
    "felt"
  ],
  "en.h3.ut.cite/r1-09": [
    [
      "quote",
      "인용하다"
    ],
    [
      "research",
      "연구"
    ],
    [
      "original",
      "독창적인"
    ]
  ],
  "en.h3.ut.cite/r1-10": [
    "The researchers",
    "found",
    "that exercise improves mood."
  ],
  "en.h3.ut.cite/r1-11": [
    "She said that she would call me later."
  ],
  "en.h3.ut.cite/r1-12": [
    "According to Kim (2021), gentle music helped plants grow higher."
  ],
  "en.h3.ut.cite/r1-13": [
    "paraphrase"
  ],
  "en.h3.ut.cite/r1-14": [
    "claims",
    "argues",
    "states",
    "says",
    "insists",
    "maintains"
  ],
  "en.h3.ut.cite/r1-15": [
    "According to Dr. Han, sleep helps memory.",
    "The article states that sugar is harmful."
  ],
  "en.h3.ut.cite/r1-16": [
    "출처를 밝히는 것은 다른 사람의 일을 존중하는 방법이다"
  ],
  "en.h3.ut.cite/r1-17": [
    "기사 문장을 따옴표로 옮기고 출처를 적었다"
  ],
  "en.h3.ut.cite/r1-18": [
    "Do video games help memory?",
    "A 2020 study found that some games improved memory.",
    "In short, more research is needed."
  ],
  "en.h3.ut.cite/r1-19": [
    "says를 뺀다."
  ],
  "en.h3.ut.cite/r1-20": [
    "잔잔한 음악을 들은 콩 식물이 한 달에 10% 더 자랐다"
  ],
  "en.h3.ut.cite/r1-21": [
    "22cm"
  ],
  "en.h3.ut.cite/r1-22": [
    "출처를 적어도 두 곳 확인하기"
  ],
  "en.h3.ut.cite/r1-23": [
    "[2] According to Kim (2021), bean plants that heard soft music for two hours a day grew 10% taller in a month.",
    "[3] However, Ortiz (2022) found no difference when she repeated the test with more plants."
  ],
  "en.h3.ut.cite/r1-24": [
    "56낱말"
  ],
  "en.h3.ut.cite/r1-25": [
    [
      "Ari",
      "journal article"
    ],
    [
      "Bea",
      "book"
    ],
    [
      "Cal",
      "website"
    ]
  ],
  "en.h3.ut.cite/r2-01": [
    "연구 결과"
  ],
  "en.h3.ut.cite/r2-02": [
    "다른 말로 바꿔 쓰다"
  ],
  "en.h3.ut.cite/r2-03": [
    "copyright"
  ],
  "en.h3.ut.cite/r2-04": [
    "quote",
    "cite"
  ],
  "en.h3.ut.cite/r2-05": [
    "had seen"
  ],
  "en.h3.ut.cite/r2-06": [
    "according to the survey"
  ],
  "en.h3.ut.cite/r2-07": [
    "originality"
  ],
  "en.h3.ut.cite/r2-08": [
    "would"
  ],
  "en.h3.ut.cite/r2-09": [
    [
      "cite",
      "출처를 밝혀 인용하다"
    ],
    [
      "article",
      "논문, 기사"
    ],
    [
      "credit",
      "출처 표시"
    ]
  ],
  "en.h3.ut.cite/r2-10": [
    "According to",
    "the survey,",
    "most students like art class."
  ],
  "en.h3.ut.cite/r2-11": [
    "The study claims that green spaces reduce stress."
  ],
  "en.h3.ut.cite/r2-12": [
    "친구의 발표 자료를 출처 없이 내 것처럼 내기"
  ],
  "en.h3.ut.cite/r2-13": [
    "permission"
  ],
  "en.h3.ut.cite/r2-14": [
    "found",
    "showed",
    "discovered",
    "suggested",
    "reported"
  ],
  "en.h3.ut.cite/r2-15": [
    "Last year, Tom said that he was ten.",
    "Yesterday, Ann said that she would help the next day."
  ],
  "en.h3.ut.cite/r2-16": [
    "학생들이 변화 뒤에 더 행복해졌다"
  ],
  "en.h3.ut.cite/r2-17": [
    "자료가 바뀌었다는 것을 부인한다"
  ],
  "en.h3.ut.cite/r2-18": [
    "Read the article and find the main points.",
    "Paraphrase the points and add the source.",
    "Check that every idea has a citation."
  ],
  "en.h3.ut.cite/r2-19": [
    "is를 was로 고친다."
  ],
  "en.h3.ut.cite/r2-20": [
    "노랫말이 우리가 읽는 낱말과 다투기 때문에"
  ],
  "en.h3.ut.cite/r2-21": [
    "96명"
  ],
  "en.h3.ut.cite/r2-22": [
    "AI 그림을 다듬은 사람도 인정받아야 한다"
  ],
  "en.h3.ut.cite/r2-23": [
    "In an interview, one principal said that his school had already changed its start time.",
    "He also said that students were happier after the change."
  ],
  "en.h3.ut.cite/r2-24": [
    "72그루"
  ],
  "en.h3.ut.cite/r2-25": [
    [
      "Dr. Ito",
      "sleep"
    ],
    [
      "Dr. Ruiz",
      "music"
    ],
    [
      "Dr. Shaw",
      "diet"
    ]
  ],
  "en.h3.ut.cite/r3-01": [
    "출처를 밝혀 인용하다"
  ],
  "en.h3.ut.cite/r3-02": [
    "표절"
  ],
  "en.h3.ut.cite/r3-03": [
    "research"
  ],
  "en.h3.ut.cite/r3-04": [
    "author",
    "writer"
  ],
  "en.h3.ut.cite/r3-05": [
    "stated"
  ],
  "en.h3.ut.cite/r3-06": [
    "she said that she would"
  ],
  "en.h3.ut.cite/r3-07": [
    "permission"
  ],
  "en.h3.ut.cite/r3-08": [
    "to"
  ],
  "en.h3.ut.cite/r3-09": [
    [
      "findings",
      "연구 결과"
    ],
    [
      "copyright",
      "저작권"
    ],
    [
      "paraphrase",
      "바꿔 쓰다"
    ]
  ],
  "en.h3.ut.cite/r3-10": [
    "Yesterday,",
    "he said",
    "that he had finished his homework."
  ],
  "en.h3.ut.cite/r3-11": [
    "According to my teacher, the trip is next Monday."
  ],
  "en.h3.ut.cite/r3-12": [
    "~을 보여 주는 것 같다(시사하다)"
  ],
  "en.h3.ut.cite/r3-13": [
    "research"
  ],
  "en.h3.ut.cite/r3-14": [
    "quote",
    "copy",
    "repeat"
  ],
  "en.h3.ut.cite/r3-15": [
    "Kim (2021) found that music helped plants grow.",
    "According to Ortiz (2022), there was no difference."
  ],
  "en.h3.ut.cite/r3-16": [
    "식물을 너무 적게 썼다"
  ],
  "en.h3.ut.cite/r3-17": [
    "낱말 몇 개만 바꾸고 출처를 안 쓰면 여전히 표절이다"
  ],
  "en.h3.ut.cite/r3-18": [
    "제목을 질문으로 바꾼다.",
    "이름과 해에 밑줄을 긋는다.",
    "결론을 확인한다."
  ],
  "en.h3.ut.cite/r3-19": [
    "claim을 claims로 고친다."
  ],
  "en.h3.ut.cite/r3-20": [
    "과학자들의 생각이 아직 다르고 연구가 더 필요하다"
  ],
  "en.h3.ut.cite/r3-21": [
    "6개"
  ],
  "en.h3.ut.cite/r3-22": [
    "누가, 언제 썼는지 확인하기"
  ],
  "en.h3.ut.cite/r3-23": [
    "[3] However, Ortiz (2022) found no difference when she repeated the test with more plants.",
    "[4] Ortiz argues that the first study used too few plants.",
    "[5] In short, scientists do not agree yet, and more research is needed."
  ],
  "en.h3.ut.cite/r3-24": [
    "10%"
  ],
  "en.h3.ut.cite/r3-25": [
    [
      "Dan",
      "quotation marks"
    ],
    [
      "Eve",
      "tense"
    ],
    [
      "Fay",
      "citation"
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

const nodeIds = ["en.h3.cite.words", "en.h3.cite.according", "en.h3.cite.read", "en.h3.cite.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.cite");
if (!ut) throw new Error("en.h3.ut.cite 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 8단원 Read and Cite (T301) 정답", () => {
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

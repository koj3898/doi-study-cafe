import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 영어 8단원 Media and Me 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T225
 */
const EXPECTED: Record<string, unknown> = {
  "en.m1.media.words/c1": [
    "subscribe"
  ],
  "en.m1.media.words/c2": [
    "upload"
  ],
  "en.m1.media.words/c3": [
    "comment"
  ],
  "en.m1.media.words/p1": [
    [
      "download",
      "내려받다"
    ],
    [
      "receiver",
      "받는 사람"
    ],
    [
      "log out",
      "나가다"
    ]
  ],
  "en.m1.media.words/p2": [
    "download"
  ],
  "en.m1.media.words/r1": [
    "비밀번호"
  ],
  "en.m1.media.words/r2": [
    "4. Do not download files from strange websites."
  ],
  "en.m1.media.words/r3": [
    "adult"
  ],
  "en.m1.media.words/a1": [
    "She posted a photo."
  ],
  "en.m1.media.words/a2": [
    [
      "share",
      "공유하다"
    ],
    [
      "search",
      "찾아보다"
    ],
    [
      "subscribe",
      "구독하다"
    ]
  ],
  "en.m1.media.words/a3": [
    "receiver"
  ],
  "en.m1.media.words/a4": [
    "password"
  ],
  "en.m1.media.words/a5": [
    "an ad"
  ],
  "en.m1.media.words/d1": [
    "reporter"
  ],
  "en.m1.media.words/d2": [
    "머리기사 제목"
  ],
  "en.m1.media.words/g1-1": [
    "sender – receiver"
  ],
  "en.m1.media.words/g1-2": [
    "share"
  ],
  "en.m1.media.words/g1-3": [
    [
      "내가 찍은 영상을 인터넷에 올린다",
      "upload"
    ],
    [
      "새 영상이 나오면 알림을 받으려 한다",
      "subscribe"
    ],
    [
      "모르는 낱말의 뜻을 인터넷에서 찾는다",
      "search"
    ]
  ],
  "en.m1.media.words/g2-1": [
    "He downloaded a game."
  ],
  "en.m1.media.words/g2-2": [
    "I keep my password secret.",
    "I log out on a shared computer."
  ],
  "en.m1.media.words/g2-3": [
    "I upload",
    "a new video",
    "every week."
  ],
  "en.m1.media.words/g3-1": [
    "친절한 댓글만 읽었다"
  ],
  "en.m1.media.words/g3-2": [
    "reporter"
  ],
  "en.m1.media.words/g3-3": [
    "Don't download",
    "files",
    "from strangers."
  ],
  "en.m1.media.wh/c1": [
    "Where"
  ],
  "en.m1.media.wh/c2": [
    "does"
  ],
  "en.m1.media.wh/c3": [
    "Why"
  ],
  "en.m1.media.wh/p1": [
    "Subject: Question about the art club",
    "Dear Mr. Brown,",
    "When does the art club meet?",
    "Best wishes, Jisu"
  ],
  "en.m1.media.wh/p2": [
    "When did you send the email?"
  ],
  "en.m1.media.wh/r1": [
    "축구 동아리에 들고 싶어서"
  ],
  "en.m1.media.wh/r2": [
    "Subject: Joining the soccer club"
  ],
  "en.m1.media.wh/r3": [
    "When"
  ],
  "en.m1.media.wh/a1": [
    "What time",
    "do you",
    "get up?"
  ],
  "en.m1.media.wh/a2": [
    "Twice a week."
  ],
  "en.m1.media.wh/a3": [
    "How many"
  ],
  "en.m1.media.wh/a4": [
    "did"
  ],
  "en.m1.media.wh/a5": [
    "Best wishes,"
  ],
  "en.m1.media.wh/d1": [
    "Who uploaded this video?"
  ],
  "en.m1.media.wh/d2": [
    "너는 누구에게 전화했니?"
  ],
  "en.m1.media.wh/g1-1": [
    "What do you watch?"
  ],
  "en.m1.media.wh/g1-2": [
    "Where does he live?"
  ],
  "en.m1.media.wh/g1-3": [
    "Why did you call me?",
    "How often do they play?"
  ],
  "en.m1.media.wh/g2-1": [
    "the time of the movie"
  ],
  "en.m1.media.wh/g2-2": [
    [
      "Who is your favorite singer?",
      "IU."
    ],
    [
      "Why do you like her?",
      "Because her voice is beautiful."
    ],
    [
      "How did you find her songs?",
      "On the radio."
    ]
  ],
  "en.m1.media.wh/g2-3": [
    "Question about the math homework"
  ],
  "en.m1.media.wh/g3-1": [
    "포스터 파일을 저장한 곳"
  ],
  "en.m1.media.wh/g3-2": [
    "Who"
  ],
  "en.m1.media.wh/g3-3": [
    "When",
    "did you",
    "get the email?"
  ],
  "en.m1.media.listen/c1": [
    "May 15th"
  ],
  "en.m1.media.listen/c2": [
    "instead"
  ],
  "en.m1.media.listen/c3": [
    "main gate"
  ],
  "en.m1.media.listen/p1": [
    "4 p.m."
  ],
  "en.m1.media.listen/p2": [
    "공원"
  ],
  "en.m1.media.listen/r1": [
    "시립 수족관"
  ],
  "en.m1.media.listen/r2": [
    "Please bring your lunch and a water bottle."
  ],
  "en.m1.media.listen/r3": [
    "3"
  ],
  "en.m1.media.listen/a1": [
    "6 p.m."
  ],
  "en.m1.media.listen/a2": [
    "Platform 13"
  ],
  "en.m1.media.listen/a3": [
    "go to the gym"
  ],
  "en.m1.media.listen/a4": [
    "blue"
  ],
  "en.m1.media.listen/a5": [
    "sunny"
  ],
  "en.m1.media.listen/d1": [
    "비행기가 한 시간 늦어진다."
  ],
  "en.m1.media.listen/d2": [
    "콘서트가 열리지 않는다."
  ],
  "en.m1.media.listen/g1-1": [
    "Tuesday to Sunday"
  ],
  "en.m1.media.listen/g1-2": [
    "15"
  ],
  "en.m1.media.listen/g1-3": [
    "5번 문으로 간다"
  ],
  "en.m1.media.listen/g2-1": [
    "It's in the school hall."
  ],
  "en.m1.media.listen/g2-2": [
    "The bird show is canceled today.",
    "The lion show will start at 2 p.m. instead of 1 p.m."
  ],
  "en.m1.media.listen/g2-3": [
    "to find a lost child's parents"
  ],
  "en.m1.media.listen/g3-1": [
    "11:30"
  ],
  "en.m1.media.listen/g3-2": [
    "204"
  ],
  "en.m1.media.listen/g3-3": [
    "Sports day is on Monday because of the rain."
  ],
  "en.m1.media.listen/g4-1": [
    "Ara and Ben"
  ],
  "en.m1.media.listen/g4-2": [
    "Bus 7 at 8:20"
  ],
  "en.m1.media.listen/g4-3": [
    [
      "Dan",
      "sports"
    ],
    [
      "Eve",
      "music"
    ],
    [
      "Fin",
      "news"
    ]
  ],
  "en.m1.media.theme/c1": [
    "실제보다 크게 부풀려 말하다"
  ],
  "en.m1.media.theme/c2": [
    "children"
  ],
  "en.m1.media.theme/p1": [
    [
      "sell",
      "팔다"
    ],
    [
      "believe",
      "믿다"
    ],
    [
      "allow",
      "허락하다"
    ]
  ],
  "en.m1.media.theme/p2": [
    "광고는 사실인 것만 말해야 한다."
  ],
  "en.m1.media.theme/r1": [
    "조금 과장하는 것은 괜찮다."
  ],
  "en.m1.media.theme/r2": [
    "Some kids really believe ads."
  ],
  "en.m1.ut.media/r1-01": [
    "download"
  ],
  "en.m1.ut.media/r1-02": [
    "찾아보다"
  ],
  "en.m1.ut.media/r1-03": [
    "When"
  ],
  "en.m1.ut.media/r1-04": [
    "does"
  ],
  "en.m1.ut.media/r1-05": [
    "Subject"
  ],
  "en.m1.ut.media/r1-06": [
    "the bus stop"
  ],
  "en.m1.ut.media/r1-07": [
    "바뀐 정보"
  ],
  "en.m1.ut.media/r1-08": [
    "receiver"
  ],
  "en.m1.ut.media/r1-09": [
    [
      "Where",
      "장소"
    ],
    [
      "Why",
      "까닭"
    ],
    [
      "How often",
      "횟수"
    ]
  ],
  "en.m1.ut.media/r1-10": [
    "Why",
    "do you",
    "subscribe to that channel?"
  ],
  "en.m1.ut.media/r1-11": [
    "Thursday"
  ],
  "en.m1.ut.media/r1-12": [
    "Where did you buy it?"
  ],
  "en.m1.ut.media/r1-13": [
    "Who made this cake?"
  ],
  "en.m1.ut.media/r1-14": [
    "What does she want?"
  ],
  "en.m1.ut.media/r1-15": [
    "Sharing my password with a friend",
    "Downloading files from strange websites"
  ],
  "en.m1.ut.media/r1-16": [
    "a pencil and an eraser"
  ],
  "en.m1.ut.media/r1-17": [
    "Subject: Lost umbrella",
    "Hello Mr. Han,",
    "Thank you, Yuna"
  ],
  "en.m1.ut.media/r1-18": [
    "Where you read them?"
  ],
  "en.m1.ut.media/r1-19": [
    "How"
  ],
  "en.m1.ut.media/r1-20": [
    "There is no class on January 1st."
  ],
  "en.m1.ut.media/r1-21": [
    "a documentary"
  ],
  "en.m1.ut.media/r1-22": [
    "Three times a day."
  ],
  "en.m1.ut.media/r1-23": [
    "Who called you?",
    "What did you eat?"
  ],
  "en.m1.ut.media/r1-24": [
    "60 minutes"
  ],
  "en.m1.ut.media/r1-25": [
    [
      "Gu",
      "letter"
    ],
    [
      "Ha",
      "text"
    ],
    [
      "In",
      "email"
    ]
  ],
  "en.m1.ut.media/r2-01": [
    "comment"
  ],
  "en.m1.ut.media/r2-02": [
    "공유하다"
  ],
  "en.m1.ut.media/r2-03": [
    "Who"
  ],
  "en.m1.ut.media/r2-04": [
    "did"
  ],
  "en.m1.ut.media/r2-05": [
    "Dear Ms. Lim,"
  ],
  "en.m1.ut.media/r2-06": [
    "9:15"
  ],
  "en.m1.ut.media/r2-07": [
    "upload"
  ],
  "en.m1.ut.media/r2-08": [
    "Where"
  ],
  "en.m1.ut.media/r2-09": [
    [
      "What time is it?",
      "It's 3:30."
    ],
    [
      "How many pens do you have?",
      "Two."
    ],
    [
      "Where is the library?",
      "Next to the bank."
    ]
  ],
  "en.m1.ut.media/r2-10": [
    "Where",
    "does she",
    "work?"
  ],
  "en.m1.ut.media/r2-11": [
    "the river park"
  ],
  "en.m1.ut.media/r2-12": [
    "What does your dad cook?"
  ],
  "en.m1.ut.media/r2-13": [
    "Why were you absent?"
  ],
  "en.m1.ut.media/r2-14": [
    "Where did they go?"
  ],
  "en.m1.ut.media/r2-15": [
    "upload – download",
    "send – receive",
    "log in – log out"
  ],
  "en.m1.ut.media/r2-16": [
    "Sunday"
  ],
  "en.m1.ut.media/r2-17": [
    "Hi Ms. Seo,",
    "I lost my science book.",
    "Where can I find it?"
  ],
  "en.m1.ut.media/r2-18": [
    "Where does he lives?"
  ],
  "en.m1.ut.media/r2-19": [
    "How"
  ],
  "en.m1.ut.media/r2-20": [
    "5시"
  ],
  "en.m1.ut.media/r2-21": [
    "He forgot his password."
  ],
  "en.m1.ut.media/r2-22": [
    "My teacher did."
  ],
  "en.m1.ut.media/r2-23": [
    "Where does Mina live?",
    "How do you go to school?"
  ],
  "en.m1.ut.media/r2-24": [
    "News"
  ],
  "en.m1.ut.media/r2-25": [
    [
      "Jo",
      "phone"
    ],
    [
      "Ki",
      "laptop"
    ],
    [
      "Lu",
      "tablet"
    ]
  ],
  "en.m1.ut.media/r3-01": [
    "website"
  ],
  "en.m1.ut.media/r3-02": [
    "보내는 사람"
  ],
  "en.m1.ut.media/r3-03": [
    "Why"
  ],
  "en.m1.ut.media/r3-04": [
    "do"
  ],
  "en.m1.ut.media/r3-05": [
    "Thank you,"
  ],
  "en.m1.ut.media/r3-06": [
    "Room 17"
  ],
  "en.m1.ut.media/r3-07": [
    "주목해 주세요."
  ],
  "en.m1.ut.media/r3-08": [
    "subscribe"
  ],
  "en.m1.ut.media/r3-09": [
    [
      "reporter",
      "기자"
    ],
    [
      "headline",
      "머리기사 제목"
    ],
    [
      "announcement",
      "안내 방송"
    ]
  ],
  "en.m1.ut.media/r3-10": [
    "Who",
    "did you",
    "meet yesterday?"
  ],
  "en.m1.ut.media/r3-11": [
    "2:20"
  ],
  "en.m1.ut.media/r3-12": [
    "How did you find my phone?"
  ],
  "en.m1.ut.media/r3-13": [
    "Where did you buy that book?"
  ],
  "en.m1.ut.media/r3-14": [
    "When does the bus come?"
  ],
  "en.m1.ut.media/r3-15": [
    "Best wishes,",
    "Thank you,"
  ],
  "en.m1.ut.media/r3-16": [
    "next Monday"
  ],
  "en.m1.ut.media/r3-17": [
    "Subject: Field trip bus",
    "Dear Ms. Yoo,",
    "What time does the bus leave?",
    "Best wishes, Hoon"
  ],
  "en.m1.ut.media/r3-18": [
    "Why did you called her?"
  ],
  "en.m1.ut.media/r3-19": [
    "many"
  ],
  "en.m1.ut.media/r3-20": [
    "The library is closed on Saturday."
  ],
  "en.m1.ut.media/r3-21": [
    "the library"
  ],
  "en.m1.ut.media/r3-22": [
    "At 7 p.m."
  ],
  "en.m1.ut.media/r3-23": [
    "How often does she swim?",
    "Who wrote this?"
  ],
  "en.m1.ut.media/r3-24": [
    "3:30 p.m."
  ],
  "en.m1.ut.media/r3-25": [
    [
      "Mo",
      "poem"
    ],
    [
      "Na",
      "video"
    ],
    [
      "Ok",
      "photo"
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

const nodeIds = ["en.m1.media.words", "en.m1.media.wh", "en.m1.media.listen", "en.m1.media.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m1.ut.media");
if (!ut) throw new Error("en.m1.ut.media 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 영어 8단원 Media and Me 정답", () => {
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

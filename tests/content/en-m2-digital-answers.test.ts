import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 8단원 Digital Life 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T233
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.digital.words/c1": [
    "source"
  ],
  "en.m2.digital.words/c2": [
    "가짜의"
  ],
  "en.m2.digital.words/c3": [
    "password"
  ],
  "en.m2.digital.words/p1": [
    [
      "The video was uploaded on May 3.",
      "fact"
    ],
    [
      "This video is so boring.",
      "opinion"
    ],
    [
      "I think everyone should watch it.",
      "opinion and advice"
    ]
  ],
  "en.m2.digital.words/p2": [
    "'좋아요'가 많은지만 본다"
  ],
  "en.m2.digital.words/r1": [
    "친구에게 묻기"
  ],
  "en.m2.digital.words/r2": [
    "4. Check the source before you share news."
  ],
  "en.m2.digital.words/r3": [
    "hour"
  ],
  "en.m2.digital.words/a1": [
    "his privacy"
  ],
  "en.m2.digital.words/a2": [
    [
      "comment",
      "댓글"
    ],
    [
      "search",
      "검색하다"
    ],
    [
      "reliable",
      "믿을 만한"
    ]
  ],
  "en.m2.digital.words/a3": [
    "This website is the most useful."
  ],
  "en.m2.digital.words/a4": [
    "comment"
  ],
  "en.m2.digital.words/a5": [
    "She checked the source."
  ],
  "en.m2.digital.words/d1": [
    "clickbait"
  ],
  "en.m2.digital.words/d2": [
    "온라인에 남는 나의 기록"
  ],
  "en.m2.digital.words/g1-1": [
    "출처와 날짜가 있고, 다른 신문에도 나온 기사"
  ],
  "en.m2.digital.words/g1-2": [
    "fake"
  ],
  "en.m2.digital.words/g1-3": [
    [
      "source",
      "where information comes from"
    ],
    [
      "privacy",
      "keeping your life to yourself"
    ],
    [
      "cyberbullying",
      "hurting someone online"
    ]
  ],
  "en.m2.digital.words/g2-1": [
    "Delete the photo."
  ],
  "en.m2.digital.words/g2-2": [
    "The game came out in 2024.",
    "The game costs 10 dollars."
  ],
  "en.m2.digital.words/g2-3": [
    "Check",
    "the source",
    "before you share."
  ],
  "en.m2.digital.words/g3-1": [
    "확인되지 않아 공유하지 않았다"
  ],
  "en.m2.digital.words/g3-2": [
    "reliable"
  ],
  "en.m2.digital.words/g3-3": [
    "Protect",
    "your",
    "personal information."
  ],
  "en.m2.digital.that/c1": [
    "Do you know where the library is?"
  ],
  "en.m2.digital.that/c2": [
    "if"
  ],
  "en.m2.digital.that/c3": [
    "it is"
  ],
  "en.m2.digital.that/p1": [
    [
      "Who is she?",
      "I don't know who she is."
    ],
    [
      "Where did he go?",
      "Do you know where he went?"
    ],
    [
      "Is it real?",
      "I wonder if it is real."
    ]
  ],
  "en.m2.digital.that/p2": [
    "that"
  ],
  "en.m2.digital.that/r1": [
    "휴대폰이 느려진다"
  ],
  "en.m2.digital.that/r2": [
    "Also, I think that you should delete old photos and videos."
  ],
  "en.m2.digital.that/r3": [
    "update"
  ],
  "en.m2.digital.that/a1": [
    "Do you know",
    "where",
    "the store is?"
  ],
  "en.m2.digital.that/a2": [
    "if the video is real"
  ],
  "en.m2.digital.that/a3": [
    "that"
  ],
  "en.m2.digital.that/a4": [
    "she is"
  ],
  "en.m2.digital.that/a5": [
    "Can you tell me when the movie starts?"
  ],
  "en.m2.digital.that/d1": [
    "What do you think it is?"
  ],
  "en.m2.digital.that/d2": [
    "그녀가 어디에 갔다고 생각해?"
  ],
  "en.m2.digital.that/g1-1": [
    "I'm not sure ___ he will come."
  ],
  "en.m2.digital.that/g1-2": [
    "Do you know who he is?"
  ],
  "en.m2.digital.that/g1-3": [
    "I wonder where she lives.",
    "I think that it's fake."
  ],
  "en.m2.digital.that/g2-1": [
    "who wrote the post"
  ],
  "en.m2.digital.that/g2-2": [
    [
      "I wonder",
      "if the store is open."
    ],
    [
      "I believe",
      "that honesty is important."
    ],
    [
      "Can you tell me",
      "where the bus stop is?"
    ]
  ],
  "en.m2.digital.that/g2-3": [
    "많은 사람이 휴대폰이 메시지 복사본을 저장한다는 것을 모른다."
  ],
  "en.m2.digital.that/g3-1": [
    "I wonder what is her name."
  ],
  "en.m2.digital.that/g3-2": [
    "if",
    "whether"
  ],
  "en.m2.digital.that/g3-3": [
    "I think",
    "that",
    "the post is fake."
  ],
  "en.m2.digital.listen/c1": [
    "경고하기"
  ],
  "en.m2.digital.listen/c2": [
    "휴대폰 사용에 찬성한다"
  ],
  "en.m2.digital.listen/c3": [
    "phones"
  ],
  "en.m2.digital.listen/p1": [
    [
      "Did you know that 70% of students use social media?",
      "inform"
    ],
    [
      "Let's turn off our phones during dinner.",
      "persuade"
    ],
    [
      "Don't share your password with anyone!",
      "warn"
    ]
  ],
  "en.m2.digital.listen/p2": [
    "Ben: 찬성, Amy: 반대"
  ],
  "en.m2.digital.listen/r1": [
    "AI가 틀린 정보를 주기도 한다"
  ],
  "en.m2.digital.listen/r2": [
    "Jina: That's true, but we can use it only to check our work."
  ],
  "en.m2.digital.listen/r3": [
    "carefully"
  ],
  "en.m2.digital.listen/a1": [
    "정보 주기"
  ],
  "en.m2.digital.listen/a2": [
    "온라인 수업에 반대한다"
  ],
  "en.m2.digital.listen/a3": [
    "설득하기"
  ],
  "en.m2.digital.listen/a4": [
    "Host: Should we use AI for homework?",
    "Jina: Yes, it explains hard problems.",
    "Leo: I disagree. Students might just copy."
  ],
  "en.m2.digital.listen/a5": [
    "사과하기"
  ],
  "en.m2.digital.listen/d1": [
    "Who made this, and why?"
  ],
  "en.m2.digital.listen/d2": [
    "한쪽으로 치우침"
  ],
  "en.m2.digital.listen/g1-1": [
    "정보 주기"
  ],
  "en.m2.digital.listen/g1-2": [
    "but"
  ],
  "en.m2.digital.listen/g1-3": [
    [
      "I agree.",
      "같은 생각이다"
    ],
    [
      "I disagree.",
      "다른 생각이다"
    ],
    [
      "On the other hand,",
      "다른 면에서 보면"
    ]
  ],
  "en.m2.digital.listen/g2-1": [
    "Cyberbullying is a serious problem."
  ],
  "en.m2.digital.listen/g2-2": [
    "You should turn off notifications at night.",
    "Let's use our phones less."
  ],
  "en.m2.digital.listen/g2-3": [
    "He read a news article."
  ],
  "en.m2.digital.listen/g3-1": [
    "두 의견을 정리한다"
  ],
  "en.m2.digital.listen/g3-2": [
    "worried"
  ],
  "en.m2.digital.listen/g3-3": [
    "That's true,",
    "but",
    "I think differently."
  ],
  "en.m2.digital.listen/g4-1": [
    "30"
  ],
  "en.m2.digital.listen/g4-2": [
    "2"
  ],
  "en.m2.digital.listen/g4-3": [
    [
      "Dan",
      "inform"
    ],
    [
      "Eve",
      "warn"
    ],
    [
      "Fin",
      "apologize"
    ]
  ],
  "en.m2.digital.theme/c1": [
    "사람들이 확인하지 않고 공유해서"
  ],
  "en.m2.digital.theme/c2": [
    "check"
  ],
  "en.m2.digital.theme/p1": [
    [
      "spread",
      "퍼지다"
    ],
    [
      "shocking",
      "충격적인"
    ],
    [
      "freely",
      "자유롭게"
    ]
  ],
  "en.m2.digital.theme/p2": [
    "어떤 사람들은 플랫폼이 가짜 뉴스를 지워야 한다고 생각한다."
  ],
  "en.m2.digital.theme/r1": [
    "플랫폼이 지우기보다 각자 사실 확인을 배워야 한다."
  ],
  "en.m2.digital.theme/r2": [
    "Fake news can hurt people before they check it."
  ],
  "en.m2.ut.digital/r1-01": [
    "privacy"
  ],
  "en.m2.ut.digital/r1-02": [
    "출처"
  ],
  "en.m2.ut.digital/r1-03": [
    "he lives"
  ],
  "en.m2.ut.digital/r1-04": [
    "that"
  ],
  "en.m2.ut.digital/r1-05": [
    "경고하기"
  ],
  "en.m2.ut.digital/r1-06": [
    "check the source"
  ],
  "en.m2.ut.digital/r1-07": [
    "if"
  ],
  "en.m2.ut.digital/r1-08": [
    "fake"
  ],
  "en.m2.ut.digital/r1-09": [
    [
      "Did you know that this app is free?",
      "inform"
    ],
    [
      "You should try this app!",
      "persuade"
    ],
    [
      "Don't download unknown apps!",
      "warn"
    ]
  ],
  "en.m2.ut.digital/r1-10": [
    "I don't know",
    "what",
    "it is."
  ],
  "en.m2.ut.digital/r1-11": [
    "게임 시간 제한에 찬성한다"
  ],
  "en.m2.ut.digital/r1-12": [
    "Can you tell me why you are late?"
  ],
  "en.m2.ut.digital/r1-13": [
    "This video has 3,000 views."
  ],
  "en.m2.ut.digital/r1-14": [
    "I don't know where the station is."
  ],
  "en.m2.ut.digital/r1-15": [
    "Be kind in comments.",
    "Check the source."
  ],
  "en.m2.ut.digital/r1-16": [
    "It had no source."
  ],
  "en.m2.ut.digital/r1-17": [
    "Host: Should we ban phones at school?",
    "A: Yes. Phones distract students.",
    "B: I disagree. They help us study."
  ],
  "en.m2.ut.digital/r1-18": [
    "Do you know what does it mean?"
  ],
  "en.m2.ut.digital/r1-19": [
    "if",
    "whether"
  ],
  "en.m2.ut.digital/r1-20": [
    "상대 말을 인정하지만 여전히 걱정한다."
  ],
  "en.m2.ut.digital/r1-21": [
    "We should check facts before sharing."
  ],
  "en.m2.ut.digital/r1-22": [
    "What do you think he wants?"
  ],
  "en.m2.ut.digital/r1-23": [
    "I wonder why she left.",
    "It is true that he won."
  ],
  "en.m2.ut.digital/r1-24": [
    "7 hours 45 minutes"
  ],
  "en.m2.ut.digital/r1-25": [
    [
      "Ava",
      "news"
    ],
    [
      "Ben",
      "map"
    ],
    [
      "Cal",
      "music"
    ]
  ],
  "en.m2.ut.digital/r2-01": [
    "comment"
  ],
  "en.m2.ut.digital/r2-02": [
    "믿을 만한"
  ],
  "en.m2.ut.digital/r2-03": [
    "she is"
  ],
  "en.m2.ut.digital/r2-04": [
    "that"
  ],
  "en.m2.ut.digital/r2-05": [
    "정보 주기"
  ],
  "en.m2.ut.digital/r2-06": [
    "I wonder if"
  ],
  "en.m2.ut.digital/r2-07": [
    "this word means"
  ],
  "en.m2.ut.digital/r2-08": [
    "privacy"
  ],
  "en.m2.ut.digital/r2-09": [
    [
      "When does it start?",
      "I wonder when it starts."
    ],
    [
      "Is he okay?",
      "I wonder if he is okay."
    ],
    [
      "What did she say?",
      "Do you know what she said?"
    ]
  ],
  "en.m2.ut.digital/r2-10": [
    "I believe",
    "that",
    "he is honest."
  ],
  "en.m2.ut.digital/r2-11": [
    "부탁하기"
  ],
  "en.m2.ut.digital/r2-12": [
    "I wonder whether it will rain."
  ],
  "en.m2.ut.digital/r2-13": [
    "This app is really helpful."
  ],
  "en.m2.ut.digital/r2-14": [
    "Tell me what you ate."
  ],
  "en.m2.ut.digital/r2-15": [
    "Check the date.",
    "Look for the source."
  ],
  "en.m2.ut.digital/r2-16": [
    "It asked for too much personal information."
  ],
  "en.m2.ut.digital/r2-17": [
    "A: Online classes are convenient.",
    "B: That's true, but we can't hear the teacher well.",
    "A: Maybe we need better microphones."
  ],
  "en.m2.ut.digital/r2-18": [
    "I don't know when does the class end."
  ],
  "en.m2.ut.digital/r2-19": [
    "he is"
  ],
  "en.m2.ut.digital/r2-20": [
    "아이들이 온라인 정보를 다 믿는 것"
  ],
  "en.m2.ut.digital/r2-21": [
    "Both think screen time needs limits."
  ],
  "en.m2.ut.digital/r2-22": [
    "누가 이길 거라고 생각해?"
  ],
  "en.m2.ut.digital/r2-23": [
    "Do you know if he's coming?",
    "I believe that we can do it."
  ],
  "en.m2.ut.digital/r2-24": [
    "4,800"
  ],
  "en.m2.ut.digital/r2-25": [
    [
      "Dia",
      "poem"
    ],
    [
      "Eli",
      "video"
    ],
    [
      "Fay",
      "photo"
    ]
  ],
  "en.m2.ut.digital/r3-01": [
    "password"
  ],
  "en.m2.ut.digital/r3-02": [
    "공유하다"
  ],
  "en.m2.ut.digital/r3-03": [
    "the bus comes"
  ],
  "en.m2.ut.digital/r3-04": [
    "that"
  ],
  "en.m2.ut.digital/r3-05": [
    "설득하기"
  ],
  "en.m2.ut.digital/r3-06": [
    "fake news"
  ],
  "en.m2.ut.digital/r3-07": [
    "if"
  ],
  "en.m2.ut.digital/r3-08": [
    "searched"
  ],
  "en.m2.ut.digital/r3-09": [
    [
      "I agree with you.",
      "같은 생각이다"
    ],
    [
      "I don't think so.",
      "다른 생각이다"
    ],
    [
      "That's true, but",
      "인정하지만 다르다"
    ]
  ],
  "en.m2.ut.digital/r3-10": [
    "Do you know",
    "who",
    "he is?"
  ],
  "en.m2.ut.digital/r3-11": [
    "경고하기"
  ],
  "en.m2.ut.digital/r3-12": [
    "I don't know what she wants."
  ],
  "en.m2.ut.digital/r3-13": [
    "The website opened in 2015."
  ],
  "en.m2.ut.digital/r3-14": [
    "Do you know how old he is?"
  ],
  "en.m2.ut.digital/r3-15": [
    "Posting mean comments",
    "Sharing a friend's secret online"
  ],
  "en.m2.ut.digital/r3-16": [
    "She saw how much time she wasted."
  ],
  "en.m2.ut.digital/r3-17": [
    "A: I think AI is a great tool.",
    "B: That's true, but we need rules.",
    "Host: So you both agree that rules are needed."
  ],
  "en.m2.ut.digital/r3-18": [
    "I think what the post is true."
  ],
  "en.m2.ut.digital/r3-19": [
    "if",
    "whether"
  ],
  "en.m2.ut.digital/r3-20": [
    "플랫폼이 가짜 뉴스를 지워야 한다는 것"
  ],
  "en.m2.ut.digital/r3-21": [
    "친구에게 사과하려고"
  ],
  "en.m2.ut.digital/r3-22": [
    "Where do you think he lives?"
  ],
  "en.m2.ut.digital/r3-23": [
    "I'm not sure if it's true.",
    "I know that she likes music."
  ],
  "en.m2.ut.digital/r3-24": [
    "30"
  ],
  "en.m2.ut.digital/r3-25": [
    [
      "Gus",
      "not sure"
    ],
    [
      "Hal",
      "for"
    ],
    [
      "Ivy",
      "against"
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

const nodeIds = ["en.m2.digital.words", "en.m2.digital.that", "en.m2.digital.listen", "en.m2.digital.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.digital");
if (!ut) throw new Error("en.m2.ut.digital 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 8단원 Digital Life 정답", () => {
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

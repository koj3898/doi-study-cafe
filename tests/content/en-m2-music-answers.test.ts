import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 영어 7단원 Music and Movies 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T232
 */
const EXPECTED: Record<string, unknown> = {
  "en.m2.music.words/c1": [
    "lyrics"
  ],
  "en.m2.music.words/c2": [
    "주인공"
  ],
  "en.m2.music.words/c3": [
    "scary"
  ],
  "en.m2.music.words/p1": [
    [
      "comedy",
      "funny"
    ],
    [
      "horror",
      "scary"
    ],
    [
      "documentary",
      "informative"
    ]
  ],
  "en.m2.music.words/p2": [
    "touching"
  ],
  "en.m2.music.words/r1": [
    "Sunny Days"
  ],
  "en.m2.music.words/r2": [
    "Book: The Silent Castle – A scary mystery. Don't read it at night!"
  ],
  "en.m2.music.words/r3": [
    "whale"
  ],
  "en.m2.music.words/a1": [
    "comedy"
  ],
  "en.m2.music.words/a2": [
    [
      "plot",
      "줄거리"
    ],
    [
      "ending",
      "결말"
    ],
    [
      "melody",
      "가락"
    ]
  ],
  "en.m2.music.words/a3": [
    "I almost fell asleep."
  ],
  "en.m2.music.words/a4": [
    "lyrics"
  ],
  "en.m2.music.words/a5": [
    "the special effects"
  ],
  "en.m2.music.words/d1": [
    "감독"
  ],
  "en.m2.music.words/d2": [
    "속편"
  ],
  "en.m2.music.words/g1-1": [
    "공포 영화 – scary"
  ],
  "en.m2.music.words/g1-2": [
    "plot"
  ],
  "en.m2.music.words/g1-3": [
    [
      "soundtrack",
      "music used in a movie"
    ],
    [
      "cast",
      "the actors in a movie"
    ],
    [
      "review",
      "an opinion about a movie"
    ]
  ],
  "en.m2.music.words/g2-1": [
    "The lyrics are about her life."
  ],
  "en.m2.music.words/g2-2": [
    "The show was exciting.",
    "The ending was touching."
  ],
  "en.m2.music.words/g2-3": [
    "My favorite",
    "genre",
    "is horror."
  ],
  "en.m2.music.words/g3-1": [
    "그 영화를 아주 좋아한다"
  ],
  "en.m2.music.words/g3-2": [
    "director"
  ],
  "en.m2.music.words/g3-3": [
    "The ending",
    "was",
    "really touching."
  ],
  "en.m2.music.asas/c1": [
    "interesting"
  ],
  "en.m2.music.asas/c2": [
    "내 노래는 네 노래만큼 길지 않다."
  ],
  "en.m2.music.asas/c3": [
    "as"
  ],
  "en.m2.music.asas/p1": [
    [
      "He sent me a letter.",
      "He sent a letter to me."
    ],
    [
      "Mom made me a cake.",
      "Mom made a cake for me."
    ],
    [
      "She showed us her album.",
      "She showed her album to us."
    ]
  ],
  "en.m2.music.asas/p2": [
    "My friend lent me his headphones."
  ],
  "en.m2.music.asas/r1": [
    "popcorn"
  ],
  "en.m2.music.asas/r2": [
    "The new movie was as exciting as the first one."
  ],
  "en.m2.music.asas/r3": [
    "two",
    "2"
  ],
  "en.m2.music.asas/a1": [
    "This song is",
    "as popular",
    "as that song."
  ],
  "en.m2.music.asas/a2": [
    "a concert ticket"
  ],
  "en.m2.music.asas/a3": [
    "for"
  ],
  "en.m2.music.asas/a4": [
    "to"
  ],
  "en.m2.music.asas/a5": [
    "첫 편이 더 웃기다."
  ],
  "en.m2.music.asas/d1": [
    "될 수 있는 한 빨리 전화해."
  ],
  "en.m2.music.asas/d2": [
    "이 앨범은 저것보다 두 배 비싸다."
  ],
  "en.m2.music.asas/g1-1": [
    "She bought a T-shirt ___ me."
  ],
  "en.m2.music.asas/g1-2": [
    "This song is as good as that song."
  ],
  "en.m2.music.asas/g1-3": [
    "My aunt sent me a postcard.",
    "I made a card for my mom."
  ],
  "en.m2.music.asas/g2-1": [
    "두 영화는 똑같이 무섭다."
  ],
  "en.m2.music.asas/g2-2": [
    [
      "A is as tall as B.",
      "A와 B는 키가 같다."
    ],
    [
      "A is not as tall as B.",
      "B가 더 크다."
    ],
    [
      "A is taller than B.",
      "A가 더 크다."
    ]
  ],
  "en.m2.music.asas/g2-3": [
    "Grandma taught this old song to me."
  ],
  "en.m2.music.asas/g3-1": [
    "She bought a ticket to me."
  ],
  "en.m2.music.asas/g3-2": [
    "popular"
  ],
  "en.m2.music.asas/g3-3": [
    "She",
    "showed me",
    "the song."
  ],
  "en.m2.music.recommend/c1": [
    "You should watch this movie."
  ],
  "en.m2.music.recommend/c2": [
    "추천을 받고 싶다"
  ],
  "en.m2.music.recommend/c3": [
    "love",
    "like"
  ],
  "en.m2.music.recommend/p1": [
    [
      "I love animals.",
      "Watch Ocean Friends. It's about a whale."
    ],
    [
      "I want to dance.",
      "Listen to Sunny Days. Its rhythm is exciting."
    ],
    [
      "I like scary stories.",
      "Read The Silent Castle. It's a mystery."
    ]
  ],
  "en.m2.music.recommend/p2": [
    "The story is exciting, and the ending is surprising."
  ],
  "en.m2.music.recommend/r1": [
    "Star Kids"
  ],
  "en.m2.music.recommend/r2": [
    "Ji-ho: If you like adventure stories, you'll love it."
  ],
  "en.m2.music.recommend/r3": [
    "Saturday",
    "on Saturday"
  ],
  "en.m2.music.recommend/a1": [
    "The singer's voice is beautiful."
  ],
  "en.m2.music.recommend/a2": [
    "Sure. I recommend The Silent Castle. It's a great mystery."
  ],
  "en.m2.music.recommend/a3": [
    "Sounds great! I'll check it out."
  ],
  "en.m2.music.recommend/a4": [
    "If you",
    "like dancing,",
    "you'll love this song."
  ],
  "en.m2.music.recommend/a5": [
    "The story is too slow."
  ],
  "en.m2.music.recommend/d1": [
    "조금 길다"
  ],
  "en.m2.music.recommend/d2": [
    "좋은 점과 아쉬운 점을 까닭과 함께 쓴 글"
  ],
  "en.m2.music.recommend/g1-1": [
    "documentary"
  ],
  "en.m2.music.recommend/g1-2": [
    "recommend"
  ],
  "en.m2.music.recommend/g1-3": [
    [
      "무엇",
      "I recommend Sunny Days."
    ],
    [
      "어떤 작품",
      "It's a dance song by The Bright Band."
    ],
    [
      "왜",
      "Its rhythm makes you want to move."
    ]
  ],
  "en.m2.music.recommend/g2-1": [
    "a funny comedy"
  ],
  "en.m2.music.recommend/g2-2": [
    "The songs are catchy.",
    "The plot has a big surprise."
  ],
  "en.m2.music.recommend/g2-3": [
    "결말이 실망스러워 추천하지 않는다."
  ],
  "en.m2.music.recommend/g3-1": [
    "the – If"
  ],
  "en.m2.music.recommend/g3-2": [
    "as"
  ],
  "en.m2.music.recommend/g3-3": [
    "You should",
    "read this book.",
    "The plot is so exciting."
  ],
  "en.m2.music.recommend/g4-1": [
    "Movie B"
  ],
  "en.m2.music.recommend/g4-2": [
    "animated film"
  ],
  "en.m2.music.recommend/g4-3": [
    [
      "Kim",
      "movie"
    ],
    [
      "Lee",
      "book"
    ],
    [
      "Park",
      "song"
    ]
  ],
  "en.m2.music.theme/c1": [
    "사람처럼 감정을 느낀다"
  ],
  "en.m2.music.theme/c2": [
    "owner"
  ],
  "en.m2.music.theme/p1": [
    [
      "listener",
      "듣는 사람"
    ],
    [
      "experience",
      "경험"
    ],
    [
      "owner",
      "주인"
    ]
  ],
  "en.m2.music.theme/p2": [
    "어떤 AI 노래는 사람이 만든 노래만큼 좋게 들린다."
  ],
  "en.m2.music.theme/r1": [
    "컴퓨터는 자기 감정을 나눌 수 없으니 진짜 음악이 아니다."
  ],
  "en.m2.music.theme/r2": [
    "If a song touches people's hearts, it doesn't matter who made it."
  ],
  "en.m2.ut.music/r1-01": [
    "melody"
  ],
  "en.m2.ut.music/r1-02": [
    "줄거리"
  ],
  "en.m2.ut.music/r1-03": [
    "long"
  ],
  "en.m2.ut.music/r1-04": [
    "for"
  ],
  "en.m2.ut.music/r1-05": [
    "I recommend this album."
  ],
  "en.m2.ut.music/r1-06": [
    "as funny as"
  ],
  "en.m2.ut.music/r1-07": [
    "me"
  ],
  "en.m2.ut.music/r1-08": [
    "touching",
    "moving"
  ],
  "en.m2.ut.music/r1-09": [
    [
      "comedy",
      "It makes you laugh."
    ],
    [
      "horror",
      "It makes you scared."
    ],
    [
      "documentary",
      "It shows real facts."
    ]
  ],
  "en.m2.ut.music/r1-10": [
    "He",
    "sent me",
    "a letter."
  ],
  "en.m2.ut.music/r1-11": [
    "The story is very exciting."
  ],
  "en.m2.ut.music/r1-12": [
    "She made a cake for me."
  ],
  "en.m2.ut.music/r1-13": [
    "생각보다 덜 무서웠다."
  ],
  "en.m2.ut.music/r1-14": [
    "Can you lend me your pen?",
    "Can you lend your pen to me?"
  ],
  "en.m2.ut.music/r1-15": [
    "The movie was boring.",
    "The show was amazing."
  ],
  "en.m2.ut.music/r1-16": [
    "He loved the soundtrack."
  ],
  "en.m2.ut.music/r1-17": [
    "Can you recommend a song?",
    "Try Blue Sky. Its melody is so calm.",
    "Sounds great! I'll listen to it."
  ],
  "en.m2.ut.music/r1-18": [
    "This show is as more popular as that one."
  ],
  "en.m2.ut.music/r1-19": [
    "to"
  ],
  "en.m2.ut.music/r1-20": [
    "느린 노래를 좋아하는 사람"
  ],
  "en.m2.ut.music/r1-21": [
    "a calm piano album"
  ],
  "en.m2.ut.music/r1-22": [
    "될 수 있는 한 빨리 답장해 줘."
  ],
  "en.m2.ut.music/r1-23": [
    "Grandma cooked dinner for us.",
    "This book is as thick as that one."
  ],
  "en.m2.ut.music/r1-24": [
    "14 minutes"
  ],
  "en.m2.ut.music/r1-25": [
    [
      "Ann",
      "drama"
    ],
    [
      "Bob",
      "horror"
    ],
    [
      "Cy",
      "comedy"
    ]
  ],
  "en.m2.ut.music/r2-01": [
    "rhythm"
  ],
  "en.m2.ut.music/r2-02": [
    "영화 음악"
  ],
  "en.m2.ut.music/r2-03": [
    "beautiful"
  ],
  "en.m2.ut.music/r2-04": [
    "to"
  ],
  "en.m2.ut.music/r2-05": [
    "What do you recommend?"
  ],
  "en.m2.ut.music/r2-06": [
    "main character"
  ],
  "en.m2.ut.music/r2-07": [
    "me"
  ],
  "en.m2.ut.music/r2-08": [
    "boring"
  ],
  "en.m2.ut.music/r2-09": [
    [
      "Tom is as old as Ben.",
      "톰과 벤은 나이가 같다."
    ],
    [
      "Tom is not as old as Ben.",
      "벤이 나이가 더 많다."
    ],
    [
      "Tom is older than Ben.",
      "톰이 나이가 더 많다."
    ]
  ],
  "en.m2.ut.music/r2-10": [
    "Our teacher",
    "taught us",
    "a new song."
  ],
  "en.m2.ut.music/r2-11": [
    "It is too long."
  ],
  "en.m2.ut.music/r2-12": [
    "He showed his photos to me."
  ],
  "en.m2.ut.music/r2-13": [
    "책과 영화가 똑같이 재미있다."
  ],
  "en.m2.ut.music/r2-14": [
    "He cooked me ramen.",
    "He cooked ramen for me."
  ],
  "en.m2.ut.music/r2-15": [
    "The singer's voice is amazing.",
    "The lyrics are meaningful."
  ],
  "en.m2.ut.music/r2-16": [
    "in a café"
  ],
  "en.m2.ut.music/r2-17": [
    "I recommend Wizard School.",
    "It's a movie about a boy who learns magic.",
    "If you like magic, you'll love it."
  ],
  "en.m2.ut.music/r2-18": [
    "She got a ticket to her brother."
  ],
  "en.m2.ut.music/r2-19": [
    "good"
  ],
  "en.m2.ut.music/r2-20": [
    "줄거리가 너무 단순해서 추천하지 않는다."
  ],
  "en.m2.ut.music/r2-21": [
    "Space Cats"
  ],
  "en.m2.ut.music/r2-22": [
    "이 표는 저 표보다 두 배 비싸다."
  ],
  "en.m2.ut.music/r2-23": [
    "He told us a funny story.",
    "This song is not as fast as that one."
  ],
  "en.m2.ut.music/r2-24": [
    "36,000 won"
  ],
  "en.m2.ut.music/r2-25": [
    [
      "Dan",
      "guitar"
    ],
    [
      "Eve",
      "drums"
    ],
    [
      "Fred",
      "piano"
    ]
  ],
  "en.m2.ut.music/r3-01": [
    "genre"
  ],
  "en.m2.ut.music/r3-02": [
    "결말"
  ],
  "en.m2.ut.music/r3-03": [
    "big"
  ],
  "en.m2.ut.music/r3-04": [
    "for"
  ],
  "en.m2.ut.music/r3-05": [
    "Sounds great! I'll watch it."
  ],
  "en.m2.ut.music/r3-06": [
    "gave me a ticket"
  ],
  "en.m2.ut.music/r3-07": [
    "me"
  ],
  "en.m2.ut.music/r3-08": [
    "lyrics"
  ],
  "en.m2.ut.music/r3-09": [
    [
      "I love space.",
      "Watch Star Kids."
    ],
    [
      "I want to cook.",
      "Watch Cook with Kai."
    ],
    [
      "I like mysteries.",
      "Read The Silent Castle."
    ]
  ],
  "en.m2.ut.music/r3-10": [
    "This movie is",
    "as fun",
    "as the book."
  ],
  "en.m2.ut.music/r3-11": [
    "a music album"
  ],
  "en.m2.ut.music/r3-12": [
    "Can you get a drink for me?"
  ],
  "en.m2.ut.music/r3-13": [
    "첫 번째 노래"
  ],
  "en.m2.ut.music/r3-14": [
    "She sent me a message.",
    "She sent a message to me."
  ],
  "en.m2.ut.music/r3-15": [
    "You should listen to this song.",
    "I recommend this book."
  ],
  "en.m2.ut.music/r3-16": [
    "Their songs gave him hope."
  ],
  "en.m2.ut.music/r3-17": [
    "What movie do you recommend?",
    "Ocean Friends. The soundtrack is beautiful.",
    "OK, I'll check it out."
  ],
  "en.m2.ut.music/r3-18": [
    "This song is as easier as that one."
  ],
  "en.m2.ut.music/r3-19": [
    "famous"
  ],
  "en.m2.ut.music/r3-20": [
    "모험을 좋아하는 사람"
  ],
  "en.m2.ut.music/r3-21": [
    "an exciting song for running"
  ],
  "en.m2.ut.music/r3-22": [
    "될 수 있는 한 빨리 끝내."
  ],
  "en.m2.ut.music/r3-23": [
    "Dad got a new bike for me.",
    "This hall is as large as a stadium."
  ],
  "en.m2.ut.music/r3-24": [
    "9:10 p.m."
  ],
  "en.m2.ut.music/r3-25": [
    [
      "Gina",
      "Wizard School"
    ],
    [
      "Hugo",
      "Ocean Friends"
    ],
    [
      "Iris",
      "Star Kids"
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

const nodeIds = ["en.m2.music.words", "en.m2.music.asas", "en.m2.music.recommend", "en.m2.music.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m2.ut.music");
if (!ut) throw new Error("en.m2.ut.music 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 영어 7단원 Music and Movies 정답", () => {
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

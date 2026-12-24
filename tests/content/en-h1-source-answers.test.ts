import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 7단원 Check the Source (T284) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.source.words/c1": [
    "믿을 만한"
  ],
  "en.h1.source.words/c2": [
    "소문"
  ],
  "en.h1.source.words/c3": [
    "source"
  ],
  "en.h1.source.words/p1": [
    "reliable"
  ],
  "en.h1.source.words/p2": [
    [
      "exaggerate",
      "exaggeration"
    ],
    [
      "advertise",
      "advertisement"
    ],
    [
      "mislead",
      "misleading"
    ]
  ],
  "en.h1.source.words/r1": [
    "초콜릿 회사"
  ],
  "en.h1.source.words/r2": [
    "However, the post did not give any source."
  ],
  "en.h1.source.words/r3": [
    "misleading",
    "false"
  ],
  "en.h1.source.words/a1": [
    "verify"
  ],
  "en.h1.source.words/a2": [
    [
      "biased",
      "한쪽으로 치우친"
    ],
    [
      "expert",
      "전문가"
    ],
    [
      "sponsor",
      "후원하는 회사"
    ]
  ],
  "en.h1.source.words/a3": [
    "그 제목은 위험을 부풀려 말한다."
  ],
  "en.h1.source.words/a4": [
    "unreliable",
    "untrustworthy"
  ],
  "en.h1.source.words/a5": [
    "공유하기 전에 다른 뉴스 사이트에서 확인했다"
  ],
  "en.h1.source.words/d1": [
    "You won't BELIEVE this one simple trick!!!"
  ],
  "en.h1.source.words/d2": [
    "한쪽으로 치우치지 않은 보도"
  ],
  "en.h1.source.words/g1-1": [
    "fake, misleading"
  ],
  "en.h1.source.words/g1-2": [
    "verified",
    "checked",
    "confirmed"
  ],
  "en.h1.source.words/g1-3": [
    [
      "음료 회사가 낸 돈으로 한 연구",
      "sponsor"
    ],
    [
      "확인되지 않고 사람들 사이에 도는 말",
      "rumor"
    ],
    [
      "작은 일을 아주 크게 말함",
      "exaggerate"
    ]
  ],
  "en.h1.source.words/g2-1": [
    "기사에 출처와 글쓴이 이름이 없어서"
  ],
  "en.h1.source.words/g2-2": [
    "This website is reliable.",
    "His report was misleading."
  ],
  "en.h1.source.words/g2-3": [
    "Let's verify",
    "the source",
    "before sharing."
  ],
  "en.h1.source.words/g3-1": [
    "초콜릿 회사가 돈을 낸 연구였고 출처도 없어서"
  ],
  "en.h1.source.words/g3-2": [
    "rumor",
    "rumour"
  ],
  "en.h1.source.words/g3-3": [
    "Check",
    "who paid for",
    "the study."
  ],
  "en.h1.source.having/c1": [
    "Having seen"
  ],
  "en.h1.source.having/c2": [
    "뉴스를 읽고 나서 그는 엄마에게 전화했다."
  ],
  "en.h1.source.having/c3": [
    "숙제를 다 끝내고 나서 나는 잠자리에 들었다."
  ],
  "en.h1.source.having/p1": [
    "closed"
  ],
  "en.h1.source.having/p2": [
    [
      "Frankly speaking,",
      "솔직히 말하면"
    ],
    [
      "Judging from his face,",
      "그의 얼굴로 판단하건대"
    ],
    [
      "with the TV turned on",
      "텔레비전을 켜 둔 채로"
    ]
  ],
  "en.h1.source.having/r1": [
    "학교 공식 웹사이트"
  ],
  "en.h1.source.having/r2": [
    "With his phone held tightly in his hand, he messaged his friends."
  ],
  "en.h1.source.having/r3": [
    "learned",
    "learnt"
  ],
  "en.h1.source.having/a1": [
    "지갑을 잃어버린 일"
  ],
  "en.h1.source.having/a2": [
    "crossed"
  ],
  "en.h1.source.having/a3": [
    "일반적으로 말하면, 나이 든 사람들이 신문을 더 많이 읽는다."
  ],
  "en.h1.source.having/a4": [
    "Judging"
  ],
  "en.h1.source.having/a5": [
    "Having eaten",
    "lunch,",
    "we took a walk."
  ],
  "en.h1.source.having/d1": [
    "한 번 속은 적이 있어서 그녀는 모든 뉴스를 확인한다."
  ],
  "en.h1.source.having/d2": [
    "Having been"
  ],
  "en.h1.source.having/g1-1": [
    "Having checked"
  ],
  "en.h1.source.having/g1-2": [
    "Frankly",
    "Honestly"
  ],
  "en.h1.source.having/g1-3": [
    [
      "with the door locked",
      "문을 잠근 채로"
    ],
    [
      "with the rain falling",
      "비가 내리는 채로"
    ],
    [
      "with his hands raised",
      "손을 든 채로"
    ]
  ],
  "en.h1.source.having/g2-1": [
    "날짜를 확인해 보니 3년 전 영상이어서"
  ],
  "en.h1.source.having/g2-2": [
    "Having heard a strange rumor at school, Minho decided to check it himself.",
    "Having learned his lesson, he now checks the source first."
  ],
  "en.h1.source.having/g2-3": [
    "She fell asleep",
    "with the light",
    "turned on."
  ],
  "en.h1.source.having/g3-1": [
    "많은 사람이 가짜 소문을 믿는 것을 보고 교훈을 얻어서"
  ],
  "en.h1.source.having/g3-2": [
    "following"
  ],
  "en.h1.source.having/g3-3": [
    "Judging from",
    "the photo,",
    "the article is fake."
  ],
  "en.h1.source.listen/c1": [
    "유명인이 마신다고 효과가 증명되는 것은 아니어서"
  ],
  "en.h1.source.listen/c2": [
    "에너지 음료를 팔려고"
  ],
  "en.h1.source.listen/c3": [
    "evidence",
    "proof",
    "support"
  ],
  "en.h1.source.listen/p1": [
    [
      "This drink makes you smarter.",
      "주장"
    ],
    [
      "A study of 2,000 students in 2025 found ~",
      "근거"
    ],
    [
      "Check the school's official website.",
      "확인 방법"
    ]
  ],
  "en.h1.source.listen/p2": [
    "옛날 사진에 같은 상어가 똑같은 자리에 있어서"
  ],
  "en.h1.source.listen/r1": [
    "백만 번 넘게"
  ],
  "en.h1.source.listen/r2": [
    "Before sharing a video, check where it came from and whether reliable sources report the same thing."
  ],
  "en.h1.source.listen/r3": [
    "fake",
    "false"
  ],
  "en.h1.source.listen/a1": [
    "'모든 의사가 추천한다'는 말"
  ],
  "en.h1.source.listen/a2": [
    "어떤 과학자인지, 어떤 연구인지 밝히지 않아서"
  ],
  "en.h1.source.listen/a3": [
    "Buy two cans today and get one free!"
  ],
  "en.h1.source.listen/a4": [
    "exaggerates",
    "overstates"
  ],
  "en.h1.source.listen/a5": [
    "정부 공식 자료와 견주어 보았다"
  ],
  "en.h1.source.listen/d1": [
    "새 탭에서 그 사이트에 대한 다른 정보를 찾아본다"
  ],
  "en.h1.source.listen/d2": [
    "sponsored content"
  ],
  "en.h1.source.listen/g1-1": [
    "여러 믿을 만한 언론이 같은 내용을 공식 자료와 함께 보도할 때"
  ],
  "en.h1.source.listen/g1-2": [
    "famous",
    "popular",
    "well-known"
  ],
  "en.h1.source.listen/g1-3": [
    [
      "유명인이 쓴다고 말함",
      "그래서 효과가 있다는 근거가 있나?"
    ],
    [
      "'과학자들이 말한다'",
      "어떤 과학자, 어떤 연구인가?"
    ],
    [
      "'열 명 중 아홉 명'",
      "누구에게, 몇 명에게 물었나?"
    ]
  ],
  "en.h1.source.listen/g2-1": [
    "다른 어떤 언론도 그 소식을 보도하지 않아서"
  ],
  "en.h1.source.listen/g2-2": [
    "Try PowerUp, the energy drink that nine out of ten users love!",
    "Scientists say it gives you energy for 24 hours."
  ],
  "en.h1.source.listen/g2-3": [
    "누가 말했는지 확인한다.",
    "주장과 근거를 나눈다.",
    "다른 믿을 만한 출처에서 확인한다."
  ],
  "en.h1.source.listen/g3-1": [
    "영상을 공유하기 전에 출처와 다른 보도를 확인하는 습관"
  ],
  "en.h1.source.listen/g3-2": [
    "The ad doesn't say",
    "which scientists",
    "did the study."
  ],
  "en.h1.source.listen/g3-3": [
    "flooded"
  ],
  "en.h1.source.listen/g4-1": [
    "18명"
  ],
  "en.h1.source.listen/g4-2": [
    "4일째"
  ],
  "en.h1.source.listen/g4-3": [
    [
      "Post A",
      "unverified"
    ],
    [
      "Post B",
      "false"
    ],
    [
      "Post C",
      "true"
    ]
  ],
  "en.h1.source.theme/c1": [
    "인공 지능(AI)"
  ],
  "en.h1.source.theme/c2": [
    "news",
    "information",
    "stories"
  ],
  "en.h1.source.theme/p1": [
    [
      "spread",
      "퍼뜨리다"
    ],
    [
      "trusted",
      "믿을 수 있는"
    ],
    [
      "label",
      "표시를 붙이다"
    ]
  ],
  "en.h1.source.theme/p2": [
    "단서를 배우고 나면 우리는 스스로를 지킬 수 있다."
  ],
  "en.h1.source.theme/r1": [
    "전문가도 가끔 속기 때문에"
  ],
  "en.h1.source.theme/r2": [
    "Having learned the signs, we can protect ourselves and our friends."
  ],
  "en.h1.ut.source/r1-01": [
    "출처"
  ],
  "en.h1.ut.source/r1-02": [
    "한쪽으로 치우친"
  ],
  "en.h1.ut.source/r1-03": [
    "exaggerate"
  ],
  "en.h1.ut.source/r1-04": [
    "advertisement",
    "ad",
    "advert",
    "commercial"
  ],
  "en.h1.ut.source/r1-05": [
    "Having read"
  ],
  "en.h1.ut.source/r1-06": [
    "frankly speaking"
  ],
  "en.h1.ut.source/r1-07": [
    "folded"
  ],
  "en.h1.ut.source/r1-08": [
    "unreliable",
    "untrustworthy"
  ],
  "en.h1.ut.source/r1-09": [
    [
      "claim",
      "주장"
    ],
    [
      "verify",
      "사실인지 확인하다"
    ],
    [
      "sponsor",
      "후원하는 회사"
    ]
  ],
  "en.h1.ut.source/r1-10": [
    "Having checked",
    "the news,",
    "I shared it."
  ],
  "en.h1.ut.source/r1-11": [
    "Judging from the photo, the story is true."
  ],
  "en.h1.ut.source/r1-12": [
    "She talked with her voice shaking."
  ],
  "en.h1.ut.source/r1-13": [
    "misleading"
  ],
  "en.h1.ut.source/r1-14": [
    "verify",
    "check",
    "confirm"
  ],
  "en.h1.ut.source/r1-15": [
    "Having finished lunch, we went outside.",
    "He read with the radio playing."
  ],
  "en.h1.ut.source/r1-16": [
    "그 연구는 초콜릿 회사가 돈을 낸 것이었다"
  ],
  "en.h1.ut.source/r1-17": [
    "'세계에서 가장 좋은 운동화'라는 말"
  ],
  "en.h1.ut.source/r1-18": [
    "Ask who is speaking.",
    "Find the claim and the evidence.",
    "Check other reliable sources."
  ],
  "en.h1.ut.source/r1-19": [
    "분사구문의 주어와 주절의 주어가 달라서 Because I had lost my phone으로 고친다."
  ],
  "en.h1.ut.source/r1-20": [
    "학교가 일주일 동안 문을 닫는다는 것"
  ],
  "en.h1.ut.source/r1-21": [
    "18,000번"
  ],
  "en.h1.ut.source/r1-22": [
    "광고를 만든 회사가 연구에도 돈을 냈기 때문에"
  ],
  "en.h1.ut.source/r1-23": [
    "Having compared it with an older photo, they found the same shark in exactly the same position.",
    "The city's official website also says no sharks were seen in the area."
  ],
  "en.h1.ut.source/r1-24": [
    "80명"
  ],
  "en.h1.ut.source/r1-25": [
    [
      "Ana",
      "official website"
    ],
    [
      "Ben",
      "news site"
    ],
    [
      "Cal",
      "library"
    ]
  ],
  "en.h1.ut.source/r2-01": [
    "가짜의"
  ],
  "en.h1.ut.source/r2-02": [
    "전문가"
  ],
  "en.h1.ut.source/r2-03": [
    "verify"
  ],
  "en.h1.ut.source/r2-04": [
    "rumor",
    "rumour",
    "gossip"
  ],
  "en.h1.ut.source/r2-05": [
    "Having watched"
  ],
  "en.h1.ut.source/r2-06": [
    "judging from"
  ],
  "en.h1.ut.source/r2-07": [
    "turned on"
  ],
  "en.h1.ut.source/r2-08": [
    "exaggerates",
    "overstates"
  ],
  "en.h1.ut.source/r2-09": [
    [
      "reliable",
      "믿을 만한"
    ],
    [
      "advertisement",
      "광고"
    ],
    [
      "biased",
      "한쪽으로 치우친"
    ]
  ],
  "en.h1.ut.source/r2-10": [
    "He listened to music",
    "with his eyes",
    "closed."
  ],
  "en.h1.ut.source/r2-11": [
    "Having been warned, she didn't click the link."
  ],
  "en.h1.ut.source/r2-12": [
    "Generally speaking, ads try to sell things."
  ],
  "en.h1.ut.source/r2-13": [
    "sponsor"
  ],
  "en.h1.ut.source/r2-14": [
    "misleading",
    "false"
  ],
  "en.h1.ut.source/r2-15": [
    "A 2025 survey of 3,000 teens found this.",
    "The city's official data show the same result."
  ],
  "en.h1.ut.source/r2-16": [
    "그 지역에서 상어를 본 적이 없다"
  ],
  "en.h1.ut.source/r2-17": [
    "원래 연구 논문을 직접 찾아 읽었다"
  ],
  "en.h1.ut.source/r2-18": [
    "A shark video was shared a million times.",
    "Experts say it is fake.",
    "Before sharing, check the source."
  ],
  "en.h1.ut.source/r2-19": [
    "crossing을 crossed로 고친다."
  ],
  "en.h1.ut.source/r2-20": [
    "두 캔을 사면 한 캔"
  ],
  "en.h1.ut.source/r2-21": [
    "12,000원"
  ],
  "en.h1.ut.source/r2-22": [
    "그림자 방향이 서로 달라서"
  ],
  "en.h1.ut.source/r2-23": [
    "Judging from the school's official website, it was not true.",
    "\"Frankly speaking, I was surprised that so many people believed it,\" he said."
  ],
  "en.h1.ut.source/r2-24": [
    "10개"
  ],
  "en.h1.ut.source/r2-25": [
    [
      "Ad X",
      "celebrity"
    ],
    [
      "Ad Y",
      "vague expert"
    ],
    [
      "Ad Z",
      "unclear numbers"
    ]
  ],
  "en.h1.ut.source/r3-01": [
    "주장"
  ],
  "en.h1.ut.source/r3-02": [
    "오해하게 만드는"
  ],
  "en.h1.ut.source/r3-03": [
    "reliable"
  ],
  "en.h1.ut.source/r3-04": [
    "expert",
    "specialist"
  ],
  "en.h1.ut.source/r3-05": [
    "Having learned"
  ],
  "en.h1.ut.source/r3-06": [
    "generally speaking"
  ],
  "en.h1.ut.source/r3-07": [
    "running"
  ],
  "en.h1.ut.source/r3-08": [
    "sponsored",
    "funded"
  ],
  "en.h1.ut.source/r3-09": [
    [
      "rumor",
      "소문"
    ],
    [
      "fake",
      "가짜의"
    ],
    [
      "expert",
      "전문가"
    ]
  ],
  "en.h1.ut.source/r3-10": [
    "Judging from",
    "the photo,",
    "the video is old."
  ],
  "en.h1.ut.source/r3-11": [
    "She sat quietly with her hands folded."
  ],
  "en.h1.ut.source/r3-12": [
    "Having seen the ad many times, I remembered the song."
  ],
  "en.h1.ut.source/r3-13": [
    "reliable"
  ],
  "en.h1.ut.source/r3-14": [
    "fake",
    "false",
    "untrue"
  ],
  "en.h1.ut.source/r3-15": [
    "Experts say it works!",
    "Nine out of ten people agree!"
  ],
  "en.h1.ut.source/r3-16": [
    "누가 만들고 누가 돈을 냈는지 확인하기"
  ],
  "en.h1.ut.source/r3-17": [
    "그 사진은 다른 나라에서 찍은 옛날 사진이다"
  ],
  "en.h1.ut.source/r3-18": [
    "Minho heard a strange rumor.",
    "He checked the official website.",
    "Now he checks the source first."
  ],
  "en.h1.ut.source/r3-19": [
    "분사구문의 주어가 맞지 않아서 Having finished the report, I sent it to the teacher.로 고친다."
  ],
  "en.h1.ut.source/r3-20": [
    "옛날 사진"
  ],
  "en.h1.ut.source/r3-21": [
    "56,000원"
  ],
  "en.h1.ut.source/r3-22": [
    "믿을 만한 사이트 두 곳 이상에서 확인하기"
  ],
  "en.h1.ut.source/r3-23": [
    "Famous soccer player Leo Kim drinks it every day."
  ],
  "en.h1.ut.source/r3-24": [
    "8개"
  ],
  "en.h1.ut.source/r3-25": [
    [
      "Dora",
      "photos"
    ],
    [
      "Ethan",
      "data"
    ],
    [
      "Fay",
      "experts"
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

const nodeIds = ["en.h1.source.words", "en.h1.source.having", "en.h1.source.listen", "en.h1.source.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.source");
if (!ut) throw new Error("en.h1.ut.source 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 7단원 Check the Source (T284) 정답", () => {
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

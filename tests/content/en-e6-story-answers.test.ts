import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 영어 7단원 Once Upon a Time (T216) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e6.story.irregular/c1": [
    "보았다"
  ],
  "en.e6.story.irregular/c2": [
    "went"
  ],
  "en.e6.story.irregular/c3": [
    "ate"
  ],
  "en.e6.story.irregular/p1": [
    [
      "come",
      "came"
    ],
    [
      "find",
      "found"
    ]
  ],
  "en.e6.story.irregular/p2": [
    "ran"
  ],
  "en.e6.story.irregular/r1": [
    "강"
  ],
  "en.e6.story.irregular/r2": [
    "He saw a big fish in the water."
  ],
  "en.e6.story.irregular/r3": [
    "said"
  ],
  "en.e6.story.irregular/a1": [
    "made"
  ],
  "en.e6.story.irregular/a2": [
    [
      "went",
      "갔다"
    ],
    [
      "ate",
      "먹었다"
    ],
    [
      "found",
      "찾았다"
    ]
  ],
  "en.e6.story.irregular/a3": [
    "We had lunch at noon."
  ],
  "en.e6.story.irregular/a4": [
    "saw"
  ],
  "en.e6.story.irregular/a5": [
    "그는 학교에 뛰어갔어."
  ],
  "en.e6.story.irregular/d1": [
    "gave"
  ],
  "en.e6.story.irregular/d2": [
    "사과가 나무에서 떨어졌어."
  ],
  "en.e6.story.irregular/g1-1": [
    "come – came"
  ],
  "en.e6.story.irregular/g1-2": [
    "made"
  ],
  "en.e6.story.irregular/g1-3": [
    [
      "think",
      "thought"
    ],
    [
      "take",
      "took"
    ],
    [
      "give",
      "gave"
    ]
  ],
  "en.e6.story.irregular/g2-1": [
    "ran"
  ],
  "en.e6.story.irregular/g2-2": [
    "She went home.",
    "They saw a rainbow."
  ],
  "en.e6.story.irregular/g2-3": [
    "A little rabbit lived in a forest.",
    "He went to the river.",
    "He saw a big fish.",
    "The fish came up and smiled."
  ],
  "en.e6.story.irregular/g3-1": [
    "found"
  ],
  "en.e6.story.irregular/g3-2": [
    "went"
  ],
  "en.e6.story.irregular/g3-3": [
    "Once upon a time,",
    "there",
    "lived a king."
  ],
  "en.e6.story.first/c1": [
    "Finally"
  ],
  "en.e6.story.first/c2": [
    "손 씻기"
  ],
  "en.e6.story.first/c3": [
    "First"
  ],
  "en.e6.story.first/p1": [
    "First",
    "Then",
    "Finally"
  ],
  "en.e6.story.first/p2": [
    "Then I added ham."
  ],
  "en.e6.story.first/r1": [
    "두 번째 (Then)"
  ],
  "en.e6.story.first/r2": [
    "엄마에게 샌드위치를 드렸다."
  ],
  "en.e6.story.first/r3": [
    "Finally, I gave it to my mom. She said, \"It's delicious!\""
  ],
  "en.e6.story.first/a1": [
    "이 닦기"
  ],
  "en.e6.story.first/a2": [
    "Finally",
    "Lastly"
  ],
  "en.e6.story.first/a3": [
    "반으로 자르기"
  ],
  "en.e6.story.first/a4": [
    "Then",
    "I did",
    "my homework."
  ],
  "en.e6.story.first/a5": [
    "Finally, we went home."
  ],
  "en.e6.story.first/d1": [
    "갑자기"
  ],
  "en.e6.story.first/d2": [
    "결국 그들은 친구가 되었어."
  ],
  "en.e6.story.first/g1-1": [
    "First, I opened the box. Then I found a toy."
  ],
  "en.e6.story.first/g1-2": [
    "Then",
    "Next"
  ],
  "en.e6.story.first/g1-3": [
    [
      "First",
      "먼저"
    ],
    [
      "Next",
      "그다음에"
    ],
    [
      "Finally",
      "마지막으로"
    ]
  ],
  "en.e6.story.first/g2-1": [
    "버스 타기 → 박물관 구경 → 점심 먹기"
  ],
  "en.e6.story.first/g2-2": [
    "First, I made tea.",
    "Next, I washed the cup."
  ],
  "en.e6.story.first/g2-3": [
    "First, I boiled water.",
    "Then I put the noodles in.",
    "Finally, I ate them."
  ],
  "en.e6.story.first/g3-1": [
    "Finally, a flower came out."
  ],
  "en.e6.story.first/g3-2": [
    "Next",
    "Then"
  ],
  "en.e6.story.first/g3-3": [
    "Finally,",
    "we",
    "came home."
  ],
  "en.e6.story.read/c1": [
    "A few days later"
  ],
  "en.e6.story.read/c2": [
    "생쥐"
  ],
  "en.e6.story.read/c3": [
    "net"
  ],
  "en.e6.story.read/p1": [
    "The mouse heard the lion and came. She cut the net with her teeth."
  ],
  "en.e6.story.read/p2": [
    "생쥐가 코 위로 달려서"
  ],
  "en.e6.story.read/r1": [
    "사냥꾼들이 사자를 그물로 잡았다."
  ],
  "en.e6.story.read/r2": [
    "The lion caught the mouse. \"Please let me go,\" said the mouse. \"Someday I will help you.\""
  ],
  "en.e6.story.read/r3": [
    "laughed"
  ],
  "en.e6.story.read/a1": [
    "A mouse ran over the lion's nose.",
    "The lion caught the mouse.",
    "Hunters caught the lion.",
    "The mouse cut the net."
  ],
  "en.e6.story.read/a2": [
    "거북이 경주에서 이겼다."
  ],
  "en.e6.story.read/a3": [
    "생쥐를 놓아주었다."
  ],
  "en.e6.story.read/a4": [
    [
      "처음",
      "a lion sleeping under a tree"
    ],
    [
      "가운데",
      "hunters caught the lion"
    ],
    [
      "끝",
      "the lion was free"
    ]
  ],
  "en.e6.story.read/a5": [
    "사냥꾼의 발을 물었다."
  ],
  "en.e6.story.read/d1": [
    "작은 친구도 큰 도움이 될 수 있다."
  ],
  "en.e6.story.read/d2": [
    "교훈"
  ],
  "en.e6.story.read/g1-1": [
    "웃었다."
  ],
  "en.e6.story.read/g1-2": [
    "teeth"
  ],
  "en.e6.story.read/g1-3": [
    [
      "Once upon a time",
      "a lion was sleeping"
    ],
    [
      "A few days later",
      "hunters caught the lion"
    ],
    [
      "Finally",
      "the lion was free"
    ]
  ],
  "en.e6.story.read/g2-1": [
    "까마귀가 물병을 찾음 → 돌을 넣음 → 물을 마심"
  ],
  "en.e6.story.read/g2-2": [
    "The mouse caught the lion.",
    "The lion cut the net."
  ],
  "en.e6.story.read/g2-3": [
    "A few",
    "days later,",
    "hunters came."
  ],
  "en.e6.story.read/g3-1": [
    "사자가 자기를 놓아준 일을 기억하고 약속을 지키려고"
  ],
  "en.e6.story.read/g3-2": [
    "heard"
  ],
  "en.e6.story.read/g3-3": [
    "Finally,",
    "the lion",
    "was free."
  ],
  "en.e6.story.read/g4-1": [
    "\"Someday I will help you.\" → The mouse cut the net."
  ],
  "en.e6.story.read/g4-2": [
    "First, the crow drank the water.",
    "Finally, the crow found a pitcher."
  ],
  "en.e6.story.read/g4-3": [
    [
      "ant",
      "bit a hunter"
    ],
    [
      "dove",
      "dropped a leaf"
    ],
    [
      "frog",
      "swam to the shore"
    ]
  ],
  "en.e6.story.theme/c1": [
    "큰 폭풍이 와서"
  ],
  "en.e6.story.theme/c2": [
    "ropes"
  ],
  "en.e6.story.theme/p1": [
    [
      "storm",
      "폭풍"
    ],
    [
      "tiny",
      "아주 작은"
    ],
    [
      "fell asleep",
      "잠들었다"
    ]
  ],
  "en.e6.story.theme/p2": [
    "작은 사람들은 키가 걸리버의 손가락만 했다."
  ],
  "en.e6.story.theme/r1": [
    "빨리 집에 돌아가겠다."
  ],
  "en.e6.story.theme/r2": [
    "I can build big things for them."
  ],
  "en.e6.ut.story/r1-01": [
    "갔다"
  ],
  "en.e6.ut.story/r1-02": [
    "eat"
  ],
  "en.e6.ut.story/r1-03": [
    "saw"
  ],
  "en.e6.ut.story/r1-04": [
    "came"
  ],
  "en.e6.ut.story/r1-05": [
    "First"
  ],
  "en.e6.ut.story/r1-06": [
    "영화 보기"
  ],
  "en.e6.ut.story/r1-07": [
    "saw"
  ],
  "en.e6.ut.story/r1-08": [
    "Then",
    "Next"
  ],
  "en.e6.ut.story/r1-09": [
    [
      "go",
      "went"
    ],
    [
      "have",
      "had"
    ],
    [
      "make",
      "made"
    ]
  ],
  "en.e6.ut.story/r1-10": [
    "First,",
    "I washed",
    "my hands."
  ],
  "en.e6.ut.story/r1-11": [
    "공원 가기"
  ],
  "en.e6.ut.story/r1-12": [
    "He found a coin."
  ],
  "en.e6.ut.story/r1-13": [
    "said"
  ],
  "en.e6.ut.story/r1-14": [
    "ran"
  ],
  "en.e6.ut.story/r1-15": [
    "I ate an apple.",
    "We saw a bird."
  ],
  "en.e6.ut.story/r1-16": [
    "나무 아래서 자고 있었다."
  ],
  "en.e6.ut.story/r1-17": [
    "공주가 왕자와 춤을 추었다."
  ],
  "en.e6.ut.story/r1-18": [
    "First, I put cheese on the bread.",
    "Then I added ham.",
    "Finally, I gave it to my mom."
  ],
  "en.e6.ut.story/r1-19": [
    "First, I goed to the store."
  ],
  "en.e6.ut.story/r1-20": [
    "사냥꾼들"
  ],
  "en.e6.ut.story/r1-21": [
    "4일"
  ],
  "en.e6.ut.story/r1-22": [
    "씨앗 심기 → 물 주기 → 꽃 피기"
  ],
  "en.e6.ut.story/r1-23": [
    "The mouse woke the lion up.",
    "The lion let the mouse go."
  ],
  "en.e6.ut.story/r1-24": [
    "1개"
  ],
  "en.e6.ut.story/r1-25": [
    [
      "bear",
      "honey"
    ],
    [
      "rabbit",
      "carrots"
    ],
    [
      "cat",
      "fish"
    ]
  ],
  "en.e6.ut.story/r2-01": [
    "먹었다"
  ],
  "en.e6.ut.story/r2-02": [
    "make"
  ],
  "en.e6.ut.story/r2-03": [
    "found"
  ],
  "en.e6.ut.story/r2-04": [
    "had"
  ],
  "en.e6.ut.story/r2-05": [
    "Finally"
  ],
  "en.e6.ut.story/r2-06": [
    "옷 입기"
  ],
  "en.e6.ut.story/r2-07": [
    "ate"
  ],
  "en.e6.ut.story/r2-08": [
    "Finally",
    "Lastly"
  ],
  "en.e6.ut.story/r2-09": [
    [
      "saw",
      "보았다"
    ],
    [
      "ran",
      "달렸다"
    ],
    [
      "said",
      "말했다"
    ]
  ],
  "en.e6.ut.story/r2-10": [
    "Then",
    "we",
    "took a train."
  ],
  "en.e6.ut.story/r2-11": [
    "사진 찍기"
  ],
  "en.e6.ut.story/r2-12": [
    "They came home late."
  ],
  "en.e6.ut.story/r2-13": [
    "found"
  ],
  "en.e6.ut.story/r2-14": [
    "said"
  ],
  "en.e6.ut.story/r2-15": [
    "First, I ate. Then I slept.",
    "First, I read. Finally, I slept."
  ],
  "en.e6.ut.story/r2-16": [
    "이빨"
  ],
  "en.e6.ut.story/r2-17": [
    "곰이 꿀을 찾았다."
  ],
  "en.e6.ut.story/r2-18": [
    "The lion was sleeping.",
    "The lion let the mouse go.",
    "The mouse cut the net."
  ],
  "en.e6.ut.story/r2-19": [
    "eated를 ate로 고친다."
  ],
  "en.e6.ut.story/r2-20": [
    "세 번째 (Next)"
  ],
  "en.e6.ut.story/r2-21": [
    "25배"
  ],
  "en.e6.ut.story/r2-22": [
    "개구리가 왕자로 바뀌었다."
  ],
  "en.e6.ut.story/r2-23": [
    "Once upon a time, a big lion was sleeping under a tree.",
    "A few days later, hunters caught the lion in a net.",
    "Finally, the lion was free. \"Thank you, little friend,\" he said."
  ],
  "en.e6.ut.story/r2-24": [
    "Next, we put cream on it."
  ],
  "en.e6.ut.story/r2-25": [
    [
      "Ana",
      "sea"
    ],
    [
      "Bo",
      "museum"
    ],
    [
      "Cy",
      "mountain"
    ]
  ],
  "en.e6.ut.story/r3-01": [
    "만들었다"
  ],
  "en.e6.ut.story/r3-02": [
    "come"
  ],
  "en.e6.ut.story/r3-03": [
    "said"
  ],
  "en.e6.ut.story/r3-04": [
    "went"
  ],
  "en.e6.ut.story/r3-05": [
    "Then"
  ],
  "en.e6.ut.story/r3-06": [
    "그림 그리기"
  ],
  "en.e6.ut.story/r3-07": [
    "went"
  ],
  "en.e6.ut.story/r3-08": [
    "First"
  ],
  "en.e6.ut.story/r3-09": [
    [
      "First",
      "1"
    ],
    [
      "Then",
      "2"
    ],
    [
      "Finally",
      "3"
    ]
  ],
  "en.e6.ut.story/r3-10": [
    "Finally,",
    "he",
    "got a prize."
  ],
  "en.e6.ut.story/r3-11": [
    "표 사기"
  ],
  "en.e6.ut.story/r3-12": [
    "We had a good time."
  ],
  "en.e6.ut.story/r3-13": [
    "came"
  ],
  "en.e6.ut.story/r3-14": [
    "found"
  ],
  "en.e6.ut.story/r3-15": [
    "He runned home.",
    "They maked a cake."
  ],
  "en.e6.ut.story/r3-16": [
    "고마워, 작은 친구야."
  ],
  "en.e6.ut.story/r3-17": [
    "소년이 숲에서 길을 잃었다."
  ],
  "en.e6.ut.story/r3-18": [
    "First, the crow found a pitcher.",
    "Then the crow put stones in it.",
    "Finally, the crow drank the water."
  ],
  "en.e6.ut.story/r3-19": [
    "Then I clean my room."
  ],
  "en.e6.ut.story/r3-20": [
    "뒤"
  ],
  "en.e6.ut.story/r3-21": [
    "5분"
  ],
  "en.e6.ut.story/r3-22": [
    "비가 옴 → 우산을 폈음 → 집에 걸어옴"
  ],
  "en.e6.ut.story/r3-23": [
    "The mouse was sleeping under a tree.",
    "The lion helped the mouse in the end."
  ],
  "en.e6.ut.story/r3-24": [
    "폭풍 → 배가 부서짐 → 헤엄쳐 섬에 감"
  ],
  "en.e6.ut.story/r3-25": [
    [
      "Dan",
      "homework"
    ],
    [
      "Eva",
      "read"
    ],
    [
      "Fin",
      "eat"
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

const nodeIds = ["en.e6.story.irregular", "en.e6.story.first", "en.e6.story.read", "en.e6.story.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e6.ut.story");
if (!ut) throw new Error("en.e6.ut.story 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 영어 7단원 Once Upon a Time (T216) 정답", () => {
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

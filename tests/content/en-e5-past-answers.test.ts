import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 6단원 What Did You Do? (T207) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 일기 고쳐 쓰기 문제는 대문자·문장부호 규칙으로, 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.past.verbs/c1": [
    "played"
  ],
  "en.e5.past.verbs/c2": [
    "청소했다"
  ],
  "en.e5.past.verbs/c3": [
    "helped"
  ],
  "en.e5.past.verbs/p1": [
    [
      "like",
      "liked"
    ],
    [
      "study",
      "studied"
    ]
  ],
  "en.e5.past.verbs/p2": [
    "cried"
  ],
  "en.e5.past.verbs/r1": [
    "아빠와 배드민턴을 쳤다."
  ],
  "en.e5.past.verbs/r2": [
    "In the evening, I watched a movie."
  ],
  "en.e5.past.verbs/r3": [
    "cleaned"
  ],
  "en.e5.past.verbs/a1": [
    "visited"
  ],
  "en.e5.past.verbs/a2": [
    [
      "helped",
      "[t]"
    ],
    [
      "played",
      "[d]"
    ],
    [
      "wanted",
      "[id]"
    ]
  ],
  "en.e5.past.verbs/a3": [
    "I watched TV yesterday."
  ],
  "en.e5.past.verbs/a4": [
    "danced"
  ],
  "en.e5.past.verbs/a5": [
    "walked"
  ],
  "en.e5.past.verbs/d1": [
    "stopped"
  ],
  "en.e5.past.verbs/d2": [
    "go"
  ],
  "en.e5.past.verbs/g1-1": [
    "studied"
  ],
  "en.e5.past.verbs/g1-2": [
    "opened"
  ],
  "en.e5.past.verbs/g1-3": [
    [
      "enjoy",
      "enjoyed"
    ],
    [
      "carry",
      "carried"
    ],
    [
      "move",
      "moved"
    ]
  ],
  "en.e5.past.verbs/g2-1": [
    "needed"
  ],
  "en.e5.past.verbs/g2-2": [
    "I washed the dishes.",
    "We visited the museum last weekend."
  ],
  "en.e5.past.verbs/g2-3": [
    "In the morning, I walked my dog.",
    "In the afternoon, I played the piano.",
    "In the evening, I studied English."
  ],
  "en.e5.past.verbs/g3-1": [
    "Yesterday I clean my room."
  ],
  "en.e5.past.verbs/g3-2": [
    "played"
  ],
  "en.e5.past.verbs/g3-3": [
    "I",
    "visited",
    "my grandma",
    "last weekend."
  ],
  "en.e5.past.did/c1": [
    "I played basketball."
  ],
  "en.e5.past.did/c2": [
    "Yes, I did."
  ],
  "en.e5.past.did/c3": [
    "didn't",
    "did not"
  ],
  "en.e5.past.did/p1": [
    "Did you watch the game?"
  ],
  "en.e5.past.did/p2": [
    [
      "Did you help your mom?",
      "Yes, I did."
    ],
    [
      "What did you do?",
      "I helped my mom."
    ]
  ],
  "en.e5.past.did/r1": [
    "부산의 삼촌 댁"
  ],
  "en.e5.past.did/r2": [
    "No, I didn't."
  ],
  "en.e5.past.did/r3": [
    "Mina: I stayed home and baked cookies."
  ],
  "en.e5.past.did/a1": [
    "공원에서 자전거를 탔다"
  ],
  "en.e5.past.did/a2": [
    "did"
  ],
  "en.e5.past.did/a3": [
    "I saw a big elephant."
  ],
  "en.e5.past.did/a4": [
    "Did",
    "you",
    "help",
    "your grandma",
    "yesterday?"
  ],
  "en.e5.past.did/a5": [
    "I stayed home."
  ],
  "en.e5.past.did/d1": [
    "Did he call you?"
  ],
  "en.e5.past.did/d2": [
    "No, they didn't."
  ],
  "en.e5.past.did/g1-1": [
    "Yes, I did. It was fun."
  ],
  "en.e5.past.did/g1-2": [
    "did"
  ],
  "en.e5.past.did/g1-3": [
    [
      "Did you go out?",
      "No, I didn't. I stayed home."
    ],
    [
      "What did you watch?",
      "I watched a cartoon."
    ],
    [
      "Did you like it?",
      "Yes, I did. It was funny."
    ]
  ],
  "en.e5.past.did/g2-1": [
    "영화 보기"
  ],
  "en.e5.past.did/g2-2": [
    "Did you visit Seoul?",
    "I visited Seoul last year."
  ],
  "en.e5.past.did/g2-3": [
    "A: What did you do on Sunday?",
    "B: I went to the zoo.",
    "A: Did you see the pandas?",
    "B: Yes, I did. I liked the pandas."
  ],
  "en.e5.past.did/g3-1": [
    "Did she finish her homework?"
  ],
  "en.e5.past.did/g3-2": [
    "do"
  ],
  "en.e5.past.did/g3-3": [
    "No,",
    "I didn't.",
    "I stayed home."
  ],
  "en.e5.past.diary/c1": [
    "날짜"
  ],
  "en.e5.past.diary/c2": [
    "I visited Jeju."
  ],
  "en.e5.past.diary/c3": [
    "gyeongbokgung"
  ],
  "en.e5.past.diary/p1": [
    "we played soccer.",
    "My dad and i cooked dinner."
  ],
  "en.e5.past.diary/p2": [
    "Did you go to the park?"
  ],
  "en.e5.past.diary/r1": [
    "수문장 의식을 보았다."
  ],
  "en.e5.past.diary/r2": [
    "It was really cool!",
    "I was tired, but I was happy."
  ],
  "en.e5.past.diary/r3": [
    "ate"
  ],
  "en.e5.past.diary/a1": [
    "Saturday, May 10th",
    "Today I visited Gyeongbokgung with my family.",
    "At noon, we watched the guard ceremony.",
    "I was tired, but I was happy."
  ],
  "en.e5.past.diary/a2": [
    "I helped my mom."
  ],
  "en.e5.past.diary/a3": [
    "We visited Busan last summer."
  ],
  "en.e5.past.diary/a4": [
    "It was exciting!"
  ],
  "en.e5.past.diary/a5": [
    [
      "What did you eat",
      "?"
    ],
    [
      "It was so fun",
      "!"
    ],
    [
      "I cleaned my room",
      "."
    ]
  ],
  "en.e5.past.diary/d1": [
    "First, I washed my face.",
    "Then I ate breakfast.",
    "Finally, I went to bed."
  ],
  "en.e5.past.diary/d2": [
    "Finally"
  ],
  "en.e5.past.diary/g1-1": [
    "Mina and I visited Jeju in July."
  ],
  "en.e5.past.diary/g1-2": [
    "Did you like the cake?"
  ],
  "en.e5.past.diary/g1-3": [
    [
      "날짜",
      "Sunday, March 3rd"
    ],
    [
      "한 일",
      "I planted flowers with my sister."
    ],
    [
      "느낌",
      "It was a happy day."
    ]
  ],
  "en.e5.past.diary/g2-1": [
    "할머니와 쿠키를 구웠고 기뻤다."
  ],
  "en.e5.past.diary/g2-2": [
    "i got a new robot from my dad.",
    "We ate lunch at a restaurant"
  ],
  "en.e5.past.diary/g2-3": [
    "It",
    "was",
    "really",
    "fun!"
  ],
  "en.e5.past.diary/g3-1": [
    "I play games every day."
  ],
  "en.e5.past.diary/g3-2": [
    "was"
  ],
  "en.e5.past.diary/g3-3": [
    "Today",
    "I visited",
    "the museum",
    "with my family."
  ],
  "en.e5.past.diary/g4-1": [
    "궁궐 걷기 → 수문장 의식 보기 → 비빔밥 먹기"
  ],
  "en.e5.past.diary/g4-2": [
    "we watched a robot show.",
    "Did you know robots can dance."
  ],
  "en.e5.past.diary/g4-3": [
    [
      "Ella",
      "visited her aunt"
    ],
    [
      "Tom",
      "baked bread"
    ],
    [
      "Kai",
      "played tennis"
    ]
  ],
  "en.e5.past.theme/c1": [
    "날마다 먹이를 집으로 날랐다."
  ],
  "en.e5.past.theme/c2": [
    "danced"
  ],
  "en.e5.past.theme/p1": [
    [
      "worked hard",
      "열심히 일했다"
    ],
    [
      "knocked on the door",
      "문을 두드렸다"
    ],
    [
      "long ago",
      "옛날에"
    ]
  ],
  "en.e5.past.theme/p2": [
    "배고픈"
  ],
  "en.e5.past.theme/r1": [
    "개미가 먹이를 주지 말아야 한다."
  ],
  "en.e5.past.theme/r2": [
    "Friends help each other in hard times."
  ],
  "en.e5.ut.past/r1-01": [
    "watched"
  ],
  "en.e5.ut.past/r1-02": [
    "방문했다"
  ],
  "en.e5.ut.past/r1-03": [
    "played"
  ],
  "en.e5.ut.past/r1-04": [
    "walked"
  ],
  "en.e5.ut.past/r1-05": [
    "Yes, I did."
  ],
  "en.e5.ut.past/r1-06": [
    "I played soccer."
  ],
  "en.e5.ut.past/r1-07": [
    "I cleaned my room yesterday."
  ],
  "en.e5.ut.past/r1-08": [
    "didn't",
    "did not"
  ],
  "en.e5.ut.past/r1-09": [
    [
      "study",
      "studied"
    ],
    [
      "like",
      "liked"
    ],
    [
      "jump",
      "jumped"
    ]
  ],
  "en.e5.ut.past/r1-10": [
    "Did",
    "you",
    "watch",
    "TV?"
  ],
  "en.e5.ut.past/r1-11": [
    "할머니 댁 방문"
  ],
  "en.e5.ut.past/r1-12": [
    "Did you help your dad?"
  ],
  "en.e5.ut.past/r1-13": [
    "wanted"
  ],
  "en.e5.ut.past/r1-14": [
    "do"
  ],
  "en.e5.ut.past/r1-15": [
    "I visited Jeju.",
    "We watched a movie."
  ],
  "en.e5.ut.past/r1-16": [
    "비빔밥"
  ],
  "en.e5.ut.past/r1-17": [
    "공원에 가지 않고 집에서 책을 읽었다."
  ],
  "en.e5.ut.past/r1-18": [
    "Sunday, July 7th",
    "Today I swam in the pool with my cousin.",
    "It was a fun day!"
  ],
  "en.e5.ut.past/r1-19": [
    "Did you visited the museum?"
  ],
  "en.e5.ut.past/r1-20": [
    "walked"
  ],
  "en.e5.ut.past/r1-21": [
    "He read five books."
  ],
  "en.e5.ut.past/r1-22": [
    "방 청소 → 숙제 → 피아노"
  ],
  "en.e5.ut.past/r1-23": [
    "Today i played tennis.",
    "Did you play tennis"
  ],
  "en.e5.ut.past/r1-24": [
    "2개"
  ],
  "en.e5.ut.past/r1-25": [
    [
      "Amy",
      "played the piano"
    ],
    [
      "Jin",
      "washed the car"
    ],
    [
      "Ben",
      "watched TV"
    ]
  ],
  "en.e5.ut.past/r2-01": [
    "cleaned"
  ],
  "en.e5.ut.past/r2-02": [
    "도왔다"
  ],
  "en.e5.ut.past/r2-03": [
    "studied"
  ],
  "en.e5.ut.past/r2-04": [
    "jumped"
  ],
  "en.e5.ut.past/r2-05": [
    "No, I didn't."
  ],
  "en.e5.ut.past/r2-06": [
    "Yes, I did."
  ],
  "en.e5.ut.past/r2-07": [
    "Did"
  ],
  "en.e5.ut.past/r2-08": [
    "was"
  ],
  "en.e5.ut.past/r2-09": [
    [
      "cooked",
      "[t]"
    ],
    [
      "opened",
      "[d]"
    ],
    [
      "needed",
      "[id]"
    ]
  ],
  "en.e5.ut.past/r2-10": [
    "I",
    "helped",
    "my grandma",
    "yesterday."
  ],
  "en.e5.ut.past/r2-11": [
    "수영"
  ],
  "en.e5.ut.past/r2-12": [
    "No, I didn't. I stayed home."
  ],
  "en.e5.ut.past/r2-13": [
    "washed"
  ],
  "en.e5.ut.past/r2-14": [
    "danced"
  ],
  "en.e5.ut.past/r2-15": [
    "What did you do?",
    "I played games.",
    "It was great!"
  ],
  "en.e5.ut.past/r2-16": [
    "수문장(guards)"
  ],
  "en.e5.ut.past/r2-17": [
    "영화를 보았고 무서웠다."
  ],
  "en.e5.ut.past/r2-18": [
    "A: What did you do on Saturday?",
    "B: I baked a cake.",
    "A: Did you eat the cake?",
    "B: Yes, I did. It was delicious."
  ],
  "en.e5.ut.past/r2-19": [
    "I play baseball."
  ],
  "en.e5.ut.past/r2-20": [
    "studied"
  ],
  "en.e5.ut.past/r2-21": [
    "60분"
  ],
  "en.e5.ut.past/r2-22": [
    "캠핑을 했고 신났다."
  ],
  "en.e5.ut.past/r2-23": [
    "I planted a tree with my dad.",
    "We picked strawberries."
  ],
  "en.e5.ut.past/r2-24": [
    "2군데"
  ],
  "en.e5.ut.past/r2-25": [
    [
      "Sam",
      "the beach"
    ],
    [
      "Lily",
      "the library"
    ],
    [
      "Noah",
      "the zoo"
    ]
  ],
  "en.e5.ut.past/r3-01": [
    "helped"
  ],
  "en.e5.ut.past/r3-02": [
    "어제"
  ],
  "en.e5.ut.past/r3-03": [
    "liked"
  ],
  "en.e5.ut.past/r3-04": [
    "cooked"
  ],
  "en.e5.ut.past/r3-05": [
    "I read a comic book."
  ],
  "en.e5.ut.past/r3-06": [
    "No, I didn't."
  ],
  "en.e5.ut.past/r3-07": [
    "finish"
  ],
  "en.e5.ut.past/r3-08": [
    "did"
  ],
  "en.e5.ut.past/r3-09": [
    [
      "Did you swim?",
      "Yes, I did."
    ],
    [
      "What did you do?",
      "I swam in the sea."
    ],
    [
      "Was it fun?",
      "Yes, it was."
    ]
  ],
  "en.e5.ut.past/r3-10": [
    "We",
    "visited",
    "Jeju",
    "last summer."
  ],
  "en.e5.ut.past/r3-11": [
    "설거지"
  ],
  "en.e5.ut.past/r3-12": [
    "Did she call you?"
  ],
  "en.e5.ut.past/r3-13": [
    "played"
  ],
  "en.e5.ut.past/r3-14": [
    "carried"
  ],
  "en.e5.ut.past/r3-15": [
    "we went to the park.",
    "Did you see my dog."
  ],
  "en.e5.ut.past/r3-16": [
    "피곤했지만 행복했다."
  ],
  "en.e5.ut.past/r3-17": [
    "남자아이는 숙제를 끝내지 못했다."
  ],
  "en.e5.ut.past/r3-18": [
    "First, I got up at seven.",
    "Then I ate breakfast.",
    "Finally, I went to school."
  ],
  "en.e5.ut.past/r3-19": [
    "Yes, I do. It was fun."
  ],
  "en.e5.ut.past/r3-20": [
    "baked"
  ],
  "en.e5.ut.past/r3-21": [
    "6개"
  ],
  "en.e5.ut.past/r3-22": [
    "날짜는 금요일, 친구와 도서관에 갔다."
  ],
  "en.e5.ut.past/r3-23": [
    "Yesterday I helped my mom.",
    "We played catch last Sunday."
  ],
  "en.e5.ut.past/r3-24": [
    "3개"
  ],
  "en.e5.ut.past/r3-25": [
    [
      "Dan",
      "noodles"
    ],
    [
      "Yuna",
      "salad"
    ],
    [
      "Leo",
      "pizza"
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

const nodeIds = ["en.e5.past.verbs", "en.e5.past.did", "en.e5.past.diary", "en.e5.past.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.past");
if (!ut) throw new Error("en.e5.ut.past 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 6단원 What Did You Do? (T207) 정답", () => {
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

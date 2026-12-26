import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(화법과 언어) 2단원 품사·문장과 어휘 (T430) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(품사 분류와 품사의 통용, 문장 성분과 서술어의 자릿수, 이어진 문장과 안은문장, 단어의 짜임과 의미 관계)는 2022 개정 성취기준 12화언01-03·12화언01-04와 표준국어대사전의 품사·뜻풀이로 검토했다. 문장·해설·대화는 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.word.pos/c1": [
    "부사"
  ],
  "k.h2.word.pos/c2": [
    "형용사"
  ],
  "k.h2.word.pos/c3": [
    "가변어"
  ],
  "k.h2.word.pos/p1": [
    [
      "와",
      "감탄사"
    ],
    [
      "새",
      "관형사"
    ],
    [
      "누구",
      "대명사"
    ]
  ],
  "k.h2.word.pos/p2": [
    "셋-수사, 두-관형사"
  ],
  "k.h2.word.pos/r1": [
    "한 낱말이 쓰임에 따라 여러 품사가 된다"
  ],
  "k.h2.word.pos/r2": [
    "[나] '만큼'은 \"노력한 만큼 얻는다\"처럼 앞말의 꾸밈을 받으면 의존 명사이고, \"나만큼 잘한다\"처럼 체언 바로 뒤에 붙으면 조사다.",
    "[다] '오늘'은 \"오늘이 내 생일이다\"에서는 조사가 붙은 명사이고, \"오늘 떠난다\"에서는 서술어를 꾸미는 부사다."
  ],
  "k.h2.word.pos/r3": [
    "동사"
  ],
  "k.h2.word.pos/a1": [
    "달리다",
    "읽다"
  ],
  "k.h2.word.pos/a2": [
    "다른 사람에게도 물어보자."
  ],
  "k.h2.word.pos/a3": [
    "조사이지만 형태가 바뀐다"
  ],
  "k.h2.word.pos/a4": [
    "문장을 단어 단위로 나눈다",
    "단어마다 문장에서의 기능을 따진다",
    "기능 갈래 안에서 뜻을 보아 품사를 정한다"
  ],
  "k.h2.word.pos/a5": [
    "감탄사"
  ],
  "k.h2.word.pos/d1": [
    "'검색한다'처럼 '-ㄴ다'가 붙는다"
  ],
  "k.h2.word.pos/d2": [
    "띄어쓰기와 활용을 바르게 하게 해 준다"
  ],
  "k.h2.word.pos/g1-1": [
    [
      "체언",
      "명사·대명사·수사"
    ],
    [
      "용언",
      "동사·형용사"
    ],
    [
      "수식언",
      "관형사·부사"
    ]
  ],
  "k.h2.word.pos/g1-2": [
    "관형사"
  ],
  "k.h2.word.pos/g1-3": [
    "3",
    "3개",
    "세 개",
    "셋"
  ],
  "k.h2.word.pos/g2-1": [
    "늙다는 동사, 젊다는 형용사"
  ],
  "k.h2.word.pos/g2-2": [
    "먹을 만큼 덜어라",
    "애쓴 만큼 보람이 있다"
  ],
  "k.h2.word.pos/g2-3": [
    "문장 전체를 꾸미는 부사다"
  ],
  "k.h2.word.pos/g3-1": [
    "앞은 대명사, 뒤는 관형사다"
  ],
  "k.h2.word.pos/g3-2": [
    "(키가) 크다",
    "(물이) 차갑다"
  ],
  "k.h2.word.pos/g3-3": [
    "잘"
  ],
  "k.h2.word.sentence/c1": [
    "보어"
  ],
  "k.h2.word.sentence/c2": [
    "대등하게 이어진 문장"
  ],
  "k.h2.word.sentence/c3": [
    "1",
    "1개",
    "한 개",
    "하나"
  ],
  "k.h2.word.sentence/p1": [
    [
      "[나]",
      "관형절을 안은 문장"
    ],
    [
      "[다]",
      "서술절을 안은 문장"
    ],
    [
      "[라]",
      "종속적으로 이어진 문장"
    ]
  ],
  "k.h2.word.sentence/p2": [
    "세 자리"
  ],
  "k.h2.word.sentence/r1": [
    "[다] \"동생은 정말 닮았다.\"는 '닮다'가 꼭 필요로 하는 '누구와'가 빠져 있다. \"동생은 아버지와 정말 닮았다.\"로 고친다."
  ],
  "k.h2.word.sentence/r2": [
    "나의 목표는 매일 책을 읽는 것이다."
  ],
  "k.h2.word.sentence/r3": [
    "목적어와 서술어가 안 어울려서"
  ],
  "k.h2.word.sentence/a1": [
    "형은 아버지와 닮았다.",
    "그는 선물을 친구에게 주었다."
  ],
  "k.h2.word.sentence/a2": [
    "명사절"
  ],
  "k.h2.word.sentence/a3": [
    "앞뒤 절을 바꿔도 뜻이 같은지 본다"
  ],
  "k.h2.word.sentence/a4": [
    "서술어를 먼저 찾는다",
    "서술어가 요구하는 성분을 찾는다",
    "꾸며 주는 성분과 독립어를 찾는다"
  ],
  "k.h2.word.sentence/a5": [
    "독립어"
  ],
  "k.h2.word.sentence/d1": [
    "주어와 서술어의 호응을 맞추기 쉽다"
  ],
  "k.h2.word.sentence/d2": [
    "꾸밈이 복잡해 뜻이 흐려질 수 있다"
  ],
  "k.h2.word.sentence/g1-1": [
    [
      "관형어",
      "'새 신발'의 '새'"
    ],
    [
      "부사어",
      "'매우 춥다'의 '매우'"
    ],
    [
      "독립어",
      "'영희야, 놀자'의 '영희야'"
    ]
  ],
  "k.h2.word.sentence/g1-2": [
    "두 자리"
  ],
  "k.h2.word.sentence/g1-3": [
    "앞발이 짧다"
  ],
  "k.h2.word.sentence/g2-1": [
    "부사어"
  ],
  "k.h2.word.sentence/g2-2": [
    "그는 소리도 없이 다가왔다.",
    "아이들이 눈이 빠지도록 기다렸다."
  ],
  "k.h2.word.sentence/g2-3": [
    "조건"
  ],
  "k.h2.word.sentence/g3-1": [
    "앞은 절 전체가 소식의 내용이다"
  ],
  "k.h2.word.sentence/g3-2": [
    "목적어"
  ],
  "k.h2.word.sentence/g3-3": [
    "그는 나에게 책을 빌려 달라고 말했다."
  ],
  "k.h2.word.sentence/g4-1": [
    "학생들이"
  ],
  "k.h2.word.sentence/g4-2": [
    "어머니가 아이에게 밥을 먹였다.",
    "나는 그를 친구로 삼았다."
  ],
  "k.h2.word.sentence/g4-3": [
    "주어"
  ],
  "k.h2.word.word/c1": [
    "파생어"
  ],
  "k.h2.word.word/c2": [
    "상하 관계"
  ],
  "k.h2.word.word/c3": [
    "단일어"
  ],
  "k.h2.word.word/p1": [
    [
      "풋사과",
      "파생어"
    ],
    [
      "돌다리",
      "합성어"
    ],
    [
      "입",
      "단일어"
    ]
  ],
  "k.h2.word.word/p2": [
    "어간 '덮-'이 명사에 바로 붙어서"
  ],
  "k.h2.word.word/r1": [
    "다의어의 서로 관련된 뜻"
  ],
  "k.h2.word.word/r2": [
    "[다] 소리만 같고 뜻이 서로 관계없는 단어는 표제어를 나누어 싣고, 한 단어가 서로 관련된 여러 뜻을 지니면 한 표제어 아래에 번호를 매겨 싣는다."
  ],
  "k.h2.word.word/r3": [
    "표제어가 따로 나뉘어 있다"
  ],
  "k.h2.word.word/a1": [
    "지우개",
    "헛웃음"
  ],
  "k.h2.word.word/a2": [
    "덥다-춥다"
  ],
  "k.h2.word.word/a3": [
    "이따금"
  ],
  "k.h2.word.word/a4": [
    "단어를 뜻을 가진 조각으로 나눈다",
    "나눈 조각이 어근인지 접사인지 가린다",
    "어근끼리인지, 접사가 붙었는지 보고 짜임을 정한다"
  ],
  "k.h2.word.word/a5": [
    "접두사"
  ],
  "k.h2.word.word/d1": [
    "유의어도 느낌과 쓰임이 달라서"
  ],
  "k.h2.word.word/d2": [
    "어느 '배'인지 헷갈릴 수 있다"
  ],
  "k.h2.word.word/g1-1": [
    [
      "유의 관계",
      "아버지 - 아빠"
    ],
    [
      "반의 관계",
      "참 - 거짓"
    ],
    [
      "상하 관계",
      "꽃 - 장미"
    ]
  ],
  "k.h2.word.word/g1-2": [
    "어근과 어근이 결합한 합성어"
  ],
  "k.h2.word.word/g1-3": [
    "방향",
    "방향 반의어"
  ],
  "k.h2.word.word/g2-1": [
    "하나를 부정하면 다른 하나가 된다"
  ],
  "k.h2.word.word/g2-2": [
    "늦잠",
    "검붉다"
  ],
  "k.h2.word.word/g2-3": [
    "이 일은 손이 많이 간다."
  ],
  "k.h2.word.word/g3-1": [
    "쓸데없는"
  ],
  "k.h2.word.word/g3-2": [
    "하의어는 상의어보다 뜻이 구체적이다"
  ],
  "k.h2.word.word/g3-3": [
    "동음이의어, 뜻이 서로 관계없다"
  ],
  "k.h2.word.theme/c1": [
    "방문객"
  ],
  "k.h2.word.theme/c2": [
    "잠금장치",
    "잠금 장치"
  ],
  "k.h2.word.theme/p1": [
    "전문 용어까지 다 바꿔야 할까?"
  ],
  "k.h2.word.theme/p2": [
    [
      "서윤",
      "어려운 말 때문에 정보를 놓칠 수 있다"
    ],
    [
      "도현",
      "전문 용어를 바꾸면 뜻이 흔들릴 수 있다"
    ]
  ],
  "k.h2.word.theme/r1": [
    "반면 법이나 의료처럼 정확성이 중요한 분야에서는 전문 용어를 함부로 바꾸면 뜻이 달라질 수 있다는 의견도 있다. 익숙한 용어를 바꾸면 한동안 혼란이 생기고, 문서를 고치는 데 비용도 든다."
  ],
  "k.h2.word.theme/r2": [
    "쉬운 말로 다듬되 필요한 용어엔 풀이를 단다"
  ],
  "k.h2.ut.word/r1-01": [
    "체언"
  ],
  "k.h2.ut.word/r1-02": [
    "보어"
  ],
  "k.h2.ut.word/r1-03": [
    "파생어"
  ],
  "k.h2.ut.word/r1-04": [
    "관형사"
  ],
  "k.h2.ut.word/r1-05": [
    "반의 관계"
  ],
  "k.h2.ut.word/r1-06": [
    "독립어"
  ],
  "k.h2.ut.word/r1-07": [
    "형용사"
  ],
  "k.h2.ut.word/r1-08": [
    "3",
    "3자리",
    "세 자리",
    "셋",
    "3개",
    "세 개"
  ],
  "k.h2.ut.word/r1-09": [
    "자라다",
    "웃다"
  ],
  "k.h2.ut.word/r1-10": [
    "종속적으로 이어진 문장"
  ],
  "k.h2.ut.word/r1-11": [
    "관형사"
  ],
  "k.h2.ut.word/r1-12": [
    "형태가 바뀌지 않으니 불변어로 묶는다",
    "문장에서 몸이 되니 체언으로 묶는다",
    "뜻에 따라 명사·대명사·수사로 나눈다"
  ],
  "k.h2.ut.word/r1-13": [
    "동음이의어"
  ],
  "k.h2.ut.word/r1-14": [
    "관형절"
  ],
  "k.h2.ut.word/r1-15": [
    "맨발"
  ],
  "k.h2.ut.word/r1-16": [
    "기린은 목이 길다.",
    "나는 키가 크다."
  ],
  "k.h2.ut.word/r1-17": [
    "앞은 동사, 뒤는 형용사다"
  ],
  "k.h2.ut.word/r1-18": [
    [
      "명사절",
      "날씨가 맑기를 바란다"
    ],
    [
      "부사절",
      "발에 땀이 나도록 뛰었다"
    ],
    [
      "인용절",
      "그는 내일 간다고 말했다"
    ]
  ],
  "k.h2.ut.word/r1-19": [
    "축구, 수영"
  ],
  "k.h2.ut.word/r1-20": [
    "'다르다'의 필수적 부사어라서"
  ],
  "k.h2.ut.word/r1-21": [
    "세 자리"
  ],
  "k.h2.ut.word/r1-22": [
    "큰집",
    "돌아오다"
  ],
  "k.h2.ut.word/r1-23": [
    "명사"
  ],
  "k.h2.ut.word/r1-24": [
    "이 버스는 시청을 지나 역까지 갑니다.",
    "여러분의 협조를 부탁드립니다."
  ],
  "k.h2.ut.word/r1-25": [
    "뜻이 비슷한 쉬운 유의어로 바꾸었다"
  ],
  "k.h2.ut.word/r2-01": [
    "용언"
  ],
  "k.h2.ut.word/r2-02": [
    "관형사"
  ],
  "k.h2.ut.word/r2-03": [
    "헛",
    "헛-"
  ],
  "k.h2.ut.word/r2-04": [
    "부사어"
  ],
  "k.h2.ut.word/r2-05": [
    "감탄사"
  ],
  "k.h2.ut.word/r2-06": [
    "합성어"
  ],
  "k.h2.ut.word/r2-07": [
    "반의",
    "반의 관계"
  ],
  "k.h2.ut.word/r2-08": [
    "한 자리"
  ],
  "k.h2.ut.word/r2-09": [
    "헌 신발",
    "모든 사람"
  ],
  "k.h2.ut.word/r2-10": [
    "대등하게 이어진 문장"
  ],
  "k.h2.ut.word/r2-11": [
    [
      "정도 반의어",
      "길다 - 짧다"
    ],
    [
      "상보 반의어",
      "합격 - 불합격"
    ],
    [
      "방향 반의어",
      "사다 - 팔다"
    ]
  ],
  "k.h2.ut.word/r2-12": [
    "부사절"
  ],
  "k.h2.ut.word/r2-13": [
    "표제어 '길'을 찾는다",
    "뜻풀이 번호들을 읽는다",
    "문장 속 '길'에 알맞은 번호를 고른다"
  ],
  "k.h2.ut.word/r2-14": [
    "내가 이기기",
    "내가 이기기를"
  ],
  "k.h2.ut.word/r2-15": [
    "밥을 맛있게 먹었다."
  ],
  "k.h2.ut.word/r2-16": [
    "그는 시인이 되었다.",
    "이것은 연필이 아니다."
  ],
  "k.h2.ut.word/r2-17": [
    "'-는다', '-자'가 어색하다"
  ],
  "k.h2.ut.word/r2-18": [
    [
      "심술쟁이",
      "파생어"
    ],
    [
      "눈물",
      "합성어"
    ],
    [
      "바다",
      "단일어"
    ]
  ],
  "k.h2.ut.word/r2-19": [
    "영화"
  ],
  "k.h2.ut.word/r2-20": [
    "책상 - 의자"
  ],
  "k.h2.ut.word/r2-21": [
    "대명사"
  ],
  "k.h2.ut.word/r2-22": [
    "농부들은 비가 오기를 기다렸다.",
    "그가 거짓말을 했음이 드러났다."
  ],
  "k.h2.ut.word/r2-23": [
    "익히지 않은"
  ],
  "k.h2.ut.word/r2-24": [
    "'내 바람은 모두 건강하길 바란다' → '내 바람은 모두가 건강한 것이다'",
    "'형은 같다' → '형은 아버지와 생각이 같다'"
  ],
  "k.h2.ut.word/r2-25": [
    "위에 적은"
  ],
  "k.h2.ut.word/r3-01": [
    "수식언"
  ],
  "k.h2.ut.word/r3-02": [
    "부사어"
  ],
  "k.h2.ut.word/r3-03": [
    "다섯"
  ],
  "k.h2.ut.word/r3-04": [
    "단일어"
  ],
  "k.h2.ut.word/r3-05": [
    "곱다"
  ],
  "k.h2.ut.word/r3-06": [
    "형용사"
  ],
  "k.h2.ut.word/r3-07": [
    "한 단어가 관련된 여러 뜻을 지닌다"
  ],
  "k.h2.ut.word/r3-08": [
    "밥을"
  ],
  "k.h2.ut.word/r3-09": [
    "향긋하다",
    "둥글다"
  ],
  "k.h2.ut.word/r3-10": [
    "종속적으로 이어진 문장"
  ],
  "k.h2.ut.word/r3-11": [
    "서수사"
  ],
  "k.h2.ut.word/r3-12": [
    "따옴표와 '라고'를 지운다",
    "인용절 끝에 '고'를 붙인다",
    "'그는 비가 온다고 말했다'로 완성한다"
  ],
  "k.h2.ut.word/r3-13": [
    "비통사적",
    "비통사적 합성어"
  ],
  "k.h2.ut.word/r3-14": [
    "방향 반의어"
  ],
  "k.h2.ut.word/r3-15": [
    "우리는 내일 떠난다."
  ],
  "k.h2.ut.word/r3-16": [
    "선생님은 그 일을 큰 기회로 여기셨다.",
    "이 책은 저 책과 같다."
  ],
  "k.h2.ut.word/r3-17": [
    "기준이 보통보다 위에 있다"
  ],
  "k.h2.ut.word/r3-18": [
    [
      "주어",
      "'달이 뜬다'의 '달이'"
    ],
    [
      "목적어",
      "'책을 읽다'의 '책을'"
    ],
    [
      "서술어",
      "'꽃이 곱다'의 '곱다'"
    ]
  ],
  "k.h2.ut.word/r3-19": [
    "동음이의어"
  ],
  "k.h2.ut.word/r3-20": [
    "아직 일어나지 않은 일"
  ],
  "k.h2.ut.word/r3-21": [
    "세 자리, 주어·목적어·부사어"
  ],
  "k.h2.ut.word/r3-22": [
    "군침",
    "먹이"
  ],
  "k.h2.ut.word/r3-23": [
    "명사절 안에 관형절이 또 안겼다"
  ],
  "k.h2.ut.word/r3-24": [
    "'가료' → '치료'",
    "'첨부' → '붙임'",
    "'수취인' → '받는 사람'"
  ],
  "k.h2.ut.word/r3-25": [
    "알맞은 유의어를 가려 쓰면 정확해진다"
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

const nodeIds = ["k.h2.word.pos", "k.h2.word.sentence", "k.h2.word.word", "k.h2.word.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.word");
if (!ut) throw new Error("k.h2.ut.word 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(화법과 언어) 2단원 품사·문장과 어휘 (T430) 정답", () => {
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

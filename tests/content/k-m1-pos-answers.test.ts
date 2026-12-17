import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 국어 3단원 품사 (T175) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(체언·관계언, 용언의 활용, 수식언·독립언)는 2022 개정 성취기준 9국04-03(품사의 종류와 특성)과 학교 문법(9품사)으로 검토했다. 지문은 모두 공부를 위해 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m1.pos.substantive/c1": [
    "나"
  ],
  "k.m1.pos.substantive/c2": [
    "수사"
  ],
  "k.m1.pos.substantive/c3": [
    "를"
  ],
  "k.m1.pos.substantive/p1": [
    [
      "여기",
      "대명사"
    ],
    [
      "다섯",
      "수사"
    ],
    [
      "바다",
      "명사"
    ]
  ],
  "k.m1.pos.substantive/p2": [
    "민지",
    "우유"
  ],
  "k.m1.pos.substantive/r1": [
    "그중 셋이 오늘 결석했다.",
    "그 가운데 하나는 지우였다."
  ],
  "k.m1.pos.substantive/r2": [
    "그들"
  ],
  "k.m1.pos.substantive/r3": [
    "조사"
  ],
  "k.m1.pos.substantive/a1": [
    "한라산"
  ],
  "k.m1.pos.substantive/a2": [
    "이것",
    "우리"
  ],
  "k.m1.pos.substantive/a3": [
    [
      "을/를",
      "목적어가 되게 한다"
    ],
    [
      "와/과",
      "두 말을 이어 준다"
    ],
    [
      "은/는",
      "다른 것과 견주는 뜻을 더한다"
    ]
  ],
  "k.m1.pos.substantive/a4": [
    "다섯"
  ],
  "k.m1.pos.substantive/a5": [
    "오직 그것뿐임"
  ],
  "k.m1.pos.substantive/d1": [
    "둘째"
  ],
  "k.m1.pos.substantive/d2": [
    "삼"
  ],
  "k.m1.pos.substantive/g1-1": [
    "대명사: 그 / 명사: 동생, 공원 / 수사: 둘"
  ],
  "k.m1.pos.substantive/g1-2": [
    "이 에서 를",
    "이,에서,를",
    "이, 에서, 를"
  ],
  "k.m1.pos.substantive/g1-3": [
    [
      "이것",
      "대명사"
    ],
    [
      "열",
      "수사"
    ],
    [
      "하늘",
      "명사"
    ]
  ],
  "k.m1.pos.substantive/g2-1": [
    "사과 '다섯'을 샀다.",
    "우리는 '셋'이서 놀았다."
  ],
  "k.m1.pos.substantive/g2-2": [
    "서술격 조사 '이다'가 높임 끝맺음과 어울린 꼴이다"
  ],
  "k.m1.pos.substantive/g2-3": [
    "거기, 무엇 — 둘 다 대명사"
  ],
  "k.m1.pos.substantive/g3-1": [
    "말하는 사람을 포함한 여러 사람을 가리키기 때문에"
  ],
  "k.m1.pos.substantive/g3-2": [
    "민수",
    "는",
    "둘째"
  ],
  "k.m1.pos.substantive/g3-3": [
    "학생+이다",
    "학생 + 이다"
  ],
  "k.m1.pos.predicate/c1": [
    "뛴다"
  ],
  "k.m1.pos.predicate/c2": [
    "형용사"
  ],
  "k.m1.pos.predicate/c3": [
    "읽다"
  ],
  "k.m1.pos.predicate/p1": [
    [
      "조용하다",
      "형용사"
    ],
    [
      "웃다",
      "동사"
    ],
    [
      "웃음",
      "명사"
    ]
  ],
  "k.m1.pos.predicate/p2": [
    "춥다"
  ],
  "k.m1.pos.predicate/r1": [
    "아침 공기가 무척 차갑다.",
    "공원 호수는 거울처럼 잔잔하다."
  ],
  "k.m1.pos.predicate/r2": [
    "묶",
    "묶-"
  ],
  "k.m1.pos.predicate/r3": [
    "동사"
  ],
  "k.m1.pos.predicate/a1": [
    "슬프다"
  ],
  "k.m1.pos.predicate/a2": [
    "씻다",
    "던지다"
  ],
  "k.m1.pos.predicate/a3": [
    [
      "먹으니",
      "-으니"
    ],
    [
      "먹고",
      "-고"
    ],
    [
      "먹어서",
      "-어서"
    ]
  ],
  "k.m1.pos.predicate/a4": [
    "예쁘다"
  ],
  "k.m1.pos.predicate/a5": [
    "명사"
  ],
  "k.m1.pos.predicate/d1": [
    "걷다"
  ],
  "k.m1.pos.predicate/d2": [
    "돕다"
  ],
  "k.m1.pos.predicate/g1-1": [
    "분다 — 동사 / 춥다 — 형용사"
  ],
  "k.m1.pos.predicate/g1-2": [
    "잡+으니",
    "잡 + 으니",
    "잡-+-으니"
  ],
  "k.m1.pos.predicate/g1-3": [
    [
      "달리기 대회의 '달리기'",
      "명사"
    ],
    [
      "달린다",
      "동사"
    ],
    [
      "빠르다",
      "형용사"
    ]
  ],
  "k.m1.pos.predicate/g2-1": [
    "읽다",
    "줍다"
  ],
  "k.m1.pos.predicate/g2-2": [
    "동사"
  ],
  "k.m1.pos.predicate/g2-3": [
    "'빨갛-'인데, 어미와 만나며 모양이 바뀌기도 한다"
  ],
  "k.m1.pos.predicate/g3-1": [
    "움직임은 지금 진행되는 일로 말할 수 있지만, 상태는 그렇게 말하기 어려워서"
  ],
  "k.m1.pos.predicate/g3-2": [
    "친구",
    "가",
    "반갑게",
    "웃었다"
  ],
  "k.m1.pos.predicate/g3-3": [
    "돕다"
  ],
  "k.m1.pos.modifier/c1": [
    "헌"
  ],
  "k.m1.pos.modifier/c2": [
    "부사"
  ],
  "k.m1.pos.modifier/c3": [
    "어머"
  ],
  "k.m1.pos.modifier/p1": [
    [
      "모든",
      "학생"
    ],
    [
      "정말",
      "열심히"
    ],
    [
      "열심히",
      "공부했다"
    ]
  ],
  "k.m1.pos.modifier/p2": [
    "관형사"
  ],
  "k.m1.pos.modifier/r1": [
    "와, 드디어 방학이다!"
  ],
  "k.m1.pos.modifier/r2": [
    "온갖"
  ],
  "k.m1.pos.modifier/r3": [
    "관형사"
  ],
  "k.m1.pos.modifier/a1": [
    "몹시"
  ],
  "k.m1.pos.modifier/a2": [
    "이",
    "두"
  ],
  "k.m1.pos.modifier/a3": [
    [
      "여보세요",
      "감탄사"
    ],
    [
      "무척",
      "부사"
    ],
    [
      "헌",
      "관형사"
    ]
  ],
  "k.m1.pos.modifier/a4": [
    "네"
  ],
  "k.m1.pos.modifier/a5": [
    "문장 전체"
  ],
  "k.m1.pos.modifier/d1": [
    "설마"
  ],
  "k.m1.pos.modifier/d2": [
    "부사"
  ],
  "k.m1.pos.modifier/g1-1": [
    "관형사: 저, 새 / 부사: 아주"
  ],
  "k.m1.pos.modifier/g1-2": [
    "아"
  ],
  "k.m1.pos.modifier/g1-3": [
    [
      "관형사",
      "체언"
    ],
    [
      "부사",
      "용언이나 다른 부사"
    ],
    [
      "문장 부사",
      "문장 전체"
    ]
  ],
  "k.m1.pos.modifier/g2-1": [
    "'이것'은 내 공책이야.",
    "'그'는 내 친구야."
  ],
  "k.m1.pos.modifier/g2-2": [
    "관형사 / 형용사"
  ],
  "k.m1.pos.modifier/g2-3": [
    "부사"
  ],
  "k.m1.pos.modifier/g3-1": [
    "관형사는 체언을 꾸미기만 하고 문장의 주어나 목적어가 되지 않기 때문에"
  ],
  "k.m1.pos.modifier/g3-2": [
    "와",
    "저",
    "별",
    "정말"
  ],
  "k.m1.pos.modifier/g3-3": [
    "온갖",
    "갖은",
    "온"
  ],
  "k.m1.pos.modifier/g4-1": [
    "'학생이다'의 '이다'는 조사이다."
  ],
  "k.m1.pos.modifier/g4-2": [
    "그",
    "두",
    "새"
  ],
  "k.m1.pos.modifier/g4-3": [
    [
      "'셋'이 함께 갔다.",
      "수사"
    ],
    [
      "'세' 명이 갔다.",
      "관형사"
    ],
    [
      "'어머', 깜짝이야.",
      "감탄사"
    ],
    [
      "'꽤' 멀다.",
      "부사"
    ]
  ],
  "k.m1.pos.theme/c1": [
    "버스"
  ],
  "k.m1.pos.theme/c2": [
    "누리꾼"
  ],
  "k.m1.pos.theme/p1": [
    "외국어 대신 다듬은 말을 써야 할까?"
  ],
  "k.m1.pos.theme/p2": [
    [
      "서윤",
      "모두가 알아듣는 다듬은 말을 쓰는 것이 배려다"
    ],
    [
      "준호",
      "많이 쓰는 말이 살아남으니 억지로 바꿀 필요는 없다"
    ]
  ],
  "k.m1.pos.theme/r1": [
    "'댓글'과 '누리꾼'은 이제 많은 사람이 자연스럽게 쓴다."
  ],
  "k.m1.pos.theme/r2": [
    "이미 익숙한 외국어가 더 짧고 뜻이 분명하다고 느끼는 사람도 있다"
  ],
  "k.m1.ut.pos/r1-01": [
    "명사"
  ],
  "k.m1.ut.pos/r1-02": [
    "대명사"
  ],
  "k.m1.ut.pos/r1-03": [
    "조사"
  ],
  "k.m1.ut.pos/r1-04": [
    "차다"
  ],
  "k.m1.ut.pos/r1-05": [
    "형용사"
  ],
  "k.m1.ut.pos/r1-06": [
    "관형사"
  ],
  "k.m1.ut.pos/r1-07": [
    "감탄사"
  ],
  "k.m1.ut.pos/r1-08": [
    "동사, 형용사"
  ],
  "k.m1.ut.pos/r1-09": [
    "매우",
    "천천히"
  ],
  "k.m1.ut.pos/r1-10": [
    [
      "하나",
      "수사"
    ],
    [
      "우리",
      "대명사"
    ],
    [
      "학교",
      "명사"
    ]
  ],
  "k.m1.ut.pos/r1-11": [
    "달리다"
  ],
  "k.m1.ut.pos/r1-12": [
    "예쁘다"
  ],
  "k.m1.ut.pos/r1-13": [
    "관형사 / 수사"
  ],
  "k.m1.ut.pos/r1-14": [
    "와"
  ],
  "k.m1.ut.pos/r1-15": [
    "가",
    "에게",
    "을"
  ],
  "k.m1.ut.pos/r1-16": [
    "조사"
  ],
  "k.m1.ut.pos/r1-17": [
    "저",
    "빨간",
    "천천히",
    "달린다"
  ],
  "k.m1.ut.pos/r1-18": [
    "명사 / 동사"
  ],
  "k.m1.ut.pos/r1-19": [
    [
      "'그'는 내 짝이다.",
      "대명사"
    ],
    [
      "'그' 책을 줘.",
      "관형사"
    ],
    [
      "'그러나' 비가 왔다.",
      "부사"
    ]
  ],
  "k.m1.ut.pos/r1-20": [
    "놀다"
  ],
  "k.m1.ut.pos/r1-21": [
    "모든(관형사), 학생(명사), 무척(부사), 기뻐했다(동사)"
  ],
  "k.m1.ut.pos/r1-22": [
    "걸어서"
  ],
  "k.m1.ut.pos/r1-23": [
    "아",
    "그",
    "새",
    "집",
    "이",
    "정말"
  ],
  "k.m1.ut.pos/r1-24": [
    "부사는 다른 부사를 꾸밀 수 있다."
  ],
  "k.m1.ut.pos/r1-25": [
    [
      "둘",
      "수사"
    ],
    [
      "헌",
      "관형사"
    ],
    [
      "어머",
      "감탄사"
    ],
    [
      "에서",
      "조사"
    ]
  ],
  "k.m1.ut.pos/r2-01": [
    "명사"
  ],
  "k.m1.ut.pos/r2-02": [
    "수사"
  ],
  "k.m1.ut.pos/r2-03": [
    "동사"
  ],
  "k.m1.ut.pos/r2-04": [
    "춥다"
  ],
  "k.m1.ut.pos/r2-05": [
    "부사"
  ],
  "k.m1.ut.pos/r2-06": [
    "어간"
  ],
  "k.m1.ut.pos/r2-07": [
    "부사"
  ],
  "k.m1.ut.pos/r2-08": [
    "감탄사"
  ],
  "k.m1.ut.pos/r2-09": [
    "우리",
    "토요일",
    "공원"
  ],
  "k.m1.ut.pos/r2-10": [
    [
      "먹었다",
      "먹다"
    ],
    [
      "고우니",
      "곱다"
    ],
    [
      "도와서",
      "돕다"
    ]
  ],
  "k.m1.ut.pos/r2-11": [
    "높은"
  ],
  "k.m1.ut.pos/r2-12": [
    "먹",
    "먹-"
  ],
  "k.m1.ut.pos/r2-13": [
    "대명사 / 관형사"
  ],
  "k.m1.ut.pos/r2-14": [
    "형용사"
  ],
  "k.m1.ut.pos/r2-15": [
    "께서",
    "에게",
    "를"
  ],
  "k.m1.ut.pos/r2-16": [
    "명사"
  ],
  "k.m1.ut.pos/r2-17": [
    "아",
    "두",
    "아이",
    "매우"
  ],
  "k.m1.ut.pos/r2-18": [
    "자다"
  ],
  "k.m1.ut.pos/r2-19": [
    [
      "'다섯'을 셌다.",
      "수사"
    ],
    [
      "'다섯' 개를 샀다.",
      "관형사"
    ],
    [
      "'다시' 해 볼까?",
      "부사"
    ]
  ],
  "k.m1.ut.pos/r2-20": [
    "도와"
  ],
  "k.m1.ut.pos/r2-21": [
    "이(관형사), 꽃(명사), 은(조사), 참(부사), 예쁘다(형용사)"
  ],
  "k.m1.ut.pos/r2-22": [
    "가까워서"
  ],
  "k.m1.ut.pos/r2-23": [
    "'헌' 옷을 모았다.",
    "'온갖' 과일이 놓였다."
  ],
  "k.m1.ut.pos/r2-24": [
    "'이다'는 모양이 바뀌는 조사이다."
  ],
  "k.m1.ut.pos/r2-25": [
    [
      "'어머나', 눈이다!",
      "감탄사"
    ],
    [
      "'가장' 높은 탑",
      "부사"
    ],
    [
      "'저기'로 가자.",
      "대명사"
    ],
    [
      "'한' 사람",
      "관형사"
    ]
  ],
  "k.m1.ut.pos/r3-01": [
    "체언"
  ],
  "k.m1.ut.pos/r3-02": [
    "용언"
  ],
  "k.m1.ut.pos/r3-03": [
    "수식언"
  ],
  "k.m1.ut.pos/r3-04": [
    "독립언"
  ],
  "k.m1.ut.pos/r3-05": [
    "조사"
  ],
  "k.m1.ut.pos/r3-06": [
    "어미"
  ],
  "k.m1.ut.pos/r3-07": [
    "대명사"
  ],
  "k.m1.ut.pos/r3-08": [
    "부사"
  ],
  "k.m1.ut.pos/r3-09": [
    "다섯",
    "모두"
  ],
  "k.m1.ut.pos/r3-10": [
    [
      "체언",
      "명사"
    ],
    [
      "용언",
      "동사"
    ],
    [
      "관계언",
      "조사"
    ]
  ],
  "k.m1.ut.pos/r3-11": [
    "형용사"
  ],
  "k.m1.ut.pos/r3-12": [
    "파랗다"
  ],
  "k.m1.ut.pos/r3-13": [
    "대명사 / 관형사"
  ],
  "k.m1.ut.pos/r3-14": [
    "들어와"
  ],
  "k.m1.ut.pos/r3-15": [
    "은",
    "보다",
    "가"
  ],
  "k.m1.ut.pos/r3-16": [
    "명사"
  ],
  "k.m1.ut.pos/r3-17": [
    "어머",
    "이",
    "노란",
    "꽃"
  ],
  "k.m1.ut.pos/r3-18": [
    "읽다"
  ],
  "k.m1.ut.pos/r3-19": [
    [
      "'이'를 닦았다.",
      "명사"
    ],
    [
      "'이' 그림 봐.",
      "관형사"
    ],
    [
      "'아주' 좋다.",
      "부사"
    ]
  ],
  "k.m1.ut.pos/r3-20": [
    "더워"
  ],
  "k.m1.ut.pos/r3-21": [
    "수사 / 부사"
  ],
  "k.m1.ut.pos/r3-22": [
    "물어서"
  ],
  "k.m1.ut.pos/r3-23": [
    "'걸음'이 가볍다.",
    "'기쁨'을 나눴다."
  ],
  "k.m1.ut.pos/r3-24": [
    "'아이고'는 감탄사이다."
  ],
  "k.m1.ut.pos/r3-25": [
    [
      "'넷'이 모였다.",
      "수사"
    ],
    [
      "'온갖' 꽃",
      "관형사"
    ],
    [
      "'과연' 그랬다.",
      "부사"
    ],
    [
      "'우리'가 이겼다.",
      "대명사"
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

const nodeIds = ["k.m1.pos.substantive", "k.m1.pos.predicate", "k.m1.pos.modifier", "k.m1.pos.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m1.ut.pos");
if (!ut) throw new Error("k.m1.ut.pos 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 국어 품사 정답 (T175)", () => {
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

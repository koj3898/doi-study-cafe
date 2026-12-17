import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 국어 1단원 문장의 짜임과 표현 (T181) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(문장 성분, 홑문장·겹문장, 이어진문장·안은문장, 피동 표현·인용 표현)는
 * 2022 개정 성취기준 9국04-04·9국04-05와 학교 문법(문장 성분 7가지, 안긴 절 5가지, 피동 접미사 -이-·-히-·-리-·-기-)으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m2.sentence.simple/c1": [
    "목적어"
  ],
  "k.m2.sentence.simple/c2": [
    "보어"
  ],
  "k.m2.sentence.simple/c3": [
    "독립어"
  ],
  "k.m2.sentence.simple/p1": [
    "나는 어제 도서관에서 친구와 책을 읽었다.",
    "동생은 새 신발을 샀다."
  ],
  "k.m2.sentence.simple/p2": [
    "'예쁜' 속에 '꽃이 예쁘다'라는 주어와 서술어 관계가 하나 더 있어서"
  ],
  "k.m2.sentence.simple/r1": [
    "홑문장"
  ],
  "k.m2.sentence.simple/r2": [
    "두 개 (열고, 닫습니다)"
  ],
  "k.m2.sentence.simple/r3": [
    "부사어"
  ],
  "k.m2.sentence.simple/a1": [
    "보어"
  ],
  "k.m2.sentence.simple/a2": [
    [
      "민수야",
      "독립어"
    ],
    [
      "새",
      "관형어"
    ],
    [
      "힘껏",
      "부사어"
    ]
  ],
  "k.m2.sentence.simple/a3": [
    "언니는 밝은 웃음을 지었다.",
    "새로운 친구가 전학 왔다."
  ],
  "k.m2.sentence.simple/a4": [
    "'학교에 갔다'의 '학교에'는 목적어이다"
  ],
  "k.m2.sentence.simple/a5": [
    "홑문장"
  ],
  "k.m2.sentence.simple/d1": [
    "봄이 오는 것이 꽃이 피는 조건이라는 관계"
  ],
  "k.m2.sentence.simple/d2": [
    "두 개 (웃는, 보았다)"
  ],
  "k.m2.sentence.simple/g1-1": [
    [
      "보어",
      "'되다, 아니다' 앞에서 '무엇이'에 해당한다"
    ],
    [
      "관형어",
      "체언을 꾸민다"
    ],
    [
      "독립어",
      "다른 성분과 직접 관계없이 홀로 쓰인다"
    ]
  ],
  "k.m2.sentence.simple/g1-2": [
    "관형어"
  ],
  "k.m2.sentence.simple/g1-3": [
    "주성분"
  ],
  "k.m2.sentence.simple/g2-1": [
    "그는 소리도 없이 사라졌다.",
    "키가 큰 형이 문을 열었다."
  ],
  "k.m2.sentence.simple/g2-2": [
    "'헌'은 관형사라 서술어가 아니고, '낡은'은 '낡다'가 바뀐 꼴이라 서술어 역할을 한다"
  ],
  "k.m2.sentence.simple/g2-3": [
    "저 학생은 우리 반 반장이 아니다."
  ],
  "k.m2.sentence.simple/g3-1": [
    "형이 키가 크다. 형이 문을 열었다."
  ],
  "k.m2.sentence.simple/g3-2": [
    "앞 문장의 '얼음이'는 보어이고, 뒤 문장의 '얼음으로'는 부사어이다"
  ],
  "k.m2.sentence.simple/g3-3": [
    "주어와 서술어가 서로 어울리지 않거나 뜻이 흐려진다"
  ],
  "k.m2.sentence.complex/c1": [
    "대등하게 이어진 문장"
  ],
  "k.m2.sentence.complex/c2": [
    "조건"
  ],
  "k.m2.sentence.complex/c3": [
    "목적어"
  ],
  "k.m2.sentence.complex/p1": [
    [
      "[내가 어제 산] 공책",
      "관형절"
    ],
    [
      "[비가 오기]를 바란다",
      "명사절"
    ],
    [
      "토끼는 [앞발이 짧다]",
      "서술절"
    ]
  ],
  "k.m2.sentence.complex/p2": [
    "코끼리는 코가 길다.",
    "나는 친구가 웃는 모습을 보았다."
  ],
  "k.m2.sentence.complex/r1": [
    "인용절"
  ],
  "k.m2.sentence.complex/r2": [
    "종속적으로 이어진 문장"
  ],
  "k.m2.sentence.complex/r3": [
    "모두가 함께 그림을 그리기"
  ],
  "k.m2.sentence.complex/a1": [
    "목적"
  ],
  "k.m2.sentence.complex/a2": [
    "비가 와도 소풍을 간다.",
    "날씨가 추워서 창문을 닫았다."
  ],
  "k.m2.sentence.complex/a3": [
    "부사절"
  ],
  "k.m2.sentence.complex/a4": [
    "할머니는 마음이 넓으시다."
  ],
  "k.m2.sentence.complex/a5": [
    "절"
  ],
  "k.m2.sentence.complex/d1": [
    "앞일이 끝나고 뒷일이 일어나는 시간 순서"
  ],
  "k.m2.sentence.complex/d2": [
    "계절"
  ],
  "k.m2.sentence.complex/g1-1": [
    [
      "-지만",
      "대조"
    ],
    [
      "-어서",
      "원인"
    ],
    [
      "-려고",
      "목적"
    ]
  ],
  "k.m2.sentence.complex/g1-2": [
    "인용절"
  ],
  "k.m2.sentence.complex/g1-3": [
    "종속"
  ],
  "k.m2.sentence.complex/g2-1": [
    "앞 문장은 앞뒤를 바꿔도 뜻이 같아 대등하고, 뒤 문장은 시간 순서가 있어 바꾸면 뜻이 달라진다"
  ],
  "k.m2.sentence.complex/g2-2": [
    "내가 그린 그림이 상을 받았다.",
    "우리가 갈 곳은 바닷가이다."
  ],
  "k.m2.sentence.complex/g2-3": [
    "안긴 절이 목적어 자리를 채우고 있다"
  ],
  "k.m2.sentence.complex/g3-1": [
    "두세 문장으로 나누어 무엇을 했고 그 결과가 무엇인지 또렷이 쓴다"
  ],
  "k.m2.sentence.complex/g3-2": [
    "나는-먹었다, 동생이-만든"
  ],
  "k.m2.sentence.complex/g3-3": [
    "'키가 크다'가 주어 '민수는'에 대해 서술어 노릇을 하기 때문에"
  ],
  "k.m2.sentence.complex/g4-1": [
    "안은문장에서 안긴 절은 주어, 목적어, 관형어 같은 문장 성분 역할을 한다"
  ],
  "k.m2.sentence.complex/g4-2": [
    "두 문장이 '-고'로 대등하게 이어졌다.",
    "앞 문장에는 명사절이 목적어로 안겨 있다.",
    "뒤 문장의 '상을 받기'는 목적어 역할을 한다."
  ],
  "k.m2.sentence.complex/g4-3": [
    [
      "바람이 불어서 나뭇잎이 떨어졌다.",
      "종속적으로 이어진 문장"
    ],
    [
      "나는 바람이 부는 소리를 들었다.",
      "관형절을 안은 문장"
    ],
    [
      "그 나무는 잎이 넓다.",
      "서술절을 안은 문장"
    ]
  ],
  "k.m2.sentence.voice/c1": [
    "쥐가 고양이에게 잡혔다."
  ],
  "k.m2.sentence.voice/c2": [
    "잡히다"
  ],
  "k.m2.sentence.voice/c3": [
    "발견되다"
  ],
  "k.m2.sentence.voice/p1": [
    [
      "형이 \"같이 가자.\"라고 했다.",
      "형이 같이 가자고 했다."
    ],
    [
      "선생님께서 \"조용히 하세요.\"라고 하셨다.",
      "선생님께서 조용히 하라고 하셨다."
    ],
    [
      "친구가 \"어디 가니?\"라고 물었다.",
      "친구가 어디 가느냐고 물었다."
    ]
  ],
  "k.m2.sentence.voice/p2": [
    "지호는 숙제를 다 했다고 말했다.",
    "엄마는 일찍 자라고 하셨다."
  ],
  "k.m2.sentence.voice/r1": [
    "누가 찾았는지보다 동전이 나왔다는 사실을 앞세우려고"
  ],
  "k.m2.sentence.voice/r2": [
    "교장 선생님께서는 동전을 박물관에 보내 알아보겠다고 말씀하셨다."
  ],
  "k.m2.sentence.voice/r3": [
    "지난주 학교 꽃밭에서 오래된 동전 한 닢이 발견되었다.",
    "동전은 꽃을 심던 2학년 학생들에게 처음 보였다."
  ],
  "k.m2.sentence.voice/a1": [
    "도둑이 경찰에게 쫓겼다."
  ],
  "k.m2.sentence.voice/a2": [
    "창문이 바람에 닫혀졌다.",
    "이 문제는 쉽게 풀려졌다."
  ],
  "k.m2.sentence.voice/a3": [
    "친구가 내일 같이 도서관에 가자고 했다."
  ],
  "k.m2.sentence.voice/a4": [
    "동생이 신발을 신었다."
  ],
  "k.m2.sentence.voice/a5": [
    "라고"
  ],
  "k.m2.sentence.voice/d1": [
    "피동 표현 때문에 누가 깼는지가 드러나지 않았다는 점"
  ],
  "k.m2.sentence.voice/d2": [
    "말한 사람의 원래 뜻이 달라지지 않게 옮긴다"
  ],
  "k.m2.sentence.voice/g1-1": [
    [
      "물다",
      "물리다"
    ],
    [
      "안다",
      "안기다"
    ],
    [
      "보다",
      "보이다"
    ]
  ],
  "k.m2.sentence.voice/g1-2": [
    "글씨가 잘 보인다"
  ],
  "k.m2.sentence.voice/g1-3": [
    "간접인용",
    "간접 인용"
  ],
  "k.m2.sentence.voice/g2-1": [
    "나뭇가지가 바람에 흔들렸다."
  ],
  "k.m2.sentence.voice/g2-2": [
    "지수가 자기는 오늘 여행을 간다고 했어."
  ],
  "k.m2.sentence.voice/g2-3": [
    "이 책은 많은 학생들에 의해 읽혀졌다.",
    "그 문제는 우리 모둠에 의해 해결되어졌다."
  ],
  "k.m2.sentence.voice/g3-1": [
    "주어가 남에게 동작을 하게 하는 사동 표현이다"
  ],
  "k.m2.sentence.voice/g3-2": [
    "긴 말을 간추려 핵심을 전하면서 말한 사람을 밝힐 수 있어서"
  ],
  "k.m2.sentence.voice/g3-3": [
    "누가 했는지 밝혀 '우리 모둠은 조사하고 결과를 정리해 발표를 준비했다.'처럼 능동으로 쓴다"
  ],
  "k.m2.sentence.theme/c1": [
    "먹을 만큼만 받는 것"
  ],
  "k.m2.sentence.theme/c2": [
    "홑문장"
  ],
  "k.m2.sentence.theme/p1": [
    "짧게 끊은 글과 까닭을 이어 쓴 긴 글 가운데 어느 쪽이 더 설득력 있는가"
  ],
  "k.m2.sentence.theme/p2": [
    [
      "서윤",
      "짧게 끊어 써야 한눈에 들어오고 힘 있게 느껴진다"
    ],
    [
      "도현",
      "까닭과 결과가 한 문장 안에서 이어져야 고개를 끄덕인다"
    ]
  ],
  "k.m2.sentence.theme/r1": [
    "명령처럼 들릴 수 있다.",
    "까닭과 결과가 이어지지 않아 고개를 끄덕이기 어렵다."
  ],
  "k.m2.sentence.theme/r2": [
    "앞 내용이 뒤에 오는 제안의 까닭임을 보여 준다"
  ],
  "k.m2.ut.sentence/r1-01": [
    "언니가"
  ],
  "k.m2.ut.sentence/r1-02": [
    "독립어"
  ],
  "k.m2.ut.sentence/r1-03": [
    "동생이 밥을 먹었다."
  ],
  "k.m2.ut.sentence/r1-04": [
    "원인"
  ],
  "k.m2.ut.sentence/r1-05": [
    "명사절"
  ],
  "k.m2.ut.sentence/r1-06": [
    "부사절"
  ],
  "k.m2.ut.sentence/r1-07": [
    "안기다"
  ],
  "k.m2.ut.sentence/r1-08": [
    "직접 인용"
  ],
  "k.m2.ut.sentence/r1-09": [
    "얼음이 물이 되었다.",
    "그것은 내 연필이 아니다."
  ],
  "k.m2.ut.sentence/r1-10": [
    [
      "와",
      "독립어"
    ],
    [
      "이",
      "관형어"
    ],
    [
      "정말",
      "부사어"
    ]
  ],
  "k.m2.ut.sentence/r1-11": [
    "우리 가족은 주말에 할머니 댁에서 김장을 했다."
  ],
  "k.m2.ut.sentence/r1-12": [
    "누나는 피아노를 치고 나는 노래를 부른다.",
    "산에 가거나 바다에 가자."
  ],
  "k.m2.ut.sentence/r1-13": [
    "목적어"
  ],
  "k.m2.ut.sentence/r1-14": [
    "고양이가 개에게 물렸다."
  ],
  "k.m2.ut.sentence/r1-15": [
    "겹문장"
  ],
  "k.m2.ut.sentence/r1-16": [
    "큰, 높은, 꺼냈다"
  ],
  "k.m2.ut.sentence/r1-17": [
    "서술어가 하나라서 홑문장이다.",
    "'열심히'는 부사어이다."
  ],
  "k.m2.ut.sentence/r1-18": [
    "비가 그친 바로 뒤에 무지개가 떴다는 시간 관계"
  ],
  "k.m2.ut.sentence/r1-19": [
    [
      "아이가 모기에게 물렸다.",
      "피동 접미사 -리-"
    ],
    [
      "규칙이 새로 정해졌다.",
      "-어지다"
    ],
    [
      "그 일은 잘 해결되었다.",
      "-되다"
    ]
  ],
  "k.m2.ut.sentence/r1-20": [
    "어제 친구가 그날 비가 온다고 했어."
  ],
  "k.m2.ut.sentence/r1-21": [
    "앞 문장은 서술절을, 뒤 문장은 관형절을 안은 문장이다"
  ],
  "k.m2.ut.sentence/r1-22": [
    "옷을 입고 밖에 나갔다.",
    "숙제를 하고 잠을 잤다."
  ],
  "k.m2.ut.sentence/r1-23": [
    "'읽다'에 '-히-'가 붙은 피동 표현으로, 책이 주어가 되었다"
  ],
  "k.m2.ut.sentence/r1-24": [
    "관형사는 서술어가 될 수 없지만, 형용사의 관형사형은 관형절을 만든다.",
    "서술절에는 따로 붙는 표지가 없다.",
    "간접 인용에는 조사 '고'를 붙인다."
  ],
  "k.m2.ut.sentence/r1-25": [
    "관형절을 안은 앞 문장이 '-면'으로 뒤 문장과 종속적으로 이어졌다"
  ],
  "k.m2.ut.sentence/r2-01": [
    "보어"
  ],
  "k.m2.ut.sentence/r2-02": [
    "관형어"
  ],
  "k.m2.ut.sentence/r2-03": [
    "밝은 달이 떴다."
  ],
  "k.m2.ut.sentence/r2-04": [
    "목적"
  ],
  "k.m2.ut.sentence/r2-05": [
    "서술절"
  ],
  "k.m2.ut.sentence/r2-06": [
    "피동 표현"
  ],
  "k.m2.ut.sentence/r2-07": [
    "사용되다"
  ],
  "k.m2.ut.sentence/r2-08": [
    "고"
  ],
  "k.m2.ut.sentence/r2-09": [
    "어제",
    "친구에게"
  ],
  "k.m2.ut.sentence/r2-10": [
    [
      "새가 노래한다.",
      "홑문장"
    ],
    [
      "새가 노래하고 꽃이 핀다.",
      "이어진문장"
    ],
    [
      "노래하는 새가 예쁘다.",
      "안은문장"
    ]
  ],
  "k.m2.ut.sentence/r2-11": [
    "양보"
  ],
  "k.m2.ut.sentence/r2-12": [
    "어제 본 영화가 재미있었다.",
    "형이 만든 의자는 튼튼하다."
  ],
  "k.m2.ut.sentence/r2-13": [
    "멀리 산이 보인다."
  ],
  "k.m2.ut.sentence/r2-14": [
    "친구가 나에게 숙제를 했느냐고 물었다."
  ],
  "k.m2.ut.sentence/r2-15": [
    "서술절"
  ],
  "k.m2.ut.sentence/r2-16": [
    "'그는 의사가 아니다'의 '의사가'는 보어이다.",
    "'나는 친구에게 전화했다'의 '친구에게'는 부사어이다."
  ],
  "k.m2.ut.sentence/r2-17": [
    "동생이 그림을 그렸다. 나는 그 그림을 벽에 붙였다."
  ],
  "k.m2.ut.sentence/r2-18": [
    "'눈이 내리고 바람이 분다'는 이어진문장, '눈이 내리는 밤이 깊다'는 안은문장이다"
  ],
  "k.m2.ut.sentence/r2-19": [
    "문이 저절로 열려졌다.",
    "답이 쉽게 풀려졌다."
  ],
  "k.m2.ut.sentence/r2-20": [
    "학교 앞 신호등이 고쳐졌다."
  ],
  "k.m2.ut.sentence/r2-21": [
    "줄"
  ],
  "k.m2.ut.sentence/r2-22": [
    "동생이 자기도 가겠다고 했다.",
    "선생님께서 내일 시험을 본다고 하셨다."
  ],
  "k.m2.ut.sentence/r2-23": [
    "피동문이라 창문을 깬 사람이 드러나지 않았기 때문에"
  ],
  "k.m2.ut.sentence/r2-24": [
    [
      "새 신발이 발에 꼭 맞았다.",
      "관형사가 꾸미는 홑문장"
    ],
    [
      "편지가 동생에게 전해졌다.",
      "피동 표현"
    ],
    [
      "아빠는 일찍 오겠다고 하셨다.",
      "간접 인용"
    ]
  ],
  "k.m2.ut.sentence/r2-25": [
    "민지가 자기는 나를 믿는다고 했어."
  ],
  "k.m2.ut.sentence/r3-01": [
    "부사어"
  ],
  "k.m2.ut.sentence/r3-02": [
    "주어와 서술어의 관계가 몇 번 나타나는가"
  ],
  "k.m2.ut.sentence/r3-03": [
    "대등하게 이어진 문장"
  ],
  "k.m2.ut.sentence/r3-04": [
    "대조"
  ],
  "k.m2.ut.sentence/r3-05": [
    "관형절"
  ],
  "k.m2.ut.sentence/r3-06": [
    "잡히다"
  ],
  "k.m2.ut.sentence/r3-07": [
    "닫혀지다"
  ],
  "k.m2.ut.sentence/r3-08": [
    "일어나라고"
  ],
  "k.m2.ut.sentence/r3-09": [
    "연필을",
    "공책을"
  ],
  "k.m2.ut.sentence/r3-10": [
    "그 책은 동화책이 아니다."
  ],
  "k.m2.ut.sentence/r3-11": [
    [
      "나는 [그가 웃음]을 보았다.",
      "명사절"
    ],
    [
      "그는 [얼굴이 붉어지도록] 웃었다.",
      "부사절"
    ],
    [
      "그는 [다시 오겠다고] 말했다.",
      "인용절"
    ]
  ],
  "k.m2.ut.sentence/r3-12": [
    "형은 축구를 좋아하고 나는 야구를 좋아한다."
  ],
  "k.m2.ut.sentence/r3-13": [
    "도둑이 경찰에게 잡혔다.",
    "다리가 새로 만들어졌다."
  ],
  "k.m2.ut.sentence/r3-14": [
    "형이 함께 청소하자고 했다."
  ],
  "k.m2.ut.sentence/r3-15": [
    "능동"
  ],
  "k.m2.ut.sentence/r3-16": [
    "앞 문장은 홑문장, 뒤 문장은 '새로운' 속에 서술어가 숨은 겹문장이다"
  ],
  "k.m2.ut.sentence/r3-17": [
    "두 문장이 '-지만'으로 대등하게 이어졌다.",
    "앞 문장에 명사절이 안겨 있다."
  ],
  "k.m2.ut.sentence/r3-18": [
    [
      "그림이 벽에 걸려졌다.",
      "그림이 벽에 걸렸다."
    ],
    [
      "선생님께서 \"조용히 해라.\"고 하셨다.",
      "선생님께서 조용히 하라고 하셨다."
    ],
    [
      "이 글은 많은 학생들에 의해 읽혀졌다.",
      "많은 학생들이 이 글을 읽었다."
    ]
  ],
  "k.m2.ut.sentence/r3-19": [
    "'소식'을 꾸미는 관형절"
  ],
  "k.m2.ut.sentence/r3-20": [
    "'우리 모둠은 자료를 모아 표를 만들고 결론을 내렸다.'처럼 누가 했는지 밝혀 쓴다"
  ],
  "k.m2.ut.sentence/r3-21": [
    "도서관의 좋은 점과 내가 하는 일을 두세 문장으로 나누어 쓴다"
  ],
  "k.m2.ut.sentence/r3-22": [
    "능동문, 행위자인 경찰이 주어로 앞에 나오기 때문에"
  ],
  "k.m2.ut.sentence/r3-23": [
    "직접 인용이 들어 있다.",
    "'모습'을 꾸미는 관형절이 안겨 있다."
  ],
  "k.m2.ut.sentence/r3-24": [
    "㉡"
  ],
  "k.m2.ut.sentence/r3-25": [
    "까닭·조건·대조처럼 생각과 생각의 관계를 한 문장 안에 드러낼 수 있다"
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

const nodeIds = ["k.m2.sentence.simple", "k.m2.sentence.complex", "k.m2.sentence.voice", "k.m2.sentence.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m2.ut.sentence");
if (!ut) throw new Error("k.m2.ut.sentence 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 국어 문장의 짜임과 표현 정답 (T181)", () => {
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

  it("고르기 문제의 힌트·풀이는 보기 자리(첫째·둘째…)를 가리키지 않는다", () => {
    const ordinal = /첫째|둘째|셋째|넷째|다섯째|첫 번째|두 번째|세 번째|네 번째/;
    for (const [key, p] of graded) {
      if (p.answer.kind !== "choice") continue;
      const text = [...(p.hints ?? []), p.solution ?? ""].join(" ");
      expect(ordinal.test(text), key).toBe(false);
    }
  });
});

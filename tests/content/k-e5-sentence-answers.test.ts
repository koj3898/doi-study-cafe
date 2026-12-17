import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 국어 7단원 올바른 문장과 표준어·방언 (T163) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(문장 성분·호응·표준어와 방언)는 2022 개정 성취기준 6국04-04·6국04-02와 국정 교과서 5-2 2·4단원으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e5.sentence.parts/c1": [
    "고양이가"
  ],
  "k.e5.sentence.parts/c2": [
    "맑다"
  ],
  "k.e5.sentence.parts/c3": [
    "편지를"
  ],
  "k.e5.sentence.parts/p1": [
    "형이"
  ],
  "k.e5.sentence.parts/p2": [
    [
      "주어",
      "누가? 무엇이?"
    ],
    [
      "목적어",
      "무엇을? 누구를?"
    ],
    [
      "서술어",
      "어찌하다? 어떠하다? 무엇이다?"
    ]
  ],
  "k.e5.sentence.parts/r1": [
    "아빠는 커다란 돗자리를 펴셨다.",
    "동생은 비눗방울을 불었다.",
    "엄마는 맛있는 김밥을 꺼내셨다."
  ],
  "k.e5.sentence.parts/r2": [
    "햇살이"
  ],
  "k.e5.sentence.parts/r3": [
    "'돗자리'를 꾸며 준다"
  ],
  "k.e5.sentence.parts/a1": [
    "선생님께서"
  ],
  "k.e5.sentence.parts/a2": [
    "꽃이 활짝 피었다.",
    "강물이 천천히 흐른다."
  ],
  "k.e5.sentence.parts/a3": [
    "언니가",
    "책을",
    "읽는다"
  ],
  "k.e5.sentence.parts/a4": [
    "연습했다"
  ],
  "k.e5.sentence.parts/a5": [
    [
      "강아지가",
      "주어"
    ],
    [
      "공을",
      "목적어"
    ],
    [
      "신나게",
      "꾸며 주는 말"
    ]
  ],
  "k.e5.sentence.parts/d1": [
    "듣는 사람이 누구인지 상황으로 알 수 있어서"
  ],
  "k.e5.sentence.parts/d2": [
    "코가"
  ],
  "k.e5.sentence.parts/g1-1": [
    "나는 빵을 먹었다."
  ],
  "k.e5.sentence.parts/g1-2": [
    "바람이 시원하게 분다.",
    "바람이 시원하게 분다",
    "시원하게 바람이 분다.",
    "시원하게 바람이 분다"
  ],
  "k.e5.sentence.parts/g1-3": [
    "아기가 잔다."
  ],
  "k.e5.sentence.parts/g2-1": [
    "'지금 비가 온다.'의 주어는 '지금'이다."
  ],
  "k.e5.sentence.parts/g2-2": [
    "누나가",
    "멋진",
    "그림을",
    "그렸다"
  ],
  "k.e5.sentence.parts/g2-3": [
    "'동생이 운다.' — 우는 사람(주어)에는 '이/가'가 어울린다"
  ],
  "k.e5.sentence.parts/g3-1": [
    "책을"
  ],
  "k.e5.sentence.parts/g3-2": [
    [
      "어찌하다 (움직임)",
      "아이들이 달린다."
    ],
    [
      "어떠하다 (모양·상태)",
      "바다가 넓다."
    ],
    [
      "무엇이다",
      "고래는 동물이다."
    ]
  ],
  "k.e5.sentence.parts/g3-3": [
    "목적어"
  ],
  "k.e5.sentence.agree/c1": [
    "할아버지께서 신문을 읽으신다."
  ],
  "k.e5.sentence.agree/c2": [
    "않겠다"
  ],
  "k.e5.sentence.agree/c3": [
    "~ 때문이다"
  ],
  "k.e5.sentence.agree/p1": [
    "내 꿈은 요리사가 되는 것이다."
  ],
  "k.e5.sentence.agree/p2": [
    [
      "아마",
      "~ㄹ 것이다"
    ],
    [
      "만약",
      "~(으)면"
    ],
    [
      "절대로",
      "~지 않다"
    ]
  ],
  "k.e5.sentence.agree/r1": [
    "(가) 지난주에 우리 반은 박물관에 다녀올 것이다.",
    "(다) 왜냐하면 오래된 그릇이 신기했다."
  ],
  "k.e5.sentence.agree/r2": [
    "왜냐하면 오래된 그릇이 신기했기 때문이다."
  ],
  "k.e5.sentence.agree/r3": [
    "다녀왔다",
    "다녀왔습니다",
    "다녀왔어요"
  ],
  "k.e5.sentence.agree/a1": [
    "만약 비가 오면 소풍을 미룰 것이다."
  ],
  "k.e5.sentence.agree/a2": [
    "삼촌께서 집에 왔다."
  ],
  "k.e5.sentence.agree/a3": [
    "갈 것이다",
    "가겠다",
    "간다",
    "갈 거야",
    "가요",
    "갈 거예요",
    "갑니다",
    "가겠습니다",
    "갈 겁니다"
  ],
  "k.e5.sentence.agree/a4": [
    "이 문제는 아마 어려울 것이다."
  ],
  "k.e5.sentence.agree/a5": [
    [
      "할아버지께서 잔다.",
      "높임의 호응"
    ],
    [
      "내일 운동회를 했다.",
      "시간의 호응"
    ],
    [
      "나는 절대로 거짓말을 한다.",
      "꾸며 주는 말의 호응"
    ]
  ],
  "k.e5.sentence.agree/d1": [
    "어제 할머니께서 우리 집에 오셨다."
  ],
  "k.e5.sentence.agree/d2": [
    "비록 키는 작지만 힘은 세다."
  ],
  "k.e5.sentence.agree/g1-1": [
    "내가 하고 싶은 것은 그림을 그리는 것이다."
  ],
  "k.e5.sentence.agree/g1-2": [
    "그 일은 결코 쉽지 않았다.",
    "그 일은 결코 쉽지 않았다",
    "그 일은 전혀 쉽지 않았다.",
    "그 일은 전혀 쉽지 않았다",
    "그 일은 별로 쉽지 않았다.",
    "그 일은 별로 쉽지 않았다"
  ],
  "k.e5.sentence.agree/g1-3": [
    "'께서', '말씀', '-시-'"
  ],
  "k.e5.sentence.agree/g2-1": [
    "나는 내일 일찍 일어날 것이다.",
    "아마 동생은 지금 자고 있을 것이다.",
    "형은 결코 약속을 어기지 않는다."
  ],
  "k.e5.sentence.agree/g2-2": [
    "할머니께서는",
    "전혀",
    "피곤해하시지",
    "않았다"
  ],
  "k.e5.sentence.agree/g2-3": [
    "'왜냐하면'에 맞게 '빠르기 때문입니다'로 고친다"
  ],
  "k.e5.sentence.agree/g3-1": [
    "저의 장점은 친구를 잘 도와준다는 것입니다."
  ],
  "k.e5.sentence.agree/g3-2": [
    [
      "어제 눈이 올 것이다.",
      "어제 눈이 왔다."
    ],
    [
      "아버지가 밥을 먹는다.",
      "아버지께서 진지를 드신다."
    ],
    [
      "나는 별로 배가 고프다.",
      "나는 별로 배가 고프지 않다."
    ]
  ],
  "k.e5.sentence.agree/g3-3": [
    "텐데",
    "것이다",
    "거야"
  ],
  "k.e5.sentence.agree/g4-1": [
    "선생님께서는 내일 결코 늦지 않으실 것이다."
  ],
  "k.e5.sentence.agree/g4-2": [
    "할아버지는 나에게 동화책을 주었다.",
    "왜냐하면 그림이 무척 재미있어 보인다."
  ],
  "k.e5.sentence.agree/g4-3": [
    [
      "우리 형은 절대로 숙제를 미룬다.",
      "'미룬다'를 '미루지 않는다'로"
    ],
    [
      "내일 우리는 수영장에 갔다.",
      "'갔다'를 '갈 것이다'로"
    ],
    [
      "이모께서 집에 왔다.",
      "'왔다'를 '오셨다'로"
    ],
    [
      "내 목표는 책을 많이 읽겠다.",
      "'읽겠다'를 '읽는 것이다'로"
    ]
  ],
  "k.e5.sentence.dialect/c1": [
    "여러 사람이 함께 쓰도록 정한 말"
  ],
  "k.e5.sentence.dialect/c2": [
    "지역의 삶과 문화가 담긴 말이다"
  ],
  "k.e5.sentence.dialect/c3": [
    "어서 오세요",
    "어서 오세요.",
    "어서 오십시오",
    "어서 오십시오."
  ],
  "k.e5.sentence.dialect/p1": [
    "전국에 방송되는 뉴스를 전할 때"
  ],
  "k.e5.sentence.dialect/p2": [
    [
      "표준어",
      "어느 지역 사람과도 뜻을 정확히 주고받는다"
    ],
    [
      "방언",
      "지역의 문화와 정겨운 느낌이 살아 있다"
    ]
  ],
  "k.e5.sentence.dialect/r1": [
    "정구지"
  ],
  "k.e5.sentence.dialect/r2": [
    "엄마: 부추를 할머니 동네에서는 정구지라고 불러."
  ],
  "k.e5.sentence.dialect/r3": [
    "모르는 말은 물어보고, 정답게 느꼈다"
  ],
  "k.e5.sentence.dialect/a1": [
    "친구가 알아듣기 쉽게 표준어로 다시 말해 준다"
  ],
  "k.e5.sentence.dialect/a2": [
    "전교생 앞에서 학급 대표로 발표할 때",
    "교과서에 실을 글을 쓸 때",
    "다른 지역 관광객에게 길을 알려 줄 때"
  ],
  "k.e5.sentence.dialect/a3": [
    "인물의 고향과 정겨운 느낌을 생생하게 나타내려고"
  ],
  "k.e5.sentence.dialect/a4": [
    [
      "제주 할머니 댁에 손님이 오셨을 때 할머니께서",
      "혼저 옵서예"
    ],
    [
      "백화점 안내 방송에서",
      "어서 오십시오, 고객 여러분"
    ]
  ],
  "k.e5.sentence.dialect/a5": [
    "도시에도 그 지역의 방언이 있고, 사람들은 상황에 따라 골라 쓴다"
  ],
  "k.e5.sentence.dialect/d1": [
    "그 말을 모르는 사람과 이야기할 때는 쉬운 말로 풀어 준다"
  ],
  "k.e5.sentence.dialect/d2": [
    "방언 속에 그 지역의 옛말과 생활 모습이 담겨 있어서"
  ],
  "k.e5.sentence.dialect/g1-1": [
    "할머니, 진지 잡수셨어요?"
  ],
  "k.e5.sentence.dialect/g1-2": [
    "어느 지역 사람이든 내용을 정확히 알아들어야 해서"
  ],
  "k.e5.sentence.dialect/g1-3": [
    "방언"
  ],
  "k.e5.sentence.dialect/g2-1": [
    "고향 친구 둘이 오랜만에 만나 반갑게 인사한다."
  ],
  "k.e5.sentence.dialect/g2-2": [
    "지역의 말과 그 속에 담긴 문화가 사라질 수 있다"
  ],
  "k.e5.sentence.dialect/g2-3": [
    [
      "전학 온 친구에게 학교 규칙을 설명할 때",
      "표준어로 또박또박"
    ],
    [
      "할머니 댁에서 이웃 어른들과 정답게 이야기할 때",
      "그 동네 방언도 함께"
    ],
    [
      "의사 선생님이 어린 환자에게 병을 설명할 때",
      "어려운 전문 용어를 쉬운 말로 풀어서"
    ]
  ],
  "k.e5.sentence.dialect/g3-1": [
    "인물의 고향이나 정겨운 느낌이 덜 드러난다"
  ],
  "k.e5.sentence.dialect/g3-2": [
    "\"저는 우리 동네 말 '정구지'를 소개하겠습니다.\"",
    "\"정구지는 표준어로 '부추'라는 뜻입니다.\"",
    "\"그래서 할머니께서는 부추 부침개를 '정구지 부침개'라고 부르십니다.\"",
    "\"오늘 소개한 말을 한번 따라 해 볼까요?\""
  ],
  "k.e5.sentence.dialect/g3-3": [
    "같은 작품 안에서도 인물과 상황에 따라 말을 골라 쓴다"
  ],
  "k.e5.sentence.theme/c1": [
    "릴리퍼트",
    "소인국 릴리퍼트"
  ],
  "k.e5.sentence.theme/c2": [
    "왕자가 둥근 쪽부터 깨다가 손가락을 베어서"
  ],
  "k.e5.sentence.theme/p1": [
    "달걀 깨는 방법을 법으로 정한 것은 잘한 일일까?"
  ],
  "k.e5.sentence.theme/p2": [
    [
      "지후",
      "법으로 정한 것은 잘한 일이다"
    ],
    [
      "하윤",
      "각자 정해도 될 일을 법으로 정해 다툼이 커졌다"
    ]
  ],
  "k.e5.sentence.theme/r1": [
    "두 나라는 '달걀을 어느 쪽부터 깨야 하는가'를 두고 오랫동안 싸웠다."
  ],
  "k.e5.sentence.theme/r2": [
    "왕자가 달걀을 깨다가 손가락을 베었다"
  ],
  "k.e5.ut.sentence/r1-01": [
    "아이들이"
  ],
  "k.e5.ut.sentence/r1-02": [
    "예쁘다"
  ],
  "k.e5.ut.sentence/r1-03": [
    "차를"
  ],
  "k.e5.ut.sentence/r1-04": [
    "주어"
  ],
  "k.e5.ut.sentence/r1-05": [
    "선생님께서 칠판에 글씨를 쓰신다."
  ],
  "k.e5.ut.sentence/r1-06": [
    "않다"
  ],
  "k.e5.ut.sentence/r1-07": [
    "표준어"
  ],
  "k.e5.ut.sentence/r1-08": [
    "지역에 따라 다르게 쓰는 말이다"
  ],
  "k.e5.ut.sentence/r1-09": [
    "누나가 피아노를 친다.",
    "동생이 우유를 마신다."
  ],
  "k.e5.ut.sentence/r1-10": [
    "어제 우리는 영화를 보았다."
  ],
  "k.e5.ut.sentence/r1-11": [
    "오면"
  ],
  "k.e5.ut.sentence/r1-12": [
    "표준어"
  ],
  "k.e5.ut.sentence/r1-13": [
    [
      "새가",
      "주어"
    ],
    [
      "노래를",
      "목적어"
    ],
    [
      "부른다",
      "서술어"
    ]
  ],
  "k.e5.ut.sentence/r1-14": [
    "삼촌께서",
    "나무를",
    "심으셨다"
  ],
  "k.e5.ut.sentence/r1-15": [
    "내일은 아마 눈이 올 것이다."
  ],
  "k.e5.ut.sentence/r1-16": [
    "주어 '꿈은'과 서술어가 어울리지 않는다"
  ],
  "k.e5.ut.sentence/r1-17": [
    "나는 절대로 편식을 한다.",
    "왜냐하면 배가 아팠다."
  ],
  "k.e5.ut.sentence/r1-18": [
    "\"우리 동네에서 부추를 부르는 말이야.\""
  ],
  "k.e5.ut.sentence/r1-19": [
    "동생이 그림을 그렸다."
  ],
  "k.e5.ut.sentence/r1-20": [
    [
      "할아버지께서 진지를 먹었다.",
      "할아버지께서 진지를 드셨다."
    ],
    [
      "나는 별로 졸리다.",
      "나는 별로 졸리지 않다."
    ],
    [
      "내일 비가 왔다.",
      "내일 비가 올 것이다."
    ]
  ],
  "k.e5.ut.sentence/r1-21": [
    "키가"
  ],
  "k.e5.ut.sentence/r1-22": [
    "인물의 고향과 정겨운 느낌을 생생하게 드러내려고"
  ],
  "k.e5.ut.sentence/r1-23": [
    "그 영화는 전혀 재미없지 않았다.",
    "그 영화는 전혀 재미없지 않았다"
  ],
  "k.e5.ut.sentence/r1-24": [
    "할머니께서는 아마 지금 주무시고 계실 것이다."
  ],
  "k.e5.ut.sentence/r1-25": [
    "지난주에 저는 수영 대회에 나갈 거예요.",
    "왜냐하면 할머니의 마음이 담겨 있어요."
  ],
  "k.e5.ut.sentence/r2-01": [
    "잔다"
  ],
  "k.e5.ut.sentence/r2-02": [
    "강아지가"
  ],
  "k.e5.ut.sentence/r2-03": [
    "목적어"
  ],
  "k.e5.ut.sentence/r2-04": [
    "~ 때문이다"
  ],
  "k.e5.ut.sentence/r2-05": [
    "내일 우리 반은 체험 학습을 간다."
  ],
  "k.e5.ut.sentence/r2-06": [
    "표준어"
  ],
  "k.e5.ut.sentence/r2-07": [
    "방언"
  ],
  "k.e5.ut.sentence/r2-08": [
    "'사과'를 꾸며 준다"
  ],
  "k.e5.ut.sentence/r2-09": [
    [
      "만약",
      "~(으)면"
    ],
    [
      "비록",
      "~지만"
    ],
    [
      "아마",
      "~ㄹ 것이다"
    ]
  ],
  "k.e5.ut.sentence/r2-10": [
    "형이"
  ],
  "k.e5.ut.sentence/r2-11": [
    "이모께서 선물을 주셨다.",
    "할아버지께서 산책하신다."
  ],
  "k.e5.ut.sentence/r2-12": [
    "정다운 느낌을 살릴 수 있어 자연스럽다"
  ],
  "k.e5.ut.sentence/r2-13": [
    "썼다",
    "썼어요",
    "썼습니다"
  ],
  "k.e5.ut.sentence/r2-14": [
    "할머니께서",
    "책을",
    "읽으신다"
  ],
  "k.e5.ut.sentence/r2-15": [
    "나는 절대로 거짓말을 하지 않는다."
  ],
  "k.e5.ut.sentence/r2-16": [
    "작은 새가 높이 난다.",
    "아기가 방긋 웃는다."
  ],
  "k.e5.ut.sentence/r2-17": [
    "내가 좋아하는 운동은 축구이다."
  ],
  "k.e5.ut.sentence/r2-18": [
    [
      "학급 신문에 기사를 쓸 때",
      "표준어"
    ],
    [
      "고향 할머니와 정답게 통화할 때",
      "방언도 자연스럽다"
    ],
    [
      "요리사가 처음 요리를 배우는 어린이에게 설명할 때",
      "전문 용어를 쉬운 말로 풀어서"
    ]
  ],
  "k.e5.ut.sentence/r2-19": [
    "'잠시 후'에 맞게 '시작하겠습니다'로 고친다"
  ],
  "k.e5.ut.sentence/r2-20": [
    "목적어"
  ],
  "k.e5.ut.sentence/r2-21": [
    "방언에 담긴 지역의 문화와 옛말이 사라질 수 있다"
  ],
  "k.e5.ut.sentence/r2-22": [
    "아버지께서는",
    "결코",
    "화내지",
    "않으셨다"
  ],
  "k.e5.ut.sentence/r2-23": [
    "해가 뜬다."
  ],
  "k.e5.ut.sentence/r2-24": [
    [
      "할머니께서 시장에 갔다.",
      "'갔다'를 '가셨다'로"
    ],
    [
      "내 목표는 매일 운동하겠다.",
      "'운동하겠다'를 '운동하는 것이다'로"
    ],
    [
      "어제 비가 올 것이다.",
      "'올 것이다'를 '왔다'로"
    ]
  ],
  "k.e5.ut.sentence/r2-25": [
    "제주의 말과 문화가 담긴 인사말이다"
  ],
  "k.e5.ut.sentence/r3-01": [
    "구름이"
  ],
  "k.e5.ut.sentence/r3-02": [
    "서술어"
  ],
  "k.e5.ut.sentence/r3-03": [
    "탄다"
  ],
  "k.e5.ut.sentence/r3-04": [
    "~(으)면"
  ],
  "k.e5.ut.sentence/r3-05": [
    "-시-"
  ],
  "k.e5.ut.sentence/r3-06": [
    "표준어"
  ],
  "k.e5.ut.sentence/r3-07": [
    "쓰면 안 되는 틀린 말이다"
  ],
  "k.e5.ut.sentence/r3-08": [
    "께서"
  ],
  "k.e5.ut.sentence/r3-09": [
    "신문을"
  ],
  "k.e5.ut.sentence/r3-10": [
    "나는 내일 일찍 잘 것이다.",
    "아마 지금쯤 도착했을 것이다.",
    "비록 힘들지만 끝까지 하겠다."
  ],
  "k.e5.ut.sentence/r3-11": [
    "표준어로 다시 쉽게 말해 준다"
  ],
  "k.e5.ut.sentence/r3-12": [
    "갈 것이다",
    "가겠다",
    "간다",
    "갈 거야",
    "가요",
    "갈 거예요",
    "갑니다",
    "가겠습니다",
    "갈 겁니다"
  ],
  "k.e5.ut.sentence/r3-13": [
    [
      "어찌하다",
      "물이 흐른다."
    ],
    [
      "어떠하다",
      "밤이 조용하다."
    ],
    [
      "무엇이다",
      "이것은 연필이다."
    ]
  ],
  "k.e5.ut.sentence/r3-14": [
    "선생님께서 우리에게 말씀하셨다."
  ],
  "k.e5.ut.sentence/r3-15": [
    "우리는",
    "점심을",
    "먹었다"
  ],
  "k.e5.ut.sentence/r3-16": [
    "봄이 왔다.",
    "개나리가 노랗게 피었다.",
    "바람이 살랑살랑 불었다."
  ],
  "k.e5.ut.sentence/r3-17": [
    "왜냐하면 숙제를 하느라 늦게 잤기 때문이다."
  ],
  "k.e5.ut.sentence/r3-18": [
    "인물의 느낌을 살릴 수 있어 좋다"
  ],
  "k.e5.ut.sentence/r3-19": [
    [
      "어머니께서 잔다.",
      "높임의 호응"
    ],
    [
      "어제 눈이 내릴 것이다.",
      "시간의 호응"
    ],
    [
      "내 꿈은 화가가 되고 싶다.",
      "주어와 서술어의 호응"
    ]
  ],
  "k.e5.ut.sentence/r3-20": [
    "동생이 / 장난감이"
  ],
  "k.e5.ut.sentence/r3-21": [
    "저의 장점은 약속을 잘 지킨다는 것입니다."
  ],
  "k.e5.ut.sentence/r3-22": [
    "같은 동네 할머니들이 마을 정자에서 이야기를 나눈다."
  ],
  "k.e5.ut.sentence/r3-23": [
    "나는 그 책을 아직 읽지 않았다.",
    "나는 그 책을 아직 읽지 않았다"
  ],
  "k.e5.ut.sentence/r3-24": [
    "비록 비가 왔지만 할아버지께서는 산책을 나가셨다."
  ],
  "k.e5.ut.sentence/r3-25": [
    "'오늘 비가 왔다.'의 주어는 '오늘'이다.",
    "'꽃이 예쁘다.'의 서술어는 '꽃이'이다."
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

const nodeIds = ["k.e5.sentence.parts", "k.e5.sentence.agree", "k.e5.sentence.dialect", "k.e5.sentence.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e5.ut.sentence");
if (!ut) throw new Error("k.e5.ut.sentence 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 국어 올바른 문장과 표준어·방언 정답 (T163)", () => {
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

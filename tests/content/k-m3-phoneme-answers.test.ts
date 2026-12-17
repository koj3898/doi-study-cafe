import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 국어 1단원 음운·문자 체계와 어휘 (T189) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(우리말 음운 체계, 훈민정음 창제 원리, 단어의 짜임과 새말, 한글 맞춤법 제1·2항 원리, 어휘 체계와 양상)는 2022 개정 성취기준 9국04-01·9국04-02·9국04-06·9국04-07·9국04-08과 「한글 맞춤법」·「표준어 규정」으로 검토했다. 「훈민정음」 어제 서문은 저작권이 없는 원문(1446)을 현대어로 새로 풀어 옮겼고, 나머지 기사·대화·의견·예시 글은 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m3.phoneme.system/c1": [
    "ㄷ과 ㅌ이라는 서로 다른 음운"
  ],
  "k.m3.phoneme.system/c2": [
    "19개"
  ],
  "k.m3.phoneme.system/c3": [
    "음운"
  ],
  "k.m3.phoneme.system/p1": [
    [
      "ㅁ",
      "비음"
    ],
    [
      "ㅅ",
      "마찰음"
    ],
    [
      "ㅈ",
      "파찰음"
    ]
  ],
  "k.m3.phoneme.system/p2": [
    "ㅣ",
    "ㅔ",
    "ㅐ"
  ],
  "k.m3.phoneme.system/r1": [
    "그래서 어리석은 백성이 말하고자 하는 바가 있어도 끝내 제 뜻을 펴지 못하는 사람이 많다.",
    "사람마다 쉽게 익혀 날마다 쓰는 데 편하게 하고자 할 따름이다."
  ],
  "k.m3.phoneme.system/r2": [
    "가획"
  ],
  "k.m3.phoneme.system/r3": [
    "하늘, 땅, 사람"
  ],
  "k.m3.phoneme.system/a1": [
    "소리의 세기(예사소리·된소리·거센소리)"
  ],
  "k.m3.phoneme.system/a2": [
    "ㅁ",
    "ㅍ"
  ],
  "k.m3.phoneme.system/a3": [
    [
      "ㅗ",
      "후설·중모음·원순"
    ],
    [
      "ㅣ",
      "전설·고모음·평순"
    ],
    [
      "ㅏ",
      "후설·저모음·평순"
    ]
  ],
  "k.m3.phoneme.system/a4": [
    "ㅈ"
  ],
  "k.m3.phoneme.system/a5": [
    "둘 다 코로 소리가 나는 비음이다"
  ],
  "k.m3.phoneme.system/d1": [
    "ㅕ"
  ],
  "k.m3.phoneme.system/d2": [
    "ㅚ"
  ],
  "k.m3.phoneme.system/g1-1": [
    "ㄱ",
    "ㅋ"
  ],
  "k.m3.phoneme.system/g1-2": [
    "최소 대립쌍"
  ],
  "k.m3.phoneme.system/g1-3": [
    "1446",
    "1446년"
  ],
  "k.m3.phoneme.system/g2-1": [
    "백성이 쉽게 익혀 편하게 쓰는 것"
  ],
  "k.m3.phoneme.system/g2-2": [
    "ㅁ",
    "ㅂ",
    "ㅍ"
  ],
  "k.m3.phoneme.system/g2-3": [
    [
      "ㄱ",
      "혀뿌리가 목구멍을 막는 모양"
    ],
    [
      "ㅁ",
      "입 모양"
    ],
    [
      "ㅅ",
      "이 모양"
    ]
  ],
  "k.m3.phoneme.system/g3-1": [
    "글자 모양이 소리 내는 기관과 소리의 세기를 체계적으로 반영하기 때문에"
  ],
  "k.m3.phoneme.system/g3-2": [
    "ㅟ"
  ],
  "k.m3.phoneme.system/g3-3": [
    [
      "ㄴ",
      "잇몸소리·비음"
    ],
    [
      "ㅎ",
      "목청소리·마찰음"
    ],
    [
      "ㄹ",
      "잇몸소리·유음"
    ]
  ],
  "k.m3.phoneme.system/g4-1": [
    "'ㅂ, ㅃ, ㅍ'은 소리 나는 자리가 같고 세기만 다르다."
  ],
  "k.m3.phoneme.system/g4-2": [
    "ㅗ",
    "ㅚ"
  ],
  "k.m3.phoneme.system/g4-3": [
    [
      "굴 / 귤",
      "단모음과 이중 모음"
    ],
    [
      "살 / 쌀",
      "예사소리와 된소리"
    ],
    [
      "물 / 불",
      "비음과 파열음"
    ],
    [
      "감 / 검",
      "후설 저모음과 후설 중모음"
    ]
  ],
  "k.m3.phoneme.spelling/c1": [
    "접사 + 어근인 파생어"
  ],
  "k.m3.phoneme.spelling/c2": [
    "돌다리"
  ],
  "k.m3.phoneme.spelling/c3": [
    "어근"
  ],
  "k.m3.phoneme.spelling/p1": [
    [
      "'꼬치' 대신 '꽃이'",
      "어법에 맞도록(원래 모양 밝히기)"
    ],
    [
      "'학교에서'",
      "조사는 붙여 쓰기"
    ],
    [
      "'먹을 것'",
      "의존 명사 띄어 쓰기"
    ]
  ],
  "k.m3.phoneme.spelling/p2": [
    "[꼬치]로 소리 난다는 것을 안다",
    "어근이 '꽃'임을 찾는다",
    "원래 모양을 밝혀 '꽃이'로 적는다"
  ],
  "k.m3.phoneme.spelling/r1": [
    "이렇게 만든 말 가운데 '누리집'은 '누리(세상)'와 '집'을 합친 합성어이다."
  ],
  "k.m3.phoneme.spelling/r2": [
    "누구나 뜻을 쉽게 알 수 있게 하려고"
  ],
  "k.m3.phoneme.spelling/r3": [
    "어근 + 어근인 합성어"
  ],
  "k.m3.phoneme.spelling/a1": [
    "나도 할 수 있다."
  ],
  "k.m3.phoneme.spelling/a2": [
    "덮개",
    "맨발"
  ],
  "k.m3.phoneme.spelling/a3": [
    [
      "사과 한개",
      "사과 한 개"
    ],
    [
      "학교 에서",
      "학교에서"
    ],
    [
      "머거 봐",
      "먹어 봐"
    ]
  ],
  "k.m3.phoneme.spelling/a4": [
    "접사"
  ],
  "k.m3.phoneme.spelling/a5": [
    "'읽다'의 원래 모양을 밝혀 뜻을 쉽게 알아보게 하려고"
  ],
  "k.m3.phoneme.spelling/d1": [
    "바닷가"
  ],
  "k.m3.phoneme.spelling/d2": [
    "숫자"
  ],
  "k.m3.phoneme.spelling/g1-1": [
    "밤나무",
    "손목"
  ],
  "k.m3.phoneme.spelling/g1-2": [
    "동사 어근에 접사가 붙어 명사가 된 파생어다"
  ],
  "k.m3.phoneme.spelling/g1-3": [
    "새말",
    "신어"
  ],
  "k.m3.phoneme.spelling/g2-1": [
    [
      "누리집",
      "웹사이트"
    ],
    [
      "안전문",
      "스크린 도어"
    ],
    [
      "무인 안내기",
      "키오스크"
    ]
  ],
  "k.m3.phoneme.spelling/g2-2": [
    "뜻이 쉽게 떠오르고 사람들이 실제로 쓰고 싶어야 한다"
  ],
  "k.m3.phoneme.spelling/g2-3": [
    "원래 말의 뜻을 정확히 파악한다",
    "합성·파생으로 알기 쉬운 말을 만든다",
    "사람들이 쓰는지 살펴 다시 고친다"
  ],
  "k.m3.phoneme.spelling/g3-1": [
    "공부한 지 두 시간이 지났다.",
    "우리 집에서 놀자."
  ],
  "k.m3.phoneme.spelling/g3-2": [
    "젊음"
  ],
  "k.m3.phoneme.spelling/g3-3": [
    [
      "하늘",
      "단일어"
    ],
    [
      "논밭",
      "합성어"
    ],
    [
      "헛걸음",
      "파생어"
    ]
  ],
  "k.m3.phoneme.vocab/c1": [
    "마음"
  ],
  "k.m3.phoneme.vocab/c2": [
    "완곡어"
  ],
  "k.m3.phoneme.vocab/c3": [
    "지역 방언",
    "지역방언",
    "방언",
    "사투리"
  ],
  "k.m3.phoneme.vocab/p1": [
    [
      "전국 방송 뉴스",
      "표준어"
    ],
    [
      "고향 할머니와 통화",
      "그 지역 방언"
    ],
    [
      "의사끼리 환자 상태 의논",
      "전문어"
    ]
  ],
  "k.m3.phoneme.vocab/p2": [
    "듣는 사람이 누구인지 살핀다",
    "말하는 자리가 공적인지 사적인지 따진다",
    "그 사람이 알아듣기 쉬운 말을 고른다"
  ],
  "k.m3.phoneme.vocab/r1": [
    "\"할매, 이 정구지 지짐 억수로 맛있네예.\"",
    "\"그쟈? 니 많이 무라.\"",
    "할머니는 \"무슨 소리고?\" 하며 고개를 갸웃하셨다."
  ],
  "k.m3.phoneme.vocab/r2": [
    "게임을 즐기는 무리가 주로 쓰는 외국어와 분야 말"
  ],
  "k.m3.phoneme.vocab/r3": [
    "듣는 사람에 맞게 쉬운 말로 바꾸어 말해야 한다"
  ],
  "k.m3.phoneme.vocab/a1": [
    "버스는 바꿀 마땅한 말이 없어 굳어진 외래어, 미션은 '과제'로 바꿀 수 있는 외국어에 가깝다"
  ],
  "k.m3.phoneme.vocab/a2": [
    "가족",
    "공원"
  ],
  "k.m3.phoneme.vocab/a3": [
    [
      "정구지",
      "지역 방언"
    ],
    [
      "번트",
      "전문어"
    ],
    [
      "돌아가시다",
      "완곡어"
    ]
  ],
  "k.m3.phoneme.vocab/a4": [
    "은어"
  ],
  "k.m3.phoneme.vocab/a5": [
    "사투리가 틀린 건 아니지만, 여러 지역 사람이 듣는 자리라 표준어가 더 잘 통할 거야"
  ],
  "k.m3.phoneme.vocab/d1": [
    "파티"
  ],
  "k.m3.phoneme.vocab/d2": [
    "외국 대사를 맞는 공식 만찬"
  ],
  "k.m3.phoneme.vocab/g1-1": [
    "라디오",
    "피아노"
  ],
  "k.m3.phoneme.vocab/g1-2": [
    "외래어는 우리말처럼 굳어진 말, 외국어는 우리말로 바꿀 수 있는데 그대로 쓰는 말"
  ],
  "k.m3.phoneme.vocab/g1-3": [
    "전문어",
    "전문 용어",
    "전문용어"
  ],
  "k.m3.phoneme.vocab/g2-1": [
    "세대와 관심사에 따라 쓰는 말(사회 방언)이 달라서"
  ],
  "k.m3.phoneme.vocab/g2-2": [
    [
      "정구지",
      "부추"
    ],
    [
      "억수로",
      "매우"
    ],
    [
      "무라",
      "먹어라"
    ]
  ],
  "k.m3.phoneme.vocab/g2-3": [
    "말을 듣는 사람에 맞게 풀어 주었기 때문에"
  ],
  "k.m3.phoneme.vocab/g3-1": [
    "한 무리에서 재미로 쓰기 시작한다",
    "누리 소통망을 타고 널리 퍼진다",
    "새로운 말이 나오며 잘 쓰이지 않게 된다"
  ],
  "k.m3.phoneme.vocab/g3-2": [
    "듣는 사람의 슬픔과 불편함을 덜어 주려고"
  ],
  "k.m3.phoneme.vocab/g3-3": [
    "병원 의사가 환자에게 '위염이 있어요. 위에 염증이 생긴 거예요'라고 풀어 말한다.",
    "고향 친구에게 사투리로 반갑게 인사한다."
  ],
  "k.m3.phoneme.theme/c1": [
    "제주어"
  ],
  "k.m3.phoneme.theme/c2": [
    "2010",
    "2010년"
  ],
  "k.m3.phoneme.theme/p1": [
    "표준어와 사투리 가운데 무엇을 더 지키고 가르쳐야 할까?"
  ],
  "k.m3.phoneme.theme/p2": [
    [
      "서연",
      "중요한 자리에서 모두가 정확히 알아듣는 말이 필요함"
    ],
    [
      "준호",
      "지역의 삶과 정이 담긴 말은 한번 사라지면 되살리기 어려움"
    ]
  ],
  "k.m3.phoneme.theme/r1": [
    "2010년 유네스코는 제주어를 '소멸 위기에 처한 언어' 가운데 가장 심각한 단계로 분류했다. 제주어를 자연스럽게 쓰는 사람이 대부분 나이 든 세대이기 때문이다.",
    "다른 지역에서도 젊은 세대일수록 사투리를 덜 쓰는 경향이 나타난다. 방송과 인터넷으로 표준어를 접할 기회가 많아졌기 때문이다."
  ],
  "k.m3.phoneme.theme/r2": [
    "공적인 자리에서는 표준어를, 생활에서는 사투리를 함께 쓰는 방법은 없을까?"
  ],
  "k.m3.ut.phoneme/r1-01": [
    "21개"
  ],
  "k.m3.ut.phoneme/r1-02": [
    "세종"
  ],
  "k.m3.ut.phoneme/r1-03": [
    "접사"
  ],
  "k.m3.ut.phoneme/r1-04": [
    "피자"
  ],
  "k.m3.ut.phoneme/r1-05": [
    "된소리"
  ],
  "k.m3.ut.phoneme/r1-06": [
    "합성어"
  ],
  "k.m3.ut.phoneme/r1-07": [
    "앞말에 붙여 쓴다"
  ],
  "k.m3.ut.phoneme/r1-08": [
    "전문어"
  ],
  "k.m3.ut.phoneme/r1-09": [
    "예사소리 ㅂ과 거센소리 ㅍ"
  ],
  "k.m3.ut.phoneme/r1-10": [
    "ㄴ",
    "ㅇ"
  ],
  "k.m3.ut.phoneme/r1-11": [
    [
      "나무",
      "고유어"
    ],
    [
      "도서관",
      "한자어"
    ],
    [
      "텔레비전",
      "외래어"
    ]
  ],
  "k.m3.ut.phoneme/r1-12": [
    "사과"
  ],
  "k.m3.ut.phoneme/r1-13": [
    "ㄱ",
    "ㄲ",
    "ㅋ"
  ],
  "k.m3.ut.phoneme/r1-14": [
    "연필 두 자루"
  ],
  "k.m3.ut.phoneme/r1-15": [
    "표준어"
  ],
  "k.m3.ut.phoneme/r1-16": [
    "발음 기관의 모양을 본떠 자음 기본자를 만들었다",
    "소리가 세지면 획을 더했다"
  ],
  "k.m3.ut.phoneme/r1-17": [
    "원래 모양을 밝혀 어법에 맞도록 적는다"
  ],
  "k.m3.ut.phoneme/r1-18": [
    [
      "ㅂ",
      "입술소리"
    ],
    [
      "ㅈ",
      "센입천장소리"
    ],
    [
      "ㅎ",
      "목청소리"
    ]
  ],
  "k.m3.ut.phoneme/r1-19": [
    "그 게임은 정말 재미있고 잘 만든 게임이에요"
  ],
  "k.m3.ut.phoneme/r1-20": [
    "'헛-'과 '걸음'으로 나눈다",
    "'헛-'이 '보람 없는'이라는 뜻을 더하는 접사임을 확인한다",
    "파생어라고 판단한다"
  ],
  "k.m3.ut.phoneme/r1-21": [
    "방언도 그 지역 사람들이 오래 써 온 체계적인 말이고, 표준어는 공적 소통을 위해 정한 말일 뿐이다"
  ],
  "k.m3.ut.phoneme/r1-22": [
    "내가 할 일은 없다.",
    "먹을 만큼만 담아.",
    "갈수록 어려워진다."
  ],
  "k.m3.ut.phoneme/r1-23": [
    "음운"
  ],
  "k.m3.ut.phoneme/r1-24": [
    "'ㅡ'는 땅을 본뜬 모음 기본자다."
  ],
  "k.m3.ut.phoneme/r1-25": [
    [
      "최소 대립쌍",
      "불 / 풀"
    ],
    [
      "파생어",
      "덮개"
    ],
    [
      "완곡어",
      "돌아가시다"
    ],
    [
      "의존 명사",
      "할 수 있다의 '수'"
    ]
  ],
  "k.m3.ut.phoneme/r2-01": [
    "19개"
  ],
  "k.m3.ut.phoneme/r2-02": [
    "28자"
  ],
  "k.m3.ut.phoneme/r2-03": [
    "합성어"
  ],
  "k.m3.ut.phoneme/r2-04": [
    "운동"
  ],
  "k.m3.ut.phoneme/r2-05": [
    "거센소리"
  ],
  "k.m3.ut.phoneme/r2-06": [
    "파생어"
  ],
  "k.m3.ut.phoneme/r2-07": [
    "소리대로 적되 어법에 맞도록"
  ],
  "k.m3.ut.phoneme/r2-08": [
    "지역 방언"
  ],
  "k.m3.ut.phoneme/r2-09": [
    "모음 ㅏ와 ㅗ"
  ],
  "k.m3.ut.phoneme/r2-10": [
    "ㅂ",
    "ㅃ"
  ],
  "k.m3.ut.phoneme/r2-11": [
    [
      "홈런",
      "전문어"
    ],
    [
      "할망",
      "지역 방언"
    ],
    [
      "세상을 떠나다",
      "완곡어"
    ]
  ],
  "k.m3.ut.phoneme/r2-12": [
    "ㅣ"
  ],
  "k.m3.ut.phoneme/r2-13": [
    "ㅅ",
    "ㅈ",
    "ㅊ"
  ],
  "k.m3.ut.phoneme/r2-14": [
    "학교에서 만나자"
  ],
  "k.m3.ut.phoneme/r2-15": [
    "날개"
  ],
  "k.m3.ut.phoneme/r2-16": [
    "지역 사람들의 삶과 정서가 담긴 말이다",
    "전국 방송에서는 표준어로 바꾸어 전하는 것이 좋다"
  ],
  "k.m3.ut.phoneme/r2-17": [
    "혀의 앞뒤(전설·후설)"
  ],
  "k.m3.ut.phoneme/r2-18": [
    [
      "할수있다",
      "할 수 있다"
    ],
    [
      "집 에서",
      "집에서"
    ],
    [
      "머그면",
      "먹으면"
    ]
  ],
  "k.m3.ut.phoneme/r2-19": [
    "'세상(누리)의 집'이라는 뜻이 쉽게 떠오르기 때문에"
  ],
  "k.m3.ut.phoneme/r2-20": [
    "'손'과 '목'으로 나눈다",
    "두 조각 모두 중심 뜻을 가진 어근임을 확인한다",
    "합성어라고 판단한다"
  ],
  "k.m3.ut.phoneme/r2-21": [
    "쉬운 말로 뜻을 덧붙여 풀어 준다"
  ],
  "k.m3.ut.phoneme/r2-22": [
    "믿음",
    "높이"
  ],
  "k.m3.ut.phoneme/r2-23": [
    "최소 대립쌍",
    "최소대립쌍",
    "대립쌍",
    "대립"
  ],
  "k.m3.ut.phoneme/r2-24": [
    "'ㅗ'는 원순 모음이다."
  ],
  "k.m3.ut.phoneme/r2-25": [
    [
      "ㄷ",
      "파열음"
    ],
    [
      "ㅆ",
      "마찰음"
    ],
    [
      "ㅊ",
      "파찰음"
    ],
    [
      "ㄹ",
      "유음"
    ]
  ],
  "k.m3.ut.phoneme/r3-01": [
    "단모음"
  ],
  "k.m3.ut.phoneme/r3-02": [
    "1446년"
  ],
  "k.m3.ut.phoneme/r3-03": [
    "단일어"
  ],
  "k.m3.ut.phoneme/r3-04": [
    "바다"
  ],
  "k.m3.ut.phoneme/r3-05": [
    "여린입천장소리"
  ],
  "k.m3.ut.phoneme/r3-06": [
    "접사"
  ],
  "k.m3.ut.phoneme/r3-07": [
    "앞말과 띄어 쓴다"
  ],
  "k.m3.ut.phoneme/r3-08": [
    "은어"
  ],
  "k.m3.ut.phoneme/r3-09": [
    "단모음 ㅜ와 이중 모음 ㅠ"
  ],
  "k.m3.ut.phoneme/r3-10": [
    "ㄱ",
    "ㅌ"
  ],
  "k.m3.ut.phoneme/r3-11": [
    [
      "돌다리",
      "합성어"
    ],
    [
      "지우개",
      "파생어"
    ],
    [
      "바람",
      "단일어"
    ]
  ],
  "k.m3.ut.phoneme/r3-12": [
    "·(아래아)"
  ],
  "k.m3.ut.phoneme/r3-13": [
    "ㄴ",
    "ㄷ",
    "ㅌ"
  ],
  "k.m3.ut.phoneme/r3-14": [
    "먹을 것이 많다"
  ],
  "k.m3.ut.phoneme/r3-15": [
    "안전문"
  ],
  "k.m3.ut.phoneme/r3-16": [
    "학교 발표 대회에서 은어를 섞어 발표한다",
    "공문서에 줄임말 유행어를 쓴다"
  ],
  "k.m3.ut.phoneme/r3-17": [
    "혀의 높이"
  ],
  "k.m3.ut.phoneme/r3-18": [
    [
      "ㅟ",
      "전설·고모음·원순"
    ],
    [
      "ㅓ",
      "후설·중모음·평순"
    ],
    [
      "ㅐ",
      "전설·저모음·평순"
    ]
  ],
  "k.m3.ut.phoneme/r3-19": [
    "우리말로 바꿀 마땅한 말이 있는지, 우리말처럼 굳어졌는지"
  ],
  "k.m3.ut.phoneme/r3-20": [
    "원래 뜻을 파악한다",
    "알기 쉬운 우리말로 만든다",
    "사람들의 쓰임을 살핀다"
  ],
  "k.m3.ut.phoneme/r3-21": [
    "적은 기본자에 획을 더하고 합치는 규칙으로 나머지 글자를 만들기 때문에"
  ],
  "k.m3.ut.phoneme/r3-22": [
    "나뭇잎",
    "냇물"
  ],
  "k.m3.ut.phoneme/r3-23": [
    "금기어"
  ],
  "k.m3.ut.phoneme/r3-24": [
    "표준어는 교양 있는 사람들이 두루 쓰는 현대 서울말로 정한다."
  ],
  "k.m3.ut.phoneme/r3-25": [
    [
      "세대마다 '좋다'를 다르게 말함",
      "사회 방언"
    ],
    [
      "야구에서 '도루'라고 함",
      "전문어"
    ],
    [
      "한때 쓰이다 사라지는 말",
      "유행어"
    ],
    [
      "부산과 광주의 말이 다름",
      "지역 방언"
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

const nodeIds = ["k.m3.phoneme.system", "k.m3.phoneme.spelling", "k.m3.phoneme.vocab", "k.m3.phoneme.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m3.ut.phoneme");
if (!ut) throw new Error("k.m3.ut.phoneme 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 국어 음운·문자 체계와 어휘 정답 (T189)", () => {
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

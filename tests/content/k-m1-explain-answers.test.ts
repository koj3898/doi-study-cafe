import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 국어 2단원 설명하는 글 읽기 (T174) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(설명 방법·읽기 목적·글의 구조와 요약)는 2022 개정 성취기준 9국02-02·9국02-05·9국03-01로 검토했다. 지문은 모두 공부를 위해 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m1.explain.methods/c1": [
    "정의"
  ],
  "k.m1.explain.methods/c2": [
    "분류"
  ],
  "k.m1.explain.methods/c3": [
    "대조"
  ],
  "k.m1.explain.methods/p1": [
    [
      "예시",
      "예를 들면"
    ],
    [
      "대조",
      "반면에"
    ],
    [
      "분류",
      "~에 따라 ○○과 △△으로 나눈다"
    ]
  ],
  "k.m1.explain.methods/p2": [
    "분석"
  ],
  "k.m1.explain.methods/r1": [
    "화산은 크게 마그마가 나오는 통로인 화도, 꼭대기의 분화구, 흘러내린 용암이 굳은 비탈로 이루어진다."
  ],
  "k.m1.explain.methods/r2": [
    "비교"
  ],
  "k.m1.explain.methods/r3": [
    "정의"
  ],
  "k.m1.explain.methods/a1": [
    "비교와 대조"
  ],
  "k.m1.explain.methods/a2": [
    "재생 에너지에는 햇빛, 바람, 물의 힘 등이 있다.",
    "가령 태양광 발전은 햇빛으로 전기를 만든다."
  ],
  "k.m1.explain.methods/a3": [
    [
      "문장 부호에는 마침표, 쉼표, 물음표 등이 있다.",
      "예시"
    ],
    [
      "시계는 시침, 분침, 초침, 문자판으로 이루어진다.",
      "분석"
    ],
    [
      "책은 내용에 따라 문학, 과학, 역사 등으로 나눈다.",
      "분류"
    ]
  ],
  "k.m1.explain.methods/a4": [
    "정의"
  ],
  "k.m1.explain.methods/a5": [
    "정의"
  ],
  "k.m1.explain.methods/d1": [
    "과정"
  ],
  "k.m1.explain.methods/d2": [
    "인과"
  ],
  "k.m1.explain.methods/g1-1": [
    "삼각형은 각의 크기에 따라 예각·직각·둔각삼각형으로 나눈다."
  ],
  "k.m1.explain.methods/g1-2": [
    "비교"
  ],
  "k.m1.explain.methods/g1-3": [
    [
      "처음 듣는 낱말 '광합성'",
      "정의"
    ],
    [
      "우리 몸 '심장'의 짜임",
      "분석"
    ],
    [
      "도서관의 수많은 책 정리",
      "분류"
    ]
  ],
  "k.m1.explain.methods/g2-1": [
    "개는 무리를 지어 사는 습성이 있는 반면에, 고양이는 혼자 지내는 것을 좋아한다."
  ],
  "k.m1.explain.methods/g2-2": [
    "분류 → 예시"
  ],
  "k.m1.explain.methods/g2-3": [
    "컴퓨터는 크기에 따라 데스크톱, 노트북, 태블릿 등으로 나눈다."
  ],
  "k.m1.explain.methods/g3-1": [
    "어려운 개념을 익숙한 것과 이어 이해하기 쉽게 해서"
  ],
  "k.m1.explain.methods/g3-2": [
    "김치는 채소를 소금에 절여 양념과 함께 발효시킨 음식이다.",
    "김치는 국물의 양에 따라 국물이 적은 김치와 국물이 많은 김치로 나눈다.",
    "예를 들어 배추김치, 깍두기, 동치미가 있다."
  ],
  "k.m1.explain.methods/g3-3": [
    "분석 / 분류"
  ],
  "k.m1.explain.methods/g4-1": [
    "'달은 지구 둘레를 도는 위성이다'는 정의이다."
  ],
  "k.m1.explain.methods/g4-2": [
    "악기는 소리 내는 방법에 따라 현악기, 관악기, 타악기로 나눈다.",
    "바이올린은 몸통, 목, 줄, 활로 이루어진다."
  ],
  "k.m1.explain.methods/g4-3": [
    [
      "우유와 두유는 모두 마시는 음료이다.",
      "비교"
    ],
    [
      "우유는 동물에게서, 두유는 콩에서 얻는다.",
      "대조"
    ],
    [
      "두유는 콩을 갈아 끓여 만든 음료이다.",
      "정의"
    ],
    [
      "우유는 물, 단백질, 지방, 탄수화물 등으로 이루어진다.",
      "분석"
    ]
  ],
  "k.m1.explain.purpose/c1": [
    "필요한 부분을 찾아 훑어 읽기"
  ],
  "k.m1.explain.purpose/c2": [
    "문단마다 중심 내용을 정리하며 자세히 읽기"
  ],
  "k.m1.explain.purpose/c3": [
    "훑어",
    "훑어 읽기",
    "훑어읽기"
  ],
  "k.m1.explain.purpose/p1": [
    "읽기 목적을 한 문장으로 적는다",
    "제목과 소제목을 훑어 관계있는 부분을 찾는다",
    "찾은 부분을 자세히 읽고 필요한 정보를 메모한다",
    "목적을 이루었는지 확인한다"
  ],
  "k.m1.explain.purpose/p2": [
    "초콜릿과 포도는 개에게 해로울 수 있다"
  ],
  "k.m1.explain.purpose/r1": [
    "[운영 시간] 화요일부터 일요일까지 오전 9시에서 오후 6시까지 문을 열고, 월요일은 쉰다."
  ],
  "k.m1.explain.purpose/r2": [
    "5",
    "5권",
    "다섯 권",
    "다섯권"
  ],
  "k.m1.explain.purpose/r3": [
    "도서관의 역사"
  ],
  "k.m1.explain.purpose/a1": [
    "7시 근처만 훑어 찾기"
  ],
  "k.m1.explain.purpose/a2": [
    "농약은 꿀벌의 길 찾는 능력을 떨어뜨릴 수 있다.",
    "기후가 변해 꽃 피는 때가 달라지면 꿀벌이 먹이를 구하기 어렵다."
  ],
  "k.m1.explain.purpose/a3": [
    [
      "사전에서 낱말 하나의 뜻 찾기",
      "훑어 읽기"
    ],
    [
      "토론 준비로 자료의 근거 정리하기",
      "자세히 읽으며 관계있는 내용 메모하기"
    ],
    [
      "마음에 드는 소설을 즐기기",
      "흥미에 따라 자유롭게 읽기"
    ]
  ],
  "k.m1.explain.purpose/a4": [
    "전원"
  ],
  "k.m1.explain.purpose/a5": [
    "내가 알고 싶던 것을 찾았나?"
  ],
  "k.m1.explain.purpose/d1": [
    "우리나라 겨울 철새 종류"
  ],
  "k.m1.explain.purpose/d2": [
    "제목과 첫 문단을 먼저 읽어 본다"
  ],
  "k.m1.explain.purpose/g1-1": [
    "목차나 찾아보기에서 '김치볶음밥'"
  ],
  "k.m1.explain.purpose/g1-2": [
    "자세히",
    "자세히 읽기",
    "자세히읽기"
  ],
  "k.m1.explain.purpose/g1-3": [
    "자전거를 탈 때는 꼭 안전모를 쓴다.",
    "밤에는 앞뒤에 불을 켜고 탄다."
  ],
  "k.m1.explain.purpose/g2-1": [
    "(가) 날짜·장소·가는 길 / (나) 축제의 특색과 의미"
  ],
  "k.m1.explain.purpose/g2-2": [
    "검색어 '미세 먼지 행동 요령'으로 자료를 찾는다",
    "자료의 제목과 첫 문단으로 목적에 맞는지 판단한다",
    "찾은 요령 가운데 내가 할 수 있는 것을 고른다",
    "고른 요령을 실천하고 효과를 돌아본다"
  ],
  "k.m1.explain.purpose/g2-3": [
    "시간이 오래 걸리고 필요한 정보를 놓치기 쉽다"
  ],
  "k.m1.explain.purpose/g3-1": [
    "심는 때, 자라는 데 걸리는 기간, 햇빛이 얼마나 필요한지"
  ],
  "k.m1.explain.purpose/g3-2": [
    [
      "주말에 등산을 가려는 사람",
      "주말 비 소식과 기온"
    ],
    [
      "빨래를 널려는 사람",
      "오늘 맑은 시간대"
    ],
    [
      "농사를 짓는 사람",
      "이번 주 서리와 가뭄 소식"
    ]
  ],
  "k.m1.explain.purpose/g3-3": [
    "시간"
  ],
  "k.m1.explain.summary/c1": [
    "비교·대조 구조"
  ],
  "k.m1.explain.summary/c2": [
    "중심 내용을 뒷받침하는 자세한 예"
  ],
  "k.m1.explain.summary/c3": [
    "일반",
    "일반화"
  ],
  "k.m1.explain.summary/p1": [
    [
      "그 결과",
      "원인·결과 구조"
    ],
    [
      "이 문제를 해결하려면",
      "문제·해결 구조"
    ],
    [
      "먼저, 그다음에",
      "순서 구조"
    ]
  ],
  "k.m1.explain.summary/p2": [
    "문제 → 원인 → 해결 방법"
  ],
  "k.m1.explain.summary/r1": [
    "문제·해결 구조"
  ],
  "k.m1.explain.summary/r2": [
    "예를 들어 어떤 학교는 매달 횡단보도 건너기 연습을 하고 있다."
  ],
  "k.m1.explain.summary/r3": [
    "학교 앞 어린이 교통사고는 차의 과속과 신호 무시 때문에 일어나므로, 단속 카메라 설치와 안전 교육으로 줄여야 한다."
  ],
  "k.m1.explain.summary/a1": [
    "순서 구조"
  ],
  "k.m1.explain.summary/a2": [
    "나는 꿀을 아주 좋아한다.",
    "이 글은 정말 재미있었다."
  ],
  "k.m1.explain.summary/a3": [
    "지구의 기온이 올라간다",
    "극지방의 빙하가 녹는다",
    "바닷물 높이가 높아진다"
  ],
  "k.m1.explain.summary/a4": [
    "학용품",
    "문구",
    "문구류",
    "문방구",
    "학습 준비물",
    "학습준비물"
  ],
  "k.m1.explain.summary/a5": [
    [
      "비교·대조 구조",
      "공통점 / 차이점"
    ],
    [
      "원인·결과 구조",
      "까닭 → 일어난 일"
    ],
    [
      "나열 구조",
      "종류 1 / 종류 2 / 종류 3"
    ]
  ],
  "k.m1.explain.summary/d1": [
    "철수는 꾸준히 여러 가지 운동을 한다."
  ],
  "k.m1.explain.summary/d2": [
    "목적에 맞게 핵심이 빠지지 않는 만큼 짧게 쓴다"
  ],
  "k.m1.explain.summary/g1-1": [
    "고래는 바다에 살지만, 허파로 숨을 쉬고 새끼를 낳는 점에서 물고기와 다르다."
  ],
  "k.m1.explain.summary/g1-2": [
    "꽃",
    "꽃들",
    "꽃 종류",
    "꽃종류"
  ],
  "k.m1.explain.summary/g1-3": [
    [
      "삭제",
      "중요하지 않은 내용과 예를 뺀다"
    ],
    [
      "선택",
      "문단의 중심 문장을 고른다"
    ],
    [
      "재구성",
      "중심 문장이 없으면 새로 만든다"
    ]
  ],
  "k.m1.explain.summary/g2-1": [
    "플라스틱 쓰레기가 바다를 더럽히고 있다.",
    "이를 줄이려면 일회용 플라스틱 사용을 줄여야 한다."
  ],
  "k.m1.explain.summary/g2-2": [
    "글쓴이가 강조한 해결 방법이 요약에서 빠지기 쉽다"
  ],
  "k.m1.explain.summary/g2-3": [
    "글을 훑어 구조를 알아낸다",
    "구조에 맞는 틀을 그린다",
    "문단마다 중심 내용을 골라 틀에 채운다",
    "틀을 이어 짧은 글로 쓴다"
  ],
  "k.m1.explain.summary/g3-1": [
    "문제·원인은 짧게, 해결 방법 두 가지는 빠짐없이"
  ],
  "k.m1.explain.summary/g3-2": [
    "벼가 말라 죽었다",
    "벼가 말라 죽었습니다",
    "벼가 죽었다",
    "벼가 말라 죽었어요"
  ],
  "k.m1.explain.summary/g3-3": [
    "나, 공통점과 차이점을 모두 담아 구조를 살렸다"
  ],
  "k.m1.explain.theme/c1": [
    "화석 연료를 태울 때 나오는 온실가스"
  ],
  "k.m1.explain.theme/c2": [
    "파리 협정",
    "파리협정"
  ],
  "k.m1.explain.theme/p1": [
    "기후 위기를 막는 데 학생 개인의 실천이 가장 중요할까?"
  ],
  "k.m1.explain.theme/p2": [
    [
      "지아",
      "학생 개인의 실천이 모이면 큰 변화가 된다"
    ],
    [
      "도윤",
      "정부와 기업이 바뀌도록 목소리를 내는 것이 더 중요하다"
    ]
  ],
  "k.m1.explain.theme/r1": [
    "한편 학생 한 사람이 줄일 수 있는 온실가스는 공장이나 발전소에 비하면 아주 적다."
  ],
  "k.m1.explain.theme/r2": [
    "한 사람의 몫은 작아도 많은 사람이 함께 하면 커진다"
  ],
  "k.m1.ut.explain/r1-01": [
    "정의"
  ],
  "k.m1.ut.explain/r1-02": [
    "대조"
  ],
  "k.m1.ut.explain/r1-03": [
    "예시"
  ],
  "k.m1.ut.explain/r1-04": [
    "분류"
  ],
  "k.m1.ut.explain/r1-05": [
    "훑어 읽기"
  ],
  "k.m1.ut.explain/r1-06": [
    "원인·결과 구조"
  ],
  "k.m1.ut.explain/r1-07": [
    "내 느낌과 의견"
  ],
  "k.m1.ut.explain/r1-08": [
    "순서 구조"
  ],
  "k.m1.ut.explain/r1-09": [
    "우산은 손잡이, 대, 살, 천으로 이루어진다."
  ],
  "k.m1.ut.explain/r1-10": [
    [
      "태양계 행성에는 수성, 금성, 지구 등이 있다.",
      "예시"
    ],
    [
      "지구와 화성은 둘 다 단단한 땅이 있는 행성이다.",
      "비교"
    ],
    [
      "지구에는 물이 많은 반면에, 화성은 메말라 있다.",
      "대조"
    ]
  ],
  "k.m1.ut.explain/r1-11": [
    "'일시'라고 적힌 곳"
  ],
  "k.m1.ut.explain/r1-12": [
    "새",
    "새들",
    "조류"
  ],
  "k.m1.ut.explain/r1-13": [
    "외출 뒤에는 손과 얼굴을 깨끗이 씻는다.",
    "꽃가루가 많은 날에는 창문을 닫아 둔다."
  ],
  "k.m1.ut.explain/r1-14": [
    "문제·해결 구조"
  ],
  "k.m1.ut.explain/r1-15": [
    "동물의 눈은 생김새에 따라 홑눈과 겹눈으로 나눈다."
  ],
  "k.m1.ut.explain/r1-16": [
    "박쥐와 새는 모두 날 수 있지만, 박쥐는 새끼를 낳아 젖을 먹이고 새는 알을 낳는다."
  ],
  "k.m1.ut.explain/r1-17": [
    "예를 들어 칠게, 짱뚱어, 조개가 갯벌에 산다.",
    "나는 갯벌 체험이 정말 즐거웠다."
  ],
  "k.m1.ut.explain/r1-18": [
    "급식실 앞 줄이 너무 길다",
    "모든 반이 한꺼번에 몰려온다",
    "급식실에 배식 순서표를 붙인다"
  ],
  "k.m1.ut.explain/r1-19": [
    "경사로와 엘리베이터 위치"
  ],
  "k.m1.ut.explain/r1-20": [
    [
      "처음 들어 보는 '탄소 발자국'이라는 말",
      "정의"
    ],
    [
      "우리 학교 동아리 스무 개",
      "분류"
    ],
    [
      "손목시계 하나의 짜임",
      "분석"
    ]
  ],
  "k.m1.ut.explain/r1-21": [
    "원인·결과 구조"
  ],
  "k.m1.ut.explain/r1-22": [
    "가구",
    "가구류"
  ],
  "k.m1.ut.explain/r1-23": [
    "곰은 겨울 동안 굴에서 잠을 자며 지낸다.",
    "개구리는 땅속에서 겨울잠을 잔다."
  ],
  "k.m1.ut.explain/r1-24": [
    "'요약할 때 중심 문장이 없으면 새로 만드는 것'을 재구성이라고 한다."
  ],
  "k.m1.ut.explain/r1-25": [
    [
      "한옥과 양옥의 공통점과 차이점",
      "비교·대조 구조"
    ],
    [
      "홍수가 일어나는 까닭과 피해",
      "원인·결과 구조"
    ],
    [
      "교실 쓰레기 문제와 줄이는 방법",
      "문제·해결 구조"
    ],
    [
      "메주로 된장을 만드는 차례",
      "순서 구조"
    ]
  ],
  "k.m1.ut.explain/r2-01": [
    "비교"
  ],
  "k.m1.ut.explain/r2-02": [
    "분석"
  ],
  "k.m1.ut.explain/r2-03": [
    "대조"
  ],
  "k.m1.ut.explain/r2-04": [
    "예시"
  ],
  "k.m1.ut.explain/r2-05": [
    "자세히 읽기"
  ],
  "k.m1.ut.explain/r2-06": [
    "문제·해결 구조"
  ],
  "k.m1.ut.explain/r2-07": [
    "삭제"
  ],
  "k.m1.ut.explain/r2-08": [
    "읽기 목적 정하기"
  ],
  "k.m1.ut.explain/r2-09": [
    [
      "피아노는 건반, 해머, 줄, 울림판 등으로 이루어진다.",
      "분석"
    ],
    [
      "운동은 하는 곳에 따라 실내 운동과 실외 운동으로 나눈다.",
      "분류"
    ],
    [
      "가야금은 열두 줄을 뜯어 소리를 내는 우리 악기이다.",
      "정의"
    ]
  ],
  "k.m1.ut.explain/r2-10": [
    "낮에는 해가 뜨는 반면에, 밤에는 달이 뜬다.",
    "여름은 덥지만 겨울은 춥다."
  ],
  "k.m1.ut.explain/r2-11": [
    "음식점 이름과 대표 음식"
  ],
  "k.m1.ut.explain/r2-12": [
    "구기 종목",
    "구기종목",
    "구기",
    "운동",
    "스포츠",
    "구기 운동",
    "구기운동"
  ],
  "k.m1.ut.explain/r2-13": [
    "순서 구조"
  ],
  "k.m1.ut.explain/r2-14": [
    "편식하면 몸에 필요한 영양소가 부족해질 수 있다.",
    "편식하는 어린이는 쉽게 피로해질 수 있다."
  ],
  "k.m1.ut.explain/r2-15": [
    "지구 온난화로 기온이 올라 산호가 죽는다."
  ],
  "k.m1.ut.explain/r2-16": [
    "큰 소리로 떠드는 친구가 많아 교실이 시끄러워서, 작은 목소리 쓰기 규칙을 정했다."
  ],
  "k.m1.ut.explain/r2-17": [
    "구름은 높이에 따라 높은 구름, 중간 구름, 낮은 구름으로 나눈다.",
    "예를 들어 새털구름은 높은 구름이다."
  ],
  "k.m1.ut.explain/r2-18": [
    "라면을 끓이겠다는 목적을 정한다",
    "봉지 뒷면에서 '조리 방법'이라고 적힌 곳을 훑어 찾는다",
    "조리법을 자세히 읽고 차례대로 따라 한다"
  ],
  "k.m1.ut.explain/r2-19": [
    "비교와 대조"
  ],
  "k.m1.ut.explain/r2-20": [
    "글쓴이의 중심 내용이 빠지지 않았나?"
  ],
  "k.m1.ut.explain/r2-21": [
    "분류"
  ],
  "k.m1.ut.explain/r2-22": [
    "김치",
    "김치류",
    "김치 종류",
    "김치종류"
  ],
  "k.m1.ut.explain/r2-23": [
    "학생 신청을 받아 새 책을 들여 이용률을 높이려는 해결 방법"
  ],
  "k.m1.ut.explain/r2-24": [
    "'곤충은 머리, 가슴, 배로 이루어진다'는 분석이다.",
    "읽기 목적에 따라 같은 글에서 고르는 정보가 달라질 수 있다."
  ],
  "k.m1.ut.explain/r2-25": [
    "한복은 우리 민족이 예로부터 입어 온 옷이다.",
    "여자 한복은 저고리와 치마로 이루어진다.",
    "한복은 활동하기 편한 오늘날의 옷과 달리 품이 넉넉하고 선이 곱다."
  ],
  "k.m1.ut.explain/r3-01": [
    "정의"
  ],
  "k.m1.ut.explain/r3-02": [
    "비교"
  ],
  "k.m1.ut.explain/r3-03": [
    "분석"
  ],
  "k.m1.ut.explain/r3-04": [
    "선택"
  ],
  "k.m1.ut.explain/r3-05": [
    "훑어 읽기"
  ],
  "k.m1.ut.explain/r3-06": [
    "비교·대조 구조"
  ],
  "k.m1.ut.explain/r3-07": [
    "글의 중심 내용을 짧게 간추린 것이다"
  ],
  "k.m1.ut.explain/r3-08": [
    "인과"
  ],
  "k.m1.ut.explain/r3-09": [
    "습지는 물기가 많아 축축한 땅이다."
  ],
  "k.m1.ut.explain/r3-10": [
    "태양광과 풍력은 온실가스를 거의 내뿜지 않는다"
  ],
  "k.m1.ut.explain/r3-11": [
    [
      "일반화",
      "'고등어, 꽁치, 갈치'를 '생선'으로 묶기"
    ],
    [
      "삭제",
      "'예를 들어'로 시작하는 문장 빼기"
    ],
    [
      "재구성",
      "중심 문장이 없는 문단에 아우르는 문장 새로 쓰기"
    ]
  ],
  "k.m1.ut.explain/r3-12": [
    "자동차",
    "차",
    "차량",
    "탈것"
  ],
  "k.m1.ut.explain/r3-13": [
    "비교·대조 구조"
  ],
  "k.m1.ut.explain/r3-14": [
    "나는 숲에 가면 기분이 좋다.",
    "숲을 꼭 지켰으면 좋겠다는 생각이 들었다."
  ],
  "k.m1.ut.explain/r3-15": [
    "이용 안내"
  ],
  "k.m1.ut.explain/r3-16": [
    "산책하는 사람들이 쓰레기를 버려 하천이 더러워지자, 쓰레기통과 안내판을 놓기로 했다."
  ],
  "k.m1.ut.explain/r3-17": [
    "황사는 중국과 몽골의 사막 모래 먼지가 바람을 타고 날아오는 현상이다.",
    "황사는 주로 봄에 많이 나타난다.",
    "황사가 심한 날에는 마스크를 쓰고 바깥 활동을 줄여야 한다."
  ],
  "k.m1.ut.explain/r3-18": [
    [
      "키가 작은 동생과 온 가족",
      "키 제한이 없는 놀이 기구"
    ],
    [
      "점심을 먹으려는 사람",
      "식당 위치와 메뉴"
    ],
    [
      "길을 잃은 아이를 찾는 부모",
      "미아 보호소 위치"
    ]
  ],
  "k.m1.ut.explain/r3-19": [
    "지진이 나면 책상 밑에 숨었다가 흔들림이 멈추면 계단으로 나가 넓은 곳으로 피한다."
  ],
  "k.m1.ut.explain/r3-20": [
    "사람들이 일회용 컵을 많이 쓴다",
    "버려진 컵이 잘게 부서져 바다로 흘러간다",
    "바다로 흘러간 플라스틱을 물고기가 먹는다"
  ],
  "k.m1.ut.explain/r3-21": [
    "구조에 맞는 틀에 중심 내용을 채우면 빠뜨리는 것이 줄어서"
  ],
  "k.m1.ut.explain/r3-22": [
    "악기",
    "악기류",
    "악기들"
  ],
  "k.m1.ut.explain/r3-23": [
    "반려견은 목줄을 하고 데려온다.",
    "밤 10시 이후에는 운동 기구를 쓰지 않는다."
  ],
  "k.m1.ut.explain/r3-24": [
    "'중심 문장이 없는 문단을 아우르는 문장을 새로 쓰는 것'은 재구성이다."
  ],
  "k.m1.ut.explain/r3-25": [
    [
      "남극과 북극은 모두 몹시 춥다.",
      "비교"
    ],
    [
      "남극은 대륙이지만 북극은 대부분 얼어붙은 바다이다.",
      "대조"
    ],
    [
      "펭귄, 바다표범, 크릴이 남극에 산다.",
      "예시"
    ],
    [
      "빙산은 바다에 떠다니는 큰 얼음덩어리이다.",
      "정의"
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

const nodeIds = ["k.m1.explain.methods", "k.m1.explain.purpose", "k.m1.explain.summary", "k.m1.explain.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m1.ut.explain");
if (!ut) throw new Error("k.m1.ut.explain 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 국어 설명하는 글 읽기 정답 (T174)", () => {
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

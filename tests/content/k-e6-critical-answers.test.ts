import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 국어 4단원 비판적으로 읽기 (T168) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(내용의 타당성 평가 기준, 표현의 알맞음, 관점과 문제 해결)는
 * 2022 개정 성취기준 6국02-03·6국02-04와 국정 교과서 6-1 4단원 내용으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e6.critical.valid/c1": [
    "한 달에 한 번 '남김없는 날'을 정하자"
  ],
  "k.e6.critical.valid/c2": [
    "한 연예인도 음식을 남기지 않는다고 말했다"
  ],
  "k.e6.critical.valid/c3": [
    "주장을 실천할 수 있다는 것을 보여 주려고"
  ],
  "k.e6.critical.valid/p1": [
    [
      "가치와 중요성",
      "이 주장대로 하면 누구에게 도움이 될까?"
    ],
    [
      "믿을 만함",
      "근거 자료를 누가 언제 만들었을까?"
    ],
    [
      "실천 가능성",
      "우리가 정말 할 수 있는 일일까?"
    ]
  ],
  "k.e6.critical.valid/p2": [
    "복도에 책장을 둘 자리가 있을까?",
    "책장에 꽂을 책을 어떻게 모을까?"
  ],
  "k.e6.critical.valid/r1": [
    "영양 선생님"
  ],
  "k.e6.critical.valid/r2": [
    "급식을 날마다 살피는 분이 알려 준 내용이라서"
  ],
  "k.e6.critical.valid/r3": [
    "연예인 이야기를 빼고, 버려지는 음식의 양을 조사한 기록을 근거로 넣는다"
  ],
  "k.e6.critical.valid/a1": [
    "날마다 한 시간씩 모든 학생이 하기는 어려워 실천 가능성이 낮다"
  ],
  "k.e6.critical.valid/a2": [
    "쉬는 시간마다 손 말리는 기계 앞에 줄이 길게 선다는 우리 반 관찰 기록"
  ],
  "k.e6.critical.valid/a3": [
    "쓰지 않는 물건을 나누면 버려지는 물건이 줄어든다.",
    "필요한 물건을 친구에게 싸게 얻을 수 있다."
  ],
  "k.e6.critical.valid/a4": [
    "좋은 점과 아쉬운 점을 기준에 따라 함께 살핀다"
  ],
  "k.e6.critical.valid/a5": [
    "비판"
  ],
  "k.e6.critical.valid/d1": [
    "글의 내용을 그대로 믿지 않고 스스로 판단할 수 있다"
  ],
  "k.e6.critical.valid/d2": [
    "실천 방법을 더하면 더 타당한 글이 될 것이다"
  ],
  "k.e6.critical.valid/g1-1": [
    "글의 내용과 표현이 알맞은지 따지며 읽는 것"
  ],
  "k.e6.critical.valid/g1-2": [
    [
      "근거가 주장과 다른 이야기를 한다",
      "관련성"
    ],
    [
      "누가 만든 자료인지 알 수 없다",
      "믿을 만함"
    ],
    [
      "주장대로 하기에 돈이 너무 많이 든다",
      "실천 가능성"
    ]
  ],
  "k.e6.critical.valid/g1-3": [
    "가능성"
  ],
  "k.e6.critical.valid/g2-1": [
    "식물을 돌보며 생명을 아끼는 마음을 기를 수 있다"
  ],
  "k.e6.critical.valid/g2-2": [
    "시청 누리집에 올라온 우리 동네 공원 수",
    "도서관에서 낸 올해 대출 기록"
  ],
  "k.e6.critical.valid/g2-3": [
    "모든 학생에게 확인하지 않은 채 단정했다"
  ],
  "k.e6.critical.valid/g3-1": [
    "내용이 타당한지는 근거가 얼마나 주장을 잘 뒷받침하는지에 달려 있어서"
  ],
  "k.e6.critical.valid/g3-2": [
    "이 주장대로 하면 많은 사람에게 도움이 될까?"
  ],
  "k.e6.critical.valid/g3-3": [
    "내 생각과 달라도 기준에 따라 좋은 점은 인정한다"
  ],
  "k.e6.critical.expression/c1": [
    "뜻이 흐릿한 모호한 표현이다"
  ],
  "k.e6.critical.expression/c2": [
    "확인하지 않고 '모두'라고 단정했다"
  ],
  "k.e6.critical.expression/c3": [
    "지나치게 부풀린 과장된 표현이다"
  ],
  "k.e6.critical.expression/p1": [
    [
      "그 공원은 아마 조금 넓은 것 같다.",
      "모호한 표현"
    ],
    [
      "이 운동화를 신으면 누구나 1등을 한다.",
      "단정적인 표현"
    ],
    [
      "우리 동네 쓰레기는 산더미처럼 하늘까지 쌓였다.",
      "과장된 표현"
    ]
  ],
  "k.e6.critical.expression/p2": [
    "우리 반 25명 가운데 20명이 쉬는 시간이 짧다고 답했다.",
    "쉬는 시간을 10분에서 15분으로 늘리면 화장실에 다녀와도 쉴 시간이 남는다."
  ],
  "k.e6.critical.expression/r1": [
    "5문단"
  ],
  "k.e6.critical.expression/r2": [
    "뽑기 기계는 원하는 장난감이 나올 때까지 동전을 계속 넣게 만든다."
  ],
  "k.e6.critical.expression/r3": [
    "읽는 사람이 주장을 더 믿을 수 있다"
  ],
  "k.e6.critical.expression/a1": [
    "스마트폰을 쓰는 어린이는 절대 책을 읽지 않는다."
  ],
  "k.e6.critical.expression/a2": [
    "이번 주 급식 국 다섯 번 가운데 세 번을 짜다고 느낀 친구가 많았다"
  ],
  "k.e6.critical.expression/a3": [
    "숙제가 산처럼 쌓여 숨도 못 쉰다.",
    "이 놀이터는 우주 최고의 놀이터다."
  ],
  "k.e6.critical.expression/a4": [
    "모호"
  ],
  "k.e6.critical.expression/a5": [
    "정확하고 객관적인 표현으로 쓴다"
  ],
  "k.e6.critical.expression/d1": [
    "생각이 다른 사람을 깎아내려 읽는 사람을 존중하지 않는다"
  ],
  "k.e6.critical.expression/d2": [
    "법이나 규칙처럼 확인할 수 있는 사실을 말할 때"
  ],
  "k.e6.critical.expression/g1-1": [
    "실제보다 지나치게 부풀린 표현"
  ],
  "k.e6.critical.expression/g1-2": [
    [
      "모호한 표현",
      "아마, ~것 같다"
    ],
    [
      "단정적인 표현",
      "모두, 절대, 반드시"
    ],
    [
      "과장된 표현",
      "세상에서 가장, 최악"
    ]
  ],
  "k.e6.critical.expression/g1-3": [
    "객관성"
  ],
  "k.e6.critical.expression/g2-1": [
    "우리 동네 공원 벤치 주변에 쓰레기가 자주 떨어져 있다."
  ],
  "k.e6.critical.expression/g2-2": [
    "누구나 이 책을 읽으면 똑똑해진다.",
    "이 책은 아마 조금 어려운 것 같다."
  ],
  "k.e6.critical.expression/g2-3": [
    "역사상 최악의"
  ],
  "k.e6.critical.expression/g3-1": [
    "표현에 따라 느낌과 믿음이 달라지기 때문에"
  ],
  "k.e6.critical.expression/g3-2": [
    "근거는 읽는 사람이 확인하고 믿을 수 있어야 하기 때문에"
  ],
  "k.e6.critical.expression/g3-3": [
    "물건을 팔려고 좋은 점을 크게 보이게 하려고"
  ],
  "k.e6.critical.views/c1": [
    "공원 한쪽에 길고양이 급식소를 만들어야 한다"
  ],
  "k.e6.critical.views/c2": [
    "공원을 함께 쓰는 주민들의 생활"
  ],
  "k.e6.critical.views/c3": [
    "길고양이 급식소라는 같은 문제를 다루었다"
  ],
  "k.e6.critical.views/p1": [
    [
      "글 (가)",
      "길고양이의 생명을 중요하게 여기는 관점"
    ],
    [
      "글 (나)",
      "함께 사는 주민들의 생활을 중요하게 여기는 관점"
    ]
  ],
  "k.e6.critical.views/p2": [
    "두 글의 주장과 근거를 표로 정리해 견준다.",
    "두 글에서 받아들일 만한 점을 찾아 해결 방법을 마련한다."
  ],
  "k.e6.critical.views/r1": [
    "고양이들이 쓰레기봉투를 뜯는 일이 줄어든다"
  ],
  "k.e6.critical.views/r2": [
    "급식소가 생기면 고양이가 한곳에 모여 주민이 불편할 수 있다"
  ],
  "k.e6.critical.views/r3": [
    "주민과 의논해 사람이 적게 다니는 곳에 급식소를 두고 관리할 사람을 정한다"
  ],
  "k.e6.critical.views/a1": [
    "차를 타고 다니는 사람들의 편리함을 중요하게 여기는 관점"
  ],
  "k.e6.critical.views/a2": [
    "도로가 넓어지면 차가 빨라져 걸어서 등교하는 학생들이 위험해질 수 있다"
  ],
  "k.e6.critical.views/a3": [
    "긴 방학 동안 충분히 쉬면 새 학기를 힘차게 시작할 수 있다.",
    "방학에 가족과 여행하며 몸과 마음을 쉴 수 있다."
  ],
  "k.e6.critical.views/a4": [
    "한쪽으로 치우치지 않고 문제를 넓게 볼 수 있다"
  ],
  "k.e6.critical.views/a5": [
    "관점"
  ],
  "k.e6.critical.views/d1": [
    "친구가 무엇을 중요하게 여기는지 먼저 들어 본다"
  ],
  "k.e6.critical.views/d2": [
    "더 많은 사람이 받아들일 수 있는 방법을 찾을 수 있다"
  ],
  "k.e6.critical.views/g1-1": [
    "어떤 대상이나 문제를 바라보는 입장이나 태도"
  ],
  "k.e6.critical.views/g1-2": [
    [
      "숲을 개발하면 동물이 살 곳이 사라진다",
      "자연 보호를 중요하게 여기는 관점"
    ],
    [
      "숲에 놀이공원을 지으면 일자리가 생긴다",
      "경제를 중요하게 여기는 관점"
    ],
    [
      "숲길이 생기면 시민들이 쉽게 산책할 수 있다",
      "시민의 여가를 중요하게 여기는 관점"
    ]
  ],
  "k.e6.critical.views/g1-3": [
    "표"
  ],
  "k.e6.critical.views/g2-1": [
    "학생들의 입맛과 영양 가운데 무엇을 더 중요하게 여기는지가 달라서"
  ],
  "k.e6.critical.views/g2-2": [
    "주말에 운동장을 쓰려는 주민이 쓰레기를 남기고 가면 월요일에 학생들이 불편하다.",
    "낯선 사람이 학교에 드나들면 학교 시설 관리가 어려워진다."
  ],
  "k.e6.critical.views/g2-3": [
    "다른 쪽 사람들의 불편이나 생각을 놓칠 수 있다"
  ],
  "k.e6.critical.views/g3-1": [
    "같은 사실이라도 무엇을 중요하게 여기느냐에 따라 해석이 달라서"
  ],
  "k.e6.critical.views/g3-2": [
    "더 많은 사람에게 도움이 되고 불편을 줄일 수 있는 방법인가"
  ],
  "k.e6.critical.views/g3-3": [
    "주민 의견을 모아 정한 곳에 급식소를 두고, 청소와 관리 규칙을 함께 정한다"
  ],
  "k.e6.critical.views/g4-1": [
    "하천을 덮으면 물고기와 새가 살 곳이 사라진다.",
    "하천 주변의 풀과 나무가 여름 더위를 식혀 준다."
  ],
  "k.e6.critical.views/g4-2": [
    "먼저 두 글의 주장과 근거를 찾아 표로 정리한다",
    "정리한 근거가 타당한지 평가한다",
    "평가한 뒤에 두 글에서 받아들일 만한 점을 찾는다",
    "끝으로, 받아들일 만한 점을 모아 해결 방법을 정한다"
  ],
  "k.e6.critical.views/g4-3": [
    "수업 시간에는 휴대 전화를 꺼서 보관하고, 급한 연락은 교실 전화나 쉬는 시간에 하게 한다"
  ],
  "k.e6.critical.theme/c1": [
    "남아 있는 뼈나 털에서 얻은 유전 정보"
  ],
  "k.e6.critical.theme/c2": [
    "도도"
  ],
  "k.e6.critical.theme/p1": [
    "사라진 동물을 되살려도 되는가"
  ],
  "k.e6.critical.theme/p2": [
    [
      "서준",
      "사람의 책임과 연구로 얻는 배움을 중요하게 여긴다"
    ],
    [
      "유나",
      "지금 위기에 놓인 동물을 먼저 지키는 것을 중요하게 여긴다"
    ]
  ],
  "k.e6.critical.theme/r1": [
    "사라진 동물이 살던 곳이 많이 바뀌어 살 곳이 없을 수 있다.",
    "같은 돈과 노력으로 지금 위기에 놓인 동물을 지킬 수 있다."
  ],
  "k.e6.critical.theme/r2": [
    "과학자들이 이미 매머드를 되살렸다고 말하면 안 된다"
  ],
  "k.e6.ut.critical/r1-01": [
    "글쓴이의 글씨가 바른가"
  ],
  "k.e6.ut.critical/r1-02": [
    "우리가 정말 할 수 있는 일일까?"
  ],
  "k.e6.ut.critical/r1-03": [
    "이 주장대로 하면 누구에게 어떤 도움이 될까?"
  ],
  "k.e6.ut.critical/r1-04": [
    "그 영화는 아마 좀 길었던 것 같다."
  ],
  "k.e6.ut.critical/r1-05": [
    "이 의자는 등받이가 딱딱해 오래 앉으면 허리가 아프다"
  ],
  "k.e6.ut.critical/r1-06": [
    "과장된 표현"
  ],
  "k.e6.ut.critical/r1-07": [
    "대상이나 문제를 바라보는 입장이나 태도"
  ],
  "k.e6.ut.critical/r1-08": [
    "두 글의 받아들일 만한 점을 모아 방법을 찾는다"
  ],
  "k.e6.ut.critical/r1-09": [
    "미세 먼지가 많은 날에는 창문을 열기 어렵다.",
    "교실 공기가 답답하다는 친구가 많다는 우리 반 설문 결과가 있다."
  ],
  "k.e6.ut.critical/r1-10": [
    [
      "근거가 주장과 관련이 없다",
      "주장과 관련 있는 근거로 바꾼다"
    ],
    [
      "근거의 출처를 알 수 없다",
      "출처가 분명한 자료로 바꾼다"
    ],
    [
      "주장을 실천할 방법이 없다",
      "실천할 수 있는 방법을 덧붙인다"
    ]
  ],
  "k.e6.ut.critical/r1-11": [
    "이 책을 읽고 감동했다는 독자 후기가 많다."
  ],
  "k.e6.ut.critical/r1-12": [
    "먼저 글쓴이의 주장을 찾는다",
    "주장을 뒷받침하는 근거를 찾는다",
    "찾은 근거가 주장과 관련 있고 믿을 만한지 따진다",
    "끝으로, 주장이 가치 있고 실천할 수 있는지 판단한다"
  ],
  "k.e6.ut.critical/r1-13": [
    "아름다운 환경과 이동의 편리함 가운데 중요하게 여기는 것이 달라서"
  ],
  "k.e6.ut.critical/r1-14": [
    "이 공원은 아마 꽤 넓은 것 같다.",
    "이 공원을 찾는 사람은 모두 행복해진다."
  ],
  "k.e6.ut.critical/r1-15": [
    "관점"
  ],
  "k.e6.ut.critical/r1-16": [
    "안전은 타당한 근거지만, 친구가 좋아한다는 것은 주장과 관련이 적다"
  ],
  "k.e6.ut.critical/r1-17": [
    "동네 어르신들이 운동할 곳이 부족하다는 근거는 주장과 관련 있다.",
    "놓을 자리와 관리할 사람을 밝히면 실천 가능성이 높아진다."
  ],
  "k.e6.ut.critical/r1-18": [
    "'무조건'은 확인하지 않고 단정한 표현이라 믿기 어렵다"
  ],
  "k.e6.ut.critical/r1-19": [
    [
      "학생 안전을 중요하게 여기는 글",
      "넘어져도 덜 다치도록 인조 잔디를 깔아야 한다"
    ],
    [
      "자연과 건강을 중요하게 여기는 글",
      "흙 운동장을 그대로 두어 자연 그대로의 땅을 지켜야 한다"
    ],
    [
      "비용을 중요하게 여기는 글",
      "공사와 관리에 드는 돈을 따져 신중히 정해야 한다"
    ]
  ],
  "k.e6.ut.critical/r1-20": [
    "근거는 그대로 두고 과장된 표현만 있는 그대로 고친다"
  ],
  "k.e6.ut.critical/r1-21": [
    "주장은 좋지만 근거가 믿을 만하지 않아 내용이 타당하다고 하기 어렵다"
  ],
  "k.e6.ut.critical/r1-22": [
    "밤늦게까지 음악 소리가 나면 일찍 자야 하는 주민이 불편하다.",
    "늦은 밤 귀갓길이 어두워 안전이 걱정된다."
  ],
  "k.e6.ut.critical/r1-23": [
    "\"'저절로'는 과장된 표현 같아. 실제로 써 본 사람들의 후기나 자료를 찾아보자.\""
  ],
  "k.e6.ut.critical/r1-24": [
    "자전거를 타는 학생은 모두 건강하다.",
    "자전거 보관대는 아마 조금 부족한 것 같다."
  ],
  "k.e6.ut.critical/r1-25": [
    "우리 반 25명에게 물어보니 21명이 찬성했다"
  ],
  "k.e6.ut.critical/r2-01": [
    "비 오는 날 젖은 우산 때문에 교실 바닥이 미끄러워진다"
  ],
  "k.e6.ut.critical/r2-02": [
    "좋은 점과 아쉬운 점을 기준에 따라 살핀다"
  ],
  "k.e6.ut.critical/r2-03": [
    "모든 학생이 날마다 하기 어려워 실천 가능성이 낮다"
  ],
  "k.e6.ut.critical/r2-04": [
    "운동을 하는 사람은 반드시 키가 큰다."
  ],
  "k.e6.ut.critical/r2-05": [
    "정확하고 객관적인 표현"
  ],
  "k.e6.ut.critical/r2-06": [
    "읽는 사람이 주장을 더 믿을 수 있다"
  ],
  "k.e6.ut.critical/r2-07": [
    "두 글의 주장과 근거"
  ],
  "k.e6.ut.critical/r2-08": [
    "무엇을 중요하게 여기는지가 다르다"
  ],
  "k.e6.ut.critical/r2-09": [
    "도서 도우미 학생이 돌아가며 도서관을 지킨다.",
    "쉬는 시간에는 빌리기만 하고 읽기는 교실에서 한다."
  ],
  "k.e6.ut.critical/r2-10": [
    [
      "이 가방은 아마 좀 무거운 것 같다.",
      "모호한 표현"
    ],
    [
      "이 가방을 메면 절대 어깨가 아프지 않다.",
      "단정적인 표현"
    ],
    [
      "이 가방은 코끼리도 넣을 만큼 크다.",
      "과장된 표현"
    ]
  ],
  "k.e6.ut.critical/r2-11": [
    "지나치게 부풀려 그대로 믿기 어렵다"
  ],
  "k.e6.ut.critical/r2-12": [
    "두 글의 주장과 근거를 찾는다",
    "근거가 타당한지 평가하고 받아들일 만한 점을 찾는다",
    "받아들일 만한 점을 모아 해결 방법을 정한다"
  ],
  "k.e6.ut.critical/r2-13": [
    "지난여름 운동장에서 어지러움을 느껴 보건실에 간 학생이 여럿이었다는 보건실 기록"
  ],
  "k.e6.ut.critical/r2-14": [
    "\"근거는 믿을 만한데, 실천 방법이 더 있으면 좋겠어.\""
  ],
  "k.e6.ut.critical/r2-15": [
    "실천"
  ],
  "k.e6.ut.critical/r2-16": [
    "직접 본 일이라 관련 있지만, 여러 날 관찰한 기록을 더하면 더 믿을 만하다"
  ],
  "k.e6.ut.critical/r2-17": [
    "('누구나 좋아한다' →) 우리 반에서 열여덟 명이 좋다고 답했다.",
    "('반드시 실패한다' →) 준비가 부족하면 실패할 수 있다."
  ],
  "k.e6.ut.critical/r2-18": [
    "\"두 글의 받아들일 만한 점을 모아 어떻게 하면 좋을지 방법까지 생각해 보자.\""
  ],
  "k.e6.ut.critical/r2-19": [
    "요즘 교실에서 나오는 종이와 플라스틱이 한 쓰레기통에 섞여 버려진다.",
    "분리함이 있으면 다시 쓸 수 있는 자원을 따로 모을 수 있다.",
    "그러므로 교실마다 재활용 분리함을 두어야 한다.",
    "분리함은 학급 당번이 일주일마다 비우면 된다."
  ],
  "k.e6.ut.critical/r2-20": [
    "과장된 표현이 있으니 성분과 영양 정보를 따로 확인한다"
  ],
  "k.e6.ut.critical/r2-21": [
    "같은 자료라도 관점에 따라 다르게 해석할 수 있어서"
  ],
  "k.e6.ut.critical/r2-22": [
    "우리 학교 급식은 최악이다.",
    "아마 다들 싫어하는 것 같다."
  ],
  "k.e6.ut.critical/r2-23": [
    "근거의 출처를 찾아 다른 자료와 견주어 본다"
  ],
  "k.e6.ut.critical/r2-24": [
    "먼저 세 글의 주장, 근거, 관점을 표로 정리한다",
    "세 글의 근거가 타당한지 평가한다",
    "평가를 마친 뒤 글마다 받아들일 만한 점을 찾는다",
    "끝으로, 찾은 점을 모아 학급 친구들이 받아들일 해결 방법을 정한다"
  ],
  "k.e6.ut.critical/r2-25": [
    "숲을 크게 깎지 않고 이미 빈 땅에 작은 캠핑장을 만들어 이용 규칙을 정한다"
  ],
  "k.e6.ut.critical/r3-01": [
    "누가 언제 만든 자료인가"
  ],
  "k.e6.ut.critical/r3-02": [
    "지난달 물을 주지 않아 시든 날이 여러 번 있었다는 관찰 일지"
  ],
  "k.e6.ut.critical/r3-03": [
    "국립 기관 누리집에 올라온 최신 통계"
  ],
  "k.e6.ut.critical/r3-04": [
    "이 떡볶이는 우주에서 제일 맵다."
  ],
  "k.e6.ut.critical/r3-05": [
    "단정적인 표현"
  ],
  "k.e6.ut.critical/r3-06": [
    "내 의견에 반대하는 사람은 생각이 없는 사람이다."
  ],
  "k.e6.ut.critical/r3-07": [
    "시민의 여가"
  ],
  "k.e6.ut.critical/r3-08": [
    "문제를 넓게 보고 치우치지 않게 판단할 수 있다"
  ],
  "k.e6.ut.critical/r3-09": [
    "기상청이 발표한 이번 주 날씨 예보",
    "학교 보건실의 이번 달 이용 기록"
  ],
  "k.e6.ut.critical/r3-10": [
    [
      "공장을 지으면 마을에 일자리가 생긴다",
      "경제를 중요하게 여기는 관점"
    ],
    [
      "공장을 지으면 강물이 더러워질 수 있다",
      "자연 보호를 중요하게 여기는 관점"
    ],
    [
      "공장 앞 도로에 큰 차가 많아지면 아이들이 위험할 수 있다",
      "안전을 중요하게 여기는 관점"
    ]
  ],
  "k.e6.ut.critical/r3-11": [
    "우리 반 25명 가운데 10명이 수학이 어렵다고 답했다"
  ],
  "k.e6.ut.critical/r3-12": [
    "먼저 글에서 알맞지 않은 표현을 찾는다",
    "그 표현이 모호한지, 단정적인지, 과장되었는지 가린다",
    "가린 종류에 맞게 분명하고 사실에 맞는 표현으로 고친다"
  ],
  "k.e6.ut.critical/r3-13": [
    "친구가 무엇을 중요하게 여기는지 듣고 받아들일 만한 점을 찾는다"
  ],
  "k.e6.ut.critical/r3-14": [
    "확인하지 않고 단정한 표현이라 그대로 믿기 어렵다"
  ],
  "k.e6.ut.critical/r3-15": [
    "과장"
  ],
  "k.e6.ut.critical/r3-16": [
    "일회용 컵이 쓰레기를 늘린다는 근거는 주장과 관련 있다.",
    "개인 컵을 가져오지 못한 학생을 위한 방법이 없으면 실천하기 어렵다."
  ],
  "k.e6.ut.critical/r3-17": [
    "이번 학급 행사에 우리 반 모두가 참여했고, 다음에도 하고 싶다는 친구가 많았다"
  ],
  "k.e6.ut.critical/r3-18": [
    "두 신문이 서로 다른 관점에서 같은 일을 다루었으니 두 기사를 함께 읽는다"
  ],
  "k.e6.ut.critical/r3-19": [
    [
      "관련성",
      "빗물 저금통은 파란색이다"
    ],
    [
      "믿을 만함",
      "누가 그러는데 빗물로 물값을 많이 아낀대"
    ],
    [
      "실천 가능성",
      "빗물 저금통은 한 대에 아주 비싸 학교 예산으로 살 수 없다"
    ]
  ],
  "k.e6.ut.critical/r3-20": [
    "글을 그대로 받아들이지 않고 스스로 판단하기 위해"
  ],
  "k.e6.ut.critical/r3-21": [
    "뜻이 넓고 흐릿해 무엇을 어떻게 하자는 것인지 분명하지 않아서"
  ],
  "k.e6.ut.critical/r3-22": [
    "새로운 근거와 관점을 알게 되어 생각이 넓어진 것이다"
  ],
  "k.e6.ut.critical/r3-23": [
    "먼저 광고가 무엇을 팔려는지 확인한다",
    "과장되거나 단정적인 표현을 찾는다",
    "찾은 표현 대신 확인할 수 있는 정보를 따로 살핀다",
    "끝으로, 나에게 정말 필요한지 판단한다"
  ],
  "k.e6.ut.critical/r3-24": [
    "'누구나'는 확인하지 않은 단정적인 표현이다.",
    "'단 3일 만에 영어 박사'는 지나치게 부풀린 표현이다.",
    "많은 사람이 선택했다는 것만으로 효과가 있다고 할 수 없다."
  ],
  "k.e6.ut.critical/r3-25": [
    "\"두 글은 각각 무엇을 중요하게 여길까?\""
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

const nodeIds = ["k.e6.critical.valid", "k.e6.critical.expression", "k.e6.critical.views", "k.e6.critical.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e6.ut.critical");
if (!ut) throw new Error("k.e6.ut.critical 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 국어 비판적으로 읽기 정답 (T168)", () => {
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

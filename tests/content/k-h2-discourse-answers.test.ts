import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(화법과 언어) 3단원 담화의 맥락과 언어의 공공성 (T431) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(높임·시간·피동·사동·부정 표현과 화자의 태도, 담화의 맥락과 응집 장치, 공공 언어의 기준과 매체 언어 비판)는 2022 개정 성취기준 12화언01-05·06·07·14와 국립국어원 표준 언어 예절·표준국어대사전으로 검토했다. 상황·해설·대화·안내문은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.discourse.attitude/c1": [
    "문장의 주체인 할머니"
  ],
  "k.h2.discourse.attitude/c2": [
    "추측"
  ],
  "k.h2.discourse.attitude/c3": [
    "피동",
    "피동 표현"
  ],
  "k.h2.discourse.attitude/p1": [
    [
      "[가]",
      "사물을 잘못 높인 표현"
    ],
    [
      "[나]",
      "행위자를 드러내지 않는 피동 표현"
    ],
    [
      "[다]",
      "의지와 능력을 가르는 부정 표현"
    ]
  ],
  "k.h2.discourse.attitude/p2": [
    "고객님, 주문하신 음료 나왔습니다."
  ],
  "k.h2.discourse.attitude/r1": [
    "고른 말에 따라 전하는 태도가 달라진다"
  ],
  "k.h2.discourse.attitude/r2": [
    "[다] \"참가자가 겨우 백 명이었다.\"는 적다고 보는 태도를, \"참가자가 무려 백 명이었다.\"는 많다고 보는 태도를 드러낸다."
  ],
  "k.h2.discourse.attitude/r3": [
    "누가 삭감했는지 감춰 책임이 흐려진다"
  ],
  "k.h2.discourse.attitude/a1": [
    "할머니를 모시고 병원에 갔다.",
    "선생님께 모르는 것을 여쭈었다."
  ],
  "k.h2.discourse.attitude/a2": [
    "뒤는 시키기만 했을 때 주로 쓴다"
  ],
  "k.h2.discourse.attitude/a3": [
    "사장님 말씀이 있으시겠습니다"
  ],
  "k.h2.discourse.attitude/a4": [
    "피동 표현 '붙여졌다'를 찾는다",
    "붙인 행위자인 '관리소'를 주어로 쓴다",
    "마지막으로 '붙였다'로 바꿔 완성한다"
  ],
  "k.h2.discourse.attitude/a5": [
    "마저"
  ],
  "k.h2.discourse.attitude/d1": [
    "가정과 모호한 말로 책임을 흐린다"
  ],
  "k.h2.discourse.attitude/d2": [
    "실험 결과가 아직 충분하지 않을 때"
  ],
  "k.h2.discourse.attitude/g1-1": [
    [
      "주체 높임",
      "아버지께서 주무신다"
    ],
    [
      "객체 높임",
      "할머니께 선물을 드렸다"
    ],
    [
      "상대 높임",
      "어서 오십시오"
    ]
  ],
  "k.h2.discourse.attitude/g1-2": [
    "지금과 단절된 과거"
  ],
  "k.h2.discourse.attitude/g1-3": [
    "못"
  ],
  "k.h2.discourse.attitude/g2-1": [
    "높일 분의 신체를 통해 높여서"
  ],
  "k.h2.discourse.attitude/g2-2": [
    "제가 먼저 발표하겠습니다.",
    "다음 주부터 일찍 오겠습니다."
  ],
  "k.h2.discourse.attitude/g2-3": [
    "'못'은 상황이나 능력 때문임을 드러낸다"
  ],
  "k.h2.discourse.attitude/g3-1": [
    "뒤는 열린 상태가 이어짐을 나타낸다"
  ],
  "k.h2.discourse.attitude/g3-2": [
    "저희가 일정을 미뤘습니다.",
    "제가 자료를 잘못 올렸습니다."
  ],
  "k.h2.discourse.attitude/g3-3": [
    "판단을 조심스럽게 낮추어 전한다"
  ],
  "k.h2.discourse.attitude/g4-1": [
    "뒤만 높일 분과 관련 있어 바르다"
  ],
  "k.h2.discourse.attitude/g4-2": [
    "친구조차 내 말을 믿지 않았다.",
    "막내마저 집을 떠났다."
  ],
  "k.h2.discourse.attitude/g4-3": [
    "누가 알렸는지 감춰 출처가 흐리다"
  ],
  "k.h2.discourse.cohesion/c1": [
    "통일성"
  ],
  "k.h2.discourse.cohesion/c2": [
    "접속 표현"
  ],
  "k.h2.discourse.cohesion/c3": [
    "상황",
    "상황 맥락"
  ],
  "k.h2.discourse.cohesion/p1": [
    [
      "[나]의 '그'",
      "앞 문장 내용을 가리킨다"
    ],
    [
      "[다]의 '그래서'",
      "원인과 결과를 잇는다"
    ],
    [
      "[라]의 '먹을 만큼 받기' 운동",
      "앞에 나온 핵심어를 되풀이한다"
    ]
  ],
  "k.h2.discourse.cohesion/p2": [
    "'그래서'가 앞의 원인을 받아야 해서"
  ],
  "k.h2.discourse.cohesion/r1": [
    "창문을 닫아 달라는 부탁"
  ],
  "k.h2.discourse.cohesion/r2": [
    "[라] 또 웃어른과 이야기할 때와 친구와 이야기할 때 다른 말을 고르는 것처럼, 사회·문화적 맥락도 담화에 영향을 준다."
  ],
  "k.h2.discourse.cohesion/r3": [
    "지민이 맥락으로 숨은 뜻을 알아챘다"
  ],
  "k.h2.discourse.cohesion/a1": [
    "예를 들어",
    "이러한"
  ],
  "k.h2.discourse.cohesion/a2": [
    "그러나"
  ],
  "k.h2.discourse.cohesion/a3": [
    "통일성은 내용, 응집성은 표현 연결이다"
  ],
  "k.h2.discourse.cohesion/a4": [
    "요즘 교실 공기가 답답하다는 의견이 많다.",
    "그래서 우리 반은 쉬는 시간마다 창문을 열기로 했다.",
    "그 결과 오후 수업에 조는 친구가 줄었다."
  ],
  "k.h2.discourse.cohesion/a5": [
    "대용",
    "대용 표현"
  ],
  "k.h2.discourse.cohesion/d1": [
    "듣는 이가 짜임을 따라가기 쉽다"
  ],
  "k.h2.discourse.cohesion/d2": [
    "글이 늘어져 오히려 읽기 힘들다"
  ],
  "k.h2.discourse.cohesion/g1-1": [
    [
      "지시 표현",
      "이, 그, 저"
    ],
    [
      "접속 표현",
      "그러나, 따라서"
    ],
    [
      "대용 표현",
      "그렇게 하다, 그러다"
    ]
  ],
  "k.h2.discourse.cohesion/g1-2": [
    "수학 숙제"
  ],
  "k.h2.discourse.cohesion/g1-3": [
    "화자"
  ],
  "k.h2.discourse.cohesion/g2-1": [
    "내일은 만나기 어렵다는 거절"
  ],
  "k.h2.discourse.cohesion/g2-2": [
    "자전거는 19세기에 처음 만들어졌다.",
    "내 친구는 빨간 자전거를 좋아한다."
  ],
  "k.h2.discourse.cohesion/g2-3": [
    "말하는 상황 맥락"
  ],
  "k.h2.discourse.cohesion/g3-1": [
    "같은 접속 표현의 되풀이를 줄인다"
  ],
  "k.h2.discourse.cohesion/g3-2": [
    "비 오는 날 복도가 미끄러워 넘어지는 학생이 많습니다.",
    "그래서 복도에 우산꽂이를 두기를 건의합니다.",
    "우산꽂이가 생기면 복도가 덜 젖어 안전해질 것입니다."
  ],
  "k.h2.discourse.cohesion/g3-3": [
    "글 전체의 중심 주제가 무엇인지"
  ],
  "k.h2.discourse.public/c1": [
    "전문가만 알아들을 수 있음"
  ],
  "k.h2.discourse.public/c2": [
    "피부색은 사람마다 다르기 때문에"
  ],
  "k.h2.discourse.public/c3": [
    "낚시",
    "낚시성",
    "낚시성 제목"
  ],
  "k.h2.discourse.public/p1": [
    [
      "[가]",
      "어려운 한자어"
    ],
    [
      "[나]",
      "외국어 남용"
    ],
    [
      "[다]",
      "자극적인 낚시성 제목"
    ]
  ],
  "k.h2.discourse.public/p2": [
    "보호자께서는 내일까지 동의서를 내 주십시오."
  ],
  "k.h2.discourse.public/r1": [
    "퍼지고 남아 다른 사람에게 영향을 준다"
  ],
  "k.h2.discourse.public/r2": [
    "[나] 이런 기호는 감정을 쉽게 전해 주지만, 얼굴이 보이지 않아 오해를 낳기도 한다. 짧은 \"ㅇㅋ\" 한마디가 성의 없게 받아들여질 수 있다."
  ],
  "k.h2.discourse.public/r3": [
    "올리기 전에 상처 줄 말이 있는지 읽는다"
  ],
  "k.h2.discourse.public/a1": [
    "벙어리장갑",
    "학부형"
  ],
  "k.h2.discourse.public/a2": [
    "누구에게 어떻게 물어본 결과일까?"
  ],
  "k.h2.discourse.public/a3": [
    "새로 연 쉼터에서 기념품 행사 중"
  ],
  "k.h2.discourse.public/a4": [
    "먼저 읽을 사람이 누구인지 확인한다",
    "어려운 말과 차별 표현을 찾아 표시한다",
    "쉬운 말로 바꾸고 다시 읽어 뜻을 확인한다"
  ],
  "k.h2.discourse.public/a5": [
    "손모아장갑",
    "손모아 장갑"
  ],
  "k.h2.discourse.public/d1": [
    "누구나 정보를 얻을 권리가 있어서"
  ],
  "k.h2.discourse.public/d2": [
    "모두가 알진 않아 공문서엔 알맞지 않다"
  ],
  "k.h2.discourse.public/g1-1": [
    [
      "정확성",
      "어문 규범과 사실에 맞는가?"
    ],
    [
      "소통성",
      "누구나 쉽게 이해하는가?"
    ],
    [
      "배려",
      "차별하거나 깎아내리지 않는가?"
    ]
  ],
  "k.h2.discourse.public/g1-2": [
    "출산 책임을 여성에게만 지우지 않게"
  ],
  "k.h2.discourse.public/g1-3": [
    "비가 오면",
    "비 오면",
    "비가 올 때",
    "비 올 때",
    "비가 내리면",
    "비가 내릴 때",
    "비 내리면",
    "비 내릴 때",
    "비 오는 날",
    "비가 오는 날",
    "비가 오는 경우"
  ],
  "k.h2.discourse.public/g2-1": [
    "지역 전체를 낙인찍어 편견을 키운다"
  ],
  "k.h2.discourse.public/g2-2": [
    "'전문가들은 모두 추천한다'",
    "'한 관계자에 따르면'"
  ],
  "k.h2.discourse.public/g2-3": [
    "남에게 해를 주는 사회적 행위다"
  ],
  "k.h2.discourse.public/g3-1": [
    "'남편을 따라 죽지 않은 사람'이라서"
  ],
  "k.h2.discourse.public/g3-2": [
    "여러 자료로 실제 규모를 확인한다"
  ],
  "k.h2.discourse.public/g3-3": [
    "차별을 당연하게 여기는 분위기를 만든다"
  ],
  "k.h2.discourse.theme/c1": [
    "차별을 당연하게 여기는 분위기"
  ],
  "k.h2.discourse.theme/c2": [
    "자정",
    "자정 노력"
  ],
  "k.h2.discourse.theme/p1": [
    "혐오 표현을 무엇으로 줄여야 할까?"
  ],
  "k.h2.discourse.theme/p2": [
    [
      "하린",
      "혐오 표현을 보고 직접 상처받았다"
    ],
    [
      "준서",
      "기준이 애매하면 비판까지 지워질 수 있다"
    ]
  ],
  "k.h2.discourse.theme/r1": [
    "반면 무엇이 혐오 표현인지 기준이 모호하면 정당한 비판이나 풍자까지 막힐 수 있다는 의견도 있다. 규제보다는 교육과 이용자들의 자정 노력이 먼저라는 것이다."
  ],
  "k.h2.discourse.theme/r2": [
    "기준을 세워 막고 말 가려 쓰기도 가르친다"
  ],
  "k.h2.ut.discourse/r1-01": [
    "주체 높임"
  ],
  "k.h2.ut.discourse/r1-02": [
    "응집성"
  ],
  "k.h2.ut.discourse/r1-03": [
    "피동 표현"
  ],
  "k.h2.ut.discourse/r1-04": [
    "드렸다"
  ],
  "k.h2.ut.discourse/r1-05": [
    "특정 집단을 깎아내리는 말"
  ],
  "k.h2.ut.discourse/r1-06": [
    "결론"
  ],
  "k.h2.ut.discourse/r1-07": [
    "의지"
  ],
  "k.h2.ut.discourse/r1-08": [
    "청자"
  ],
  "k.h2.ut.discourse/r1-09": [
    "선생님께서 교실에 계신다.",
    "할아버지께서 진지를 드신다."
  ],
  "k.h2.ut.discourse/r1-10": [
    "지각한 사람이 많다"
  ],
  "k.h2.ut.discourse/r1-11": [
    "매우"
  ],
  "k.h2.ut.discourse/r1-12": [
    "대중교통을 이용하면 좋은 점이 많다.",
    "먼저 공기를 덜 더럽힌다.",
    "게다가 비용도 적게 든다."
  ],
  "k.h2.ut.discourse/r1-13": [
    "이곳에서는 담배를 피울 수 없습니다."
  ],
  "k.h2.ut.discourse/r1-14": [
    "긴",
    "긴 사동"
  ],
  "k.h2.ut.discourse/r1-15": [
    "말하는 상황 맥락"
  ],
  "k.h2.ut.discourse/r1-16": [
    "이 옷은 맞는 치수가 없으십니다.",
    "이 가방은 가격이 만 원이세요."
  ],
  "k.h2.ut.discourse/r1-17": [
    "앞은 책임질 사람을 밝힌다"
  ],
  "k.h2.ut.discourse/r1-18": [
    [
      "접속 표현",
      "하지만"
    ],
    [
      "지시 표현",
      "그곳"
    ],
    [
      "반복 표현",
      "핵심어를 다시 씀"
    ]
  ],
  "k.h2.ut.discourse/r1-19": [
    "'장애인' → '장애우'"
  ],
  "k.h2.ut.discourse/r1-20": [
    "'모든'에 근거가 있는지 따진다"
  ],
  "k.h2.ut.discourse/r1-21": [
    "직원을 높이게 돼 '물어보세요'가 맞다"
  ],
  "k.h2.ut.discourse/r1-22": [
    "우리 집 고양이는 하루 종일 잔다."
  ],
  "k.h2.ut.discourse/r1-23": [
    "앞은 의지, 뒤는 능력·상황을 드러낸다"
  ],
  "k.h2.ut.discourse/r1-24": [
    "'익월 초 개장 예정' → '다음 달 초에 열 예정'",
    "'관계자 외 출입 금지' → '관계자만 들어올 수 있음'"
  ],
  "k.h2.ut.discourse/r1-25": [
    "퍼뜨리지 않고 지워 달라고 말한다"
  ],
  "k.h2.ut.discourse/r2-01": [
    "객체 높임"
  ],
  "k.h2.ut.discourse/r2-02": [
    "사동 표현"
  ],
  "k.h2.ut.discourse/r2-03": [
    "담화",
    "담화 표지"
  ],
  "k.h2.ut.discourse/r2-04": [
    "진행되는 동작"
  ],
  "k.h2.ut.discourse/r2-05": [
    "안녕히 가십시오."
  ],
  "k.h2.ut.discourse/r2-06": [
    "쉬운 말과 짧은 문장을 쓴다"
  ],
  "k.h2.ut.discourse/r2-07": [
    "그"
  ],
  "k.h2.ut.discourse/r2-08": [
    "맥락"
  ],
  "k.h2.ut.discourse/r2-09": [
    "감기에 걸려 학교에 못 갔다.",
    "너무 매워서 그 음식은 못 먹겠다."
  ],
  "k.h2.ut.discourse/r2-10": [
    "사동 표현"
  ],
  "k.h2.ut.discourse/r2-11": [
    [
      "상황 맥락",
      "대화하는 시간과 장소"
    ],
    [
      "사회·문화적 맥락",
      "공동체의 말하는 관습"
    ],
    [
      "발화",
      "주고받는 말 자체"
    ]
  ],
  "k.h2.ut.discourse/r2-12": [
    "말하는 이가 직접 겪어 안 사실"
  ],
  "k.h2.ut.discourse/r2-13": [
    "작은 습관이 건강을 지킨다.",
    "예를 들어 손을 자주 씻으면 감기를 막을 수 있다.",
    "따라서 오늘부터 작은 습관 하나를 실천해 보자."
  ],
  "k.h2.ut.discourse/r2-14": [
    "완료",
    "완료상"
  ],
  "k.h2.ut.discourse/r2-15": [
    "근거 없이 결과를 과장한다"
  ],
  "k.h2.ut.discourse/r2-16": [
    "비가 왔다. 그래서 소풍이 미뤄졌다.",
    "책을 샀다. 그 책은 무척 두꺼웠다."
  ],
  "k.h2.ut.discourse/r2-17": [
    "주체 높임과 객체 높임"
  ],
  "k.h2.ut.discourse/r2-18": [
    [
      "어려운 한자어",
      "'수령' → '받음'"
    ],
    [
      "외국어 남용",
      "'케어' → '돌봄'"
    ],
    [
      "차별 표현",
      "'편부모' → '한부모'"
    ]
  ],
  "k.h2.ut.discourse/r2-19": [
    "의지를 겸손하게 밝힌다"
  ],
  "k.h2.ut.discourse/r2-20": [
    "주제와 관계없는 문장을 뺀다"
  ],
  "k.h2.ut.discourse/r2-21": [
    "뒤는 힘들게 이겼다는 판단을 더한다"
  ],
  "k.h2.ut.discourse/r2-22": [
    "(목마른 친구가) 여기 물 있니?",
    "(시끄러운 교실에서 선생님이) 아, 머리 아프다."
  ],
  "k.h2.ut.discourse/r2-23": [
    "출신으로 사람을 묶어 판단한다"
  ],
  "k.h2.ut.discourse/r2-24": [
    "어려운 용어엔 풀이를 붙인다",
    "정보를 문단별로 나누어 제목을 단다",
    "차별의 뜻이 담긴 말을 바꾼다"
  ],
  "k.h2.ut.discourse/r2-25": [
    "처지마다 행위자를 다르게 드러낸다"
  ],
  "k.h2.ut.discourse/r3-01": [
    "상대 높임"
  ],
  "k.h2.ut.discourse/r3-02": [
    "피동 표현"
  ],
  "k.h2.ut.discourse/r3-03": [
    "맥락"
  ],
  "k.h2.ut.discourse/r3-04": [
    "현재"
  ],
  "k.h2.ut.discourse/r3-05": [
    "예시"
  ],
  "k.h2.ut.discourse/r3-06": [
    "어문 규범과 사실에 맞게 쓴다"
  ],
  "k.h2.ut.discourse/r3-07": [
    "사동",
    "사동 표현"
  ],
  "k.h2.ut.discourse/r3-08": [
    "철수"
  ],
  "k.h2.ut.discourse/r3-09": [
    "어서 들어오십시오.",
    "천천히 드세요."
  ],
  "k.h2.ut.discourse/r3-10": [
    "이 제품은 효과가 있을 수 있습니다."
  ],
  "k.h2.ut.discourse/r3-11": [
    "공식 공지에 맞지 않는 기호를 썼다"
  ],
  "k.h2.ut.discourse/r3-12": [
    "운동장 둘레에 쓰레기가 자주 버려져 있습니다.",
    "이를 해결하려면 쓰레기통을 더 늘려야 합니다.",
    "그러면 운동장이 깨끗해질 것입니다."
  ],
  "k.h2.ut.discourse/r3-13": [
    "혐오",
    "혐오 표현"
  ],
  "k.h2.ut.discourse/r3-14": [
    "앞은 동생을, 뒤는 엄마를 앞세운다"
  ],
  "k.h2.ut.discourse/r3-15": [
    "방을 치우라는 반어적인 말"
  ],
  "k.h2.ut.discourse/r3-16": [
    "할아버지께서 주무신다.",
    "선생님을 뵈었다."
  ],
  "k.h2.ut.discourse/r3-17": [
    "누구나 공공 정보에 다가갈 권리가 있다"
  ],
  "k.h2.ut.discourse/r3-18": [
    [
      "만",
      "오직 그것뿐"
    ],
    [
      "도",
      "그것 역시"
    ],
    [
      "조차",
      "예상하지 못한 것까지"
    ]
  ],
  "k.h2.ut.discourse/r3-19": [
    "내용의 짜임을 알아듣기 어렵다"
  ],
  "k.h2.ut.discourse/r3-20": [
    "피동 표현으로 아이가 안음을 받았다"
  ],
  "k.h2.ut.discourse/r3-21": [
    "앞의 발표를 가리켜 문장을 잇는다"
  ],
  "k.h2.ut.discourse/r3-22": [
    "비가 올 것 같다.",
    "그 소문은 사실이 아닐 수도 있다."
  ],
  "k.h2.ut.discourse/r3-23": [
    "'장애'를 가볍게 써 차별이 될 수 있다"
  ],
  "k.h2.ut.discourse/r3-24": [
    "'무려 천 명이 몰렸다' → '천 명이 모였다'",
    "'여성 운전자가 사고를 냈다' → '운전자가 사고를 냈다'"
  ],
  "k.h2.ut.discourse/r3-25": [
    "자유도 남의 존엄을 해치지 않는 데까지다"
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

const nodeIds = ["k.h2.discourse.attitude", "k.h2.discourse.cohesion", "k.h2.discourse.public", "k.h2.discourse.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.discourse");
if (!ut) throw new Error("k.h2.ut.discourse 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(화법과 언어) 3단원 담화의 맥락과 언어의 공공성 (T431) 정답", () => {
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

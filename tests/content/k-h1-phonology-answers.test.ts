import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어1) 3단원 음운 변동과 언어 실천 (T423) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(음운 변동의 갈래와 표준 발음, 한글 맞춤법의 원리, 높임·시간·피동·사동·부정 표현, 어휘의 표현 효과, 언어 실천과 차별 표현, 문체)는 2022 개정 성취기준 10공국1-04-01·10공국1-04-02·10공국1-04-03·10공국1-03-02와 국립국어원 표준 발음법으로 검토했다. 일기·안내문·대화방 글과 해설 「거리의 간판, 누구를 위한 글자일까」는 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.phonology.change/c1": [
    "비음화"
  ],
  "k.h1.phonology.change/c2": [
    "축약"
  ],
  "k.h1.phonology.change/c3": [
    "구개음화"
  ],
  "k.h1.phonology.change/p1": [
    "'색연필'",
    "'연' 앞에 ㄴ이 생긴다(ㄴ 첨가)",
    "ㄴ 앞에서 ㄱ이 ㅇ으로 바뀐다(비음화)",
    "[생년필]"
  ],
  "k.h1.phonology.change/p2": [
    [
      "신라[실라]",
      "유음화"
    ],
    [
      "같이[가치]",
      "구개음화"
    ],
    [
      "값[갑]",
      "자음군 단순화"
    ],
    [
      "솜이불[솜니불]",
      "ㄴ 첨가"
    ]
  ],
  "k.h1.phonology.change/r1": [
    "㉠",
    "㉢",
    "㉤"
  ],
  "k.h1.phonology.change/r2": [
    "해돋이 - 구개음화"
  ],
  "k.h1.phonology.change/r3": [
    "국물 - 원래 모양을 밝혀 적고, 발음할 때만 비음화가 일어난다"
  ],
  "k.h1.phonology.change/a1": [
    "[칼랄]"
  ],
  "k.h1.phonology.change/a2": [
    "닭[닥]",
    "좋은[조은]"
  ],
  "k.h1.phonology.change/a3": [
    "\"기념일을 맞아 꽃이 피었다.\""
  ],
  "k.h1.phonology.change/a4": [
    "[말께]"
  ],
  "k.h1.phonology.change/a5": [
    "첨가"
  ],
  "k.h1.phonology.change/d1": [
    "구개음화는 ㅣ로 시작하는 형식 형태소 앞에서만 일어나는데, '이랑'은 실질 형태소이기 때문이다"
  ],
  "k.h1.phonology.change/d2": [
    "발음하기 쉽게 하거나 뜻을 분명히 하려는 경향 때문이다"
  ],
  "k.h1.phonology.change/g1-1": [
    [
      "교체",
      "한 음운이 다른 음운으로 바뀜"
    ],
    [
      "탈락",
      "한 음운이 없어짐"
    ],
    [
      "첨가",
      "없던 음운이 생김"
    ],
    [
      "축약",
      "두 음운이 합쳐 하나가 됨"
    ]
  ],
  "k.h1.phonology.change/g1-2": [
    "음절의 끝소리 규칙"
  ],
  "k.h1.phonology.change/g1-3": [
    "비음화"
  ],
  "k.h1.phonology.change/g2-1": [
    "[밤는] - 자음군 단순화로 [밥는], 비음화로 [밤는]"
  ],
  "k.h1.phonology.change/g2-2": [
    "맨입",
    "솜이불",
    "색연필"
  ],
  "k.h1.phonology.change/g2-3": [
    "[다치다]"
  ],
  "k.h1.phonology.change/g3-1": [
    "'생산량'처럼 일부 한자어에서는 ㄹ이 ㄴ으로 바뀌는 비음화가 일어나 유음화가 일어나지 않는다"
  ],
  "k.h1.phonology.change/g3-2": [
    "'이'는 형식 형태소(조사)라 받침이 그대로 넘어가고, '위'는 실질 형태소라 끝소리 규칙을 거친 [ㄷ]이 넘어가기 때문이다"
  ],
  "k.h1.phonology.change/g3-3": [
    "'굳다'와의 관계(뜻)가 드러나 읽는 사람이 뜻을 쉽게 알 수 있기 때문이다"
  ],
  "k.h1.phonology.change/g4-1": [
    "읽고[일꼬]",
    "밝히다[발키다]",
    "흙만[흥만]"
  ],
  "k.h1.phonology.change/g4-2": [
    "'홑이불'",
    "'이불' 앞에 ㄴ이 생기고, 받침 ㅌ은 대표음 [ㄷ]이 된다(ㄴ 첨가·음절의 끝소리 규칙)",
    "ㄴ 앞에서 [ㄷ]이 [ㄴ]으로 바뀐다(비음화)",
    "[혼니불]로 소리 난다"
  ],
  "k.h1.phonology.change/g4-3": [
    "받침 ㅌ이 모음 ㅣ로 시작하는 조사나 접미사 앞에서 ㅊ으로 바뀌는 구개음화 때문이에요"
  ],
  "k.h1.phonology.effect/c1": [
    "앞으로의 일에 대한 추측"
  ],
  "k.h1.phonology.effect/c2": [
    "피동 표현"
  ],
  "k.h1.phonology.effect/c3": [
    "의지"
  ],
  "k.h1.phonology.effect/p1": [
    "표현에 쓰인 문법 요소와 어휘를 찾는다",
    "그 표현이 주는 효과를 평가한다",
    "목적과 독자에 맞게 고쳐 쓴다"
  ],
  "k.h1.phonology.effect/p2": [
    [
      "\"할머니께 선물을 드렸다.\"",
      "객체 높임"
    ],
    [
      "\"동생에게 약을 먹였다.\"",
      "사동 표현"
    ],
    [
      "\"창문이 바람에 닫혔다.\"",
      "피동 표현"
    ]
  ],
  "k.h1.phonology.effect/r1": [
    "쉬운 고유어와 친근한 말투로 누구나 바로 이해할 수 있다"
  ],
  "k.h1.phonology.effect/r2": [
    "제목 1은 정부를 행위 주체로 드러내고, 제목 2는 가계의 부담이라는 결과를 앞세운다"
  ],
  "k.h1.phonology.effect/r3": [
    "금일",
    "단수",
    "양지"
  ],
  "k.h1.phonology.effect/a1": [
    "주체 높임 - '께서', '-시-', '잡수시다'"
  ],
  "k.h1.phonology.effect/a2": [
    "다리를 다쳐서 축구를 ( ) 했다.",
    "표가 다 팔려서 공연을 ( ) 봤다."
  ],
  "k.h1.phonology.effect/a3": [
    "나눔"
  ],
  "k.h1.phonology.effect/a4": [
    "\"우리 반 회의에서 청소 당번이 바뀌었다.\""
  ],
  "k.h1.phonology.effect/a5": [
    "사동 표현",
    "사동표현",
    "사동"
  ],
  "k.h1.phonology.effect/d1": [
    "피동의 뜻이 겹쳐 문장이 늘어지고 행위 주체가 더 흐려지기 때문이다"
  ],
  "k.h1.phonology.effect/d2": [
    "부르는 말에 따라 그 사람을 보는 시선이 달라질 수 있어 상황에 맞고 존중하는 말을 골라야 한다"
  ],
  "k.h1.phonology.effect/g1-1": [
    [
      "주체 높임",
      "선생님께서 오신다"
    ],
    [
      "객체 높임",
      "할머니를 모시고 갔다"
    ],
    [
      "상대 높임",
      "곧 출발하겠습니다"
    ]
  ],
  "k.h1.phonology.effect/g1-2": [
    "앞은 피동, 뒤는 사동이다"
  ],
  "k.h1.phonology.effect/g1-3": [
    "피동 표현",
    "피동표현",
    "피동"
  ],
  "k.h1.phonology.effect/g2-1": [
    "누가 잘못했는지 드러나지 않아 책임을 피하는 듯한 인상을 줄 수 있다"
  ],
  "k.h1.phonology.effect/g2-2": [
    "\"시민 힐링 스폿 오픈\"",
    "\"원스톱 민원 서비스 론칭\""
  ],
  "k.h1.phonology.effect/g2-3": [
    "같은 내용이라도 어휘 선택에 따라 긍정·부정의 느낌이 달라져 읽는 이의 판단에 영향을 준다"
  ],
  "k.h1.phonology.effect/g3-1": [
    "읽는 사람이 어린이도 있음을 확인한다",
    "어려운 한자어(우천, 순연)를 찾는다",
    "고유어와 쉬운 말로 바꿀 낱말을 정한다",
    "\"비가 오면 행사를 다음 날로 미뤄요.\"로 쓴다"
  ],
  "k.h1.phonology.effect/g3-2": [
    "\"지우가 자료를 꼼꼼히 찾아서 이해하기 쉬웠습니다.\""
  ],
  "k.h1.phonology.effect/g3-3": [
    "단정하는 느낌이 줄고 조심스럽게 권하는 느낌이 생긴다"
  ],
  "k.h1.phonology.community/c1": [
    "세대가 다른 언어 공동체라 뜻이 통하지 않을 수 있다"
  ],
  "k.h1.phonology.community/c2": [
    "자기만의 관찰과 생각이 자기 목소리(어휘, 문장, 비유)로 드러난 글이다"
  ],
  "k.h1.phonology.community/c3": [
    "문체"
  ],
  "k.h1.phonology.community/p1": [
    "쓸 경험을 고르고 구체적인 장면을 떠올린다",
    "나만의 말투와 비유로 초고를 쓴다",
    "읽을 공동체에 맞게 다듬는다"
  ],
  "k.h1.phonology.community/p2": [
    [
      "\"첫눈이 왔다. 창밖이 하얬다.\"",
      "짧은 문장과 빠른 리듬"
    ],
    [
      "\"마치 오래된 편지처럼.\"",
      "비유"
    ],
    [
      "\"오후 4시 12분에야 내렸다.\"",
      "구체적이고 담담한 관찰"
    ]
  ],
  "k.h1.phonology.community/r1": [
    "줄임말에 익숙하지 않은 세대도 있는 공동체라 누구나 알 수 있는 말로 바꿨다"
  ],
  "k.h1.phonology.community/r2": [
    "특정 지역 사람 전체를 낮추는 차별 표현이다"
  ],
  "k.h1.phonology.community/r3": [
    "상대가 누구인지 생각해 [가]를 [나]처럼 바꾸었다.",
    "[다]를 보고 '그 말은 상처가 될 수 있어'라고 댓글을 달았다."
  ],
  "k.h1.phonology.community/a1": [
    "뜻을 이해하려 하고, 필요하면 친절하게 알려 주며 서로의 말을 존중한다"
  ],
  "k.h1.phonology.community/a2": [
    "파도가 밀려올 때마다 발가락 사이로 모래가 빠져나가 간지러웠다.",
    "할머니는 생선 가시를 바르실 때마다 혀끝을 살짝 내미셨다."
  ],
  "k.h1.phonology.community/a3": [
    "읽을 공동체와 매체에 맞게 길이와 말투를 다르게 다듬는다"
  ],
  "k.h1.phonology.community/a4": [
    "성별로 할 일을 가르는 차별 표현이라 듣는 사람에게 상처를 줄 수 있다"
  ],
  "k.h1.phonology.community/a5": [
    "차별 표현",
    "차별표현",
    "차별",
    "혐오 표현",
    "혐오표현"
  ],
  "k.h1.phonology.community/d1": [
    "사람은 여러 언어 공동체에 속하며 상황과 상대에 맞게 말을 골라 쓴다"
  ],
  "k.h1.phonology.community/d2": [
    "읽는 사람이 이해할 수 있게 쓰고, 다른 사람을 낮추는 표현은 쓰지 않는다"
  ],
  "k.h1.phonology.community/g1-1": [
    [
      "소통 단절",
      "할아버지께 'ㅇㅈ?'이라고 보냄"
    ],
    [
      "외국어 남용",
      "'오늘의 마인드 셋업 미션'"
    ],
    [
      "차별 표현",
      "'○○ 출신은 다 그래'"
    ]
  ],
  "k.h1.phonology.community/g1-2": [
    "필자만 아는 구체적인 습관과 장면이 담겨 있어서"
  ],
  "k.h1.phonology.community/g1-3": [
    "언어 실천",
    "언어실천",
    "언어"
  ],
  "k.h1.phonology.community/g2-1": [
    "㉠은 짧고 담백한 문장으로, ㉡은 비유와 긴 문장으로 감정을 드러낸다"
  ],
  "k.h1.phonology.community/g2-2": [
    "확인되지 않은 소문을 퍼 나르지 않는다",
    "다른 사람의 말투를 흉내 내며 조롱하지 않는다",
    "출처를 밝혀 글을 인용한다"
  ],
  "k.h1.phonology.community/g2-3": [
    "수필은 경험에서 얻은 생각과 개성 있는 문체를, 후기는 다른 사람이 참고할 정보(위치, 비용, 팁)를 중심으로 쓴다"
  ],
  "k.h1.phonology.community/g3-1": [
    "네가 쓴 '○○ 지역 사람은 다 그래'라는 말을 봤어.",
    "한 지역 사람 모두를 싸잡는 말은 그곳 친구들에게 상처가 될 수 있어.",
    "그러니 그 표현은 지워 주면 좋겠어."
  ],
  "k.h1.phonology.community/g3-2": [
    "외국어를 모르는 어르신이나 어린이도 가게를 쉽게 알아볼 수 있다"
  ],
  "k.h1.phonology.community/g3-3": [
    "좋아하는 작가의 문장을 읽고 따라 써 보되, 결국 내 관찰과 말투로 다시 써 본다"
  ],
  "k.h1.phonology.theme/c1": [
    "특별한 까닭이 없으면 한글을 함께 쓴다"
  ],
  "k.h1.phonology.theme/c2": [
    "작은",
    "작은 간판",
    "작은간판"
  ],
  "k.h1.phonology.theme/p1": [
    "가게 이름까지 우리말로 바꾸게 해야 할까?"
  ],
  "k.h1.phonology.theme/p2": [
    [
      "하린",
      "간판은 모든 사람이 보는 것이라 누구나 알아볼 수 있어야 한다"
    ],
    [
      "민준",
      "가게 이름은 가게의 개성이라 주인이 정할 자유가 있다"
    ]
  ],
  "k.h1.phonology.theme/r1": [
    "반대로 외국어를 모르는 어르신이나 어린이는 어떤 가게인지 알기 어렵고, 거리 풍경에서 우리말이 밀려난다는 걱정도 있다. 간판은 모두가 함께 보는 공공의 공간에 걸린다는 점에서 개인의 자유만으로 볼 수 없다는 목소리도 나온다."
  ],
  "k.h1.phonology.theme/r2": [
    "가게 이름은 주인이 정하되, 무엇을 파는 곳인지는 한글로 알아보기 쉽게 함께 적는다"
  ],
  "k.h1.ut.phonology/r1-01": [
    "비음화"
  ],
  "k.h1.ut.phonology/r1-02": [
    "축약"
  ],
  "k.h1.ut.phonology/r1-03": [
    "객체 높임"
  ],
  "k.h1.ut.phonology/r1-04": [
    "누구나 쉽게 이해할 수 있다"
  ],
  "k.h1.ut.phonology/r1-05": [
    "유음화"
  ],
  "k.h1.ut.phonology/r1-06": [
    "문체"
  ],
  "k.h1.ut.phonology/r1-07": [
    "차별 표현"
  ],
  "k.h1.ut.phonology/r1-08": [
    "능력이나 상황"
  ],
  "k.h1.ut.phonology/r1-09": [
    "굳이[구지]"
  ],
  "k.h1.ut.phonology/r1-10": [
    "옷[옫]",
    "칼날[칼랄]"
  ],
  "k.h1.ut.phonology/r1-11": [
    [
      "\"도둑이 경찰에게 잡혔다.\"",
      "피동 표현"
    ],
    [
      "\"아기를 재웠다.\"",
      "사동 표현"
    ],
    [
      "\"선생님께서 말씀하신다.\"",
      "주체 높임"
    ]
  ],
  "k.h1.ut.phonology/r1-12": [
    "첨가"
  ],
  "k.h1.ut.phonology/r1-13": [
    "'읽는'",
    "자음군 단순화로 [익는]",
    "비음화로 [잉는]"
  ],
  "k.h1.ut.phonology/r1-14": [
    "\"내일 오후 3시에 모여요.\""
  ],
  "k.h1.ut.phonology/r1-15": [
    "자기만의 관찰과 말투가 드러난다"
  ],
  "k.h1.ut.phonology/r1-16": [
    "같이[가치]",
    "축하[추카]"
  ],
  "k.h1.ut.phonology/r1-17": [
    "누가 잘못했는지 흐려져 책임을 덜 드러낸다"
  ],
  "k.h1.ut.phonology/r1-18": [
    [
      "소통 단절",
      "어르신께 줄임말로만 보낸 문자"
    ],
    [
      "외국어 남용",
      "'헬시 라이프 케어 존'이라는 보건실 이름"
    ],
    [
      "차별 표현",
      "'여자는 이래서 안 돼'"
    ]
  ],
  "k.h1.ut.phonology/r1-19": [
    "'돋다'와의 뜻 관계가 드러나 이해하기 쉬워서"
  ],
  "k.h1.ut.phonology/r1-20": [
    "읽는 사람을 확인한다",
    "어려운 낱말을 찾는다",
    "쉬운 말로 다시 쓴다"
  ],
  "k.h1.ut.phonology/r1-21": [
    "[다치다] - 거센소리되기 뒤 구개음화"
  ],
  "k.h1.ut.phonology/r1-22": [
    "\"시청이 버스 노선을 바꾸었다.\"",
    "\"학생회가 축제 날짜를 정했다.\""
  ],
  "k.h1.ut.phonology/r1-23": [
    "꼰닙",
    "[꼰닙]"
  ],
  "k.h1.ut.phonology/r1-24": [
    "일부 한자어에서는 ㄹ이 ㄴ으로 바뀌는 비음화가 일어나 유음화가 일어나지 않는다"
  ],
  "k.h1.ut.phonology/r1-25": [
    [
      "\"비가 왔다. 우산은 없었다. 그냥 걸었다.\"",
      "짧고 담백한 문장"
    ],
    [
      "\"빗방울이 피아노 건반처럼 우산 위를 두드렸다.\"",
      "비유"
    ],
    [
      "\"오후 5시 40분, 정류장 지붕 끝에서 물이 떨어졌다.\"",
      "구체적인 관찰"
    ]
  ],
  "k.h1.ut.phonology/r2-01": [
    "비음화"
  ],
  "k.h1.ut.phonology/r2-02": [
    "탈락"
  ],
  "k.h1.ut.phonology/r2-03": [
    "상대 높임"
  ],
  "k.h1.ut.phonology/r2-04": [
    "비가 오면 다음 날로 미룸"
  ],
  "k.h1.ut.phonology/r2-05": [
    "구개음화"
  ],
  "k.h1.ut.phonology/r2-06": [
    "언어 실천"
  ],
  "k.h1.ut.phonology/r2-07": [
    "성별로 할 일을 가르는 차별 표현"
  ],
  "k.h1.ut.phonology/r2-08": [
    "의지"
  ],
  "k.h1.ut.phonology/r2-09": [
    "닭이"
  ],
  "k.h1.ut.phonology/r2-10": [
    "값[갑]",
    "놓아[노아]"
  ],
  "k.h1.ut.phonology/r2-11": [
    [
      "\"어제 영화를 봤다.\"",
      "과거"
    ],
    [
      "\"지금 책을 읽는다.\"",
      "현재"
    ],
    [
      "\"내일 비가 오겠다.\"",
      "미래·추측"
    ]
  ],
  "k.h1.ut.phonology/r2-12": [
    "사동 표현",
    "사동표현",
    "사동"
  ],
  "k.h1.ut.phonology/r2-13": [
    "'색연필'",
    "ㄴ 첨가로 [색년필]",
    "비음화로 [생년필]"
  ],
  "k.h1.ut.phonology/r2-14": [
    "뜻을 이해하려 하고 존중한다"
  ],
  "k.h1.ut.phonology/r2-15": [
    "구체적인 장면을 자기 표현으로 그렸다"
  ],
  "k.h1.ut.phonology/r2-16": [
    "밟는[밤는]",
    "솜이불[솜니불]"
  ],
  "k.h1.ut.phonology/r2-17": [
    "어휘 선택에 따라 공사의 다른 면이 강조되어 느낌이 달라진다"
  ],
  "k.h1.ut.phonology/r2-18": [
    [
      "학급 문집 수필",
      "경험에서 얻은 생각과 개성 있는 문체"
    ],
    [
      "여행 후기 게시판",
      "다른 사람이 참고할 정보 중심"
    ],
    [
      "가족 대화방 공지",
      "누구나 알 수 있는 쉬운 말"
    ]
  ],
  "k.h1.ut.phonology/r2-19": [
    "조사 앞에서는 받침이 그대로, 실질 형태소 앞에서는 대표음이 넘어가서"
  ],
  "k.h1.ut.phonology/r2-20": [
    "네가 쓴 그 표현을 봤어.",
    "그 말은 누군가에게 상처가 될 수 있어.",
    "그러니 지워 주면 좋겠어."
  ],
  "k.h1.ut.phonology/r2-21": [
    "[혼니불]"
  ],
  "k.h1.ut.phonology/r2-22": [
    "\"한 곳에서 민원을 모두 처리해요\"",
    "\"걷기 좋은 쉼터를 열었어요\""
  ],
  "k.h1.ut.phonology/r2-23": [
    "밤는",
    "[밤는]"
  ],
  "k.h1.ut.phonology/r2-24": [
    "'이랑'은 실질 형태소라 구개음화가 일어나지 않고 ㄴ 첨가와 비음화가 일어나서"
  ],
  "k.h1.ut.phonology/r2-25": [
    [
      "\"저희가 실수했습니다.\"",
      "책임 주체를 분명히 드러냄"
    ],
    [
      "\"불편이 초래되었습니다.\"",
      "책임 주체를 흐림"
    ],
    [
      "\"실수가 있었던 것 같습니다.\"",
      "단정하지 않고 흐리게 말함"
    ]
  ],
  "k.h1.ut.phonology/r3-01": [
    "구개음화"
  ],
  "k.h1.ut.phonology/r3-02": [
    "교체"
  ],
  "k.h1.ut.phonology/r3-03": [
    "피동 표현"
  ],
  "k.h1.ut.phonology/r3-04": [
    "나눔"
  ],
  "k.h1.ut.phonology/r3-05": [
    "비음화"
  ],
  "k.h1.ut.phonology/r3-06": [
    "세대가 달라 뜻이 통하지 않을 수 있다"
  ],
  "k.h1.ut.phonology/r3-07": [
    "차별 표현"
  ],
  "k.h1.ut.phonology/r3-08": [
    "내가 본 구체적인 장면"
  ],
  "k.h1.ut.phonology/r3-09": [
    "국물[궁물]"
  ],
  "k.h1.ut.phonology/r3-10": [
    "좋고[조코]",
    "축하[추카]"
  ],
  "k.h1.ut.phonology/r3-11": [
    [
      "주체 높임",
      "할아버지께서 주무신다"
    ],
    [
      "객체 높임",
      "선생님께 여쭈었다"
    ],
    [
      "상대 높임",
      "고맙습니다"
    ]
  ],
  "k.h1.ut.phonology/r3-12": [
    "피동 표현",
    "피동표현",
    "피동"
  ],
  "k.h1.ut.phonology/r3-13": [
    "'밟는'",
    "자음군 단순화로 [밥는]",
    "비음화로 [밤는]"
  ],
  "k.h1.ut.phonology/r3-14": [
    "읽는 공동체에 맞게 길이와 말투를 다듬는다"
  ],
  "k.h1.ut.phonology/r3-15": [
    "짧고 담백한 문장도 하나의 문체다"
  ],
  "k.h1.ut.phonology/r3-16": [
    "맑게[말께]",
    "흙만[흥만]"
  ],
  "k.h1.ut.phonology/r3-17": [
    "단정의 느낌이 줄고 조심스럽게 권하게 된다"
  ],
  "k.h1.ut.phonology/r3-18": [
    [
      "소문을 퍼 나르지 않기",
      "확인되지 않은 정보로 남이 피해를 입지 않게"
    ],
    [
      "출처 밝히기",
      "글쓴이의 노력을 존중하고 믿을 만하게"
    ],
    [
      "말투 흉내로 놀리지 않기",
      "다른 공동체의 말을 존중하려고"
    ]
  ],
  "k.h1.ut.phonology/r3-19": [
    "\"청소 당번이 바뀌었다.\""
  ],
  "k.h1.ut.phonology/r3-20": [
    "구체적인 장면을 떠올린다",
    "나만의 말투로 초고를 쓴다",
    "읽을 공동체에 맞게 다듬는다"
  ],
  "k.h1.ut.phonology/r3-21": [
    "앞은 피동, 뒤는 사동"
  ],
  "k.h1.ut.phonology/r3-22": [
    "외국어를 모르는 어르신도 가게를 알아볼 수 있다",
    "어린이도 무엇을 파는 곳인지 알 수 있다"
  ],
  "k.h1.ut.phonology/r3-23": [
    "생년필",
    "[생년필]"
  ],
  "k.h1.ut.phonology/r3-24": [
    "[발키다] - ㄺ의 ㄹ이 남고 ㄱ과 ㅎ이 ㅋ으로 축약"
  ],
  "k.h1.ut.phonology/r3-25": [
    [
      "이웃",
      "친근하고 함께 사는 사람이라는 느낌"
    ],
    [
      "외국인 노동자",
      "일과 출신을 앞세우는 느낌"
    ],
    [
      "이주민",
      "옮겨 와 사는 사람이라는 중립적 느낌"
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

const nodeIds = ["k.h1.phonology.change", "k.h1.phonology.effect", "k.h1.phonology.community", "k.h1.phonology.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.phonology");
if (!ut) throw new Error("k.h1.ut.phonology 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어1) 3단원 음운 변동과 언어 실천 (T423) 정답", () => {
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

import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 국어 2단원 바르게 고쳐 쓰기 (T166) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(문장 호응, 헷갈리는 낱말과 띄어쓰기, 쓰기 과정과 고쳐 쓰기 수준)는
 * 2022 개정 성취기준 6국04-04·6국04-06·6국03-05·6국03-06과 한글 맞춤법(띄어쓰기 조항)으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e6.revise.agree/c1": [
    "나의 꿈은 훌륭한 요리사가 되는 것이다."
  ],
  "k.e6.revise.agree/c2": [
    "'노래'와 '추었다'가 어울리지 않아서"
  ],
  "k.e6.revise.agree/c3": [
    "포기하지 않겠다"
  ],
  "k.e6.revise.agree/p1": [
    [
      "나의 바람은 우리 반이 이기고 싶다.",
      "주어에 맞게 '~것이다'로 바꾸기"
    ],
    [
      "형은 밥과 우유를 마셨다.",
      "서술어를 하나 더 넣기('밥을 먹고')"
    ],
    [
      "비록 비가 와서 소풍을 갔다.",
      "'비록'에 맞게 '~지만'으로 바꾸기"
    ]
  ],
  "k.e6.revise.agree/p2": [
    "내 꿈은 과학자가 되는 것이다.",
    "만약 내일 눈이 오면 눈사람을 만들겠다."
  ],
  "k.e6.revise.agree/r1": [
    "지난주 금요일, 우리 반은 학교 강당에서 학예회를 연다.",
    "친구들은 노래와 악기를 연주했다.",
    "이번 학예회의 목표는 모두가 함께 즐기고 싶었다."
  ],
  "k.e6.revise.agree/r2": [
    "열었다"
  ],
  "k.e6.revise.agree/r3": [
    "이번 학예회의 목표는 모두가 함께 즐기는 것이었다."
  ],
  "k.e6.revise.agree/a1": [
    "아마 내일은 비가 올 것이다."
  ],
  "k.e6.revise.agree/a2": [
    "동생은 사과를 먹고 물을 마셨다."
  ],
  "k.e6.revise.agree/a3": [
    "우리가 이긴 까닭은 모두가 열심히 연습했기 때문이다."
  ],
  "k.e6.revise.agree/a4": [
    "나는 절대로 거짓말을 하겠다.",
    "어제 나는 도서관에 갈 것이다."
  ],
  "k.e6.revise.agree/a5": [
    "할아버지께서 진지를 잡수신다."
  ],
  "k.e6.revise.agree/d1": [
    "나는 어제 공원에 갔다. 날씨가 좋아 사람과 강아지가 많았고 기분도 좋았다. 그런데 저녁에 비가 왔다."
  ],
  "k.e6.revise.agree/d2": [
    "내가 좋아하는 것은 책을 읽고 그림을 그리는 것이다."
  ],
  "k.e6.revise.agree/g1-1": [
    "내 동생의 버릇은 손톱을 깨문다.",
    "이 책의 장점은 그림이 많다."
  ],
  "k.e6.revise.agree/g1-2": [
    "그는 결코 약속을 어기지 않았다."
  ],
  "k.e6.revise.agree/g1-3": [
    "지만",
    "아도"
  ],
  "k.e6.revise.agree/g2-1": [
    "문장에서 주어와 서술어를 찾는다",
    "주어와 서술어만 이어 읽어 어색한지 살핀다",
    "짝이 맞게 서술어나 꾸며 주는 말을 고친다"
  ],
  "k.e6.revise.agree/g2-2": [
    "선생님께서는 내일까지 숙제를 내라고 하셨다."
  ],
  "k.e6.revise.agree/g2-3": [
    "어제 우리 가족은 할머니 댁에 간다.",
    "나와 동생은 떡과 식혜를 마셨다."
  ],
  "k.e6.revise.agree/g3-1": [
    "이 영화의 좋은 점은 음악이 아름답고 배우들이 연기를 잘한다는 것이다."
  ],
  "k.e6.revise.agree/g3-2": [
    "만약 내가 새라면 하늘을 날아 보고 싶다."
  ],
  "k.e6.revise.agree/g3-3": [
    "~때문이다"
  ],
  "k.e6.revise.spacing/c1": [
    "동생이 우유를 마신다."
  ],
  "k.e6.revise.spacing/c2": [
    "가리키며"
  ],
  "k.e6.revise.spacing/c3": [
    "세 마리"
  ],
  "k.e6.revise.spacing/p1": [
    "나도 할 수 있다.",
    "연필 두 자루를 샀다."
  ],
  "k.e6.revise.spacing/p2": [
    [
      "잃어버리다",
      "가졌던 물건이 없어지다"
    ],
    [
      "잊어버리다",
      "알던 것을 기억하지 못하다"
    ],
    [
      "가르치다",
      "지식이나 기술을 알려 주다"
    ]
  ],
  "k.e6.revise.spacing/r1": [
    "어제 빌려 간 지우개를 잊어버렸다고 했지?",
    "괜찮아. 나한테 지우개가 두개 더 있어.",
    "모둠 발표 주제에 대한 네 생각은 나와 틀리지만 좋은 생각 같아."
  ],
  "k.e6.revise.spacing/r2": [
    "잃어버렸다고"
  ],
  "k.e6.revise.spacing/r3": [
    "다르지만"
  ],
  "k.e6.revise.spacing/a1": [
    "책 세 권"
  ],
  "k.e6.revise.spacing/a2": [
    "부쳤다"
  ],
  "k.e6.revise.spacing/a3": [
    "나아서"
  ],
  "k.e6.revise.spacing/a4": [
    "비가 오기때문에 우산을 챙겼다.",
    "내가 할수 있는 일을 찾자."
  ],
  "k.e6.revise.spacing/a5": [
    "맞혔다"
  ],
  "k.e6.revise.spacing/d1": [
    "반드시"
  ],
  "k.e6.revise.spacing/d2": [
    "반듯이"
  ],
  "k.e6.revise.spacing/g1-1": [
    "나는 학교에서 친구를 만났다.",
    "엄마도 함께 갔다."
  ],
  "k.e6.revise.spacing/g1-2": [
    [
      "선생님께서 우리에게 수학을 ___.",
      "가르치셨다"
    ],
    [
      "동생이 손가락으로 달을 ___.",
      "가리켰다"
    ],
    [
      "언니가 퍼즐 조각을 ___.",
      "맞추었다"
    ]
  ],
  "k.e6.revise.spacing/g1-3": [
    "다르다"
  ],
  "k.e6.revise.spacing/g2-1": [
    "먹을 만큼만 덜어서 먹자."
  ],
  "k.e6.revise.spacing/g2-2": [
    "편지 봉투에 우표를 붙였다.",
    "잃어버린 우산을 찾았다."
  ],
  "k.e6.revise.spacing/g2-3": [
    "앞말과 띄어 쓴다"
  ],
  "k.e6.revise.spacing/g3-1": [
    "'것'은 혼자 쓰이지 못해도 하나의 낱말이라서"
  ],
  "k.e6.revise.spacing/g3-2": [
    "강아지 한마리"
  ],
  "k.e6.revise.spacing/g3-3": [
    "맞혀서"
  ],
  "k.e6.revise.spacing/g4-1": [
    "어제 산 연필을 벌써 잊어버렸어.",
    "내일 꼭 돌려줄께."
  ],
  "k.e6.revise.spacing/g4-2": [
    [
      "할수있다",
      "할 수 있다"
    ],
    [
      "책 세권",
      "책 세 권"
    ],
    [
      "알을 나았다",
      "알을 낳았다"
    ]
  ],
  "k.e6.revise.spacing/g4-3": [
    "동생에게 수학을 가르쳐 줄 수 있다."
  ],
  "k.e6.revise.process/c1": [
    "계획하기",
    "내용 짜기",
    "표현하기(초고 쓰기)",
    "고쳐 쓰기"
  ],
  "k.e6.revise.process/c2": [
    "나는 어제 떡볶이를 먹었다."
  ],
  "k.e6.revise.process/c3": [
    "왜냐하면 다른 사람이 책을 읽고 있기 때문이다."
  ],
  "k.e6.revise.process/p1": [
    [
      "주제가 잘 드러나는지",
      "글 전체"
    ],
    [
      "관계없는 문장이 있는지",
      "문단"
    ],
    [
      "주어와 서술어가 어울리는지",
      "문장"
    ],
    [
      "띄어쓰기가 바른지",
      "낱말"
    ]
  ],
  "k.e6.revise.process/p2": [
    "글을 쓰는 목적 정하기",
    "읽을 사람 정하기",
    "주제 정하기"
  ],
  "k.e6.revise.process/r1": [
    "4문단"
  ],
  "k.e6.revise.process/r2": [
    "빼기"
  ],
  "k.e6.revise.process/r3": [
    "많이 받으면 남기게 되기 때문입니다."
  ],
  "k.e6.revise.process/a1": [
    "계획하기"
  ],
  "k.e6.revise.process/a2": [
    "'나의 꿈은 가수가 되고 싶다.'를 '나의 꿈은 가수가 되는 것이다.'로 고쳤다"
  ],
  "k.e6.revise.process/a3": [
    "주제가 잘 드러나는가",
    "처음·가운데·끝의 짜임이 알맞은가"
  ],
  "k.e6.revise.process/a4": [
    "글 전체",
    "문단",
    "문장",
    "낱말"
  ],
  "k.e6.revise.process/a5": [
    "\"둘째 문단에 예를 하나 더 넣으면 더 잘 이해될 것 같아.\""
  ],
  "k.e6.revise.process/d1": [
    "소리 내어 읽으며 어색한 곳을 찾는다"
  ],
  "k.e6.revise.process/d2": [
    "내가 놓친 부분을 읽는 사람의 눈으로 찾을 수 있다"
  ],
  "k.e6.revise.process/g1-1": [
    "주제와 읽을 사람 정하기",
    "떠올린 내용을 처음·가운데·끝으로 짜기",
    "초고 쓰기",
    "고쳐 쓰기"
  ],
  "k.e6.revise.process/g1-2": [
    "쓸 내용을 짜임에 맞게 미리 정리하려고"
  ],
  "k.e6.revise.process/g1-3": [
    "빼기",
    "삭제"
  ],
  "k.e6.revise.process/g2-1": [
    "나는 수영을 좋아한다.",
    "물을 아끼는 까닭은 물이 부족해질 수 있다."
  ],
  "k.e6.revise.process/g2-2": [
    "텃밭에서 기르는 채소와 돌보는 방법"
  ],
  "k.e6.revise.process/g2-3": [
    [
      "더하기",
      "까닭이나 예를 넣는다"
    ],
    [
      "빼기",
      "관계없는 문장을 지운다"
    ],
    [
      "옮기기",
      "문단의 차례를 바꾼다"
    ]
  ],
  "k.e6.revise.process/g3-1": [
    "글 전체의 주제부터 살핀 뒤 문단, 문장, 낱말 차례로 고쳤다"
  ],
  "k.e6.revise.process/g3-2": [
    "쉬운 낱말과 짧은 문장으로 쓰기로 한다"
  ],
  "k.e6.revise.process/g3-3": [
    "쓴 사람이 아닌 읽는 사람의 눈으로 볼 수 있어서"
  ],
  "k.e6.revise.theme/c1": [
    "첼로"
  ],
  "k.e6.revise.theme/c2": [
    "셈여림"
  ],
  "k.e6.revise.theme/p1": [
    "음악을 들을 때 곡의 제목을 먼저 알고 듣는 것이 좋은가"
  ],
  "k.e6.revise.theme/p2": [
    [
      "지후",
      "제목을 먼저 알고 듣는 것이 좋다"
    ],
    [
      "나린",
      "제목을 모르고 듣는 것이 좋다"
    ]
  ],
  "k.e6.revise.theme/r1": [
    "제목을 알면 첼로 가락이 백조처럼 들려서 장면이 더 잘 떠오른다.",
    "작곡가가 나타내려던 것을 알고 들으면 음악을 더 깊이 이해할 수 있다."
  ],
  "k.e6.revise.theme/r2": [
    "제목을 모르면 사람마다 다른 장면을 자유롭게 떠올릴 수 있다"
  ],
  "k.e6.ut.revise/r1-01": [
    "친구와 함께 도서관에 갔다."
  ],
  "k.e6.ut.revise/r1-02": [
    "사과 두 개"
  ],
  "k.e6.ut.revise/r1-03": [
    "먹을 수 있다"
  ],
  "k.e6.ut.revise/r1-04": [
    "붙였다"
  ],
  "k.e6.ut.revise/r1-05": [
    "잊어버렸다"
  ],
  "k.e6.ut.revise/r1-06": [
    "맞추어"
  ],
  "k.e6.ut.revise/r1-07": [
    "미룰 것이다"
  ],
  "k.e6.ut.revise/r1-08": [
    "나의 바람은 가족이 모두 건강한 것이다."
  ],
  "k.e6.ut.revise/r1-09": [
    "나도 할 수 있다.",
    "물을 마실 만큼 따랐다."
  ],
  "k.e6.ut.revise/r1-10": [
    [
      "바라다",
      "어떤 일이 이루어지기를 원하다"
    ],
    [
      "바래다",
      "볕이나 습기 때문에 색이 변하다"
    ],
    [
      "낫다",
      "병이나 상처가 없어지다"
    ]
  ],
  "k.e6.ut.revise/r1-11": [
    "내용 짜기"
  ],
  "k.e6.ut.revise/r1-12": [
    "먼저 흐르는 물에 손을 적신다.",
    "그다음으로 비누 거품을 내어 손바닥과 손등을 문지른다.",
    "이처럼 손을 꼼꼼히 씻으면 감기를 막을 수 있다."
  ],
  "k.e6.ut.revise/r1-13": [
    "글 전체"
  ],
  "k.e6.ut.revise/r1-14": [
    "우리 모둠의 목표는 실험을 끝까지 해내는 것이다.",
    "왜냐하면 오늘은 내 생일이기 때문이다."
  ],
  "k.e6.ut.revise/r1-15": [
    "옮기기"
  ],
  "k.e6.ut.revise/r1-16": [
    "나는 어제 짜장면을 먹었다.",
    "운동을 해야 하는 까닭은 건강해질 수 있다."
  ],
  "k.e6.ut.revise/r1-17": [
    "동생에게 책 두 권을 빌려주었다."
  ],
  "k.e6.ut.revise/r1-18": [
    "우리 동네에는 오래된 느티나무가 있어 여름이면 사람들이 쉬어 간다."
  ],
  "k.e6.ut.revise/r1-19": [
    "계획하기: 읽을 사람과 주제를 정한다",
    "내용 짜기: 처음·가운데·끝으로 개요를 짠다",
    "표현하기: 개요를 보며 초고를 쓴다",
    "고쳐 쓰기: 다시 읽으며 어색한 곳을 고친다"
  ],
  "k.e6.ut.revise/r1-20": [
    "내가 이번 대회에서 이긴 비결은 날마다 연습한 것이다."
  ],
  "k.e6.ut.revise/r1-21": [
    "'가리켜'를 '가르쳐'로: 지식을 알려 준다는 뜻이라서"
  ],
  "k.e6.ut.revise/r1-22": [
    "내가 할 수 있는 것을 하자.",
    "노력한 만큼 실력이 는다."
  ],
  "k.e6.ut.revise/r1-23": [
    "주제에 맞지 않는 문단을 빼면 그 안의 맞춤법은 고칠 필요가 없어지니까"
  ],
  "k.e6.ut.revise/r1-24": [
    "장터에서 모인 돈은 이웃을 돕는 데 쓰일것입니다.",
    "나는 어제 새 운동화를 샀습니다."
  ],
  "k.e6.ut.revise/r1-25": [
    [
      "형은 나보다 키가 적다.",
      "형은 나보다 키가 작다."
    ],
    [
      "숙제를 깜빡 잃어버렸다.",
      "숙제를 깜빡 잊어버렸다."
    ],
    [
      "할머니 댁에 소포를 붙였다.",
      "할머니 댁에 소포를 부쳤다."
    ]
  ],
  "k.e6.ut.revise/r2-01": [
    "공부할 때"
  ],
  "k.e6.ut.revise/r2-02": [
    "우리 반 친구들"
  ],
  "k.e6.ut.revise/r2-03": [
    "아는 것이 힘이다"
  ],
  "k.e6.ut.revise/r2-04": [
    "웬"
  ],
  "k.e6.ut.revise/r2-05": [
    "않아서"
  ],
  "k.e6.ut.revise/r2-06": [
    "돼"
  ],
  "k.e6.ut.revise/r2-07": [
    "갔다"
  ],
  "k.e6.ut.revise/r2-08": [
    "거짓말을 하지 않겠다"
  ],
  "k.e6.ut.revise/r2-09": [
    "누나가 동생에게 줄넘기를 가르쳐 주었다.",
    "감기가 나아서 학교에 갔다."
  ],
  "k.e6.ut.revise/r2-10": [
    [
      "문제의 답을 모두 ___.",
      "맞혔다"
    ],
    [
      "흩어진 퍼즐 조각을 ___.",
      "맞추었다"
    ],
    [
      "편지를 우체국에서 ___.",
      "부쳤다"
    ]
  ],
  "k.e6.ut.revise/r2-11": [
    "표현하기"
  ],
  "k.e6.ut.revise/r2-12": [
    "아침에 하늘이 맑아서 우산을 두고 학교에 갔다.",
    "그런데 집에 올 때 갑자기 비가 쏟아져 흠뻑 젖었다.",
    "그 뒤로 나는 우산을 늘 가방에 넣고 다닌다."
  ],
  "k.e6.ut.revise/r2-13": [
    "더하기"
  ],
  "k.e6.ut.revise/r2-14": [
    "오늘은 비가 올것 같다.",
    "나는 수학 문제 세개를 풀었다."
  ],
  "k.e6.ut.revise/r2-15": [
    "않"
  ],
  "k.e6.ut.revise/r2-16": [
    "내일 학교에서 돌려줄께.",
    "그리고 너 만큼 친절한 친구는 없을 거야."
  ],
  "k.e6.ut.revise/r2-17": [
    "나는 어제 친구와 도서관에서 책을 읽고 숙제를 했다."
  ],
  "k.e6.ut.revise/r2-18": [
    "\"'왜냐하면' 뒤에 '때문이다'를 넣으면 문장이 더 자연스러울 것 같아.\""
  ],
  "k.e6.ut.revise/r2-19": [
    [
      "가운데 문단에 예가 하나도 없다",
      "더하기"
    ],
    [
      "끝 문단이 처음에 와 있다",
      "옮기기"
    ],
    [
      "주제와 관계없는 문장이 있다",
      "빼기"
    ]
  ],
  "k.e6.ut.revise/r2-20": [
    "높임 표현을 쓰고 글자를 크게, 쉬운 말로 쓰기로 한다"
  ],
  "k.e6.ut.revise/r2-21": [
    "'~는데'로 길게 이어진 문장을 두 문장으로 나누고 이어 주는 말을 넣는다"
  ],
  "k.e6.ut.revise/r2-22": [
    [
      "반드시",
      "약속은 ___ 지킨다."
    ],
    [
      "반듯이",
      "허리를 펴고 ___ 앉았다."
    ],
    [
      "바치다",
      "나라를 위해 목숨을 ___."
    ]
  ],
  "k.e6.ut.revise/r2-23": [
    "글의 처음·가운데·끝 짜임을 바꾸었다"
  ],
  "k.e6.ut.revise/r2-24": [
    "내가 이 책을 고른 까닭은 그림이 아름답기 때문이다."
  ],
  "k.e6.ut.revise/r2-25": [
    "요즘 교실 공기가 답답하다는 친구가 많다.",
    "그래서 우리 반은 쉬는 시간마다 창문을 열기로 했다.",
    "이렇게 하니 교실이 한결 상쾌해졌다."
  ],
  "k.e6.ut.revise/r3-01": [
    "할 만큼 했다"
  ],
  "k.e6.ut.revise/r3-02": [
    "학교에서부터"
  ],
  "k.e6.ut.revise/r3-03": [
    "연필 한 자루"
  ],
  "k.e6.ut.revise/r3-04": [
    "바란다"
  ],
  "k.e6.ut.revise/r3-05": [
    "낮다"
  ],
  "k.e6.ut.revise/r3-06": [
    "왠지"
  ],
  "k.e6.ut.revise/r3-07": [
    "아버지께서 신문을 보신다."
  ],
  "k.e6.ut.revise/r3-08": [
    "찼지만"
  ],
  "k.e6.ut.revise/r3-09": [
    "내 꿈은 우주 비행사가 되고 싶다.",
    "형은 어제 축구 대회에 나갈 것이다."
  ],
  "k.e6.ut.revise/r3-10": [
    [
      "'할줄'을 '할 줄'로 고쳤다",
      "낱말"
    ],
    [
      "주제와 관계없는 문장을 문단에서 지웠다",
      "문단"
    ],
    [
      "'나의 꿈은 의사가 되고 싶다.'를 '나의 꿈은 의사가 되는 것이다.'로 고쳤다",
      "문장"
    ]
  ],
  "k.e6.ut.revise/r3-11": [
    "내용 떠올리기"
  ],
  "k.e6.ut.revise/r3-12": [
    "먼저 글 전체를 읽으며 주제가 잘 드러나는지 살핀다.",
    "그다음으로 문단마다 관계없는 문장이 없는지 살핀다.",
    "마지막으로 맞춤법과 띄어쓰기를 살핀다."
  ],
  "k.e6.ut.revise/r3-13": [
    "문단"
  ],
  "k.e6.ut.revise/r3-14": [
    "어디로 갈지 정하자.",
    "집에 가는 길에 꽃을 보았다."
  ],
  "k.e6.ut.revise/r3-15": [
    "더하기"
  ],
  "k.e6.ut.revise/r3-16": [
    "다음 주에는 화단에 이름표를 달았다.",
    "우리 반이 꽃을 심은 까닭은 교실 앞이 너무 허전했다."
  ],
  "k.e6.ut.revise/r3-17": [
    "형이 나보다 키가 클 뿐만 아니라 힘도 세다."
  ],
  "k.e6.ut.revise/r3-18": [
    "나는 매운 음식을 잘 못 먹는다."
  ],
  "k.e6.ut.revise/r3-19": [
    "글 전체의 주제가 잘 드러나는지",
    "문단에 관계없는 문장이 없는지",
    "문장의 호응이 바른지",
    "맞춤법과 띄어쓰기가 바른지"
  ],
  "k.e6.ut.revise/r3-20": [
    "선생님께서는 내일 준비물을 꼭 챙기라고 부탁하셨다."
  ],
  "k.e6.ut.revise/r3-21": [
    "'다녀왔다'를 '다녀올 것이다'로 바꾸어 때를 맞춘다"
  ],
  "k.e6.ut.revise/r3-22": [
    "급식의 영양학적 균형을 위해 편식을 지양해야 한다."
  ],
  "k.e6.ut.revise/r3-23": [
    "할아버지, 이 사과 좀 드세요."
  ],
  "k.e6.ut.revise/r3-24": [
    "어제 감기가 다 낳아서 학교에 갔다.",
    "나는 친구와 생각이 틀리다."
  ],
  "k.e6.ut.revise/r3-25": [
    "주제와 관계없는 문단을 빼고, 어색한 문장을 고친 뒤, 맞춤법을 살핀 친구"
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

const nodeIds = ["k.e6.revise.agree", "k.e6.revise.spacing", "k.e6.revise.process", "k.e6.revise.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e6.ut.revise");
if (!ut) throw new Error("k.e6.ut.revise 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 국어 바르게 고쳐 쓰기 정답 (T166)", () => {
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

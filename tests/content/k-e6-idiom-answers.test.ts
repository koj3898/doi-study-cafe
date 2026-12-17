import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 국어 5단원 관용 표현과 고유어 (T169) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(관용 표현의 뜻과 쓰임, 속담의 뜻과 교훈, 고유어·한자어·외래어 구별과 고유어의 뜻)는
 * 2022 개정 성취기준 6국04-03·6국03-03과 표준국어대사전 뜻풀이로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e6.idiom.meaning/c1": [
    "아는 사람이 많다"
  ],
  "k.e6.idiom.meaning/c2": [
    "아슬아슬하여 마음을 졸였다"
  ],
  "k.e6.idiom.meaning/c3": [
    "두 낱말 이상이 어울려 새로운 뜻으로 굳어진 말이다"
  ],
  "k.e6.idiom.meaning/p1": [
    [
      "귀가 얇다",
      "남의 말을 쉽게 믿는다"
    ],
    [
      "입이 무겁다",
      "말을 함부로 옮기지 않는다"
    ],
    [
      "손이 크다",
      "씀씀이가 넉넉하다"
    ]
  ],
  "k.e6.idiom.meaning/p2": [
    "나는 동생 생일 선물로 무엇을 살지 머리를 맞대고 고민했다.",
    "형은 그 가게에 발을 끊었다."
  ],
  "k.e6.idiom.meaning/r1": [
    "기가 죽고 부끄럽게 되었다"
  ],
  "k.e6.idiom.meaning/r2": [
    "쉴 틈 없이 아주 바쁘게 뛰었구나"
  ],
  "k.e6.idiom.meaning/r3": [
    "발이 넓다",
    "발이 넓어서",
    "발이넓다"
  ],
  "k.e6.idiom.meaning/a1": [
    "민준이는 입이 무겁다."
  ],
  "k.e6.idiom.meaning/a2": [
    "귀가 얇다"
  ],
  "k.e6.idiom.meaning/a3": [
    "시험 결과가 나오기를 기다리며 가슴을 졸였다."
  ],
  "k.e6.idiom.meaning/a4": [
    "'눈이 높다'는 눈이 얼굴 위쪽에 있다는 뜻이다.",
    "'간이 크다'는 간이라는 몸속 기관의 크기가 크다는 뜻이다."
  ],
  "k.e6.idiom.meaning/a5": [
    "형은 손이 크다."
  ],
  "k.e6.idiom.meaning/d1": [
    "형은 시험에서 떨어졌다"
  ],
  "k.e6.idiom.meaning/d2": [
    "글자 그대로의 뜻과 굳어진 뜻을 함께 알려 주고 예문을 보여 준다"
  ],
  "k.e6.idiom.meaning/g1-1": [
    [
      "발을 끊다",
      "오고 가던 것을 그만두다"
    ],
    [
      "눈에 밟히다",
      "잊히지 않고 자꾸 떠오르다"
    ],
    [
      "귀가 따갑다",
      "같은 말을 여러 번 들어 듣기 싫다"
    ]
  ],
  "k.e6.idiom.meaning/g1-2": [
    "어떤 일을 의논하려고 서로 마주 대하다"
  ],
  "k.e6.idiom.meaning/g1-3": [
    "떨어지다",
    "떨어진다",
    "떨어졌다"
  ],
  "k.e6.idiom.meaning/g2-1": [
    "발 벗고 나서다"
  ],
  "k.e6.idiom.meaning/g2-2": [
    "친구가 상을 받자 괜히 배가 아팠다.",
    "엄마의 잔소리를 하도 들어서 귀가 따가웠다."
  ],
  "k.e6.idiom.meaning/g2-3": [
    "짧은 말로 뜻을 생생하고 재미있게 전할 수 있다"
  ],
  "k.e6.idiom.meaning/g3-1": [
    "둘 다 '높다'가 들어가지만 글자 그대로가 아닌 새로운 뜻으로 쓰인다"
  ],
  "k.e6.idiom.meaning/g3-2": [
    "무엇이든 아껴서 조금씩만 쓰는 사람"
  ],
  "k.e6.idiom.meaning/g3-3": [
    "웃어른께 '바가지를 긁다' 같은 표현을 쓰면 예의에 어긋날 수 있어서"
  ],
  "k.e6.idiom.proverb/c1": [
    "서로 부드럽게 말하자고 하려고"
  ],
  "k.e6.idiom.proverb/c2": [
    "쉬운 일이라도 힘을 합하면 더 쉽다"
  ],
  "k.e6.idiom.proverb/c3": [
    "옛날부터 전해 오는 짧은 말로, 지혜와 교훈이 담겨 있다"
  ],
  "k.e6.idiom.proverb/p1": [
    [
      "티끌 모아 태산",
      "작은 것도 모이면 큰 것이 된다"
    ],
    [
      "낮말은 새가 듣고 밤말은 쥐가 듣는다",
      "아무도 안 듣는 것 같아도 말은 조심해야 한다"
    ],
    [
      "소 잃고 외양간 고친다",
      "일이 잘못된 뒤에 손써도 소용없다"
    ]
  ],
  "k.e6.idiom.proverb/p2": [
    "속담 속 사물은 다른 것을 빗대어 나타낼 때가 많다.",
    "속담을 쓰면 짧은 말로 생각을 설득력 있게 전할 수 있다."
  ],
  "k.e6.idiom.proverb/r1": [
    "티끌 모아 태산"
  ],
  "k.e6.idiom.proverb/r2": [
    "서로 자기 생각만 고집해서"
  ],
  "k.e6.idiom.proverb/r3": [
    "백지장도 맞들면 낫다",
    "백지장도맞들면낫다"
  ],
  "k.e6.idiom.proverb/a1": [
    "소 잃고 외양간 고친다"
  ],
  "k.e6.idiom.proverb/a2": [
    "넓은 세상을 모르고 좁은 생각에 빠진 사람"
  ],
  "k.e6.idiom.proverb/a3": [
    "티끌 모아 태산"
  ],
  "k.e6.idiom.proverb/a4": [
    "형은 원숭이도 나무에서 떨어진다더니, 잘하던 줄넘기에서 실수했다.",
    "몰래 한 이야기를 친구가 알게 되자, 낮말은 새가 듣고 밤말은 쥐가 듣는다는 말이 떠올랐다."
  ],
  "k.e6.idiom.proverb/a5": [
    "아무리 잘하는 사람도 실수할 때가 있다"
  ],
  "k.e6.idiom.proverb/d1": [
    "이끄는 사람이 많으면 일이 엉뚱하게 흘러간다"
  ],
  "k.e6.idiom.proverb/d2": [
    "함께하되 의견을 모아 한 방향으로 나아가야 한다"
  ],
  "k.e6.idiom.proverb/g1-1": [
    [
      "등잔 밑이 어둡다",
      "가까이 있는 것을 오히려 잘 모른다"
    ],
    [
      "발 없는 말이 천 리 간다",
      "말은 순식간에 멀리 퍼진다"
    ],
    [
      "누워서 떡 먹기",
      "아주 쉬운 일"
    ]
  ],
  "k.e6.idiom.proverb/g1-2": [
    "힘센 사람들 싸움에 약한 사람이 피해를 입는다"
  ],
  "k.e6.idiom.proverb/g1-3": [
    "별"
  ],
  "k.e6.idiom.proverb/g2-1": [
    "발 없는 말이 천 리 간다"
  ],
  "k.e6.idiom.proverb/g2-2": [
    "낮말은 새가 듣고 밤말은 쥐가 듣는다",
    "벽에도 귀가 있다"
  ],
  "k.e6.idiom.proverb/g2-3": [
    "자기도 처음엔 서툴렀으면서 서툰 동생을 놀리는 형"
  ],
  "k.e6.idiom.proverb/g3-1": [
    "많은 사람이 오랫동안 공감해 온 지혜라서"
  ],
  "k.e6.idiom.proverb/g3-2": [
    "일석이조"
  ],
  "k.e6.idiom.proverb/g3-3": [
    "잘 알지도 못하면서 아는 척 큰소리치는 친구를 보았을 때"
  ],
  "k.e6.idiom.proverb/g4-1": [
    [
      "사고가 난 뒤에야 안전 울타리를 세웠다",
      "소 잃고 외양간 고친다"
    ],
    [
      "모둠 친구들이 저마다 자기 방법만 고집해 발표가 엉망이 되었다",
      "사공이 많으면 배가 산으로 간다"
    ],
    [
      "가까운 서랍에 둔 안경을 온 집 안을 뒤지며 찾았다",
      "등잔 밑이 어둡다"
    ]
  ],
  "k.e6.idiom.proverb/g4-2": [
    "'세 살 버릇 여든까지 간다': 어릴 때 버릇은 고치기 어렵다.",
    "'백지장도 맞들면 낫다': 쉬운 일도 함께 하면 더 쉽다."
  ],
  "k.e6.idiom.proverb/g4-3": [
    "친구에게 먼저 고운 말로 인사한다"
  ],
  "k.e6.idiom.native/c1": [
    "우리말에 본디부터 있던 낱말"
  ],
  "k.e6.idiom.native/c2": [
    "나들이"
  ],
  "k.e6.idiom.native/c3": [
    "윤슬"
  ],
  "k.e6.idiom.native/p1": [
    [
      "바다",
      "고유어"
    ],
    [
      "운동",
      "한자어"
    ],
    [
      "버스",
      "외래어"
    ]
  ],
  "k.e6.idiom.native/p2": [
    "우리의 생활과 느낌이 담겨 있다.",
    "느낌을 다양하고 섬세하게 나타낼 수 있다."
  ],
  "k.e6.idiom.native/r1": [
    "함박눈"
  ],
  "k.e6.idiom.native/r2": [
    "한 낱말로 그 장면이 눈앞에 그려져서"
  ],
  "k.e6.idiom.native/r3": [
    "댓글"
  ],
  "k.e6.idiom.native/a1": [
    "해거름"
  ],
  "k.e6.idiom.native/a2": [
    "눈이 시나브로 녹아 어느새 길이 드러났다."
  ],
  "k.e6.idiom.native/a3": [
    "하늘",
    "나들이"
  ],
  "k.e6.idiom.native/a4": [
    "여우비"
  ],
  "k.e6.idiom.native/a5": [
    "스크린 도어 → 안전문"
  ],
  "k.e6.idiom.native/d1": [
    "서로 터놓고 지내는 사이"
  ],
  "k.e6.idiom.native/d2": [
    "탈 없이 건강하게 잘 자라라"
  ],
  "k.e6.idiom.native/g1-1": [
    [
      "해거름",
      "해가 서쪽으로 넘어갈 무렵"
    ],
    [
      "시나브로",
      "모르는 사이에 조금씩"
    ],
    [
      "윤슬",
      "햇빛이나 달빛에 반짝이는 잔물결"
    ]
  ],
  "k.e6.idiom.native/g1-2": [
    "토박이말"
  ],
  "k.e6.idiom.native/g1-3": [
    "이슬",
    "가랑"
  ],
  "k.e6.idiom.native/g2-1": [
    "살짝 노란빛이 도는 갓 구운 빵 껍질"
  ],
  "k.e6.idiom.native/g2-2": [
    "강물 위로 윤슬이 반짝였다.",
    "해거름이 되자 하늘이 붉게 물들었다."
  ],
  "k.e6.idiom.native/g2-3": [
    "글벗모임"
  ],
  "k.e6.idiom.native/g3-1": [
    "고유어에는 우리 겨레의 생활과 느낌이 담겨 있어서"
  ],
  "k.e6.idiom.native/g3-2": [
    "해넘이"
  ],
  "k.e6.idiom.native/g3-3": [
    "어린이와 어르신도 뜻을 쉽게 알아들을 수 있다"
  ],
  "k.e6.idiom.theme/c1": [
    "논밭을 가는 데 꼭 필요해서"
  ],
  "k.e6.idiom.theme/c2": [
    "등잔"
  ],
  "k.e6.idiom.theme/p1": [
    "요즘 잘 쓰지 않는 말이 들어간 옛 속담을 계속 배워야 하는가"
  ],
  "k.e6.idiom.theme/p2": [
    [
      "서준",
      "옛 속담을 계속 배워야 한다"
    ],
    [
      "하린",
      "요즘 생활에 맞는 새 속담도 만들어 써야 한다"
    ]
  ],
  "k.e6.idiom.theme/r1": [
    "미리 대비하자, 가까운 것을 잘 살피자 같은 지혜는 지금도 통한다.",
    "속담을 배우면서 옛사람들이 어떻게 살았는지 알 수 있다."
  ],
  "k.e6.idiom.theme/r2": [
    "외양간이나 등잔을 본 적이 없으면 뜻이 잘 와닿지 않는다"
  ],
  "k.e6.ut.idiom/r1-01": [
    "동생은 음식을 가려 먹거나 조금만 먹는다"
  ],
  "k.e6.ut.idiom/r1-02": [
    "맡은 일에 책임감을 느낀다"
  ],
  "k.e6.ut.idiom/r1-03": [
    "여러 사람이 같은 의견을 말하다"
  ],
  "k.e6.ut.idiom/r1-04": [
    "잘 아는 일이라도 조심해서 해야 한다"
  ],
  "k.e6.ut.idiom/r1-05": [
    "무슨 일이든 작은 것부터 시작해야 한다"
  ],
  "k.e6.ut.idiom/r1-06": [
    "모든 일은 원인에 따라 결과가 생긴다"
  ],
  "k.e6.ut.idiom/r1-07": [
    "바람"
  ],
  "k.e6.ut.idiom/r1-08": [
    "피자"
  ],
  "k.e6.ut.idiom/r1-09": [
    "누나는 손이 커서 김밥을 잔뜩 쌌다.",
    "친구의 그림 솜씨에 모두 혀를 내둘렀다."
  ],
  "k.e6.ut.idiom/r1-10": [
    [
      "소 귀에 경 읽기",
      "여러 번 말해도 동생이 듣지 않는다"
    ],
    [
      "천 리 길도 한 걸음부터",
      "큰 꿈도 오늘 할 작은 일부터 시작한다"
    ],
    [
      "돌다리도 두들겨 보고 건너라",
      "잘 아는 길이라도 조심해서 건넌다"
    ]
  ],
  "k.e6.ut.idiom/r1-11": [
    "해맑은 아침"
  ],
  "k.e6.ut.idiom/r1-12": [
    "용돈을 받으면 바로 다 써 버리는 친구가 많다.",
    "하지만 날마다 조금씩 모으면 큰돈이 된다.",
    "그래서 '티끌 모아 태산'이라는 말처럼 작은 돈도 아껴야 한다."
  ],
  "k.e6.ut.idiom/r1-13": [
    "서로 비슷한 힘이나 실력을 갖추다"
  ],
  "k.e6.ut.idiom/r1-14": [
    "단비",
    "도란도란"
  ],
  "k.e6.ut.idiom/r1-15": [
    "기역"
  ],
  "k.e6.ut.idiom/r1-16": [
    "책이 많아서 처음에는 눈앞이 캄캄했다.",
    "하지만 백지장도 맞들면 낫다는 말처럼 모두 함께하니 금방 끝났다."
  ],
  "k.e6.ut.idiom/r1-17": [
    "공든 탑이 무너지랴"
  ],
  "k.e6.ut.idiom/r1-18": [
    "오늘 아침 강가에서 윤슬을 보았다."
  ],
  "k.e6.ut.idiom/r1-19": [
    [
      "눈앞이 캄캄하다",
      "어찌할 바를 모르다"
    ],
    [
      "손을 놓다",
      "하던 일을 그만두다"
    ],
    [
      "입을 모으다",
      "여러 사람이 같은 의견을 말하다"
    ]
  ],
  "k.e6.ut.idiom/r1-20": [
    "지난번 과학 실험에서 우리 모둠은 재료를 확인하지 않아 실험을 망쳤다.",
    "잘 아는 실험이라고 생각해서 대충 준비했기 때문이다.",
    "그러니 우리도 '돌다리도 두들겨 보고 건너라'는 말처럼 늘 꼼꼼히 확인하자."
  ],
  "k.e6.ut.idiom/r1-21": [
    "누나는 눈이 높아서 마음에 드는 옷을 고르기 어렵다."
  ],
  "k.e6.ut.idiom/r1-22": [
    "어깨를 나란히 하다 - 비슷한 실력을 갖추다",
    "꼬리가 길다 - 못된 짓을 오래 두고 계속하다"
  ],
  "k.e6.ut.idiom/r1-23": [
    "작은 것이라도 거듭되면 무시하지 못할 만큼 커진다"
  ],
  "k.e6.ut.idiom/r1-24": [
    "동생은 할머니 댁에 도착하자마자 코가 납작해졌다며 신나게 전화했다.",
    "역시 금강산도 식후경이라더니 동생이 다 컸다."
  ],
  "k.e6.ut.idiom/r1-25": [
    [
      "서당",
      "옛날 아이들이 글을 배우던 곳"
    ],
    [
      "짚신",
      "짚으로 엮어 만든 신"
    ],
    [
      "낫",
      "풀이나 곡식을 베는 농기구"
    ]
  ],
  "k.e6.ut.idiom/r2-01": [
    "아주 짧은 순간"
  ],
  "k.e6.ut.idiom/r2-02": [
    "잠을 자다"
  ],
  "k.e6.ut.idiom/r2-03": [
    "움직일 수 없는 처지가 되다"
  ],
  "k.e6.ut.idiom/r2-04": [
    "소 귀에 경 읽기"
  ],
  "k.e6.ut.idiom/r2-05": [
    "오래 보고 들으면 저절로 할 줄 알게 된다"
  ],
  "k.e6.ut.idiom/r2-06": [
    "철없이 함부로 덤빈다"
  ],
  "k.e6.ut.idiom/r2-07": [
    "단비"
  ],
  "k.e6.ut.idiom/r2-08": [
    "꽃샘추위"
  ],
  "k.e6.ut.idiom/r2-09": [
    "책상 위에 둔 지우개를 한참 찾고 나서 '등잔 밑이 어둡다'는 말이 떠올랐다.",
    "줄넘기를 날마다 열 번씩 늘려 결국 백 번을 해내니 '천 리 길도 한 걸음부터'라는 말이 맞았다."
  ],
  "k.e6.ut.idiom/r2-10": [
    [
      "눈에 넣어도 아프지 않다",
      "몹시 귀엽다"
    ],
    [
      "손꼽아 기다리다",
      "날짜를 세며 몹시 기다리다"
    ],
    [
      "바람을 맞다",
      "약속한 사람이 오지 않아 헛걸음하다"
    ]
  ],
  "k.e6.ut.idiom/r2-11": [
    "일출"
  ],
  "k.e6.ut.idiom/r2-12": [
    "지호는 발표가 두려워 어깨가 축 처져 있었다.",
    "그러던 어느 날, 친구들이 지호의 그림을 보고 입을 모아 칭찬했다.",
    "그 뒤로 지호는 발표 날을 손꼽아 기다렸다."
  ],
  "k.e6.ut.idiom/r2-13": [
    "가슴이 뜨끔했다"
  ],
  "k.e6.ut.idiom/r2-14": [
    "버스",
    "피아노"
  ],
  "k.e6.ut.idiom/r2-15": [
    "토박이말"
  ],
  "k.e6.ut.idiom/r2-16": [
    "준서: 그래도 우물 안 개구리처럼 기다려 보자."
  ],
  "k.e6.ut.idiom/r2-17": [
    "도서관"
  ],
  "k.e6.ut.idiom/r2-18": [
    "친구가 칭찬을 받자 배가 아팠다."
  ],
  "k.e6.ut.idiom/r2-19": [
    [
      "윗물이 맑아야 아랫물이 맑다",
      "윗사람이 잘해야 아랫사람도 잘한다"
    ],
    [
      "말 한마디에 천 냥 빚을 갚는다",
      "말만 잘해도 어려운 일을 해결할 수 있다"
    ],
    [
      "호랑이도 제 말 하면 온다",
      "그 자리에 없는 사람 이야기를 하면 마침 그 사람이 나타난다"
    ]
  ],
  "k.e6.ut.idiom/r2-20": [
    "배웅"
  ],
  "k.e6.ut.idiom/r2-21": [
    "우이독경"
  ],
  "k.e6.ut.idiom/r2-22": [
    "빨간 사과를 먹다"
  ],
  "k.e6.ut.idiom/r2-23": [
    "일출 - 해돋이",
    "하천 - 냇물"
  ],
  "k.e6.ut.idiom/r2-24": [
    "시나브로 불어난 저금통을 보니 티끌 모아 태산이라는 말이 실감 나서 어깨가 으쓱했다."
  ],
  "k.e6.ut.idiom/r2-25": [
    "요즘 누리 소통망에 친구 이야기를 함부로 올리는 일이 있다.",
    "한번 올린 글은 순식간에 많은 사람에게 퍼진다.",
    "따라서 우리는 '발 없는 말이 천 리 간다'는 말을 기억하고 말을 조심해야 한다."
  ],
  "k.e6.ut.idiom/r3-01": [
    "부끄러움을 모른다"
  ],
  "k.e6.ut.idiom/r3-02": [
    "몹시 안타까워하거나 다급해하다"
  ],
  "k.e6.ut.idiom/r3-03": [
    "기가 꺾여 물러서다"
  ],
  "k.e6.ut.idiom/r3-04": [
    "금강산도 식후경"
  ],
  "k.e6.ut.idiom/r3-05": [
    "믿었던 사람에게 배신을 당한다"
  ],
  "k.e6.ut.idiom/r3-06": [
    "공든 탑이 무너지랴"
  ],
  "k.e6.ut.idiom/r3-07": [
    "도서관"
  ],
  "k.e6.ut.idiom/r3-08": [
    "마중"
  ],
  "k.e6.ut.idiom/r3-09": [
    "형은 동생 일이라면 발 벗고 나선다.",
    "시끄러운 공사 소리에 귀가 따가웠다."
  ],
  "k.e6.ut.idiom/r3-10": [
    [
      "무지개",
      "고유어"
    ],
    [
      "라면",
      "외래어"
    ],
    [
      "공책",
      "한자어"
    ]
  ],
  "k.e6.ut.idiom/r3-11": [
    "천 리 길도 한 걸음부터"
  ],
  "k.e6.ut.idiom/r3-12": [
    "먼저 사전에 넣을 고유어를 고른다.",
    "그다음으로 뜻을 국어사전에서 찾아 적는다.",
    "마지막으로 예문을 지어 뜻이 잘 드러나는지 확인한다."
  ],
  "k.e6.ut.idiom/r3-13": [
    "장날"
  ],
  "k.e6.ut.idiom/r3-14": [
    "한 낱말로 장면을 섬세하고 아름답게 그릴 수 있다"
  ],
  "k.e6.ut.idiom/r3-15": [
    "웰빙 → 참살이",
    "내비게이션 → 길도우미"
  ],
  "k.e6.ut.idiom/r3-16": [
    "하늘에 무지개가 떴다.",
    "바람이 살랑살랑 분다."
  ],
  "k.e6.ut.idiom/r3-17": [
    "믿는 도끼에 발등 찍힌다"
  ],
  "k.e6.ut.idiom/r3-18": [
    [
      "너울",
      "바다의 크고 사나운 물결"
    ],
    [
      "도란도란",
      "여럿이 나직한 목소리로 정답게 이야기하는 모양"
    ],
    [
      "해넘이",
      "해가 막 넘어가는 때"
    ]
  ],
  "k.e6.ut.idiom/r3-19": [
    "'발이 넓다'는 관용 표현, '티끌 모아 태산'은 속담"
  ],
  "k.e6.ut.idiom/r3-20": [
    "먼저 옛 속담 속 낯선 낱말의 뜻을 찾는다.",
    "그다음으로 속담에 담긴 교훈을 한 문장으로 정리한다.",
    "마지막으로 그 교훈이 드러나는 요즘 상황을 넣어 새 속담을 짓는다."
  ],
  "k.e6.ut.idiom/r3-21": [
    "아이들이 서당에서 글을 배웠다"
  ],
  "k.e6.ut.idiom/r3-22": [
    "호랑이"
  ],
  "k.e6.ut.idiom/r3-23": [
    "굳어진 뜻이 글자 그대로의 뜻과 달라서"
  ],
  "k.e6.ut.idiom/r3-24": [
    "소 귀에 경 읽기 - 우이독경",
    "등잔 밑이 어둡다 - 등하불명"
  ],
  "k.e6.ut.idiom/r3-25": [
    "꽃마중"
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

const nodeIds = ["k.e6.idiom.meaning", "k.e6.idiom.proverb", "k.e6.idiom.native", "k.e6.idiom.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e6.ut.idiom");
if (!ut) throw new Error("k.e6.ut.idiom 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 국어 관용 표현과 고유어 정답 (T169)", () => {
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
